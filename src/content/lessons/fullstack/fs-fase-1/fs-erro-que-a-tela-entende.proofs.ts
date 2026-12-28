import type { LessonProofs } from "../../proofs";

/** Corpo mínimo para trocar só a função e manter classe, catálogo e registro do exercício. */
const BASE = `class ErroEsperado extends Error { constructor(codigo, campos = {}) { super(codigo); this.codigo = codigo; this.campos = campos; } }
const CATALOGO = {
  "horario-ocupado": { status: 409, title: "Ocupado. Escolha outro." },
  "dado-invalido": { status: 422, title: "Confira os campos." },
  "sem-permissao": { status: 403, title: "Só quem reservou pode cancelar." },
};
const registro = [];
`;

const ENVIO = `const form = document.querySelector("#nova");
const geral = document.querySelector("#geral");
function limpar() {
  geral.textContent = "";
  for (const p of form.querySelectorAll(".erro")) p.textContent = "";
  for (const campo of form.querySelectorAll("input")) campo.removeAttribute("aria-invalid");
}
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(form));
  const { status, corpo } = await pedirReserva(dados);
  limpar();
  if (status === 201) geral.textContent = "Reserva feita";
  else mostrarRecusa(corpo);
});
`;

export const proofs: LessonProofs = {
  "tres-jeitos-de-reagir": {
    accept: [{ answer: "nada sugere sugere\nnada sugere nada" }],
    reject: [
      { why: "acha que a frase ainda bate", answer: "sugere sugere sugere\nnada sugere nada" },
      { why: "acha que o status separa os dois", answer: "nada sugere sugere\nnada nada nada" },
    ],
  },
  "por-aqui-passa-todo-erro": {
    accept: [
      {
        answer: `${BASE}function responderErro(erro, idDoPedido) {
  const doCatalogo = erro instanceof ErroEsperado ? Object.entries(CATALOGO).find(([c]) => c === erro.codigo) : undefined;
  let corpo;
  if (doCatalogo) corpo = { ...doCatalogo[1], codigo: erro.codigo, campos: erro.campos, pedido: idDoPedido };
  else {
    registro.push({ pedido: idDoPedido, detalhe: erro && erro.message ? erro.message : String(erro) });
    corpo = { status: 500, title: "Tente mais tarde.", codigo: "erro-interno", campos: {}, pedido: idDoPedido };
  }
  return { status: corpo.status, corpo };
}`,
      },
      {
        answer: `${BASE}const responderErro = (erro, pedido) => {
  const esperado = erro instanceof ErroEsperado && Object.keys(CATALOGO).includes(erro.codigo);
  if (!esperado) registro.push({ pedido, detalhe: erro instanceof Error ? erro.stack + erro.message : \`\${erro}\` });
  const { status, title } = esperado ? CATALOGO[erro.codigo] : { status: 500, title: "Não deu agora." };
  return { status, corpo: { status, title, codigo: esperado ? erro.codigo : "erro-interno", campos: esperado ? erro.campos : {}, pedido } };
};`,
      },
    ],
    reject: [
      {
        why: "mostra a mensagem original",
        swap: [
          [
            'title: "Não deu para concluir agora. Tente de novo em alguns minutos."',
            "title: String(erro?.message)",
          ],
        ],
      },
      {
        why: "esconde e não registra",
        swap: [
          [
            "  registro.push({ pedido: idDoPedido, detalhe: String(erro?.message ?? erro) });\n",
            "",
          ],
        ],
      },
      {
        why: "registra sem o número",
        swap: [["registro.push({ pedido: idDoPedido, detalhe", "registro.push({ detalhe"]],
      },
      {
        why: "aceita qualquer erro com um código igual",
        swap: [["erro instanceof ErroEsperado &&", "erro?.codigo &&"]],
      },
      {
        why: "código inventado quebra a função",
        swap: [[" && Object.hasOwn(CATALOGO, erro.codigo)", ""]],
      },
      {
        why: "código herdado passa por catálogo",
        swap: [["Object.hasOwn(CATALOGO, erro.codigo)", "CATALOGO[erro.codigo]"]],
      },
      { why: "cai com nulo", swap: [["String(erro?.message ?? erro)", "erro.message"]] },
      {
        why: "esquece os campos",
        swap: [["campos: erro.campos, pedido", "campos: {}, pedido"]],
      },
    ],
  },
  "conte-menos": {
    accept: [{ answer: ["6", "7", "14", "15", "20"] }],
    reject: [
      { why: "não vê o vazamento na frase", answer: ["6", "7", "14", "15"] },
      { why: "acusa o número do pedido", answer: ["6", "7", "14", "15", "16", "20"] },
    ],
  },
  "a-maquina-2-parou": {
    accept: [
      { answer: "A lavadora 2 quebrou hoje. Use a máquina 1 ou a máquina 3." },
      { answer: "Esta máquina não está funcionando. Por favor, selecione outra ou volte amanhã." },
      { answer: "Máquina 2 fora de serviço. As demais estão livres para reserva." },
      { answer: "A 2 está em manutenção e volta amanhã; enquanto isso, a 1 e a 3 atendem." },
      { answer: "A máquina 2 parou de funcionar e o reparo sai amanhã. Que tal reservar a 3?" },
      { answer: "A máquina 2 quebrou hoje cedo. Escolha a primeira ou a terceira." },
      { answer: "A máquina 2 está avariada. Escolha qualquer máquina livre." },
      { answer: "A máquina 2 não liga desde cedo. Por enquanto, use a 1 ou a 3." },
    ],
    reject: [
      {
        why: "não diz o que fazer",
        answer: "A máquina 2 está quebrada, sentimos muito pelo transtorno.",
      },
      {
        why: "conta a causa com `uma`, e não aponta saída",
        answer: "A máquina 2 está parada por causa de uma peça quebrada. Sentimos muito.",
      },
      {
        why: "`depois` conta quando quebrou, e não o que fazer",
        answer: "A máquina 2 quebrou hoje cedo, logo depois da lavagem da Célia.",
      },
      {
        why: "`outro` fala de um morador, e não de uma saída",
        answer: "A máquina 2 quebrou por causa de outro morador. Lamentamos.",
      },
      {
        why: "não diz o que houve",
        answer: "Não foi possível reservar. Por favor, escolha outra opção.",
      },
      {
        why: "fala de código",
        answer: "Status 409: a máquina 2 está em conserto. Escolha a 1 ou a 3.",
      },
      {
        why: "conta a história toda",
        answer:
          "A máquina 2 quebrou hoje cedo, por volta das nove, quando a correia arrebentou no meio de uma lavagem, e o técnico só consegue vir amanhã depois do almoço, então escolha a 1 ou a 3 para hoje.",
      },
    ],
  },
  "a-segunda-reserva-da-lista": {
    accept: [{ answer: ["409", "codigo", "horarios.1.inicio", "pedido"] }],
    reject: [
      { why: "conta a partir do um", answer: ["409", "codigo", "horarios.2.inicio", "pedido"] },
      {
        why: "trata ocupado como formato ruim",
        answer: ["422", "codigo", "horarios.1.inicio", "pedido"],
      },
    ],
  },
  "a-tela-que-ouve": {
    accept: [
      {
        answer: {
          js: `${ENVIO}
function mostrarRecusa({ title, campos }) {
  geral.textContent = title;
  let primeiro = null;
  for (const entrada of form.querySelectorAll("input")) {
    const frase = campos[entrada.name];
    if (!frase) continue;
    entrada.setAttribute("aria-invalid", "true");
    document.querySelector("#erro-" + entrada.name).textContent = frase;
    primeiro = primeiro ?? entrada;
  }
  for (const chave of Object.keys(campos)) {
    if (!form.querySelector('[name="' + chave + '"]')) geral.textContent += " " + campos[chave];
  }
  if (primeiro) primeiro.focus();
}
`,
        },
      },
    ],
    reject: [
      {
        why: "só mostra a frase geral",
        answer: {
          js: `${ENVIO}\nfunction mostrarRecusa(corpo) { geral.textContent = corpo.title; }\n`,
        },
      },
      {
        why: "foca o último da lista do servidor",
        answer: {
          js: `${ENVIO}
function mostrarRecusa(corpo) {
  const sobra = [];
  for (const [campo, frase] of Object.entries(corpo.campos)) {
    const p = document.getElementById("erro-" + campo);
    if (!p) { sobra.push(frase); continue; }
    p.textContent = frase;
    const e = document.getElementById(campo);
    e.setAttribute("aria-invalid", "true");
    if (document.activeElement.tagName !== "INPUT") e.focus();
  }
  geral.textContent = [corpo.title, ...sobra].join(" ");
}
`,
        },
      },
      {
        why: "cai com a chave desconhecida",
        answer: {
          js: `${ENVIO}
function mostrarRecusa(corpo) {
  geral.textContent = corpo.title;
  for (const [campo, frase] of Object.entries(corpo.campos)) {
    document.getElementById("erro-" + campo).textContent = frase;
    document.getElementById(campo).setAttribute("aria-invalid", "true");
  }
  form.querySelector("[aria-invalid]")?.focus();
}
`,
        },
      },
      {
        why: "esconde a chave desconhecida",
        answer: {
          js: `${ENVIO}
function mostrarRecusa(corpo) {
  geral.textContent = corpo.title;
  for (const [campo, frase] of Object.entries(corpo.campos)) {
    const p = document.getElementById("erro-" + campo);
    if (!p) continue;
    p.textContent = frase;
    document.getElementById(campo).setAttribute("aria-invalid", "true");
  }
  form.querySelector("[aria-invalid]")?.focus();
}
`,
        },
      },
      {
        why: "marca todos os campos",
        answer: {
          js: `${ENVIO}
function mostrarRecusa(corpo) {
  const sobra = [];
  for (const e of form.querySelectorAll("input")) e.setAttribute("aria-invalid", "true");
  for (const [campo, frase] of Object.entries(corpo.campos)) {
    const p = document.getElementById("erro-" + campo);
    if (p) p.textContent = frase; else sobra.push(frase);
  }
  geral.textContent = [corpo.title, ...sobra].join(" ");
  form.querySelector("input").focus();
}
`,
        },
      },
    ],
  },
};
