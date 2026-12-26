import type { Lesson } from "@/domain/lesson";

const VASO =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><path fill='mediumvioletred' d='M28 8h24l-4 12c14 8 20 20 16 34-2 9-8 16-14 16H30c-6 0-12-7-14-16-4-14 2-26 16-34z'/><path fill='none' stroke='pink' stroke-width='4' d='M17 40q6-6 11.5 0t11.5 0 11.5 0 11.5 0M17 52q6-6 11.5 0t11.5 0 11.5 0 11.5 0'/></svg>";

const CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #500724;
  background: #fce7f3;
}
.ficha {
  max-width: 26rem;
  margin-inline: auto;
  padding: 2rem;
  border-radius: 1.5rem;
  background: #fff;
  box-shadow: 0 12px 32px rgb(80 7 36 / 0.12);
}
.ficha::before {
  content: "";
  display: block;
  width: 5rem;
  height: 5rem;
  background: url("${VASO}") center / contain no-repeat;
}
h1 {
  margin: 0.5rem 0 0;
  line-height: 1.1;
}
form {
  display: grid;
  gap: 1.25rem;
  margin-top: 1.5rem;
}
.campo,
fieldset {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  border: 0;
}
label,
legend {
  padding: 0;
  font-weight: 700;
}
[hidden] {
  display: none;
}
input:not([type="radio"]) {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #9d174d;
  border-radius: 0.75rem;
  font: inherit;
  color: inherit;
  background: #fff;
}
.dica,
.erro {
  margin: 0;
}
.erro {
  font-weight: 700;
  color: #b91c1c;
}
.erro:empty {
  display: none;
}
[aria-invalid="true"] {
  outline: 2px solid #b91c1c;
}
button {
  padding: 0.9rem 1.25rem;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  color: #fff;
  background: #9d174d;
}
button:disabled {
  background: #6b7280;
}
:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
`;

const CAMPOS_INICIO = `<main class="ficha">
  <h1>Oficina de torno</h1>
  <form>
    <input name="nome" placeholder="Nome">
    <input name="email" placeholder="E-mail">
    <input name="celular" type="number" placeholder="Celular">
    <input name="cpf" type="number" placeholder="CPF">

    <b>Turma</b>
    <div><input type="radio" name="turma" value="manha"> Manhã</div>
    <div><input type="radio" name="turma" value="noite"> Noite</div>

    <button>Reservar minha vaga</button>
  </form>
</main>
`;
const CAMPOS_FIM = `<main class="ficha">
  <h1>Oficina de torno</h1>
  <form>
    <div class="campo">
      <label for="nome">Nome</label>
      <input id="nome" name="nome" autocomplete="name">
    </div>
    <div class="campo">
      <label for="email">E-mail</label>
      <input id="email" name="email" type="email" autocomplete="email">
    </div>
    <div class="campo">
      <label for="celular">Celular</label>
      <input id="celular" name="celular" type="tel" autocomplete="tel">
    </div>
    <div class="campo">
      <label for="cpf">CPF</label>
      <input id="cpf" name="cpf" type="text" inputmode="numeric">
    </div>

    <fieldset>
      <legend>Turma</legend>
      <label><input type="radio" name="turma" value="manha"> Manhã</label>
      <label><input type="radio" name="turma" value="noite"> Noite</label>
    </fieldset>

    <button>Reservar minha vaga</button>
  </form>
</main>
`;

const ficha = (ligaNome: string, ligaCpf: string, fim: string) => `<main class="ficha">
  <h1>Oficina de torno</h1>
  <form id="inscricao" novalidate>
    <div class="campo">
      <label for="nome">Nome</label>
      <input id="nome" name="nome" autocomplete="name"${ligaNome}>
      <p class="erro" id="erro-nome"></p>
    </div>
    <div class="campo">
      <label for="cpf">CPF</label>
      <p class="dica" id="dica-cpf">Para a nota. Pode colar com pontos.</p>
      <input id="cpf" name="cpf" inputmode="numeric" aria-describedby="${ligaCpf}">
      <p class="erro" id="erro-cpf"></p>
    </div>
    <button id="reservar">Reservar minha vaga</button>
  </form>${fim}
</main>
`;

const ERRO_JS_INICIO = `const form = document.querySelector("#inscricao");
const campos = [form.elements.nome, form.elements.cpf];

// Cada regra devolve a mensagem, ou "" quando a resposta serve.
const regras = {
  nome: (valor) => (valor.trim() ? "" : "Campo inválido"),
  cpf: (valor) => (valor.replace(/\\D/g, "").length === 11 ? "" : "Campo inválido"),
};

function conferir(campo) {
  const mensagem = regras[campo.id](campo.value);
  document.querySelector("#erro-" + campo.id).textContent = mensagem;
  // Falta: contar ao campo se ele tem erro.
  return mensagem === "";
}

form.addEventListener("input", (evento) => conferir(evento.target));

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const comErro = campos.filter((campo) => !conferir(campo));
  // Falta: levar o foco ao primeiro campo com erro.
  if (comErro.length === 0) form.querySelector("button").textContent = "Tudo certo";
});
`;
const ERRO_JS_FIM = `const form = document.querySelector("#inscricao");
const campos = [form.elements.nome, form.elements.cpf];

// Cada regra devolve a mensagem, ou "" quando a resposta serve.
const regras = {
  nome: (valor) => (valor.trim() ? "" : "Escreva o nome que vai no crachá."),
  cpf: (valor) =>
    valor.replace(/\\D/g, "").length === 11 ? "" : "O CPF tem 11 números. Confira se falta algum.",
};

function conferir(campo) {
  const mensagem = regras[campo.id](campo.value);
  document.querySelector("#erro-" + campo.id).textContent = mensagem;
  campo.setAttribute("aria-invalid", mensagem ? "true" : "false");
  return mensagem === "";
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const comErro = campos.filter((campo) => !conferir(campo));
  comErro[0]?.focus();
  if (comErro.length === 0) form.querySelector("button").textContent = "Tudo certo";
});
`;

const FINAL_CSS = `${CSS}#aviso {
  margin: 1rem 0 0;
}
#aviso:not(:empty) {
  padding: 1rem;
  border-inline-start: 6px solid #9d174d;
  border-radius: 0.5rem;
  background: #fdf2f8;
}
`;
const SERVIDOR = `// Servidor de mentira: a primeira tentativa cai, a segunda chega. Não mexa.
let tentativas = 0;
function enviar(dados) {
  tentativas += 1;
  const caiu = tentativas === 1;
  return new Promise((chegou, falhou) => {
    setTimeout(() => (caiu ? falhou(new Error("sem rede")) : chegou(dados)), 900);
  });
}

// Pronta: põe a mensagem junto do campo. Com "", tira o erro.
function mostrarErro(campo, mensagem) {
  document.querySelector("#erro-" + campo.id).textContent = mensagem;
  campo.setAttribute("aria-invalid", mensagem ? "true" : "false");
}

const form = document.querySelector("#inscricao");
const nome = document.querySelector("#nome");
const cpf = document.querySelector("#cpf");
const botao = document.querySelector("#reservar");
const aviso = document.querySelector("#aviso");
`;
const FINAL_JS_INICIO = `${SERVIDOR}
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const numeros = cpf.value;
  if (numeros.length !== 11) {
    mostrarErro(cpf, "O CPF tem 11 números. Confira se falta algum.");
    cpf.focus();
    return;
  }

  const dados = { nome: nome.value, cpf: numeros };
  form.reset();
  await enviar(dados);
  aviso.textContent = "Vaga guardada. Até sábado, às 9h.";
});
`;
const FINAL_JS_FIM = `${SERVIDOR}
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const numeros = cpf.value.replace(/\\D/g, "");
  if (numeros.length !== 11) {
    mostrarErro(cpf, "O CPF tem 11 números. Confira se falta algum.");
    cpf.focus();
    return;
  }
  mostrarErro(cpf, "");

  botao.disabled = true;
  botao.textContent = "Enviando…";
  aviso.textContent = "";
  try {
    await enviar({ nome: nome.value, cpf: numeros });
    form.hidden = true;
    aviso.textContent = "Vaga guardada. Até sábado, às 9h.";
  } catch {
    aviso.textContent =
      "A internet caiu e a vaga ainda não foi guardada. Seus dados continuam aqui: toque em Reservar de novo.";
  } finally {
    botao.disabled = false;
    botao.textContent = "Reservar minha vaga";
  }
});
`;

/** Preenche a ficha com dados que servem. */
const PREENCHE = "await type('#nome', 'Lúcia Prado'); await type('#cpf', ' 111.444.777-35 '); ";

export const lesson: Lesson = {
  topicId: "fe-formularios",
  opening:
    "Dona Lúcia quer uma vaga na oficina de cerâmica. No celular, a ficha tem onze campos. Ela cola o CPF com os pontos e lê `inválido`. Apaga, digita, toca em enviar, o metrô entra no túnel e a tela volta em branco. Então ela liga para o ateliê. A recepcionista pergunta três coisas e, em um minuto, a vaga está guardada. Por que a tela não conseguiu fazer o mesmo?",
  goal: "No fim você tem uma ficha de inscrição que pede só o que usa, aceita o CPF do jeito que vier, explica o erro ao lado do campo e não perde nada quando a internet cai.",
  chapters: [
    {
      id: "antes-da-tela",
      title: "As perguntas vêm antes da tela",
      covers: ["fe-formularios--protocolo-de-perguntas"],
      blocks: [
        {
          k: "texto",
          text: "A recepcionista ganha porque só pergunta o que vai usar. Faça o mesmo antes de abrir o editor: uma tabela em que cada campo precisa responder quem usa isto, para quê, e o que acontece se ficar em branco.",
        },
        {
          k: "tabela",
          caption: "O protocolo de perguntas da oficina",
          head: ["Campo", "Quem usa", "Para quê", "Se não vier"],
          rows: [
            ["Nome", "a professora", "crachá e lista de presença", "não dá para receber a pessoa"],
            [
              "CPF",
              "o caixa",
              "emitir a nota",
              "a nota sai sem identificação; pergunte se ela quer",
            ],
            ["Endereço", "ninguém soube dizer", "sempre esteve na ficha", "nada muda: sai"],
          ],
        },
        {
          k: "texto",
          text: "A terceira linha é a que mais aparece na vida real. Campo sem dono sai, e não vira opcional, porque opcional ainda ocupa a tela e ainda precisa ser guardado. A LGPD (Lei 13.709/2018) dá nome a isso no artigo 6º: necessidade, o tratamento limitado ao mínimo para a finalidade. Um dado que você nunca pediu também não vaza.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-fica-na-ficha",
            kind: "quiz",
            level: "aquecimento",
            title: "Quem fica na ficha?",
            prompt:
              "A equipe do ateliê defendeu cinco campos. Marque os que têm dono e uso, e por isso ficam.",
            options: [
              {
                text: "Celular: a recepção avisa se a aula for cancelada na véspera",
                correct: true,
                feedback: "Tem quem use, tem para quê, e sem ele alguém perde a viagem.",
              },
              {
                text: "Estado civil: a ficha de papel já tinha",
                correct: false,
                feedback: "Hábito não é finalidade. Ninguém do ateliê faz nada com a resposta.",
              },
              {
                text: "Data de nascimento: um dia podemos mandar parabéns",
                correct: false,
                feedback:
                  "É um uso imaginado. Se a oficina exige idade mínima, pergunte só isso: a pessoa tem 16 anos ou mais?",
              },
              {
                text: "Turma da manhã ou da noite: define em que forno a peça entra",
                correct: true,
                feedback: "Sem a resposta não há como reservar a vaga.",
              },
              {
                text: "Como conheceu o ateliê: o marketing gosta de saber",
                correct: false,
                feedback:
                  "Serve ao ateliê, não à inscrição. Dá para perguntar depois da aula, com a vaga já garantida.",
              },
            ],
            hints: ["Procure em cada frase uma pessoa que age com a resposta na mão."],
            explain:
              "Ficaram dois dos cinco. Repare que nenhum corte exigiu desenho: a tela melhorou numa conversa. Quando alguém insistir num campo, a pergunta que resolve é o que faríamos de diferente com essa resposta.",
          },
        },
      ],
    },
    {
      id: "campo-que-ajuda",
      title: "O campo que ajuda a preencher",
      covers: [
        "fe-formularios--rotulo-visivel",
        "fe-formularios--tipo-e-teclado",
        "fe-formularios--preenchimento-automatico",
      ],
      blocks: [
        {
          k: "texto",
          text: "Texto dentro do campo, o `placeholder`, some na primeira letra. Quem se distrai no meio, ou volta para conferir, encontra respostas sem pergunta. O rótulo fica fora, sempre visível, e é ligado por `for` e `id`. A ligação traz dois ganhos: o leitor de tela diz o nome do campo, e tocar no rótulo já leva ao campo, o que ajuda um dedo grande numa tela pequena. Perguntas com opções ganham um `fieldset`, e o `legend` diz a pergunta.",
        },
        {
          k: "tabela",
          caption: "O que cada campo pede ao celular",
          head: ["Campo", "Tipo e teclado", "Preenchimento automático"],
          rows: [
            ["E-mail", '`type="email"`', '`autocomplete="email"`'],
            ["Celular", '`type="tel"`', '`autocomplete="tel"`'],
            ["CPF", '`type="text"` e `inputmode="numeric"`', "não há valor para CPF; deixe sem"],
            ["Quantidade de peças", '`type="number"`', "não se aplica"],
            [
              "Código que chegou por mensagem",
              '`type="text"` e `inputmode="numeric"`',
              '`autocomplete="one-time-code"`',
            ],
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Nem tudo que tem dígito é número",
          text: 'Pergunte se faz sentido somar 1. Em quantidade, faz. Em CPF, CEP e cartão, não: são textos feitos de dígitos, e `type="number"` traz setas e atrapalha os pontos e o zero da frente. O CNPJ é um caso à parte. Desde julho de 2026, inscrições novas podem ter letras, e as antigas continuam valendo. Então `type="text"` sem teclado numérico, ou quem tem letra no CNPJ não consegue escrever o próprio número.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "ficha-que-ajuda",
            kind: "web",
            level: "pratica",
            title: "A ficha que ajuda",
            prompt:
              "Conserte só o HTML. Cada campo ganha um rótulo visível ligado a ele, o tipo certo e, em nome, e-mail e celular, o preenchimento automático. O CPF continua sendo texto, com teclado de números. A pergunta da turma vira um grupo com nome, e tocar em `Noite` marca a opção. Mantenha os atributos `name`. A classe `campo` já tem estilo, se quiser usar.",
            editable: ["html"],
            starter: { html: CAMPOS_INICIO, css: CSS, js: "" },
            solution: { html: CAMPOS_FIM, css: CSS, js: "" },
            tests: [
              {
                name: "os quatro campos têm rótulo visível e ligado",
                hint: "O `for` do rótulo repete o `id` do campo. O outro jeito é pôr o campo dentro do `label`.",
                check:
                  "const quer = { nome: /nome/i, email: /mail/i, celular: /celular|telefone/i, cpf: /cpf/i }; return Object.entries(quer).every(([n, r]) => [...$('input[name=' + n + ']').labels].some((l) => r.test(l.textContent) && box(l).width > 20 && box(l).height > 12))",
              },
              {
                name: "e-mail e celular abrem o teclado certo",
                hint: "São dois valores de `type`: um para e-mail, outro para telefone.",
                check:
                  "return $('input[name=email]').type === 'email' && $('input[name=celular]').type === 'tel'",
              },
              {
                name: "o CPF é texto, com teclado de números",
                hint: "`type` diz o que o dado é. `inputmode` diz só qual teclado mostrar.",
                check:
                  "const c = $('input[name=cpf]'); return c.type === 'text' && c.inputMode === 'numeric'",
              },
              {
                name: "nome, e-mail e celular se preenchem sozinhos",
                hint: "Os valores de `autocomplete` são palavras em inglês: `name`, `email` e `tel`.",
                check:
                  "const a = (n) => $('input[name=' + n + ']').autocomplete; return a('nome') === 'name' && a('email') === 'email' && /^tel(-national)?$/.test(a('celular'))",
              },
              {
                name: "a turma é um grupo com nome",
                hint: "`fieldset` em volta das duas opções, com um `legend` logo no começo.",
                check:
                  "return $$('input[type=radio]').length === 2 && $$('input[type=radio]').every((r) => { const g = r.closest('fieldset, [role=radiogroup], [role=group]'); if (!g) return false; const id = g.getAttribute('aria-labelledby'); const nome = g.querySelector('legend')?.textContent || (id && document.getElementById(id)?.textContent) || g.getAttribute('aria-label') || ''; return /turma/i.test(nome); })",
              },
              {
                name: "tocar na palavra `Noite` marca a opção",
                hint: "Cada opção também precisa de um rótulo seu.",
                check:
                  "const r = $('input[value=noite]'); if (!r.labels[0]) return false; await click(r.labels[0]); return r.checked && /noite/i.test(r.labels[0].textContent)",
              },
            ],
            hints: [
              "Resolva um campo inteiro primeiro e repita a forma nos outros.",
              '`<label for="celular">Celular</label>` e `<input id="celular" name="celular" type="tel" autocomplete="tel">`',
              'O grupo: `<fieldset><legend>Turma</legend> … </fieldset>`, com cada opção em `<label><input type="radio" name="turma" value="noite"> Noite</label>`',
            ],
            explain:
              "Você não escreveu uma linha de CSS ou de JavaScript, e a pessoa agora digita bem menos: três respostas o navegador costuma saber. Abra essa ficha num celular de verdade e veja o teclado mudar de campo em campo. É também o teste mais rápido para descobrir um `type` esquecido.",
          },
        },
      ],
    },
    {
      id: "do-jeito-que-vier",
      title: "Aceite do jeito que vier",
      covers: ["fe-formularios--aceitar-e-limpar"],
      blocks: [
        {
          k: "texto",
          text: "A Dona Lúcia colou `111.444.777-35`. Está certo, e qualquer pessoa entende. O sistema queria sem pontos e, em vez de tirá-los, mandou ela tirar. Corrigir formato é trabalho da máquina. Só vira erro o que não dá para interpretar: um número a menos, uma letra no lugar do zero.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Limpar um CEP",
          code: 'const colado = " 01310-100 ";\nconst cep = colado.replace(/\\D/g, "");\nconsole.log(cep);',
          notes: [
            {
              from: 2,
              text: "`/\\D/g` é um padrão de busca: `\\D` quer dizer tudo o que não é dígito, e o `g` pede todas as ocorrências. `replace` troca cada uma por nada.",
            },
            {
              from: 3,
              text: "Imprime `01310100`. Continua sendo texto, com o zero da frente no lugar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Cuidado para a limpeza não engolir informação. O mesmo padrão, aplicado a um CNPJ novo, apagaria letras que fazem parte dele. E nome de gente quase não se valida: existe nome com apóstrofo, com hífen, com uma palavra só. Tire o espaço das pontas com `trim()` e pare por aí. Evite também `maxlength` justo: com limite de 11, o CPF colado com pontos chega cortado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "limpar-sem-estragar",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Limpar sem estragar",
            prompt:
              "Complete as duas funções. Cada uma recebe o que a pessoa colou e devolve o texto limpo, ou `null` quando não dá para interpretar. CPF tem 11 dígitos. CNPJ tem 14 caracteres, que podem ser dígitos ou letras, e as letras saem maiúsculas. Aqui não é preciso conferir os dígitos verificadores.",
            starter: `function limparCpf(texto) {
  return texto.length === 11 ? texto : null;
}

function limparCnpj(texto) {
  const limpo = texto.replace(/\\D/g, "");
  return limpo.length === 14 ? limpo : null;
}

console.log(limparCpf("111.444.777-35"));
console.log(limparCnpj("12.ABC.345/01DE-35"));
`,
            solution: `function limparCpf(texto) {
  const limpo = texto.replace(/\\D/g, "");
  return limpo.length === 11 ? limpo : null;
}

function limparCnpj(texto) {
  const limpo = texto.replace(/[^0-9a-z]/gi, "").toUpperCase();
  return limpo.length === 14 ? limpo : null;
}

console.log(limparCpf("111.444.777-35"));
console.log(limparCnpj("12.ABC.345/01DE-35"));
`,
            tests: [
              {
                name: "CPF com pontos e traço",
                hint: "Limpe antes de contar.",
                expr: 'limparCpf("111.444.777-35")',
                expect: '"11144477735"',
              },
              {
                name: "CPF com espaços nas pontas e no meio",
                expr: 'limparCpf("  111 444 777 35 ")',
                expect: '"11144477735"',
              },
              {
                name: "CPF com um número a menos não dá para interpretar",
                hint: "Depois de limpar, faltou um dígito: devolva `null`.",
                expr: 'limparCpf("111.444.777-3")',
                expect: "null",
              },
              {
                name: "CNPJ antigo, só com números",
                expr: 'limparCnpj("11.222.333/0001-81")',
                expect: '"11222333000181"',
              },
              {
                name: "CNPJ novo mantém as letras",
                hint: "`\\D` apaga letra. Você precisa de um padrão que apague só o que não é dígito nem letra.",
                expr: 'limparCnpj("12.ABC.345/01DE-35")',
                expect: '"12ABC34501DE35"',
              },
              {
                name: "letras digitadas em minúsculas saem maiúsculas",
                hint: "`toUpperCase()` no fim da limpeza.",
                expr: 'limparCnpj("12.abc.345/01de-35")',
                expect: '"12ABC34501DE35"',
              },
            ],
            hints: [
              "Na primeira função, repita o que o exemplo do CEP fez e só depois confira o tamanho.",
              "Um padrão entre colchetes com `^` no começo quer dizer tudo, menos isto: `/[^0-9a-z]/gi`. O `i` faz valer para maiúsculas também.",
              '`texto.replace(/[^0-9a-z]/gi, "").toUpperCase()`',
            ],
            explain:
              "A ordem importa: limpar, depois conferir. Quem confere antes rejeita gente que acertou. E a segunda função mostra o risco do atalho: o padrão que serve para o CPF estragaria o CNPJ em silêncio, e a empresa leria que o próprio número está errado.",
          },
        },
      ],
    },
    {
      id: "erro-que-explica",
      title: "O erro que explica",
      covers: ["fe-formularios--quando-validar", "fe-formularios--mensagem-junto-do-campo"],
      blocks: [
        {
          k: "texto",
          text: "Validar a cada tecla é corrigir alguém no meio da frase: a pessoa escreve o primeiro número do CPF e já lê que está errado. O padrão seguro é conferir no envio. No CSS, prefira `:user-invalid` a `:invalid`, porque ele só pinta o campo depois que a pessoa mexeu nele ou tentou enviar. E o servidor confere tudo outra vez, sempre: o que roda no navegador é uma gentileza, que qualquer um consegue pular.",
        },
        {
          k: "comparacao",
          left: {
            title: "Acusa",
            verdict: "evite",
            text: "`CPF inválido`, em vermelho, no alto da página. Qual o problema? O que eu faço? Quem usa leitor de tela talvez nem saiba que apareceu.",
          },
          right: {
            title: "Explica",
            verdict: "prefira",
            text: "`O CPF tem 11 números. Confira se falta algum.`, logo abaixo do campo, em texto, e não só em cor.",
          },
        },
        {
          k: "texto",
          text: 'Para os olhos, a mensagem está perto. Para o leitor de tela, a proximidade não existe, e dois atributos fazem a ligação. `aria-describedby` guarda o `id` da mensagem, e o texto é lido junto com o campo. Pode guardar mais de um, separados por espaço, como a dica e o erro. Já `aria-invalid="true"` diz que aquela resposta não serviu.',
        },
        {
          k: "texto",
          text: "Falta levar a pessoa até lá. Numa ficha curta, mova o foco para o primeiro campo com erro. Numa longa, ponha no topo um resumo com a lista dos erros, cada um com um link para o seu campo, e dê o foco ao resumo. Sem isso, quem tocou em enviar no fim da página não vê nada mudar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "erro-junto-do-campo",
            kind: "web",
            level: "pratica",
            title: "O erro junto do campo",
            prompt:
              "O JavaScript está quase pronto, e os comentários dizem onde mexer. Faça a ficha parar de reclamar a cada tecla e conferir só no envio. Troque as mensagens por outras que digam como corrigir. Ligue cada mensagem ao seu campo, marque com `aria-invalid` o que tem erro (e desmarque quando for corrigido) e leve o foco ao primeiro campo com problema.",
            editable: ["html", "js"],
            starter: {
              html: ficha("", "dica-cpf", ""),
              css: CSS,
              js: ERRO_JS_INICIO,
            },
            solution: {
              html: ficha(' aria-describedby="erro-nome"', "dica-cpf erro-cpf", ""),
              css: CSS,
              js: ERRO_JS_FIM,
            },
            tests: [
              {
                name: "digitar o primeiro número não mostra erro",
                hint: "Uma linha inteira do JavaScript escuta o evento `input`. Ela precisa existir?",
                check:
                  "await type('#cpf', '1'); return $('#erro-cpf').textContent.trim() === '' && $('#cpf').getAttribute('aria-invalid') !== 'true'",
              },
              {
                name: "no envio, cada mensagem diz como corrigir",
                hint: "Escreva o que falta naquele campo. A palavra `inválido` não ajuda ninguém.",
                check:
                  "await click('#reservar'); const [n, c] = ['#erro-nome', '#erro-cpf'].map((s) => $(s).textContent.trim()); return n.length >= 12 && c.length >= 12 && n !== c && !/inv[aá]lid/i.test(n + c) && box('#erro-cpf').height > 10",
              },
              {
                name: "a mensagem está ligada ao campo",
                hint: "`aria-describedby` recebe o `id` da mensagem. No CPF já existe um valor: acrescente o outro com um espaço.",
                check:
                  "const liga = (s) => ($(s).getAttribute('aria-describedby') ?? '').split(/\\s+/); return liga('#nome').includes('erro-nome') && liga('#cpf').includes('erro-cpf') && liga('#cpf').includes('dica-cpf')",
              },
              {
                name: "`aria-invalid` acompanha o erro",
                hint: '`campo.setAttribute("aria-invalid", …)`, com `"true"` ou `"false"`, conforme houver mensagem.',
                check:
                  "await type('#nome', 'Lúcia'); await click('#reservar'); const antes = [$('#nome'), $('#cpf')].map((e) => e.getAttribute('aria-invalid')); await type('#cpf', '111.444.777-35'); await click('#reservar'); return antes[0] !== 'true' && antes[1] === 'true' && $('#cpf').getAttribute('aria-invalid') !== 'true' && $('#erro-cpf').textContent.trim() === ''",
              },
              {
                name: "o foco vai para o primeiro campo com erro",
                hint: "`comErro` é a lista dos que falharam, na ordem da tela. Chame `focus()` no primeiro, se houver.",
                check:
                  "await click('#reservar'); const vazio = document.activeElement === $('#nome'); await type('#nome', 'Lúcia'); await click('#reservar'); return vazio && document.activeElement === $('#cpf')",
              },
            ],
            hints: [
              "São cinco mudanças pequenas: apagar uma linha, trocar dois textos, ligar dois campos no HTML, uma linha em `conferir` e uma no envio.",
              '`campo.setAttribute("aria-invalid", mensagem ? "true" : "false");`',
              "`comErro[0]?.focus();` O `?.` evita quebrar quando a lista está vazia.",
            ],
            explain:
              "Feche os olhos e imagine só o áudio: CPF, campo de edição, entrada inválida, para a nota, pode colar com pontos, o CPF tem 11 números, confira se falta algum. Tudo o que está na tela chegou. Num projeto real, você ainda pode limpar a mensagem assim que a pessoa corrigir o campo. Tirar o erro cedo é bom. Pôr cedo é que incomoda.",
          },
        },
      ],
    },
    {
      id: "o-metro-entra-no-tunel",
      title: "O metrô entra no túnel",
      covers: ["fe-formularios--envio-e-falha-de-rede"],
      blocks: [
        {
          k: "texto",
          text: "Entre o toque no botão e a resposta passa um tempo, e é nele que tudo dá errado. Sem sinal de vida, a pessoa toca de novo e reserva duas vagas. Se a rede cai e o código já limpou a ficha, o trabalho dela se perdeu. A espera pede três cuidados: mostrar que está enviando, não aceitar o segundo toque e só limpar depois que o servidor confirmar.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Tentar, e ter um plano se cair",
          code: 'botao.disabled = true;\ntry {\n  await enviar(dados);\n  aviso.textContent = "Vaga guardada.";\n} catch {\n  aviso.textContent = "A internet caiu. Tente de novo.";\n} finally {\n  botao.disabled = false;\n}',
          notes: [
            {
              from: 3,
              text: "`await` espera a resposta sem travar a página. Se `enviar` falhar, a linha seguinte não roda.",
            },
            { from: 5, text: "A falha cai aqui. Repare no que falta: nada apaga os campos." },
            { from: 7, text: "Roda nos dois casos. O botão nunca fica preso." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-roda-quando-cai",
            kind: "prever",
            level: "aquecimento",
            title: "O que roda quando a rede cai?",
            prompt:
              "`enviar` sempre falha neste programa. Escreva o que aparece no console, uma linha por mensagem.",
            lang: "js",
            code: `async function enviar() {
  throw new Error("sem rede");
}

async function reservar() {
  console.log("enviando");
  try {
    await enviar();
    console.log("vaga guardada");
  } catch {
    console.log("caiu");
  } finally {
    console.log("botao ligado");
  }
}

reservar();`,
            accept: ["enviando\ncaiu\nbotao ligado"],
            hints: [
              "A linha que falha interrompe o resto do `try`.",
              "Depois do `catch`, o `finally` ainda roda.",
            ],
            explain:
              "`vaga guardada` não aparece, e ainda bem: seria mentira. Essa é a vantagem de escrever a confirmação logo abaixo do `await`. O erro mais comum é pôr a confirmação antes dele, e aí a pessoa vai à oficina sem ter vaga.",
          },
        },
        {
          k: "texto",
          text: 'O aviso aparece longe do foco, então precisa ser anunciado. Um elemento com `role="status"` faz isso: quando o texto dele muda, o leitor de tela lê a novidade assim que a pessoa fizer uma pausa, sem tirá-la de onde está. Deixe o elemento na página desde o começo, vazio, e mude só o texto. Se ele nascer junto com a mensagem, o anúncio pode não acontecer.',
        },
      ],
    },
    {
      id: "um-passo-de-cada-vez",
      title: "Um passo de cada vez, e uma senha sem castigo",
      covers: ["fe-formularios--uma-coisa-por-vez", "fe-formularios--senha-sem-castigo"],
      blocks: [
        {
          k: "texto",
          text: "A ficha da oficina cabe numa tela. Uma matrícula com vinte respostas, não. Ali, comece com uma pergunta por página: cada erro aparece sozinho, o botão voltar serve de correção, e dá para pular o que não se aplica. Depois junte o que as pessoas respondem de uma vez, como rua e número. Não peça de novo o que já foi dado. E, antes de algo com peso legal ou financeiro, mostre tudo numa tela de revisão, com um caminho para mudar cada resposta.",
        },
        {
          k: "texto",
          text: "Conta com senha merece cuidado extra, porque ali a segurança costuma virar castigo. Deixe colar, deixe o gerenciador preencher, ofereça mostrar o que foi digitado e escreva a regra antes do campo, e não depois do erro. Isso também é o que a segurança recomenda: a revisão 4 do guia SP 800-63B, do NIST, proíbe exigir mistura de símbolos e troca periódica, e pede tamanho e uma lista de senhas já vazadas. Na WCAG, obrigar alguém a decorar ou transcrever para entrar esbarra no critério 3.3.8.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "senha-que-castiga",
            kind: "achar-linha",
            level: "pratica",
            title: "A senha que castiga",
            prompt:
              "Dona Lúcia usa o gerenciador do celular, que cria senhas longas. Esta tela não deixa. Marque as três linhas que atrapalham.",
            lang: "html",
            code: `<label for="senha">Crie uma senha</label>
<p id="regra">Use 15 caracteres ou mais. Uma frase serve.</p>
<input id="senha" type="password"
  autocomplete="off"
  aria-describedby="regra"
  maxlength="12"
  onpaste="return false">
<label>
  <input type="checkbox" id="mostrar"> Mostrar a senha
</label>`,
            lines: [4, 6, 7],
            hints: [
              "Uma linha pede ao navegador para não ajudar, outra corta e outra bloqueia.",
              "Compare a regra escrita na tela com os atributos do campo.",
            ],
            explain:
              "O `autocomplete` certo aqui é `new-password`, que convida o gerenciador a sugerir uma senha. Na tela de entrar, seria `current-password`. O `maxlength` contradiz a própria regra, e o bloqueio de colar só pune quem usa senha forte. A regra antes do campo e a opção de mostrar já estavam certas.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-ficha-da-dona-lucia",
    kind: "web",
    level: "desafio",
    title: "A ficha da Dona Lúcia",
    prompt:
      "O servidor de mentira derruba a primeira tentativa e aceita a segunda, como no metrô. Conserte a ficha. O CPF colado com pontos é aceito e chega ao servidor só com os 11 números. Enquanto envia, o botão mostra `Enviando…` e um segundo toque não envia de novo. Se cair, nada do que foi digitado some, o botão volta e o `#aviso` diz o que aconteceu e o que fazer. Quando chegar, o aviso confirma a vaga. O aviso precisa ser anunciado por leitor de tela. Teste na prévia: reserve, veja cair e reserve outra vez.",
    editable: ["html", "js"],
    starter: {
      html: ficha(' aria-describedby="erro-nome"', "dica-cpf erro-cpf", '\n  <p id="aviso"></p>'),
      css: FINAL_CSS,
      js: FINAL_JS_INICIO,
    },
    solution: {
      html: ficha(
        ' aria-describedby="erro-nome"',
        "dica-cpf erro-cpf",
        '\n  <p id="aviso" role="status"></p>',
      ),
      css: FINAL_CSS,
      js: FINAL_JS_FIM,
    },
    tests: [
      {
        name: "o CPF colado com pontos chega só com números",
        hint: "Limpe com `replace` antes de conferir o tamanho, e envie o valor limpo.",
        check: `let d; window.enviar = (x) => { d = x; return Promise.resolve(x); }; ${PREENCHE}await click('#reservar'); await wait(30); return Boolean(d) && d.cpf === '11144477735' && d.nome === 'Lúcia Prado'`,
      },
      {
        name: "CPF incompleto não é enviado e o erro sai quando ele é corrigido",
        hint: '`mostrarErro(cpf, "")` tira o erro. Chame depois da conferência.',
        check:
          "let n = 0; window.enviar = () => { n++; return new Promise(() => {}); }; await type('#nome', 'Lúcia'); await type('#cpf', '111.444'); await click('#reservar'); const parou = n === 0 && $('#cpf').getAttribute('aria-invalid') === 'true' && document.activeElement === $('#cpf'); await type('#cpf', '111.444.777-35'); await click('#reservar'); await wait(20); return parou && n === 1 && $('#cpf').getAttribute('aria-invalid') !== 'true' && $('#erro-cpf').textContent === ''",
      },
      {
        name: "enquanto envia, o botão avisa e o segundo toque não conta",
        hint: "Desligue o botão e troque o texto dele antes do `await`.",
        check: `let n = 0; window.enviar = () => { n++; return new Promise(() => {}); }; ${PREENCHE}await click('#reservar'); await wait(20); const texto = $('#reservar').textContent; await click('#reservar'); await wait(20); return n === 1 && /enviando/i.test(texto)`,
      },
      {
        name: "se a rede cai, os dados ficam e o botão volta",
        hint: "Procure a linha que limpa a ficha cedo demais. O `finally` é o lugar de ligar o botão.",
        check: `window.enviar = () => Promise.reject(new Error('sem rede')); ${PREENCHE}const antes = $('#reservar').textContent; await click('#reservar'); await wait(40); const b = $('#reservar'); return $('#nome').value === 'Lúcia Prado' && $('#cpf').value.includes('777') && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && b.textContent === antes && box(b).height > 0`,
      },
      {
        name: "a queda é anunciada, e não se confunde com a confirmação",
        hint: "O `#aviso` precisa de um papel que o leitor de tela acompanhe. O texto da queda entra no `catch`.",
        check: `const a = $('#aviso'); const viva = a.matches('[role=status], [role=alert], [aria-live=polite], [aria-live=assertive], output'); window.enviar = () => Promise.reject(new Error('sem rede')); ${PREENCHE}await click('#reservar'); await wait(40); const caiu = a.textContent.trim(); window.enviar = (x) => Promise.resolve(x); await click('#reservar'); await wait(40); const chegou = a.textContent.trim(); return viva && $('#aviso') === a && caiu.length > 15 && chegou.length > 5 && caiu !== chegou`,
      },
      {
        name: "com a segunda tentativa, a vaga fica guardada uma vez só",
        check: `let chegadas = 0; let vez = 0; window.enviar = (x) => { vez++; if (vez === 1) return Promise.reject(new Error('sem rede')); chegadas++; return Promise.resolve(x); }; ${PREENCHE}await click('#reservar'); await wait(40); await click('#reservar'); await wait(40); return vez === 2 && chegadas === 1 && $('#aviso').textContent.trim() !== ''`,
      },
    ],
    hints: [
      "Vá por partes: primeiro o CPF, depois o botão, depois a queda. Rode os testes a cada parte.",
      "Apague o `form.reset()` e envolva o `await` num `try` com `catch` e `finally`, como no capítulo do túnel.",
      'No HTML, `<p id="aviso" role="status"></p>`. No JavaScript, `botao.disabled = true;` e `botao.textContent = "Enviando…";` antes do `try`, e o contrário no `finally`.',
    ],
    explain:
      "Agora o túnel não assusta: a tela diz o que houve, guarda o que foi escrito e deixa tentar de novo. Uma ponta continua fora do navegador. Se a rede cair depois que o servidor recebeu e antes da resposta, a segunda tentativa pode reservar duas vezes, e só o servidor consegue perceber a repetição. Leve essa pergunta a quem cuida dele.",
  },
  recap: [
    "Campo sem quem use a resposta sai da ficha, e o que nunca foi pedido também não vaza.",
    "Rótulo visível e ligado, tipo certo e `autocomplete`: o navegador preenche boa parte sozinho.",
    "CPF, CEP e cartão são textos feitos de dígitos. O CNPJ novo pode ter letras.",
    "Limpe o formato, depois confira. Erro é só o que não dá para interpretar.",
    "A mensagem diz como corrigir, fica junto do campo e chega ao leitor de tela.",
    "Só limpe a ficha depois da confirmação. Se a rede cair, os dados ficam e a pessoa sabe o que fazer.",
  ],
};
