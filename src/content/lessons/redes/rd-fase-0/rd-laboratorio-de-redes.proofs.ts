import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-lb-boas-praticas-git": {
    accept: [{ answer: [".clab.yml", "clab-*", "diff", "daemons"] }],
    reject: [
      {
        why: "colocou frr.conf na lacuna de daemons",
        answer: [".clab.yml", "clab-*", "diff", "frr.conf"],
      },
      { why: "errou o comando git diff", answer: [".clab.yml", "clab-*", "push", "daemons"] },
    ],
  },
  "rd-lb-validar-enlaces-clab": {
    accept: [
      {
        answer: `def validar_enlaces(nos, links):
    validos = set(nos)
    usadas = set()
    problemas = set()
    for p1, p2 in links:
        n1, _ = p1.split(":", 1)
        n2, _ = p2.split(":", 1)
        if n1 not in validos:
            problemas.add("no-inexistente:" + n1)
        if n2 not in validos:
            problemas.add("no-inexistente:" + n2)
        if n1 == n2:
            problemas.add("auto-enlace:" + n1)
        for p in (p1, p2):
            if p in usadas:
                problemas.add("interface-duplicada:" + p)
            else:
                usadas.add(p)
    return sorted(problemas)
`,
      },
    ],
    reject: [
      {
        why: "só validou a primeira ponta de cada link e ignorou a segunda",
        answer: `def validar_enlaces(nos, links):
    validos = set(nos)
    erros = set()
    for a, b in links:
        no_a = a.split(":")[0]
        if no_a not in validos:
            erros.add(f"no-inexistente:{no_a}")
    return sorted(erros)
`,
      },
      {
        why: "não detectou interface duplicada entre dois links diferentes",
        answer: `def validar_enlaces(nos, links):
    validos = set(nos)
    erros = set()
    for a, b in links:
        no_a, no_b = a.split(":")[0], b.split(":")[0]
        if no_a not in validos:
            erros.add(f"no-inexistente:{no_a}")
        if no_b not in validos:
            erros.add(f"no-inexistente:{no_b}")
        if no_a == no_b:
            erros.add(f"auto-enlace:{no_a}")
    return sorted(erros)
`,
      },
      {
        why: "não detectou auto-enlace quando as interfaces do mesmo nó eram diferentes",
        answer: `def validar_enlaces(nos, links):
    validos = set(nos)
    erros = set()
    vistas = set()
    for a, b in links:
        for p in (a, b):
            no = p.split(":")[0]
            if no not in validos:
                erros.add(f"no-inexistente:{no}")
            if p in vistas:
                erros.add(f"interface-duplicada:{p}")
            vistas.add(p)
    return sorted(erros)
`,
      },
    ],
  },
  "rd-lb-conferir-daemons-frr": {
    accept: [
      {
        answer: `def verificar_daemons(conteudo, requeridos):
    mapa = {}
    for raw in conteudo.splitlines():
        s = raw.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = [p.strip().lower() for p in s.split("=", 1)]
        mapa[k] = v
    necessarios = {r.strip().lower() for r in requeridos} | {"zebra"}
    faltando = sorted(n for n in necessarios if mapa.get(n) != "yes")
    return {"ok": not faltando, "faltando": faltando}
`,
      },
    ],
    reject: [
      {
        why: "esqueceu de exigir zebra quando não listado em requeridos",
        answer: `def verificar_daemons(conteudo, requeridos):
    ativos = {}
    for l in conteudo.splitlines():
        s = l.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.split("=", 1)
        ativos[k.strip().lower()] = v.strip().lower()
    faltando = sorted(d.lower() for d in requeridos if ativos.get(d.lower()) != "yes")
    return {"ok": not faltando, "faltando": faltando}
`,
      },
      {
        why: "aceitou linha comentada #zebra=yes como ativa",
        answer: `def verificar_daemons(conteudo, requeridos):
    ativos = {}
    for l in conteudo.splitlines():
        if "=" in l:
            k, v = l.split("=", 1)
            ativos[k.strip().lstrip("#").lower()] = v.strip().lower()
    obrig = {d.lower() for d in requeridos} | {"zebra"}
    faltando = sorted(d for d in obrig if ativos.get(d) != "yes")
    return {"ok": not faltando, "faltando": faltando}
`,
      },
      {
        why: "não tratou maiúsculas nem espaços ao redor de =",
        answer: `def verificar_daemons(conteudo, requeridos):
    ativos = {}
    for l in conteudo.splitlines():
        if not l or l.startswith("#") or "=" not in l:
            continue
        k, v = l.split("=", 1)
        ativos[k] = v
    obrig = set(requeridos) | {"zebra"}
    faltando = sorted(d for d in obrig if ativos.get(d) != "yes")
    return {"ok": not faltando, "faltando": faltando}
`,
      },
    ],
  },
  "rd-lb-gerar-topologia-contratempo": {
    accept: [
      {
        answer: `def auditar_repositorio_lab(arquivos, topo):
    probs = set()
    if ".gitignore" not in arquivos:
        probs.add("falta-gitignore")
    if any(p.startswith("clab-") or "/clab-" in p for p in arquivos):
        probs.add("estado-temporario-no-git")
    nos = topo["nodes"]
    for n, info in nos.items():
        if not any(b.endswith(":/etc/frr/daemons") for b in info.get("binds", [])):
            probs.add("falta-daemons:" + n)
    seen = set()
    for a, b in topo["links"]:
        na, nb = a.split(":")[0], b.split(":")[0]
        if na not in nos:
            probs.add("no-inexistente:" + na)
        if nb not in nos:
            probs.add("no-inexistente:" + nb)
        if na == nb:
            probs.add("auto-enlace:" + na)
        for ponta in (a, b):
            if ponta in seen:
                probs.add("interface-duplicada:" + ponta)
            seen.add(ponta)
    return sorted(probs)
`,
      },
    ],
    reject: [
      {
        why: "não detectou pasta clab-* dentro de subdiretório",
        answer: `def auditar_repositorio_lab(arquivos, topo):
    probs = set()
    if ".gitignore" not in arquivos:
        probs.add("falta-gitignore")
    if any(p.startswith("clab-") for p in arquivos):
        probs.add("estado-temporario-no-git")
    nos = topo["nodes"]
    for n, info in nos.items():
        if not any(b.endswith(":/etc/frr/daemons") for b in info.get("binds", [])):
            probs.add("falta-daemons:" + n)
    seen = set()
    for a, b in topo["links"]:
        na, nb = a.split(":")[0], b.split(":")[0]
        if na not in nos:
            probs.add("no-inexistente:" + na)
        if nb not in nos:
            probs.add("no-inexistente:" + nb)
        if na == nb:
            probs.add("auto-enlace:" + na)
        for ponta in (a, b):
            if ponta in seen:
                probs.add("interface-duplicada:" + ponta)
            seen.add(ponta)
    return sorted(probs)
`,
      },
      {
        why: "esqueceu de checar binds para :/etc/frr/daemons",
        answer: `def auditar_repositorio_lab(arquivos, topo):
    probs = set()
    if ".gitignore" not in arquivos:
        probs.add("falta-gitignore")
    if any(p.startswith("clab-") or "/clab-" in p for p in arquivos):
        probs.add("estado-temporario-no-git")
    nos = topo["nodes"]
    seen = set()
    for a, b in topo["links"]:
        na, nb = a.split(":")[0], b.split(":")[0]
        if na not in nos:
            probs.add("no-inexistente:" + na)
        if nb not in nos:
            probs.add("no-inexistente:" + nb)
        if na == nb:
            probs.add("auto-enlace:" + na)
        for ponta in (a, b):
            if ponta in seen:
                probs.add("interface-duplicada:" + ponta)
            seen.add(ponta)
    return sorted(probs)
`,
      },
      {
        why: "esqueceu de validar links na auditoria completa",
        answer: `def auditar_repositorio_lab(arquivos, topo):
    probs = set()
    if ".gitignore" not in arquivos:
        probs.add("falta-gitignore")
    if any(p.startswith("clab-") or "/clab-" in p for p in arquivos):
        probs.add("estado-temporario-no-git")
    for n, info in topo["nodes"].items():
        if not any(b.endswith(":/etc/frr/daemons") for b in info.get("binds", [])):
            probs.add("falta-daemons:" + n)
    return sorted(probs)
`,
      },
    ],
  },
};
