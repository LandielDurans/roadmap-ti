import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed13-codigo-funcao-pura": {
    accept: [
      {
        answer: `from decimal import Decimal, InvalidOperation

def normalizar_despacho(linha):
    if not isinstance(linha, str):
        raise ValueError("tipo")
    campos = [c.strip() for c in linha.strip().split(";")]
    if len(campos) != 3 or not campos[0]:
        raise ValueError("campos")
    try:
        peso = int(campos[1])
        frete = Decimal(campos[2].replace(",", "."))
    except (ValueError, InvalidOperation) as exc:
        raise ValueError("numero") from exc
    if peso <= 0 or not frete.is_finite() or frete < 0:
        raise ValueError("faixa")
    return {"porto": campos[0].upper(), "peso_kg": peso, "valor_frete": frete}`,
      },
    ],
    reject: [
      {
        why: "não converte vírgula decimal nem faz strip/upper",
        answer: `from decimal import Decimal

def normalizar_despacho(linha):
    porto, peso, frete = linha.split(";")
    return {"porto": porto, "peso_kg": int(peso), "valor_frete": Decimal(frete)}`,
      },
      {
        why: "aceita peso_kg igual a zero",
        swap: [
          [
            "if peso <= 0 or not frete.is_finite() or frete < 0:",
            "if peso < 0 or not frete.is_finite() or frete < 0:",
          ],
        ],
      },
      {
        why: "aceita Decimal('NaN') sem checar is_finite() antes da comparação",
        swap: [[" or not frete.is_finite()", ""]],
      },
    ],
  },
  "ed13-lacunas-tmp-path": {
    accept: [
      { answer: ["write_text", "utf-8", "assert"] },
      { answer: ["write_text", "UTF-8", "assert"] },
    ],
    reject: [
      { why: "usou write no lugar de write_text", answer: ["write", "utf-8", "assert"] },
      { why: "usou print em vez de assert", answer: ["write_text", "utf-8", "print"] },
    ],
  },
  "ed13-achar-teste-fragil": {
    accept: [{ answer: ["2", "4"] }, { answer: ["4", "2"] }],
    reject: [
      { why: "marcou só o caminho fixo", answer: ["2"] },
      { why: "marcou a chamada de carregar_csv", answer: ["2", "3"] },
    ],
  },
  "ed13-codigo-validar-esquema": {
    accept: [
      {
        answer: `def checar_esquema(registros, esquema):
    falhas = []
    for idx, item in enumerate(registros):
        if set(item) != set(esquema):
            falhas.append(f"colunas divergem na linha {idx}")
        for k, t in esquema.items():
            if k in item:
                v = item[k]
                if v is None or (t is int and isinstance(v, bool)) or not isinstance(v, t):
                    falhas.append(f"valor invalido em {k} na linha {idx}")
    return falhas`,
      },
    ],
    reject: [
      {
        why: "não verifica colunas extras inesperadas",
        swap: [
          [
            `        if extras:
            erros.append(f"linha {i}: colunas extras {extras}")`,
            "        pass",
          ],
        ],
      },
      {
        why: "aceita bool como int porque isinstance(True, int) é True",
        swap: [
          [
            `            elif tipo is int and isinstance(val, bool):
                erros.append(f"linha {i}: {col} booleano no lugar de int")`,
            "",
          ],
        ],
      },
      {
        why: "solução preguiçosa que sempre retorna lista vazia",
        answer: `def checar_esquema(registros, esquema):
    return []`,
      },
    ],
  },
  "ed13-prever-semente": {
    accept: [{ answer: "True\n1" }, { answer: "True\n1\n" }],
    reject: [
      {
        why: "achou que criar Random(42) dentro do for gera 3 valores diferentes",
        answer: "True\n3",
      },
      { why: "achou que duas instâncias com a mesma semente diferem", answer: "False\n1" },
    ],
  },
  "ed13-desafio-suite-verificacao": {
    accept: [
      {
        answer: `def auditar_carregador(carregar_fn):
    res = {"carga_basica": False, "idempotente": False, "rejeita_invalido": False, "esquema_colunas": False}
    try:
        c = criar_banco()
        carregar_fn(c, "2026-05-10", [("M-1", 10, 5.0), ("M-2", 20, 7.5)])
        rows = c.execute("SELECT manifesto_id, data_op, peso_kg, valor_frete FROM manifestos ORDER BY manifesto_id").fetchall()
        res["carga_basica"] = rows == [("M-1", "2026-05-10", 10, 5.0), ("M-2", "2026-05-10", 20, 7.5)]
    except Exception:
        pass
    try:
        c = criar_banco()
        carregar_fn(c, "2026-05-09", [("M-0", 15, 3.0)])
        carregar_fn(c, "2026-05-10", [("M-1", 10, 5.0), ("M-2", 20, 7.5)])
        carregar_fn(c, "2026-05-10", [("M-1", 30, 9.0)])
        rows = c.execute("SELECT manifesto_id, data_op, peso_kg, valor_frete FROM manifestos ORDER BY manifesto_id").fetchall()
        res["idempotente"] = rows == [("M-0", "2026-05-09", 15, 3.0), ("M-1", "2026-05-10", 30, 9.0)]
    except Exception:
        pass
    try:
        c = criar_banco()
        carregar_fn(c, "2026-05-10", [("M-1", 10, 5.0)])
        errou = False
        try:
            carregar_fn(c, "2026-05-10", [("M-9", 0, 5.0)])
        except ValueError:
            errou = True
        rows = c.execute("SELECT manifesto_id FROM manifestos").fetchall()
        res["rejeita_invalido"] = errou and rows == [("M-1",)]
    except Exception:
        pass
    try:
        c = criar_banco()
        carregar_fn(c, "2026-05-10", [("M-1", 10, 5.0)])
        cols = [r[1] for r in c.execute("PRAGMA table_info(manifestos)").fetchall()]
        rows = c.execute("SELECT * FROM manifestos").fetchall()
        res["esquema_colunas"] = cols == ["manifesto_id", "data_op", "peso_kg", "valor_frete"] and bool(rows) and all(v is not None for r in rows for v in r)
    except Exception:
        pass
    return res`,
      },
    ],
    reject: [
      {
        why: "solução preguiçosa que sempre retorna True para tudo",
        answer: `def auditar_carregador(carregar_fn):
    return {"carga_basica": True, "idempotente": True, "rejeita_invalido": True, "esquema_colunas": True}`,
      },
      {
        why: "não testa remoção de registro cancelado na reexecução e aprova carregador não idempotente",
        swap: [
          [
            `carregar_fn(c2, "2026-05-10", [("M-1", 150, 60.0)])`,
            `carregar_fn(c2, "2026-05-10", [("M-1", 100, 50.0), ("M-2", 200, 80.0)])`,
          ],
          [
            `            ("M-1", "2026-05-10", 150, 60.0),`,
            `            ("M-1", "2026-05-10", 100, 50.0), ("M-2", "2026-05-10", 200, 80.0),`,
          ],
        ],
      },
      {
        why: "verifica só o ValueError sem conferir se o dado anterior sobreviveu",
        swap: [
          [
            `rejeita_invalido = levantou_value_error and rows3 == [("M-1", 100)]`,
            `rejeita_invalido = levantou_value_error`,
          ],
        ],
      },
    ],
  },
};
