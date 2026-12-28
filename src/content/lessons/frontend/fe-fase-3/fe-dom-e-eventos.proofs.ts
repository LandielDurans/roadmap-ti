import type { LessonProofs } from "../../proofs";

const LISTA = "lista.replaceChildren(...itens);";
const NOME = `copia.querySelector(".nome").textContent = nome;`;
const SOBE = `evento.target.closest("[data-acao='devolver']")`;
const TIRA = `botao.closest(".objeto").remove();`;
const VIZINHO = "objeto.nextElementSibling ?? objeto.previousElementSibling";
const DESTINO = `vizinho?.querySelector("[data-acao='devolver']") ?? titulo`;
const TITULO = "titulo.tabIndex = -1; // aceita foco, fica fora da fila do Tab\n";
const EVITA = "    evento.preventDefault();\n";
const TROCA = "if (!ligados.delete(botao)) ligados.add(botao);";
const VALORES = "botoes.filter((b) => ligados.has(b)).map((b) => b.dataset.valor)";
const SOLTA = `for (const b of botoes) b.removeAttribute("tabindex");`;

export const proofs: LessonProofs = {
  "a-lista-que-veio-de-fora": {
    accept: [
      // `importNode`, esvaziar com texto vazio e acrescentar um por um.
      {
        answer: {
          js: `const desenhar = (lista, objetos) => {
  lista.textContent = "";
  const modelo = document.getElementById("modelo");
  for (const o of objetos) {
    const novo = document.importNode(modelo.content, true).firstElementChild;
    novo.setAttribute("data-id", o.id);
    const [nome, local] = novo.children;
    nome.append(o.nome);
    local.innerText = o.local;
    lista.append(novo);
  }
};
desenhar(document.querySelector("#lista"), objetos);`,
        },
      },
      // Quem esvazia com `innerHTML` e escapa o texto à mão também não deixa nada virar elemento.
      {
        answer: {
          js: `const limpo = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function desenhar(lista, objetos) {
  lista.innerHTML = "";
  for (const o of objetos) {
    const li = document.querySelector("#modelo").content.cloneNode(true).querySelector("li");
    li.dataset.id = o.id;
    li.querySelector(".nome").innerHTML = limpo(o.nome);
    li.querySelector(".local").innerHTML = limpo(o.local);
    lista.appendChild(li);
  }
}
desenhar(document.querySelector("#lista"), objetos);`,
        },
      },
    ],
    reject: [
      {
        why: "o nome continua virando elemento",
        swap: [[NOME, `copia.querySelector(".nome").innerHTML = nome;`]],
      },
      {
        why: "o local continua virando elemento",
        swap: [
          [
            `copia.querySelector(".local").textContent = local;`,
            `copia.querySelector(".local").innerHTML = local;`,
          ],
        ],
      },
      {
        why: "apaga as etiquetas em vez de mostrar o que foi escrito",
        swap: [[NOME, NOME.replace("= nome", `= nome.replace(/<[^>]*>/g, "")`)]],
      },
      { why: "a lista nova se soma à antiga", swap: [[LISTA, "lista.append(...itens);"]] },
      {
        why: "não usa o molde",
        answer: {
          js: `function desenhar(lista, objetos) {
  lista.replaceChildren(...objetos.map(({ id, nome, local }) => {
    const li = document.createElement("li");
    li.className = "objeto";
    li.dataset.id = id;
    li.innerHTML = '<span class="nome"></span><span class="local"></span><button type="button" data-acao="devolver">Devolver</button>';
    li.querySelector(".nome").textContent = nome;
    li.querySelector(".local").textContent = local;
    return li;
  }));
}
desenhar(document.querySelector("#lista"), objetos);`,
        },
      },
      {
        why: "esquece o `data-id`",
        swap: [[`    copia.querySelector(".objeto").dataset.id = id;\n`, ""]],
      },
      {
        why: "esquece o local",
        swap: [[`    copia.querySelector(".local").textContent = local;\n`, ""]],
      },
      {
        why: "copia só o molde, sem os filhos",
        swap: [["cloneNode(true)", "firstElementChild.cloneNode()"]],
      },
    ],
  },
  "quem-ouve-primeiro": {
    accept: [{ answer: "captura BUTTON UL\nbotão BUTTON BUTTON\nlista BUTTON UL" }],
    reject: [
      {
        why: "segue a ordem do código",
        answer: "lista BUTTON UL\nbotão BUTTON BUTTON\ncaptura BUTTON UL",
      },
      {
        why: "confunde alvo com quem ouve",
        answer: "captura UL UL\nbotão BUTTON BUTTON\nlista UL UL",
      },
    ],
  },
  "a-lista-que-cresce": {
    accept: [
      // Ouvinte no documento, `matches` e saída pelo lado positivo.
      {
        answer: {
          js: `document.addEventListener("click", ({ target }) => {
  if (target.matches("[data-acao=devolver], [data-acao=devolver] *")) {
    target.closest("li").remove();
    contar();
  }
});`,
        },
      },
      {
        answer: {
          js: `document.getElementById("lista").onclick = function (e) {
  const b = e.target.closest("button");
  if (b && b.dataset.acao === "devolver") {
    this.removeChild(b.parentElement);
    contar();
  }
};`,
        },
      },
    ],
    reject: [
      {
        why: "os que chegam depois não respondem",
        answer: {
          js: `document.querySelectorAll("[data-acao='devolver']").forEach((b) =>
  b.addEventListener("click", () => {
    b.closest(".objeto").remove();
    contar();
  }));`,
        },
      },
      {
        why: "o clique no desenho não vale",
        swap: [[SOBE, `evento.target.dataset.acao === "devolver" ? evento.target : null`]],
      },
      { why: "qualquer botão devolve", swap: [[SOBE, `evento.target.closest("button")`]] },
      { why: "clicar no nome devolve", swap: [[SOBE, `evento.target.closest(".objeto")`]] },
      { why: "o total fica velho", swap: [[`${TIRA}\n  contar();`, TIRA]] },
      {
        why: "conta antes de tirar",
        swap: [[`${TIRA}\n  contar();`, `contar();\n  ${TIRA}`]],
      },
    ],
  },
  "a-neide-nao-se-perde": {
    accept: [
      // Pela posição na lista, com `Math.min`.
      {
        answer: {
          js: `const lista = document.querySelector("#lista");
lista.addEventListener("click", (e) => {
  const b = e.target.closest("[data-acao='devolver']");
  if (!b) return;
  const onde = [...lista.children].indexOf(b.closest("li"));
  b.closest("li").remove();
  contar();
  const resto = lista.querySelectorAll("[data-acao='devolver']");
  if (resto.length > 0) resto[Math.min(onde, resto.length - 1)].focus();
  else {
    const h1 = document.querySelector("h1");
    h1.setAttribute("tabindex", "-1");
    h1.focus();
  }
});`,
        },
      },
      // Espera o próximo quadro para pôr o foco.
      { swap: [["destino.focus();", "requestAnimationFrame(() => destino.focus());"]] },
    ],
    reject: [
      { why: "o foco continua solto", swap: [["  destino.focus();\n", ""]] },
      { why: "o último não tem para onde ir", swap: [[VIZINHO, "objeto.nextElementSibling"]] },
      {
        why: "vai sempre ao anterior",
        swap: [[VIZINHO, "objeto.previousElementSibling ?? objeto.nextElementSibling"]],
      },
      {
        why: "vai sempre ao primeiro da lista",
        swap: [[VIZINHO, "lista.querySelector('.objeto:not(:has(:focus))')"]],
      },
      {
        why: "o foco vai para `Ficha`",
        swap: [[DESTINO, `vizinho?.querySelector("button") ?? titulo`]],
      },
      { why: "o título não aceita foco", swap: [[TITULO, ""]] },
      {
        why: "o título entrou na fila do Tab",
        swap: [["titulo.tabIndex = -1", "titulo.tabIndex = 0"]],
      },
    ],
  },
  "a-ficha-do-objeto": {
    accept: [
      { answer: ["titulo-da-ficha", "dialog", "autofocus", "cancel", "preventDefault"] },
      { answer: ["titulo-da-ficha", "dialog", 'autofocus=""', "cancel", "preventDefault"] },
    ],
    reject: [
      {
        why: "a janela aponta para si mesma",
        answer: ["ficha", "dialog", "autofocus", "cancel", "preventDefault"],
      },
      {
        why: "o formulário recarrega a página",
        answer: ["titulo-da-ficha", "post", "autofocus", "cancel", "preventDefault"],
      },
      {
        why: "`close` avisa tarde demais",
        answer: ["titulo-da-ficha", "dialog", "autofocus", "close", "preventDefault"],
      },
      {
        why: "esconder o evento não segura a janela",
        answer: ["titulo-da-ficha", "dialog", "autofocus", "cancel", "stopPropagation"],
      },
    ],
  },
  "tres-vigias": {
    accept: [
      {
        answer: [
          "IntersectionObserver",
          "isIntersecting",
          "ResizeObserver",
          "MutationObserver",
          "disconnect",
        ],
      },
    ],
    reject: [
      {
        why: "troca tamanho por árvore",
        answer: [
          "IntersectionObserver",
          "isIntersecting",
          "MutationObserver",
          "ResizeObserver",
          "disconnect",
        ],
      },
      {
        why: "`unobserve` pede o elemento",
        answer: [
          "IntersectionObserver",
          "isIntersecting",
          "ResizeObserver",
          "MutationObserver",
          "unobserve",
        ],
      },
    ],
  },
  "o-filtro-de-setas": {
    accept: [
      // Um ouvinte por botão, estado lido dos atributos e `switch` nas teclas.
      {
        answer: {
          js: `const criarFiltro = (raiz) => {
  const lista = Array.from(raiz.getElementsByTagName("button"));
  const desfazer = [];
  const ouvir = (el, tipo, fn) => {
    el.addEventListener(tipo, fn);
    desfazer.push(() => el.removeEventListener(tipo, fn));
  };
  const irPara = (i) => {
    lista.forEach((b, n) => b.setAttribute("tabindex", n === i ? "0" : "-1"));
    lista[i].focus();
  };
  lista.forEach((botao, i) => {
    botao.setAttribute("tabindex", i ? "-1" : "0");
    ouvir(botao, "keydown", (e) => {
      const n = lista.length;
      switch (e.key) {
        case "ArrowRight": irPara((i + 1) % n); break;
        case "ArrowLeft": irPara((i + n - 1) % n); break;
        case "Home": irPara(0); break;
        case "End": irPara(n - 1); break;
        default: return;
      }
      e.preventDefault();
    });
    ouvir(botao, "click", () => {
      const era = botao.getAttribute("aria-pressed") === "true";
      botao.setAttribute("aria-pressed", era ? "false" : "true");
      const valores = [...raiz.querySelectorAll("[aria-pressed=true]")].map((b) => b.getAttribute("data-valor"));
      raiz.dispatchEvent(new CustomEvent("filtro", { detail: { valores }, bubbles: true }));
    });
  });
  return {
    destroy: () => {
      desfazer.forEach((f) => f());
      lista.forEach((b) => (b.tabIndex = 0));
    },
  };
};`,
        },
      },
      // Uma classe, com ouvinte no documento filtrado pela raiz.
      {
        answer: {
          js: `class Filtro {
  #c = new AbortController();
  constructor(raiz) {
    this.raiz = raiz;
    this.mover(this.botoes[0]);
    const o = { signal: this.#c.signal };
    document.addEventListener("keydown", (e) => {
      if (!raiz.contains(e.target)) return;
      const b = this.botoes;
      const i = b.indexOf(e.target);
      const mapa = { ArrowRight: b[i + 1] ?? b[0], ArrowLeft: b[i - 1] ?? b.at(-1), Home: b[0], End: b.at(-1) };
      if (!(e.key in mapa)) return;
      e.preventDefault();
      this.mover(mapa[e.key]);
      mapa[e.key].focus();
    }, o);
    raiz.addEventListener("click", (e) => {
      const b = e.target.closest("[data-valor]");
      if (!b) return;
      b.ariaPressed = b.ariaPressed === "true" ? "false" : "true";
      this.mover(b);
      const valores = this.botoes.filter((x) => x.ariaPressed === "true").map((x) => x.dataset.valor);
      raiz.dispatchEvent(new CustomEvent("filtro", { bubbles: true, detail: { valores } }));
    }, o);
  }
  get botoes() {
    return [...this.raiz.querySelectorAll("button")];
  }
  mover(vez) {
    this.botoes.forEach((b) => { b.tabIndex = b === vez ? 0 : -1; });
  }
  destroy() {
    this.#c.abort();
    this.botoes.forEach((b) => b.removeAttribute("tabindex"));
  }
}
function criarFiltro(raiz) {
  return new Filtro(raiz);
}`,
        },
      },
    ],
    reject: [
      {
        why: "procura os botões na página inteira",
        swap: [[`raiz.querySelectorAll("button")`, `document.querySelectorAll(".filtro button")`]],
      },
      { why: "todos continuam na fila do Tab", swap: [["b === vez ? 0 : -1", "0"]] },
      {
        why: "o `tabindex` não anda com o foco",
        swap: [
          [
            "vez = botoes.at(destino);\n    desenhar();\n    vez.focus();",
            "botoes.at(destino).focus();",
          ],
        ],
      },
      {
        why: "para na ponta",
        swap: [["(atual + 1) % botoes.length", "Math.min(atual + 1, botoes.length - 1)"]],
      },
      { why: "sem `Home` e `End`", swap: [["      Home: 0,\n      End: -1,\n", ""]] },
      { why: "a seta rola a página", swap: [[EVITA, ""]] },
      {
        why: "segura todas as teclas, até o Tab",
        swap: [
          [EVITA, ""],
          ["    const atual = botoes", "    evento.preventDefault();\n    const atual = botoes"],
        ],
      },
      {
        why: "a seta já marca",
        swap: [["    vez.focus();", "    vez.focus();\n    vez.click();"]],
      },
      {
        why: "a seta dispara o evento sem mudança",
        swap: [
          [
            "    vez.focus();",
            `    vez.focus();\n    raiz.dispatchEvent(new CustomEvent("filtro", { bubbles: true, detail: { valores: [] } }));`,
          ],
        ],
      },
      { why: "só liga, não desliga", swap: [[TROCA, "ligados.add(botao);"]] },
      {
        why: "um ligado apaga os outros",
        swap: [[TROCA, "ligados.clear();\n    ligados.add(botao);"]],
      },
      {
        why: "esquece o que veio ligado no HTML",
        swap: [["new Set(botoes.filter(ligado))", "new Set()"]],
      },
      {
        why: "valores na ordem dos cliques",
        swap: [[VALORES, "[...ligados].map((b) => b.dataset.valor)"]],
      },
      { why: "manda só o último", swap: [[VALORES, "[botao.dataset.valor]"]] },
      { why: "o evento não sobe", swap: [["bubbles: true, ", ""]] },
      { why: "o evento nasce no botão", swap: [["raiz.dispatchEvent", "botao.dispatchEvent"]] },
      { why: "`destroy` não desliga", swap: [["      ouvintes.abort();\n", ""]] },
      { why: "`destroy` deixa botões fora do Tab", swap: [[SOLTA, ""]] },
      {
        why: "Enter liga e desliga na mesma hora",
        swap: [
          [
            "    if (destino === undefined) return;",
            `    if (evento.key === "Enter") evento.target.click();\n    if (destino === undefined) return;`,
          ],
        ],
      },
      {
        why: "`destroy` desliga os dois grupos",
        swap: [
          [
            "function criarFiltro(raiz) {",
            "const ouvintes = new AbortController();\nfunction criarFiltro(raiz) {",
          ],
          ["  const ouvintes = new AbortController();\n", ""],
        ],
      },
    ],
  },
};
