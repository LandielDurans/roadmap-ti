import type { Lesson } from "@/domain/lesson";

const VASO =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><path fill='mediumvioletred' d='M28 8h24l-4 12c14 8 20 20 16 34-2 9-8 16-14 16H30c-6 0-12-7-14-16-4-14 2-26 16-34z'/><path fill='none' stroke='pink' stroke-width='4' d='M17 40q6-6 11.5 0t11.5 0 11.5 0 11.5 0M17 52q6-6 11.5 0t11.5 0 11.5 0 11.5 0'/></svg>";

const CSS_BASE = `* {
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
:where(input:not([type="radio"])) {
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
button {
  padding: 0.9rem 1.25rem;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  color: #fff;
  background: #9d174d;
}
`;
const ESTADOS = `[aria-invalid="true"] {
  outline: 3px solid #b91c1c;
}
:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
button[aria-disabled="true"] {
  background: #4b5563;
}
`;

const CSS = `${CSS_BASE}${ESTADOS}`;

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

const RECADO_INICIO = `<main class="ficha">
  <h1>Oficina de torno</h1>
  <form id="inscricao" novalidate data-confere="tecla">
    <div class="campo">
      <label for="nome">Nome</label>
      <input id="nome" name="nome" autocomplete="name"
        data-erro="Campo inválido">
      <p class="erro" id="erro-nome"></p>
    </div>
    <div class="campo">
      <label for="celular">Celular</label>
      <p class="dica" id="dica-celular">Só para avisar se a aula mudar.</p>
      <input id="celular" name="celular" type="tel" autocomplete="tel"
        aria-describedby="dica-celular"
        data-erro="Campo inválido">
      <p class="erro" id="erro-celular"></p>
    </div>
    <button>Reservar minha vaga</button>
  </form>
</main>
`;
const RECADO_FIM = RECADO_INICIO.replace('data-confere="tecla"', 'data-confere="envio"')
  .replace(
    'data-erro="Campo inválido"',
    'aria-describedby="erro-nome"\n        data-erro="Escreva o nome que vai no crachá."',
  )
  .replace('"dica-celular"\n', '"dica-celular erro-celular"\n')
  .replace('"Campo inválido"', '"O celular tem 11 números, com o DDD. Confira se falta algum."');

const CONFERIR = `// Copia o data-erro do campo para o parágrafo, ou apaga se a resposta serve.
// Também marca o campo com aria-invalid.
function conferir(campo) {
  const ok = serve[campo.id](campo.value);
  document.querySelector("#erro-" + campo.id).textContent = ok ? "" : campo.dataset.erro;
  campo.setAttribute("aria-invalid", ok ? "false" : "true");
  return ok;
}
`;
const RECADO_JS = `// Pronto, só para ler. Os textos e as escolhas vêm do HTML.
const form = document.querySelector("#inscricao");
const campos = [form.elements.nome, form.elements.celular];

// Que resposta serve: nome com alguma letra, celular com 11 números.
const serve = {
  nome: (texto) => texto.trim() !== "",
  celular: (texto) => texto.replace(/\\D/g, "").length === 11,
};

${CONFERIR}
// data-confere="tecla" confere a cada letra. Com "envio", só ao enviar.
form.addEventListener("input", (evento) => {
  const jaTinhaErro = evento.target.getAttribute("aria-invalid") === "true";
  const serviu = serve[evento.target.id](evento.target.value);
  // O erro sai assim que a resposta serve, nos dois casos.
  if (form.dataset.confere === "tecla" || (jaTinhaErro && serviu)) conferir(evento.target);
});

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const comErro = campos.filter((campo) => !conferir(campo));
  if (comErro.length > 0) comErro[0].focus(); // leva ao primeiro erro
  else form.querySelector("button").textContent = "Tudo certo";
});
`;

const FINAL_INICIO = `<main class="ficha">
  <h1>Oficina de torno</h1>
  <form id="inscricao" novalidate>
    <div class="campo">
      <label for="nome">Nome</label>
      <input id="nome" name="nome" autocomplete="name"
        aria-describedby="erro-nome"
        data-erro="Escreva o nome que vai no crachá.">
      <p class="erro" id="erro-nome"></p>
    </div>
    <div class="campo">
      <p class="dica" id="dica-cpf">Para a nota. Pode colar com pontos.</p>
      <input id="cpf" name="cpf" type="number" placeholder="CPF" maxlength="11"
        aria-describedby="dica-cpf"
        data-erro="CPF inválido">
      <p class="erro" id="erro-cpf"></p>
    </div>
    <button id="reservar">Reservar minha vaga</button>
  </form>
  <p id="aviso"
    data-enviando=""
    data-caiu="Ocorreu um erro inesperado."
    data-chegou="Sucesso!"></p>
</main>
`;
const FINAL_FIM = FINAL_INICIO.replace(
  '      <p class="dica" id="dica-cpf">',
  '      <label for="cpf">CPF</label>\n      <p class="dica" id="dica-cpf">',
)
  .replace('type="number" placeholder="CPF" maxlength="11"', 'type="text" inputmode="numeric"')
  .replace(
    '"dica-cpf"\n        data-erro="CPF inválido"',
    '"dica-cpf erro-cpf"\n        data-erro="O CPF tem 11 números. Confira se falta algum."',
  )
  .replace('<p id="aviso"', '<p id="aviso" role="status"')
  .replace('data-enviando=""', 'data-enviando="Enviando a sua reserva…"')
  .replace(
    "Ocorreu um erro inesperado.",
    "A internet caiu e a vaga ainda não foi guardada. O que você escreveu continua aqui: toque em Reservar de novo.",
  )
  .replace("Sucesso!", "Vaga guardada. Até sábado, às 9h.");

const FINAL_CSS_INICIO = `${CSS_BASE}#aviso {
  margin: 1rem 0 0;
}
#aviso:not(:empty) {
  padding: 1rem;
  border-inline-start: 6px solid #9d174d;
  border-radius: 0.5rem;
  background: #fdf2f8;
}
:focus {
  outline: none;
}

/* Os três estados que faltam entram aqui. */
`;
const FINAL_CSS_FIM = FINAL_CSS_INICIO.replace(":focus {\n  outline: none;\n}\n", "").replace(
  "/* Os três estados que faltam entram aqui. */\n",
  ESTADOS,
);
const FINAL_JS = `// Pronto, só para ler. Os textos vêm do HTML.

// Servidor de mentira: a primeira tentativa cai, a segunda chega.
let tentativas = 0;
function enviar(dados) {
  tentativas += 1;
  const caiu = tentativas === 1;
  return new Promise((chegou, falhou) => {
    setTimeout(() => (caiu ? falhou(new Error("sem rede")) : chegou(dados)), 900);
  });
}

const form = document.querySelector("#inscricao");
const nome = document.querySelector("#nome");
const cpf = document.querySelector("#cpf");
const botao = document.querySelector("#reservar");
const aviso = document.querySelector("#aviso");

// Tira tudo o que não é número.
const soNumeros = (texto) => texto.replace(/\\D/g, "");

const serve = {
  nome: (texto) => texto.trim() !== "",
  cpf: (texto) => soNumeros(texto).length === 11,
};

${CONFERIR}
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (botao.getAttribute("aria-disabled") === "true") return; // já está enviando

  const comErro = [nome, cpf].filter((campo) => !conferir(campo));
  if (comErro.length > 0) return comErro[0].focus(); // leva ao primeiro erro

  botao.setAttribute("aria-disabled", "true");
  aviso.textContent = aviso.dataset.enviando;
  try {
    await enviar({ nome: nome.value.trim(), cpf: soNumeros(cpf.value) });
    form.reset(); // só limpa depois que chegou
    aviso.textContent = aviso.dataset.chegou;
  } catch {
    aviso.textContent = aviso.dataset.caiu; // caiu: nada foi apagado
  }
  botao.removeAttribute("aria-disabled");
});
`;

/** Preenche a ficha com dados que servem. */
const PREENCHE = "await type('#nome', 'Lúcia Prado'); await type('#cpf', ' 111.444.777-35 '); ";

export const lesson: Lesson = {
  topicId: "fe-formularios",
  opening:
    "Dona Lúcia quer uma vaga na oficina de cerâmica. No celular, a ficha tem onze campos. Ela cola o CPF com os pontos e lê `inválido`. Apaga, digita, toca em enviar, o metrô entra no túnel e a tela volta em branco. Então ela liga para o ateliê. A recepcionista pergunta três coisas e, em um minuto, a vaga está guardada. Por que a tela não conseguiu fazer o mesmo?",
  goal: "No fim você monta uma ficha de inscrição que ajuda a preencher, aceita o CPF com pontos, explica o erro ao lado do campo e conta o que houve quando a internet cai. O JavaScript vem pronto: as decisões e as palavras são suas.",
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
              "Conserte só o HTML, sem mudar os atributos `name`:\n- cada campo ganha um rótulo visível, ligado a ele e com uma pergunta ou um nome só seu\n- e-mail e celular recebem o tipo certo\n- nome, e-mail e celular se preenchem sozinhos\n- o CPF é texto, com teclado de números\n- a pergunta da turma vira um grupo com nome, e tocar na palavra `Noite` marca a opção\n\nA classe `campo` já tem estilo, se quiser usar.",
            editable: ["html"],
            starter: { html: CAMPOS_INICIO, css: CSS, js: "" },
            solution: { html: CAMPOS_FIM, css: CSS, js: "" },
            tests: [
              {
                name: "os quatro campos têm rótulo visível e ligado",
                hint: "O `for` do rótulo repete o `id` do campo. O outro jeito é pôr o campo dentro do `label`. O texto pode ser `Nome` ou `Como você se chama?`.",
                check:
                  "const textos = ['nome', 'email', 'celular', 'cpf'].map((n) => { const l = [...$('input[name=' + n + ']').labels].find((l) => box(l).width > 20 && box(l).height > 12); return l ? textOf(l).trim() : ''; }); return textos.every((t) => t.length >= 3) && new Set(textos).size === 4",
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
                  "return $$('input[type=radio]').length === 2 && $$('input[type=radio]').every((r) => { const g = r.closest('fieldset, [role=radiogroup], [role=group]'); if (!g) return false; const id = g.getAttribute('aria-labelledby'); const de = g.querySelector('legend') || (id && document.getElementById(id)); return (de ? textOf(de) : g.getAttribute('aria-label') || '').trim().length >= 5; })",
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
          k: "texto",
          text: "Quem faz a limpeza é o JavaScript, que você vai escrever na fase 3. Aqui ele vem pronto, e o seu papel é ler o suficiente para decidir o que fica, o que sai e em que ordem. Uma limpeza inteira cabe numa linha, a segunda deste exemplo.",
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
          text: "Cuidado para a limpeza não engolir informação. O mesmo padrão, aplicado a um CNPJ novo, apagaria letras que fazem parte dele. E nome de gente quase não se valida: existe nome com apóstrofo, com hífen, com uma palavra só. Tire o espaço das pontas e pare por aí. Evite também `maxlength` justo: com limite de 11, o CPF colado com pontos chega cortado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-fica-em-cada-campo",
            kind: "lacunas",
            level: "pratica",
            title: "O que fica em cada campo",
            prompt:
              "A função `limpar` já existe. Ela recebe o que a pessoa colou e o que deve ficar:\n- `numeros` apaga o resto\n- `letras-e-numeros` apaga pontos, traços, barras e espaços\n- `tudo` só tira o espaço das pontas\n\nEscolha uma opção para cada campo e complete os tamanhos que faltam no comentário.",
            lang: "js",
            template: `const cpf = limpar("111.444.777-35 ", "{{1}}");
// depois de limpo, serve se tiver {{2}} caracteres

const cnpj = limpar("12.ABC.345/01DE-35", "{{3}}");
// depois de limpo, serve se tiver {{4}} caracteres

const cep = limpar(" 01310-100", "{{5}}");
// depois de limpo, serve se tiver 8 caracteres

const nome = limpar(" Ana d'Ávila-Prado ", "{{6}}");
// serve se tiver alguma letra`,
            blanks: [
              { accept: ["numeros", "números"] },
              { accept: ["11", "onze"] },
              {
                accept: [
                  "letras-e-numeros",
                  "letras-e-números",
                  "letras e numeros",
                  "letras e números",
                ],
              },
              { accept: ["14", "catorze", "quatorze"] },
              { accept: ["numeros", "números"] },
              { accept: ["tudo"] },
            ],
            hints: [
              "Para cada exemplo, imagine o que sobra. Sumiu alguma coisa que a pessoa vai precisar?",
              "O CNPJ do exemplo tem letras. O nome tem apóstrofo e hífen.",
              "Conte os números do CPF do exemplo, sem os pontos. Faça o mesmo com o CNPJ, contando as letras.",
            ],
            explain:
              "A mesma limpeza que serve ao CPF estragaria o CNPJ em silêncio: sobrariam 9 números, e a empresa leria que o próprio cadastro está errado. Repare também na ordem de cada par de linhas. Primeiro limpa, depois confere. Quem confere antes rejeita gente que acertou.",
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
          text: "Validar a cada tecla é corrigir alguém no meio da frase: a pessoa escreve o primeiro número do CPF e já lê que está errado. O padrão seguro é conferir no envio e tirar o erro assim que a resposta servir. No CSS, prefira `:user-invalid` a `:invalid`, porque ele só pinta o campo depois que a pessoa mexeu nele ou tentou enviar. E o servidor confere tudo outra vez, sempre: o que roda no navegador é uma gentileza, que qualquer um consegue pular.",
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
          k: "codigo",
          lang: "html",
          title: "Um campo com tudo ligado",
          code: '<label for="cep">CEP</label>\n<p id="dica-cep">Para calcular a entrega.</p>\n<input id="cep" name="cep" inputmode="numeric"\n  aria-describedby="dica-cep erro-cep"\n  data-erro="O CEP tem 8 números. Confira se falta algum.">\n<p id="erro-cep"></p>',
          notes: [
            {
              from: 4,
              text: "Dois `id`, separados por espaço. O leitor de tela lê a dica e o erro.",
            },
            {
              from: 5,
              text: "Atributos com `data-` guardam informação sua. Nesta aula, o JavaScript pronto copia este texto para o parágrafo quando a resposta não serve.",
            },
            {
              from: 6,
              text: "Nasce vazio. Se a mensagem já estivesse aqui, o erro apareceria antes de a pessoa errar.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "erro-junto-do-campo",
            kind: "web",
            level: "pratica",
            title: "O erro junto do campo",
            prompt:
              "O JavaScript está pronto, e os comentários contam o que ele lê do HTML. No HTML:\n- a ficha confere só no envio, e não a cada tecla\n- a mensagem do nome diz que ele vai no crachá\n- a mensagem do celular lembra que o número leva o DDD\n- cada mensagem é lida junto com o seu campo, e a dica do celular continua sendo lida",
            editable: ["html"],
            starter: { html: RECADO_INICIO, css: CSS, js: RECADO_JS },
            solution: { html: RECADO_FIM, css: CSS, js: RECADO_JS },
            tests: [
              {
                name: "digitar o primeiro número não mostra erro",
                hint: "O `data-confere` do formulário aceita `tecla` ou `envio`.",
                check:
                  "const antes = $('#erro-celular').textContent.trim(); await type('#celular', '1'); return antes === '' && $('#erro-celular').textContent.trim() === '' && $('#celular').getAttribute('aria-invalid') !== 'true'",
              },
              {
                name: "no envio, cada mensagem diz como corrigir",
                hint: "O texto vem do `data-erro` de cada campo. Cite o crachá num, o DDD no outro, e deixe `inválido` de fora.",
                check:
                  "await click('button'); const [n, c] = ['#erro-nome', '#erro-celular'].map((s) => (box(s).height > 10 ? textOf(s) : '')); return /crach[aá]/i.test(n) && /\\bddd\\b/i.test(c) && !/inv[aá]lid/i.test(n + c)",
              },
              {
                name: "cada mensagem é lida junto com o seu campo",
                hint: "`aria-describedby` recebe o `id` da mensagem. No celular já existe um valor: acrescente o outro com um espaço.",
                check:
                  "const liga = (s) => ($(s).getAttribute('aria-describedby') ?? '').split(/\\s+/); return liga('#nome').includes('erro-nome') && liga('#celular').includes('erro-celular') && liga('#celular').includes('dica-celular')",
              },
              {
                name: "corrigido o campo, a mensagem sai e o foco vai para o próximo erro",
                hint: "Os parágrafos de erro começam vazios. Quem escreve neles é o JavaScript.",
                check:
                  "await click('button'); const primeiro = document.activeElement === $('#nome'); await type('#nome', 'Lúcia'); await click('button'); return primeiro && $('#erro-nome').textContent.trim() === '' && document.activeElement === $('#celular')",
              },
            ],
            hints: [
              "São cinco mudanças pequenas, todas em atributos. Nenhum parágrafo novo.",
              'No formulário, `data-confere="envio"`. No nome, `aria-describedby="erro-nome"`.',
              '`aria-describedby="dica-celular erro-celular"`, e um `data-erro` como `O celular tem 11 números, com o DDD.`',
            ],
            explain:
              "Feche os olhos e imagine só o áudio: Celular, campo de edição, entrada inválida, só para avisar se a aula mudar, o celular tem 11 números, com o DDD. Tudo o que está na tela chegou. A `entrada inválida` vem do `aria-invalid`, que o código liga e desliga. Tirar o erro cedo é bom. Pôr cedo é que incomoda.",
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
          text: "Entre o toque no botão e a resposta passa um tempo, e é nele que tudo dá errado. Sem sinal de vida, a pessoa toca de novo e reserva duas vagas. Se a rede cai e o código já limpou a ficha, o trabalho dela se perdeu. A espera pede três cuidados: mostrar que está enviando, ignorar o segundo toque e só limpar depois que o servidor confirmar.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Tentar, e ter um plano se cair",
          code: 'botao.setAttribute("aria-disabled", "true");\ntry {\n  await enviar(dados);\n  form.reset();\n  aviso.textContent = "Vaga guardada.";\n} catch {\n  aviso.textContent = "A internet caiu. Tente de novo.";\n}\nbotao.removeAttribute("aria-disabled");',
          notes: [
            {
              from: 1,
              text: "Diz que o botão está em espera. O código também ignora toques enquanto isso durar.",
            },
            {
              from: 3,
              text: "`await` espera a resposta sem travar a página. Se `enviar` falhar, as linhas de baixo não rodam.",
            },
            {
              from: 4,
              text: "`reset` devolve os campos ao começo. Só chega aqui quem foi atendido.",
            },
            { from: 6, text: "A falha cai aqui. Repare no que falta: nada apaga os campos." },
          ],
        },
        {
          k: "texto",
          text: "Por que não usar `disabled`, que já impede o toque? Porque ele também tira o foco do botão. Quem usa teclado aperta Enter, o foco volta para o começo da página, e a pessoa precisa atravessar tudo de novo para tentar outra vez. Com `aria-disabled` o botão continua onde estava. Em troca, a aparência fica por sua conta, no CSS.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-do-envio",
            kind: "ordenar",
            level: "pratica",
            title: "A ordem do envio",
            prompt:
              "Cada linha já funciona, e o comentário diz o que ela faz. Ponha as cinco na ordem em que a Dona Lúcia não perde nada, ninguém reserva duas vezes e a tela só promete o que aconteceu.",
            code: true,
            items: [
              "const numeros = soNumeros(cpf.value); // tira pontos e espaços",
              "if (numeros.length !== 11) return mostrarErro(); // para aqui",
              "mostrarQueEstaEnviando(); // e ignora novos toques",
              "await enviar(numeros); // se a rede cair, para aqui",
              "confirmarELimpar(); // avisa que a vaga está guardada",
            ],
            hints: [
              "Comece pelo fim: que linha só pode rodar depois da resposta do servidor?",
              "Conferir antes de limpar rejeitaria o CPF com pontos. E avisar que está enviando antes de conferir deixaria a tela presa se faltasse um número.",
            ],
            explain:
              "Cada linha depende da de cima. A confirmação embaixo do `await` é o que a torna verdadeira: se a rede cair, ela não roda, e os campos ficam como estavam. Quando for revisar um envio, com ou sem saber JavaScript, faça essa leitura: limpa, confere, avisa, espera, confirma.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-apagou-a-ficha",
            kind: "achar-linha",
            level: "pratica",
            title: "Quem apagou a ficha?",
            prompt:
              "Este é o código que atendeu a Dona Lúcia. O metrô entrou no túnel, a mensagem de queda apareceu, e a ficha estava em branco. Uma linha está no lugar errado. Qual?",
            lang: "js",
            code: `form.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // continua nesta página
  const dados = lerFicha(form); // copia as respostas
  aviso.textContent = "Enviando…";
  form.reset(); // devolve os campos ao começo
  try {
    await enviar(dados); // espera o servidor
    aviso.textContent = "Vaga guardada.";
  } catch {
    // só roda se o envio falhar
    aviso.textContent = "A internet caiu. Toque em Reservar de novo.";
  }
});`,
            lines: [5],
            hints: [
              "Siga o caminho da queda: que linhas rodam antes da espera, e o que cada uma faz com a tela?",
              "Copiar as respostas não mexe nos campos. Devolver ao começo, sim.",
            ],
            explain:
              "O `form.reset()` rodou antes de o servidor responder. As respostas foram copiadas para `dados`, então com a rede boa ninguém percebe nada, e o defeito passa em qualquer teste feito no escritório. O lugar dele é logo depois do `await`. Para achar esse tipo de coisa, ponha a rede do DevTools em Offline e envie.",
          },
        },
        {
          k: "texto",
          text: 'O aviso aparece longe do foco, então precisa ser anunciado. E precisa dizer algo útil. Na queda, conte o que houve, o que está a salvo e o que fazer: `A internet caiu e a vaga ainda não foi guardada. O que você escreveu continua aqui: toque em Reservar de novo.` Na chegada, repita o que a pessoa ganhou, com dia e hora. Um elemento com `role="status"` faz isso: quando o texto dele muda, o leitor de tela lê a novidade assim que a pessoa fizer uma pausa, sem tirá-la de onde está. Deixe o elemento na página desde o começo, vazio, e mude só o texto. Se ele nascer junto com a mensagem, o anúncio pode não acontecer.',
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
      "O servidor de mentira derruba a primeira tentativa e aceita a segunda, como no metrô. O JavaScript está pronto e lê os textos do HTML. No HTML:\n- o CPF ganha um rótulo visível que diz `CPF`, abre o teclado de números e aceita ser colado com pontos\n- a mensagem dele diz que são 11 números e, como a dica, é lida junto com o campo\n- o `#aviso` é anunciado por leitor de tela\n- `data-enviando` avisa que está enviando\n- `data-caiu` diz que a vaga não foi guardada, que as respostas continuam ali e o que fazer\n- `data-chegou` confirma a vaga e lembra a hora, sábado às 9h\n\nNo CSS:\n- quem usa teclado vê um contorno no campo e no botão que têm o foco\n- campo com `aria-invalid` igual a `true` ganha contorno ou borda mais grossa, e não só outra cor\n- o botão com `aria-disabled` igual a `true` muda de fundo, com texto legível\n\nTeste na prévia: reserve, veja cair e reserve outra vez.",
    editable: ["html", "css"],
    starter: { html: FINAL_INICIO, css: FINAL_CSS_INICIO, js: FINAL_JS },
    solution: { html: FINAL_FIM, css: FINAL_CSS_FIM, js: FINAL_JS },
    tests: [
      {
        name: "o CPF tem rótulo visível e teclado de números",
        hint: "`placeholder` some quando a pessoa escreve. E lembre: CPF é texto feito de dígitos.",
        check:
          "const c = $('#cpf'); return [...c.labels].some((l) => /cpf/i.test(textOf(l)) && box(l).width > 20 && box(l).height > 12) && c.type === 'text' && c.inputMode === 'numeric'",
      },
      {
        name: "o CPF colado com pontos chega inteiro ao servidor",
        hint: "Com `maxlength` de 11, os pontos ocupam o lugar dos últimos números.",
        check: `let d; window.enviar = (x) => { d = x; return Promise.resolve(x); }; const max = $('#cpf').maxLength; ${PREENCHE}await click('#reservar'); await wait(30); return (max === -1 || max >= 14) && Boolean(d) && d.cpf === '11144477735' && d.nome === 'Lúcia Prado'`,
      },
      {
        name: "sem o CPF, a ficha não é enviada e diz que são 11 números",
        hint: "O texto vem do `data-erro` do campo. `CPF inválido` não conta o que fazer.",
        check:
          "let n = 0; window.enviar = () => { n++; return new Promise(() => {}); }; await type('#nome', 'Lúcia'); await type('#cpf', '111.444'); await click('#reservar'); const texto = box('#erro-cpf').height > 10 ? textOf('#erro-cpf') : ''; return n === 0 && document.activeElement === $('#cpf') && /\\b11\\b|onze/i.test(texto) && !/inv[aá]lid/i.test(texto)",
      },
      {
        name: "a dica e a mensagem do CPF são lidas junto com o campo",
        hint: "`aria-describedby` aceita mais de um `id`, separados por espaço.",
        check:
          "const antes = $('#erro-cpf').textContent.trim(); const ids = ($('#cpf').getAttribute('aria-describedby') ?? '').split(/\\s+/); return antes === '' && ids.includes('dica-cpf') && ids.includes('erro-cpf') && textOf('#dica-cpf').length > 5",
      },
      {
        name: "o aviso é anunciado e diz que está enviando",
        hint: "`#aviso` precisa de um papel que o leitor de tela acompanhe, e já existe vazio desde o começo.",
        check: `const a = $('#aviso'); const viva = a.matches('[role=status], [role=alert], [aria-live=polite], [aria-live=assertive], output') && a.textContent.trim() === ''; window.enviar = () => new Promise(() => {}); ${PREENCHE}await click('#reservar'); await wait(20); return viva && box(a).height > 10 && /enviando|sendo envi|reservando|guardando|mandando/i.test(textOf(a))`,
      },
      {
        name: "se a rede cai, o aviso conta o que houve, o que ficou a salvo e o que fazer",
        hint: "São três informações: a vaga não foi guardada, as respostas continuam na ficha, toque em reservar de novo.",
        check: `window.enviar = () => Promise.reject(new Error('sem rede')); ${PREENCHE}await click('#reservar'); await wait(40); const t = textOf('#aviso'); return /n[ãa]o|sem |ainda|caiu|falhou/i.test(t) && /vaga|reserva|lugar|inscri/i.test(t) && /continu|guardad[oa]s|salv|a[íi] |aqui|na ficha|no lugar|(?:n[ãa]o|nada)[^.]* (?:perd|sumi|apag)|intact|mantiv|mantid|ficaram/i.test(t) && /respost|dados|escreveu|digitou|preench|ficha|tudo|nada/i.test(t) && /de novo|outra vez|novamente|tent[ea]|toque|aperte|repita|clique|volte/i.test(t)`,
      },
      {
        name: "na segunda tentativa, o aviso confirma a vaga com dia e hora",
        hint: "`Sucesso!` não diz de quê. Repita o que a pessoa ganhou: a vaga, no sábado, às 9h.",
        check: `let vez = 0; window.enviar = (x) => (++vez === 1 ? Promise.reject(new Error('sem rede')) : Promise.resolve(x)); ${PREENCHE}await click('#reservar'); await wait(40); await click('#reservar'); await wait(40); const t = textOf('#aviso'); return vez === 2 && /vaga|lugar|reserva|inscri/i.test(t) && /s[áa]bado/i.test(t) && /\\b0?9 ?h|\\b0?9:00|\\bnove\\b/i.test(t) && !/n[ãa]o |enviando|caiu/i.test(t)`,
      },
      {
        name: "o foco do teclado aparece no campo e no botão",
        hint: "Uma regra apaga o contorno de tudo. Tire essa regra ou escreva outra para `:focus-visible`.",
        check:
          "const ve = (s) => { $(s).focus(); return (css(s, 'outline-style') !== 'none' && parseFloat(css(s, 'outline-width')) >= 1) || css(s, 'box-shadow') !== 'none'; }; return ve('#nome') && ve('#cpf') && ve('#reservar')",
      },
      {
        name: "o campo com erro muda de forma, e não só de cor",
        hint: '`[aria-invalid="true"]` serve de seletor. O teste compara a espessura do contorno e da borda, sem o foco no campo.',
        check:
          "const traco = () => (css('#cpf', 'outline-style') === 'none' ? 0 : parseFloat(css('#cpf', 'outline-width'))) + parseFloat(css('#cpf', 'border-bottom-width')); const antes = traco(); await click('#reservar'); await settle(); return $('#cpf').getAttribute('aria-invalid') === 'true' && document.activeElement !== $('#cpf') && traco() >= antes + 1",
      },
      {
        name: "enquanto envia, o botão muda de fundo e continua legível",
        hint: '`button[aria-disabled="true"]` é o botão em espera. Meça o contraste do texto dele: 4,5 ou mais.',
        check: `window.enviar = () => new Promise(() => {}); const antes = css('#reservar', 'background-color'); ${PREENCHE}await click('#reservar'); await settle(); return $('#reservar').getAttribute('aria-disabled') === 'true' && css('#reservar', 'background-color') !== antes && contrast('#reservar') >= 4.5 && box('#reservar').height > 20`,
      },
    ],
    hints: [
      "Vá por partes: primeiro o campo do CPF, que tem quatro defeitos, depois o aviso, depois o CSS. Rode os testes a cada parte.",
      'No campo, `type="text" inputmode="numeric"`, sem `maxlength`, com `aria-describedby="dica-cpf erro-cpf"`. No aviso, `role="status"`.',
      'No CSS, troque `:focus { outline: none; }` por `:focus-visible { outline: 3px solid #1d4ed8; }` e escreva regras para `[aria-invalid="true"]` e `button[aria-disabled="true"]`.',
    ],
    explain:
      "O JavaScript era o mesmo o tempo todo. O que mudou foi o que a Dona Lúcia lê, ouve e consegue fazer, e isso estava no HTML, no CSS e nas palavras. Uma ponta continua fora do navegador: se a rede cair depois que o servidor recebeu e antes da resposta, a segunda tentativa pode reservar duas vezes, e só o servidor percebe a repetição. Leve essa pergunta a quem cuida dele.",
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
