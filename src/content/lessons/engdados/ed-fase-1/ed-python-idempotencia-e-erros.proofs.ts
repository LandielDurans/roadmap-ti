import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed09-prever-duplicacao": {
    accept: [{ answer: "4\n1500" }, { answer: "4\n1500\n" }],
    reject: [
      { why: "achou que o SQLite deduplica automaticamente", answer: "2\n750" },
      { why: "contou 4 linhas mas esqueceu de dobrar a soma", answer: "4\n750" },
    ],
  },
  "ed09-codigo-delete-insert": {
    accept: [
      {
        answer: `def carregar_particao(conn, data_op, registros):
    try:
        conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
        for mid, peso in registros:
            conn.execute(
                "INSERT INTO manifestos (manifesto_id, data_op, peso_kg) VALUES (?, ?, ?)",
                (mid, data_op, peso),
            )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    return len(registros)`,
      },
    ],
    reject: [
      {
        why: "faz commit depois do DELETE e perde os dados antigos quando o INSERT falha",
        answer: `def carregar_particao(conn, data_op, registros):
    conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
    conn.commit()
    for mid, peso in registros:
        conn.execute(
            "INSERT INTO manifestos (manifesto_id, data_op, peso_kg) VALUES (?, ?, ?)",
            (mid, data_op, peso),
        )
    conn.commit()
    return len(registros)`,
      },
      {
        why: "apaga a tabela inteira sem filtrar data_op",
        swap: [
          ["WHERE data_op = ?", ""],
          ["(data_op,)", "()"],
        ],
      },
      {
        why: "engole a exceção em vez de relançar",
        answer: `def carregar_particao(conn, data_op, registros):
    try:
        with conn:
            conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
            conn.executemany(
                "INSERT INTO manifestos (manifesto_id, data_op, peso_kg) VALUES (?, ?, ?)",
                [(mid, data_op, peso) for mid, peso in registros],
            )
    except Exception:
        return 0
    return len(registros)`,
      },
    ],
  },
  "ed09-achar-transacao-partida": {
    accept: [{ answer: ["4", "8"] }, { answer: ["8", "4"] }],
    reject: [
      { why: "marcou só o commit intermediário", answer: ["4"] },
      { why: "marcou o commit final em vez do intermediário", answer: ["6", "8"] },
    ],
  },
  "ed09-codigo-upsert": {
    accept: [
      {
        answer: `def aplicar_upsert(conn, registros):
    with conn:
        for rota, valor, atualizado_em in registros:
            conn.execute(
                """
                INSERT INTO tarifas (rota, valor, atualizado_em)
                VALUES (?, ?, ?)
                ON CONFLICT(rota) DO UPDATE SET
                    valor = excluded.valor,
                    atualizado_em = excluded.atualizado_em
                """,
                (rota, valor, atualizado_em),
            )
    return conn.execute("SELECT COUNT(*) FROM tarifas").fetchone()[0]`,
      },
    ],
    reject: [
      {
        why: "usa INSERT OR IGNORE e não atualiza rotas existentes",
        answer: `def aplicar_upsert(conn, registros):
    with conn:
        conn.executemany(
            "INSERT OR IGNORE INTO tarifas (rota, valor, atualizado_em) VALUES (?, ?, ?)",
            registros,
        )
    return conn.execute("SELECT COUNT(*) FROM tarifas").fetchone()[0]`,
      },
      {
        why: "atualiza valor mas esquece de atualizar atualizado_em",
        swap: [
          [
            "valor = excluded.valor,\n                atualizado_em = excluded.atualizado_em",
            "valor = excluded.valor",
          ],
        ],
      },
    ],
  },
  "ed09-lacunas-log-json": {
    accept: [{ answer: ["perf_counter", "dumps", "False"] }],
    reject: [
      { why: "usou json.dump em vez de json.dumps", answer: ["perf_counter", "dump", "False"] },
      { why: "deixou ensure_ascii=True", answer: ["perf_counter", "dumps", "True"] },
    ],
  },
  "ed09-desafio-carga-idempotente": {
    accept: [
      {
        answer: `import json

def executar_carga_diaria(conn, run_id, data_op, registros):
    lidos = len(registros)
    validos = []
    for r in registros:
        mid = (r.get("manifesto_id") or "").strip() if isinstance(r.get("manifesto_id"), str) else ""
        peso = r.get("peso_kg", 0)
        frete = r.get("valor_frete", -1)
        if mid and peso > 0 and frete >= 0:
            validos.append((mid, data_op, peso, frete))
    rejeitados = lidos - len(validos)
    if lidos and rejeitados * 5 > lidos:
        conn.execute(
            "INSERT INTO pipeline_runs VALUES (?, ?, 'falha', ?, 0, ?)",
            (run_id, data_op, lidos, rejeitados),
        )
        conn.commit()
        payload = {"run_id": run_id, "data_lote": data_op, "lidos": lidos, "gravados": 0, "rejeitados": rejeitados}
        return {"exit_code": 2, "lidos": lidos, "gravados": 0, "rejeitados": rejeitados, "log": json.dumps(payload)}
    with conn:
        conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
        conn.executemany("INSERT INTO manifestos VALUES (?, ?, ?, ?)", validos)
        conn.execute(
            "INSERT INTO pipeline_runs VALUES (?, ?, 'ok', ?, ?, ?)",
            (run_id, data_op, lidos, len(validos), rejeitados),
        )
    payload = {"run_id": run_id, "data_lote": data_op, "lidos": lidos, "gravados": len(validos), "rejeitados": rejeitados}
    return {"exit_code": 0, "lidos": lidos, "gravados": len(validos), "rejeitados": rejeitados, "log": json.dumps(payload)}`,
      },
    ],
    reject: [
      {
        why: "solução preguiçosa que não valida nem apaga antes de inserir",
        answer: `import json

def executar_carga_diaria(conn, run_id, data_op, registros):
    lidos = len(registros)
    for r in registros:
        conn.execute(
            "INSERT INTO manifestos VALUES (?, ?, ?, ?)",
            (r["manifesto_id"], data_op, r["peso_kg"], r["valor_frete"]),
        )
    conn.commit()
    evento = {"run_id": run_id, "data_lote": data_op, "lidos": lidos, "gravados": lidos, "rejeitados": 0}
    return {"exit_code": 0, "lidos": lidos, "gravados": lidos, "rejeitados": 0, "log": json.dumps(evento)}`,
      },
      {
        why: "rejeita exatamente 20% usando >= em vez de >",
        swap: [["(rejeitados / lidos) > 0.2", "(rejeitados / lidos) >= 0.2"]],
      },
      {
        why: "apaga manifestos antes de checar o limiar de rejeição",
        answer: `import json

def executar_carga_diaria(conn, run_id, data_op, registros):
    lidos = len(registros)
    conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
    conn.commit()
    validos = [(r["manifesto_id"].strip(), data_op, r["peso_kg"], r["valor_frete"]) for r in registros if r["manifesto_id"].strip() and r["peso_kg"] > 0 and r["valor_frete"] >= 0]
    rejeitados = lidos - len(validos)
    if lidos > 0 and (rejeitados / lidos) > 0.2:
        conn.execute("INSERT INTO pipeline_runs VALUES (?, ?, 'falha', ?, 0, ?)", (run_id, data_op, lidos, rejeitados))
        conn.commit()
        ev = {"run_id": run_id, "data_lote": data_op, "lidos": lidos, "gravados": 0, "rejeitados": rejeitados}
        return {"exit_code": 2, "lidos": lidos, "gravados": 0, "rejeitados": rejeitados, "log": json.dumps(ev)}
    with conn:
        conn.executemany("INSERT INTO manifestos VALUES (?, ?, ?, ?)", validos)
        conn.execute("INSERT INTO pipeline_runs VALUES (?, ?, 'ok', ?, ?, ?)", (run_id, data_op, lidos, len(validos), rejeitados))
    ev = {"run_id": run_id, "data_lote": data_op, "lidos": lidos, "gravados": len(validos), "rejeitados": rejeitados}
    return {"exit_code": 0, "lidos": lidos, "gravados": len(validos), "rejeitados": rejeitados, "log": json.dumps(ev)}`,
      },
      {
        why: "esquece de gravar na tabela pipeline_runs quando dá ok",
        swap: [
          [
            `        conn.execute(
            "INSERT INTO pipeline_runs VALUES (?, ?, ?, ?, ?, ?)",
            (run_id, data_op, "ok", lidos, len(validos), rejeitados),
        )`,
            "        pass",
          ],
        ],
      },
    ],
  },
};
