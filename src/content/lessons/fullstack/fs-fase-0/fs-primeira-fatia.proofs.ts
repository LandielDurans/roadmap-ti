import type { LessonProofs } from "../../proofs";

const AVISO = `  aviso.textContent = "Reserva feita";
`;
const SEGURA = `  evento.preventDefault();
`;
const FIM = `    form.reset();
    await carregar();`;

export const proofs: LessonProofs = {
  "o-formulario-que-fala": {
    accept: [
      {
        // `onsubmit`, `then` e o objeto montado à mão.
        answer: {
          js: `document.getElementById("nova").onsubmit = function (e) {
  e.preventDefault();
  const corpo = { apto: this.elements.apto.value, inicio: this.elements.inicio.value, fim: this.elements.fim.value };
  fetch("/reservas", { method: "POST", body: JSON.stringify(corpo) }).then(() => {
    document.getElementById("aviso").innerText = "Reserva feita!";
  });
};`,
        },
      },
      {
        answer: {
          js: `const f = document.querySelector("form");
async function enviar(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const r = await fetch("/reservas", { method: "POST", body: JSON.stringify({ apto: fd.get("apto"), inicio: fd.get("inicio"), fim: fd.get("fim") }) });
  if (r.ok) document.querySelector("#aviso").append("Reserva feita");
}
f.addEventListener("submit", enviar);`,
        },
      },
      {
        // `post` em minúsculas, que o navegador aceita, e um aviso de andamento.
        answer: {
          js: `document.querySelector("#nova").addEventListener("submit", async (e) => {
  e.preventDefault();
  document.querySelector("#aviso").textContent = "Enviando...";
  const dados = Object.fromEntries(new FormData(e.target));
  await fetch("/reservas", { method: "post", body: JSON.stringify(dados) });
  document.querySelector("#aviso").textContent = "Reserva feita";
});`,
        },
      },
    ],
    reject: [
      { why: "não segura o envio de fábrica", swap: [[SEGURA, ""]] },
      {
        why: "segura tarde, depois do `await`",
        swap: [
          [SEGURA, ""],
          [AVISO, AVISO + SEGURA],
        ],
      },
      { why: "avisa antes da resposta", swap: [["await fetch", "fetch"]] },
      { why: "manda o objeto sem virar JSON", swap: [["JSON.stringify(dados)", "dados"]] },
      {
        why: "esquece a hora em que acaba",
        swap: [
          ["JSON.stringify(dados)", "JSON.stringify({ apto: dados.apto, inicio: dados.inicio })"],
        ],
      },
      { why: "não diz o método", swap: [[`    method: "POST",\n`, ""]] },
      {
        why: "ouve o clique do botão, e não o envio",
        swap: [
          [
            `form.addEventListener("submit"`,
            `form.querySelector("button").addEventListener("click"`,
          ],
        ],
      },
      {
        why: "endereço preso ao computador",
        swap: [['await fetch("/reservas"', 'await fetch("http://localhost:3000/reservas"']],
      },
    ],
  },
  "recusado-ou-perdido": {
    accept: [{ answer: "409\nrecusada\nnão se sabe" }],
    reject: [
      { why: "acha que a recusa cai no catch", answer: "409\nnão se sabe\nnão se sabe" },
      {
        why: "acha que o segundo caso mostra um código",
        answer: "409\nrecusada\n409\nnão se sabe",
      },
    ],
  },
  "mostre-o-que-esta-gravado": {
    accept: [
      {
        // Laço com append, depois de esvaziar, e outra forma de escrever.
        answer: {
          js: `async function mostrar() {
  const r = await fetch("/reservas");
  const dados = await r.json();
  const ul = document.querySelector("#lista");
  ul.innerHTML = "";
  for (const d of dados) {
    const li = document.createElement("li");
    li.append("Apartamento ", d.apto, " às ", d.inicio);
    ul.append(li);
  }
}
document.querySelector("#atualizar").onclick = mostrar;
mostrar();`,
        },
      },
      {
        // Duas partes dentro de cada item.
        answer: {
          js: `const ul = document.querySelector("#lista");
const desenhar = (rs) => ul.replaceChildren(...rs.map((r) => {
  const li = document.createElement("li");
  const hora = document.createElement("strong");
  hora.textContent = r.inicio;
  const quem = document.createElement("span");
  quem.textContent = " " + r.apto;
  li.append(hora, quem);
  return li;
}));
const buscar = () => fetch("/reservas").then((r) => r.json()).then(desenhar);
document.querySelector("#atualizar").addEventListener("click", () => buscar());
buscar();`,
        },
      },
    ],
    reject: [
      { why: "só carrega quando clicam", swap: [["carregar);\ncarregar();", "carregar);"]] },
      {
        why: "o botão não faz nada",
        swap: [[`document.querySelector("#atualizar").addEventListener("click", carregar);\n`, ""]],
      },
      { why: "acrescenta sem limpar", swap: [["replaceChildren", "append"]] },
      { why: "trata o texto como página", swap: [["item.textContent", "item.innerHTML"]] },
      { why: "esquece de esperar o corpo", swap: [["await resposta.json()", "resposta.json()"]] },
      { why: "mostra só a hora", swap: [[` + ", apto " + r.apto`, ""]] },
    ],
  },
  "a-lista-vazia-da-nair": {
    accept: [{ answer: ["2"] }],
    reject: [{ why: "o envio funciona no celular", answer: ["2", "8"] }],
  },
  "cinco-linhas-para-o-rui": {
    accept: [
      {
        answer:
          "Reservas da lavanderia: marque a hora da sua máquina.\n\nPrecisa de: Node.js versão 24 ou mais nova\nPara instalar: npm ci\nPara ligar: npm start\nDepois abra http://localhost:3000",
      },
      {
        answer:
          "# Lavanderia\n\nAgenda das duas máquinas do prédio, com horário e apartamento.\n\n- node >= 26\n- `npm ci`\n- `node --watch servidor.js`\n- http://localhost:8080/",
      },
      {
        answer:
          "Sistema em que os moradores reservam a lavadora. Feito com Node v26.\n1) baixe o projeto 2) rode npm ci 3) rode npm run iniciar 4) entre em 127.0.0.1:3000 pelo navegador",
      },
      {
        answer:
          "Os moradores marcam aqui a hora da máquina.\nUse a versão 26 do Node\nnpm ci\nnpm start\nhttp://127.0.0.1:3000/",
      },
    ],
    reject: [
      {
        why: "a porta 3000 perto de `node` não é a versão",
        answer:
          "Programa para reservar horário na lavanderia do prédio.\n- instalar: npm ci\n- ligar: node servidor.js, depois http://localhost:3000",
      },
      {
        why: "não diz a versão nem o endereço",
        answer:
          "Lavanderia do prédio, para reservar horário nas máquinas. Instale o Node, rode npm ci e depois npm run dev. Bom proveito a todos os vizinhos!",
      },
      {
        why: "instala sem seguir a trava e não diz como ligar",
        answer:
          "Página para reservar horário na lavanderia. Use o Node 26. Instale com npm install e abra http://localhost:3000 no seu navegador.",
      },
      {
        why: "só a lista de comandos, sem dizer o que é",
        answer:
          "Node 26\nnpm ci\nnpm run dev\nhttp://localhost:3000\nQualquer dúvida, pergunte no grupo ou abra uma tarefa no repositório.",
      },
    ],
  },
  "a-fatia-inteira": {
    accept: [
      {
        // Sem funções extras, com o aviso escrito num lugar só e a lista refeita por laço.
        answer: {
          js: `const $form = document.querySelector("#nova");
const dizer = (t) => { document.querySelector("#aviso").textContent = t; };
async function lista() {
  const rs = await (await fetch("/reservas")).json();
  const ul = document.querySelector("#lista");
  while (ul.firstChild) ul.firstChild.remove();
  for (const r of rs) {
    const li = document.createElement("li");
    li.innerText = \`\${r.apto} às \${r.inicio}\`;
    ul.appendChild(li);
  }
}
$form.addEventListener("submit", async (e) => {
  e.preventDefault();
  let r;
  try {
    r = await fetch("/reservas", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData($form))) });
  } catch (erro) {
    dizer("O servidor não respondeu.");
    return;
  }
  if (r.ok) {
    await lista();
    for (const campo of $form.querySelectorAll("input")) campo.value = "";
    dizer("Reserva feita às " + (await r.json()).inicio);
  } else {
    dizer("Não deu: " + (await r.json()).erro);
  }
});
lista();`,
        },
      },
      {
        // Aviso de andamento antes da resposta e botão travado.
        swap: [
          [
            `  const dados = Object.fromEntries(new FormData(form));
`,
            `  const dados = Object.fromEntries(new FormData(form));
  const botao = form.querySelector("button");
  botao.disabled = true;
  aviso.textContent = "Gravando...";
`,
          ],
          [
            `antes de tentar de novo.";
  }`,
            `antes de tentar de novo.";
  } finally {
    botao.disabled = false;
  }`,
          ],
        ],
      },
      // O navegador aceita o método em minúsculas.
      { swap: [[`method: "POST"`, `method: "post"`]] },
    ],
    reject: [
      {
        why: "festeja sem olhar o código da resposta",
        swap: [["if (!resposta.ok)", "if (false)"]],
      },
      {
        why: "põe na lista o que foi digitado",
        swap: [
          [
            FIM,
            `    form.reset();
    const item = document.createElement("li");
    item.textContent = dados.inicio + ", apto " + dados.apto;
    lista.append(item);`,
          ],
        ],
      },
      { why: "não busca a lista depois de gravar", swap: [[FIM, "    form.reset();"]] },
      { why: "não limpa os campos", swap: [[FIM, "    await carregar();"]] },
      {
        why: "limpa antes de saber a resposta",
        swap: [["\n  try {\n", "\n  form.reset();\n  try {\n"]],
      },
      {
        why: "frase inventada no lugar da do servidor",
        swap: [["recusa.erro", `"Não foi possível reservar"`]],
      },
      {
        why: "a leitura não espera a gravação",
        answer: {
          js: `const form = document.querySelector("#nova"), aviso = document.querySelector("#aviso"), lista = document.querySelector("#lista");
async function carregar() {
  const rs = await (await fetch("/reservas")).json();
  lista.replaceChildren(...rs.map((r) => { const li = document.createElement("li"); li.textContent = r.inicio + " " + r.apto; return li; }));
}
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const pedido = fetch("/reservas", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    await carregar();
    const r = await pedido;
    if (!r.ok) { aviso.textContent = (await r.json()).erro; return; }
    aviso.textContent = "Reserva feita";
    form.reset();
  } catch { aviso.textContent = "sem resposta"; }
});
carregar();`,
        },
      },
      {
        why: "sem rede para a queda do servidor",
        answer: {
          js: `const form = document.querySelector("#nova"), aviso = document.querySelector("#aviso"), lista = document.querySelector("#lista");
async function carregar() {
  const rs = await (await fetch("/reservas")).json();
  lista.replaceChildren(...rs.map((r) => { const li = document.createElement("li"); li.textContent = r.inicio + " " + r.apto; return li; }));
}
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const r = await fetch("/reservas", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
  if (!r.ok) { aviso.textContent = (await r.json()).erro; return; }
  aviso.textContent = "Reserva feita";
  form.reset();
  await carregar();
});
carregar();`,
        },
      },
      { why: "trata o texto como página", swap: [["item.textContent", "item.innerHTML"]] },
      { why: "não segura o envio de fábrica", swap: [[SEGURA, ""]] },
      { why: "a lista não aparece ao abrir", swap: [["\n\ncarregar();\n", "\n"]] },
    ],
  },
};
