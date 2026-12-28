import type { LessonProofs } from "../../proofs";

const JUNTOS = "await Promise.allSettled(buscas.map((buscar) => buscar()))";
const SINAL = "AbortSignal.any([sinal, AbortSignal.timeout(PRAZO)])";
const CALADO = "    if (signal.aborted) return;\n    mostrar(";
const FALHOU = `mostrar("A busca não chegou. Confira a conexão e tente de novo.", [], true);`;
const VAZIO = `  if (termo === "") return mostrar("");\n`;

export const proofs: LessonProofs = {
  "a-ordem-do-clique": {
    accept: [
      { answer: "clique\ncomeçou a busca\nfim do clique\npromessa\nvoltou da espera\ncronômetro" },
    ],
    reject: [
      {
        why: "o cronômetro de zero não passa na frente",
        answer: "clique\ncomeçou a busca\nfim do clique\ncronômetro\npromessa\nvoltou da espera",
      },
      {
        why: "a função `async` começa na hora",
        answer: "clique\nfim do clique\npromessa\ncomeçou a busca\nvoltou da espera\ncronômetro",
      },
    ],
  },
  "o-painel-do-gerente": {
    accept: [
      // Com `Promise.all` e a falha tratada dentro de cada promessa.
      {
        answer: `const carregarPainel = (buscas) =>
  Promise.all(buscas.map(async (buscar) => {
    try {
      return { ok: true, dado: await buscar() };
    } catch (erro) {
      return { ok: false, motivo: erro.message };
    }
  }));`,
      },
      // Só com `.then`.
      {
        answer: `function carregarPainel(buscas) {
  return Promise.all(
    buscas.map((b) => b().then(
      (dado) => ({ dado, ok: true }),
      ({ message }) => ({ motivo: message, ok: false }),
    )),
  );
}`,
      },
      // Todas partem antes, e o laço espera uma por uma.
      {
        answer: `async function carregarPainel(buscas) {
  const partes = [];
  const promessas = buscas.map((b) => b().then((dado) => ({ ok: true, dado }), (e) => ({ ok: false, motivo: e.message })));
  for (const p of promessas) partes.push(await p);
  return partes;
}`,
      },
    ],
    reject: [
      {
        why: "uma falha derruba tudo",
        answer: `async function carregarPainel(buscas) {
  const dados = await Promise.all(buscas.map((b) => b()));
  return dados.map((dado) => ({ ok: true, dado }));
}`,
      },
      {
        why: "espera em fila",
        answer: `async function carregarPainel(buscas) {
  const partes = [];
  for (const buscar of buscas) {
    try {
      partes.push({ ok: true, dado: await buscar() });
    } catch (erro) {
      partes.push({ ok: false, motivo: erro.message });
    }
  }
  return partes;
}`,
      },
      {
        why: "a ordem é a de chegada",
        answer: `async function carregarPainel(buscas) {
  const partes = [];
  await Promise.all(buscas.map(async (b) => {
    try {
      partes.push({ ok: true, dado: await b() });
    } catch (e) {
      partes.push({ ok: false, motivo: e.message });
    }
  }));
  return partes;
}`,
      },
      {
        why: "zero vira falha",
        swap: [
          [`fim.status === "fulfilled"`, "fim.value"],
          ["fim.reason.message", "String(fim.reason?.message)"],
        ],
      },
      { why: "o motivo é o erro inteiro", swap: [["fim.reason.message", "String(fim.reason)"]] },
      {
        why: "só espera a primeira",
        swap: [
          [
            JUNTOS,
            "[await Promise.any(buscas.map((b) => b()))].map((value) => ({ status: 'fulfilled', value }))",
          ],
        ],
      },
    ],
  },
  "cinco-fins-para-um-pedido": {
    accept: [
      // Lê como texto e converte à mão.
      {
        answer: `const buscarTinta = async (id) => {
  const r = await fetch(\`/tintas/\${id}\`).catch(() => null);
  if (r === null) return { tipo: "sem-conexao" };
  if (!r.ok) return r.status === 404 ? { tipo: "nao-existe" } : { tipo: "servidor", status: r.status };
  const texto = await r.text();
  try {
    const { nome, centavos } = JSON.parse(texto);
    if (typeof nome !== "string" || !Number.isFinite(centavos)) throw new Error("formato");
    return { tipo: "pronta", tinta: { nome, centavos } };
  } catch {
    return { tipo: "formato" };
  }
};`,
      },
      // Só com `.then`.
      {
        answer: `function buscarTinta(id) {
  return fetch("/tintas/" + id).then(
    (r) => {
      if (r.status === 404) return { tipo: "nao-existe" };
      if (r.status >= 400) return { tipo: "servidor", status: r.status };
      return r.json().then(
        (tinta) => tinta && typeof tinta.nome === "string" && typeof tinta.centavos === "number"
          ? { tipo: "pronta", tinta }
          : { tipo: "formato" },
        () => ({ tipo: "formato" }),
      );
    },
    () => ({ tipo: "sem-conexao" }),
  );
}`,
      },
      // Olha o tipo do conteúdo antes de ler.
      {
        answer: `async function buscarTinta(id) {
  const r = await fetch("/tintas/" + id).catch(() => null);
  if (!r) return { tipo: "sem-conexao" };
  if (r.status === 404) return { tipo: "nao-existe" };
  if (!r.ok) return { tipo: "servidor", status: r.status };
  if (!r.headers.get("Content-Type")?.includes("json")) return { tipo: "formato" };
  const tinta = await r.json();
  const serve = typeof tinta?.nome === "string" && typeof tinta?.centavos === "number";
  return serve ? { tipo: "pronta", tinta } : { tipo: "formato" };
}`,
      },
    ],
    reject: [
      {
        why: "um `catch` só mistura rede com formato",
        answer: `async function buscarTinta(id) {
  try {
    const r = await fetch("/tintas/" + id);
    if (r.status === 404) return { tipo: "nao-existe" };
    if (!r.ok) return { tipo: "servidor", status: r.status };
    const tinta = await r.json();
    const serve = typeof tinta?.nome === "string" && typeof tinta.centavos === "number";
    return serve ? { tipo: "pronta", tinta } : { tipo: "formato" };
  } catch {
    return { tipo: "sem-conexao" };
  }
}`,
      },
      {
        why: "não confere `ok`",
        swap: [[`  if (!resposta.ok) return { tipo: "servidor", status: resposta.status };\n`, ""]],
      },
      {
        why: "trata 404 como servidor",
        swap: [[`  if (resposta.status === 404) return { tipo: "nao-existe" };\n`, ""]],
      },
      {
        why: "não confere os campos",
        swap: [[`typeof tinta?.nome === "string" && typeof tinta.centavos === "number"`, "true"]],
      },
      {
        why: "recusa a amostra de zero centavos",
        swap: [
          [
            `typeof tinta.centavos === "number"`,
            `typeof tinta.centavos === "number" && tinta.centavos`,
          ],
        ],
      },
      {
        why: "aceita preço em texto",
        swap: [[`typeof tinta.centavos === "number"`, "tinta.centavos !== undefined"]],
      },
      {
        why: "aceita nome que não é texto",
        swap: [[`typeof tinta?.nome === "string"`, "tinta?.nome !== undefined"]],
      },
      {
        why: "não confere o nome",
        swap: [[`typeof tinta?.nome === "string" && typeof tinta.`, "typeof tinta?."]],
      },
      {
        why: "devolve a tinta sem o preço",
        swap: [[`{ tipo: "pronta", tinta }`, `{ tipo: "pronta", tinta: { nome: tinta.nome } }`]],
      },
      { why: "quebra com `null`", swap: [["tinta?.nome", "tinta.nome"]] },
      {
        why: "esquece o status",
        swap: [[`tipo: "servidor", status: resposta.status`, `tipo: "servidor"`]],
      },
    ],
  },
  "cinco-segundos-e-nada-mais": {
    accept: [
      // Um controlador próprio, com relógio e ouvinte.
      {
        answer: `async function consultar(termo, sinal) {
  const c = new AbortController();
  let demorou = false;
  const relogio = setTimeout(() => { demorou = true; c.abort(); }, 5000);
  const parar = () => c.abort();
  if (sinal.aborted) parar();
  sinal.addEventListener("abort", parar);
  try {
    const r = await fetch("/busca?q=" + termo, { signal: c.signal });
    return { tela: "resultado", itens: await r.json() };
  } catch {
    if (sinal.aborted) return { tela: "nada" };
    return { tela: demorou ? "demorou" : "erro" };
  } finally {
    clearTimeout(relogio);
    sinal.removeEventListener("abort", parar);
  }
}`,
      },
      // `Promise.race` que também interrompe o pedido.
      {
        answer: `function consultar(termo, sinal) {
  const c = new AbortController();
  const fim = (tela) => ({ tela });
  const pedido = fetch("/busca?q=" + termo, { signal: AbortSignal.any([sinal, c.signal]) })
    .then((r) => r.json())
    .then((itens) => ({ tela: "resultado", itens }))
    .catch(() => fim(sinal.aborted ? "nada" : "erro"));
  const prazo = new Promise((ok) => setTimeout(() => ok(fim("demorou")), 5000));
  return Promise.race([pedido, prazo]).then((r) => {
    if (r.tela === "demorou") c.abort();
    return r;
  });
}`,
      },
      // Só com `.then`.
      {
        answer: `const consultar = (termo, sinal) =>
  fetch("/busca?q=" + termo, { signal: AbortSignal.any([AbortSignal.timeout(5000), sinal]) })
    .then((r) => r.json())
    .then(
      (itens) => ({ tela: "resultado", itens }),
      ({ name }) => ({ tela: sinal.aborted ? "nada" : name === "TimeoutError" ? "demorou" : "erro" }),
    );`,
      },
    ],
    reject: [
      {
        why: "para de esperar e deixa o pedido correndo",
        answer: `async function consultar(termo, sinal) {
  const prazo = new Promise((ok) => setTimeout(() => ok({ tela: "demorou" }), 5000));
  const pedido = fetch("/busca?q=" + termo, { signal: sinal })
    .then(async (r) => ({ tela: "resultado", itens: await r.json() }))
    .catch((e) => ({ tela: e.name === "AbortError" ? "nada" : "erro" }));
  return Promise.race([pedido, prazo]);
}`,
      },
      { why: "só a pessoa cancela", swap: [[SINAL, "sinal"]] },
      { why: "só o prazo cancela", swap: [[SINAL, "AbortSignal.timeout(PRAZO)"]] },
      { why: "prazo curto demais", swap: [["PRAZO = 5000", "PRAZO = 3000"]] },
      {
        why: "o cancelamento vira erro",
        swap: [[`    if (sinal.aborted) return { tela: "nada" };\n`, ""]],
      },
      {
        why: "só reconhece o cancelamento sem motivo",
        swap: [["if (sinal.aborted)", `if (erro.name === "AbortError")`]],
      },
      {
        why: "o prazo vira erro",
        swap: [[`    if (erro.name === "TimeoutError") return { tela: "demorou" };\n`, ""]],
      },
      {
        why: "toda falha vira demora",
        swap: [[`return { tela: "erro" };`, `return { tela: "demorou" };`]],
      },
      { why: "o sinal não chega ao pedido", swap: [["termo, { signal });", "termo);"]] },
    ],
  },
  "provoque-o-defeito": {
    accept: [{ answer: "650" }],
    reject: [
      { why: "esquece que a segunda saiu depois", answer: "900" },
      { why: "soma em vez de subtrair", answer: "1150" },
    ],
  },
  "a-senha-na-hora-errada": {
    accept: [{ answer: ["8"] }],
    reject: [
      { why: "a comparação está certa", answer: ["9"] },
      { why: "a espera está certa", answer: ["7"] },
    ],
  },
  "linha-por-linha": {
    accept: [
      // Procura a quebra com `indexOf` e trata o fim depois do laço.
      {
        answer: `async function lerLinhas(leitor, aoLinha) {
  const dec = new TextDecoder("utf-8");
  let resto = "";
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    resto += dec.decode(value, { stream: true });
    let i;
    while ((i = resto.indexOf("\\n")) !== -1) {
      const linha = resto.slice(0, i);
      resto = resto.slice(i + 1);
      if (linha) aoLinha(linha);
    }
  }
  resto += dec.decode();
  if (resto) aoLinha(resto);
}`,
      },
      // Recursivo, só com `.then`.
      {
        answer: `function lerLinhas(leitor, aoLinha) {
  const dec = new TextDecoder();
  const passo = (sobra) => leitor.read().then(({ done, value }) => {
    if (done) {
      if (sobra !== "") aoLinha(sobra);
      return;
    }
    const partes = (sobra + dec.decode(value, { stream: true })).split("\\n");
    const resto = partes.pop();
    partes.filter(Boolean).forEach((l) => aoLinha(l));
    return passo(resto);
  });
  return passo("");
}`,
      },
    ],
    reject: [
      { why: "a letra sai quebrada", swap: [[", { stream: !done }", ""]] },
      {
        why: "um decodificador novo por pedaço",
        swap: [["decodificador.decode(value", "new TextDecoder().decode(value"]],
      },
      { why: "entrega meia linha", swap: [[`done ? "" : linhas.pop()`, `""`]] },
      { why: "perde a última linha", swap: [[`done ? "" : linhas.pop()`, "linhas.pop()"]] },
      {
        why: "entrega linhas vazias",
        swap: [[`if (linha !== "") aoLinha(linha);`, "aoLinha(linha);"]],
      },
      {
        why: "só entrega quando tudo chegou",
        answer: `async function lerLinhas(leitor, aoLinha) {
  const dec = new TextDecoder();
  let tudo = "";
  while (true) {
    const { done, value } = await leitor.read();
    if (done) break;
    tudo += dec.decode(value, { stream: true });
  }
  tudo.split("\\n").filter(Boolean).forEach((l) => aoLinha(l));
}`,
      },
    ],
  },
  "a-busca-que-nao-erra": {
    accept: [
      // Senha em vez de só cancelar, com `.then` e `innerHTML` vazio.
      {
        answer: {
          js: `const $ = (s) => document.querySelector(s);
let senha = 0;
let controle = null;
function buscar() {
  const minha = ++senha;
  controle?.abort();
  controle = null;
  $("#de-novo").hidden = true;
  const termo = $("#termo").value.trim();
  if (!termo) {
    $("#lista").innerHTML = "";
    $("#aviso").textContent = "";
    return;
  }
  controle = new AbortController();
  $("#aviso").textContent = "Buscando…";
  servidor.buscar(termo, { signal: controle.signal }).then((nomes) => {
    if (minha !== senha) return;
    $("#lista").innerHTML = "";
    nomes.forEach((n) => {
      const li = document.createElement("li");
      li.append(n);
      $("#lista").append(li);
    });
    $("#aviso").textContent = nomes.length ? "Produtos encontrados: " + nomes.length : "Não achamos " + termo + " na loja.";
  }, () => {
    if (minha !== senha) return;
    $("#lista").innerHTML = "";
    $("#aviso").textContent = "Sem resposta do servidor.";
    $("#de-novo").hidden = false;
  });
}
$("#termo").addEventListener("input", buscar);
$("#de-novo").addEventListener("click", buscar);`,
        },
      },
      // Pelo nome do erro, com a lista antiga à vista enquanto busca.
      {
        answer: {
          js: `const campo = document.getElementById("termo");
const lista = document.getElementById("lista");
const aviso = document.getElementById("aviso");
const botao = document.getElementById("de-novo");
let c;
const buscar = async () => {
  c?.abort();
  c = new AbortController();
  const termo = campo.value.trim();
  if (termo === "") {
    lista.replaceChildren();
    aviso.textContent = "";
    botao.hidden = true;
    return;
  }
  aviso.textContent = \`Buscando… \${termo}\`;
  try {
    const nomes = await servidor.buscar(termo, { signal: c.signal });
    lista.replaceChildren(...nomes.map((n) => Object.assign(document.createElement("li"), { textContent: n })));
    aviso.textContent = nomes.length === 0 ? \`Sem resultado para \${termo}\` : \`\${nomes.length} na lista\`;
    botao.hidden = true;
  } catch (e) {
    if (e.name === "AbortError") return;
    lista.replaceChildren();
    aviso.textContent = "Não foi possível buscar agora.";
    botao.hidden = false;
  }
};
campo.oninput = buscar;
botao.onclick = buscar;`,
        },
      },
      // Frase curta na falha.
      { swap: [["A busca não chegou. Confira a conexão e tente de novo.", "Sem conexão"]] },
      // Esconde o botão pelo estilo.
      {
        swap: [
          [
            "deNovo.hidden = !falhou;",
            `deNovo.hidden = false;\n  deNovo.style.display = falhou ? "" : "none";`,
          ],
        ],
      },
    ],
    reject: [
      { why: "não interrompe a anterior", swap: [["  atual.abort();\n", ""]] },
      {
        why: "descarta a velha sem interromper o pedido",
        swap: [["servidor.buscar(termo, { signal })", "servidor.buscar(termo)"]],
      },
      { why: "o cancelamento vira erro", swap: [[CALADO, "    mostrar("]] },
      { why: "não diz que está buscando", swap: [[`  mostrar("Buscando…");\n`, ""]] },
      {
        why: "a falha não avisa",
        swap: [[FALHOU, `mostrar("");`]],
      },
      {
        why: "a falha diz que não achou nada",
        swap: [[FALHOU, `mostrar(\`Nada encontrado para "\${termo}".\`, [], true);`]],
      },
      {
        why: "a falha mostra zero resultados",
        swap: [[FALHOU, `mostrar("0 resultados", [], true);`]],
      },
      { why: "a falha não oferece o botão", swap: [["[], true", "[]"]] },
      {
        why: "o botão não faz nada",
        swap: [["// o botão vai sumir: o foco não pode sumir com ele\n  pesquisar();", ""]],
      },
      {
        why: "o botão não some",
        swap: [["deNovo.hidden = !falhou;", "if (falhou) deNovo.hidden = false;"]],
      },
      {
        why: "vazio sem explicação",
        swap: [[`Nada encontrado para "\${termo}".`, "Nada encontrado."]],
      },
      { why: "não limpa as pontas", swap: [["campo.value.trim()", "campo.value"]] },
      { why: "campo vazio busca tudo", swap: [[VAZIO, ""]] },
      {
        why: "campo vazio não interrompe",
        swap: [
          [
            "  atual.abort();\n  atual = new",
            `  if (campo.value.trim() === "") return mostrar("");\n  atual.abort();\n  atual = new`,
          ],
        ],
      },
      {
        why: "a quantidade não aparece",
        swap: [[`total === 1 ? "1 resultado" : \`\${total} resultados\``, `"Pronto"`]],
      },
      {
        why: "só espera a digitação parar",
        answer: {
          js: `const campo = document.querySelector("#termo");
const lista = document.querySelector("#lista");
const aviso = document.querySelector("#aviso");
let t;
campo.addEventListener("input", () => {
  clearTimeout(t);
  aviso.textContent = "Buscando…";
  t = setTimeout(async () => {
    const nomes = await servidor.buscar(campo.value.trim());
    lista.replaceChildren(...nomes.map((n) => Object.assign(document.createElement("li"), { textContent: n })));
    aviso.textContent = nomes.length + " resultados";
  }, 10);
});`,
        },
      },
    ],
  },
};
