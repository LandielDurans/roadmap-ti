import type { Lesson } from "@/domain/lesson";

const CATALOGO = `class ErroEsperado extends Error {
  constructor(codigo, campos = {}) {
    super(codigo);
    this.codigo = codigo;
    this.campos = campos;
  }
}

const CATALOGO = {
  "horario-ocupado": { status: 409, title: "Este horário acabou de ser reservado. Escolha outro." },
  "dado-invalido": { status: 422, title: "Confira os campos marcados." },
  "sem-permissao": { status: 403, title: "Só quem reservou pode cancelar." },
};

const registro = [];
`;

/** A tela do desafio, com um servidor de mentira que devolve recusas no formato da aula. */
const TELA = `<form id="nova" novalidate>
  <label for="apto">Apartamento</label>
  <input id="apto" name="apto" aria-describedby="erro-apto">
  <p id="erro-apto" class="erro"></p>

  <label for="maquina">Máquina</label>
  <input id="maquina" name="maquina" aria-describedby="erro-maquina">
  <p id="erro-maquina" class="erro"></p>

  <label for="inicio">Começo</label>
  <input id="inicio" name="inicio" aria-describedby="erro-inicio">
  <p id="erro-inicio" class="erro"></p>

  <button>Reservar</button>
</form>
<p id="geral" role="alert"></p>
<script>
async function pedirReserva(dados) {
  const campos = {};
  if (!/^\\d\\d:\\d\\d$/.test(dados.inicio)) campos.inicio = "use algo como 14:00";
  if (!/^[1-3]$/.test(dados.maquina)) campos.maquina = "escolha de 1 a 3";
  if (!/^\\d+[A-Z]?$/.test(dados.apto)) campos.apto = "use algo como 12 ou 31B";
  const recusa = (status, codigo, title, campos) =>
    ({ status, corpo: { status, codigo, title, campos, pedido: "7f3a2c10" } });
  if (Object.keys(campos).length > 0)
    return recusa(422, "dado-invalido", "Confira os campos marcados.", campos);
  if (dados.maquina === "3")
    return recusa(422, "dado-invalido", "Confira os campos marcados.",
      { cartao: "A máquina 3 só funciona com cartão." });
  if (dados.inicio === "08:00")
    return recusa(409, "horario-ocupado", "Este horário acabou de ser reservado. Escolha outro.", {});
  return { status: 201, corpo: dados };
}
</script>
`;
const CSS = `body {
  font-family: sans-serif;
}
label {
  display: block;
  margin-top: 12px;
}
.erro,
#geral {
  color: #a3123a;
  margin: 4px 0;
}
input[aria-invalid="true"] {
  border: 2px solid #a3123a;
}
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
const enviar = (apto: string, maquina: string, inicio: string) =>
  `await type('#apto', '${apto}'); await type('#maquina', '${maquina}'); await type('#inicio', '${inicio}'); await click('#nova button'); await wait(60);`;
const FRASE = "const f = (c) => $('#erro-' + c).textContent.trim();";
const MARCA = "const m = (c) => $('#' + c).getAttribute('aria-invalid') === 'true';";

export const lesson: Lesson = {
  topicId: "fs-erro-que-a-tela-entende",
  opening:
    "O morador do 9 manda uma foto da tela para o grupo do prédio. Está escrito: UNIQUE constraint failed: reserva.inicio. Ele pergunta se quebrou a máquina. O síndico acha que é vírus. Você sabe que alguém reservou o mesmo horário um segundo antes. O servidor também sabia, e contou para a pessoa errada, na língua errada. Como ele deveria ter contado?",
  goal: "No fim você tem uma função por onde passa toda recusa, um catálogo de códigos dividido entre as pontas, e uma tela que marca o campo certo sem nunca mostrar o que aconteceu por dentro.",
  chapters: [
    {
      id: "um-formato-para-todo-nao",
      title: "Um formato para todo não",
      covers: [
        "fs-erro-que-a-tela-entende--um-formato",
        "fs-erro-que-a-tela-entende--codigo-estavel",
      ],
      blocks: [
        {
          k: "texto",
          text: "Veja como o seu servidor recusa hoje. Numa rota, o corpo é um `erro` com uma frase. Em outra, uma lista `erros`. Quando cai, é um texto qualquer. A tela precisa saber de cor o que cada endereço faz quando dá errado, e esse é o tipo de coisa que ninguém lembra. Escolha um formato e use-o em toda recusa.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "A recusa, sempre com os mesmos cinco campos",
          code: '{\n  "status": 422,\n  "title": "Confira os campos marcados.",\n  "codigo": "dado-invalido",\n  "campos": { "apto": "use algo como 12 ou 31B" },\n  "pedido": "7f3a2c10-5d1e-4c8b-9a77-0b6d2f41e8aa"\n}',
          notes: [
            { from: 2, text: "O mesmo número da primeira linha da resposta, repetido no corpo." },
            { from: 3, text: "A frase, para gente." },
            { from: 4, text: "O nome do motivo, para o programa." },
            {
              from: 5,
              text: "Que campo arrumar, com o caminho da aula passada. Vazio, `{}`, quando nenhum tem culpa.",
            },
            { from: 6, text: "O número deste pedido. Ele ganha um capítulo só dele." },
          ],
        },
        {
          k: "texto",
          text: "Dois nomes não são invenção sua. `status` e `title` vêm da RFC 9457, a norma que descreve o corpo de um erro e permite acrescentar campos próprios, como os outros três. Quem quer segui-la por inteiro envia também o cabeçalho `Content-Type: application/problem+json` e um campo `type`, com um endereço que identifica o problema. Entre a sua tela e o seu servidor, o `codigo` faz esse papel.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Quando o corpo não é seu",
          text: "Entre a tela e o servidor pode haver outros programas, como o da empresa que hospeda o site. Se o seu servidor estiver desligado, são eles que respondem, com uma página em HTML. Aí `resposta.json()` lança erro. A tela precisa de uma frase própria para esse caso, a mesma de quando a rede cai.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-jeitos-de-reagir",
            kind: "prever",
            lang: "js",
            level: "aquecimento",
            title: "Três jeitos de reagir",
            prompt:
              "A tela oferece outro horário quando este está ocupado. Três versões dela descobrem o motivo de jeitos diferentes. O servidor revisou as frases na semana passada. Escreva as duas linhas que aparecem.",
            code: 'const respostas = [\n  { status: 409, codigo: "horario-ocupado", title: "Este horário acabou de ser reservado." },\n  { status: 409, codigo: "maquina-quebrada", title: "Esta máquina está em conserto." },\n];\n\nconst porFrase = (r) => (r.title === "Horário ocupado" ? "sugere" : "nada");\nconst porStatus = (r) => (r.status === 409 ? "sugere" : "nada");\nconst porCodigo = (r) => (r.codigo === "horario-ocupado" ? "sugere" : "nada");\n\nfor (const r of respostas) {\n  console.log(porFrase(r), porStatus(r), porCodigo(r));\n}',
            accept: ["nada sugere sugere\nnada sugere nada"],
            hints: [
              "A frase da primeira resposta é igual, letra por letra, à que a tela compara?",
              "As duas respostas têm o mesmo `status`. A versão que só olha para ele consegue separá-las?",
            ],
            explain:
              "Quem comparava a frase parou de funcionar no dia da revisão, sem erro nenhum. Quem olha o `status` sugere outro horário numa máquina quebrada. Só o código separa os dois casos. Ele é curto, em minúsculas e com hífen, e não muda depois de publicado. A frase pode mudar toda semana.",
          },
        },
      ],
    },
    {
      id: "esperado-ou-defeito",
      title: "Esperado ou defeito",
      covers: [
        "fs-erro-que-a-tela-entende--esperado-ou-nao",
        "fs-erro-que-a-tela-entende--catalogo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Há dois tipos de problema, e misturá-los é a origem da foto do morador do 9. O esperado faz parte do uso: horário tomado, campo em branco, cancelar a reserva alheia. Você previu, sabe explicar, e o servidor está bem. O inesperado é defeito: o banco não responde, uma variável está vazia. A pessoa não pode fazer nada, e você precisa saber de tudo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "faz-parte-ou-quebrou",
            kind: "quiz",
            level: "aquecimento",
            title: "Faz parte ou quebrou?",
            prompt:
              "Marque todos os casos esperados, que merecem um código próprio e uma explicação.",
            options: [
              {
                text: "Nair escolhe um horário que Célia acabou de reservar.",
                correct: true,
                feedback: "Acontece todo sábado. A tela pode oferecer o horário seguinte.",
              },
              {
                text: "Leo tenta cancelar a reserva do apartamento 40.",
                correct: true,
                feedback: "É uma regra do prédio funcionando: 403, com a frase que explica.",
              },
              {
                text: "O disco do servidor encheu e a gravação falhou.",
                correct: false,
                feedback:
                  "Nada que a pessoa mude no formulário resolve. Ela recebe a frase neutra, e você, o detalhe.",
              },
              {
                text: "Uma linha do seu código leu `reserva.apto` de uma reserva que não existe.",
                correct: false,
                feedback: "`TypeError` é defeito seu. A mensagem dele não interessa ao morador.",
              },
              {
                text: "Célia envia o formulário sem escolher a máquina.",
                correct: true,
                feedback: "Gente esquece campo. O esquema já sabe dizer qual.",
              },
            ],
            hints: [
              "Pergunte em cada caso: o servidor está funcionando direito?",
              "Se a pessoa pode fazer algo diferente agora, é esperado. São três.",
            ],
            explain:
              "Quem apanha tudo no mesmo `catch` e responde a mesma coisa erra dos dois lados. Se a resposta comum é 400, o defeito se disfarça de culpa da pessoa, e ninguém conserta. Se é 500, o horário ocupado soa como sistema quebrado.",
          },
        },
        {
          k: "texto",
          text: "Falta marcar a fronteira no código. O JavaScript deixa você criar um tipo próprio de erro, a partir do `Error` que já existe. Lançou esse, é esperado. Qualquer outro que aparecer, veio de onde você não contava.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Um erro com nome e campos",
          code: 'class ErroEsperado extends Error {\n  constructor(codigo, campos = {}) {\n    super(codigo);\n    this.codigo = codigo;\n    this.campos = campos;\n  }\n}\n\ntry {\n  throw new ErroEsperado("dado-invalido", { fim: "depois do começo" });\n} catch (erro) {\n  console.log(erro instanceof ErroEsperado, erro.codigo, erro.campos.fim);\n}\nconsole.log(new TypeError("outro") instanceof ErroEsperado);',
          output: "true dado-invalido depois do começo\nfalse",
          notes: [
            {
              from: 1,
              text: "`class` descreve um tipo de objeto, e `extends Error` diz que ele é um erro como os outros, com algo a mais.",
            },
            {
              from: 2,
              to: 6,
              text: "`constructor` roda no `new` e guarda o que veio. `campos = {}` é o valor de quando ninguém passa o segundo. `super` entrega a mensagem ao `Error` de fábrica.",
            },
            {
              from: 10,
              text: "`throw` interrompe a função e procura o `catch` mais próximo, mesmo que esteja várias funções acima. Por isso a regra lá no fundo não precisa saber nada de HTTP.",
            },
            { from: 12, text: "`instanceof` pergunta se o objeto nasceu daquele molde." },
          ],
        },
        {
          k: "comparacao",
          left: {
            title: "Cada rota monta a sua recusa",
            verdict: "evite",
            text: "A regra devolve status e corpo. Quem a chama precisa olhar o que voltou, e quem chama esse também. Um esquecimento no meio e a recusa vira sucesso.",
            code: {
              lang: "js",
              code: 'if (choque) {\n  return { status: 409, corpo: { erro: "ocupado" } };\n}',
            },
          },
          right: {
            title: "A regra lança e pronto",
            verdict: "prefira",
            text: "A função para ali, e nada depois dela roda. Quem traduz para HTTP é um lugar só, lá na entrada.",
            code: {
              lang: "js",
              code: 'if (choque) {\n  throw new ErroEsperado("horario-ocupado");\n}',
            },
          },
        },
        {
          k: "texto",
          text: "O status e a frase não vão no `throw`. Vão num catálogo: um arquivo no contrato, com cada código, o seu status e a sua frase, que as duas pontas importam. Desta vez a tela traz um valor, e não um tipo que se apaga, então o arquivo entra na lista do que o seu servidor entrega, como o `/tela.ts`. O servidor só lança o que está ali. A tela tem a lista completa do que pode receber. E, para mudar uma frase, você mexe numa linha. Um código que não esteja no catálogo é tratado como defeito: alguém inventou um nome e esqueceu o resto, e é melhor você descobrir pelo registro do que o morador ler uma recusa pela metade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-aqui-passa-todo-erro",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Por aqui passa todo erro",
            prompt:
              "Escreva `responderErro(erro, idDoPedido)`, que devolve `{ status, corpo }`. O `corpo` tem sempre os cinco campos: `status`, `title`, `codigo`, `campos` e `pedido`.\n- `ErroEsperado` com código do catálogo: status e frase do catálogo, e o código e os campos do erro;\n- qualquer outra coisa: 500, código `erro-interno`, `campos` vazio e uma frase neutra sua, sem nada da mensagem original;\n- nesse segundo caso, acrescente em `registro` um objeto `{ pedido, detalhe }`, com a mensagem original em `detalhe`;\n- código que não está no catálogo conta como qualquer outra coisa.\n\nEm JavaScript dá para lançar até um texto ou `null`. A função não pode cair com eles.",
            starter: `${CATALOGO}
function responderErro(erro, idDoPedido) {
  return { status: 500, corpo: { title: erro.message } };
}

console.log(responderErro(new ErroEsperado("horario-ocupado"), "p1"));
console.log(responderErro(new Error("disco cheio"), "p2"));
console.log(registro);
`,
            solution: `${CATALOGO}
function responderErro(erro, idDoPedido) {
  if (erro instanceof ErroEsperado && Object.hasOwn(CATALOGO, erro.codigo)) {
    const { status, title } = CATALOGO[erro.codigo];
    return {
      status,
      corpo: { status, title, codigo: erro.codigo, campos: erro.campos, pedido: idDoPedido },
    };
  }

  registro.push({ pedido: idDoPedido, detalhe: String(erro?.message ?? erro) });
  return {
    status: 500,
    corpo: {
      status: 500,
      title: "Não deu para concluir agora. Tente de novo em alguns minutos.",
      codigo: "erro-interno",
      campos: {},
      pedido: idDoPedido,
    },
  };
}

console.log(responderErro(new ErroEsperado("horario-ocupado"), "p1"));
console.log(responderErro(new Error("disco cheio"), "p2"));
console.log(registro);
`,
            tests: [
              {
                name: "erro esperado sai com status e frase do catálogo",
                expr: '[responderErro(new ErroEsperado("horario-ocupado"), "p1")].map((r) => [r.status, r.corpo?.status, r.corpo?.codigo, r.corpo?.title === CATALOGO["horario-ocupado"].title])[0]',
                expect: '[409,409,"horario-ocupado",true]',
              },
              {
                name: "os campos e o número do pedido vão junto",
                expr: '[responderErro(new ErroEsperado("dado-invalido", { "quem.apto": "use algo como 12" }), "p2")].map((r) => [r.status, r.corpo?.campos?.["quem.apto"], r.corpo?.pedido])[0]',
                expect: '[422,"use algo como 12","p2"]',
              },
              {
                name: "o defeito vira 500, com os cinco campos",
                expr: '[responderErro(new Error("disco cheio"), "p3")].map((r) => [r.status, r.corpo?.status, r.corpo?.codigo, r.corpo?.campos, r.corpo?.pedido, (r.corpo?.title ?? "").length > 0])[0]',
                expect: '[500,500,"erro-interno",{},"p3",true]',
              },
              {
                name: "a mensagem original não aparece em lugar nenhum da resposta",
                hint: "`erro.message` só pode ir para o `registro`.",
                expr: '(() => { const e = new Error("tabela reserva fora do ar"); e.codigo = "x1"; return JSON.stringify(responderErro(e, "p4")).includes("tabela reserva"); })()',
                expect: "false",
              },
              {
                name: "mas está no registro, com o mesmo número",
                hint: "`registro.push({ pedido: ..., detalhe: ... })`.",
                expr: '(() => { registro.length = 0; responderErro(new Error("disco cheio"), "p5"); return [registro.length, registro[0]?.pedido, String(registro[0]?.detalhe).includes("disco cheio")]; })()',
                expect: '[1,"p5",true]',
              },
              {
                name: "código fora do catálogo vira erro interno",
                hint: "`Object.hasOwn(CATALOGO, erro.codigo)` responde se o código está lá. Só `CATALOGO[codigo]` se engana com nomes que todo objeto já tem, como `toString`.",
                expr: '["inventado", "toString"].map((c) => responderErro(new ErroEsperado(c), "p6")).map((r) => [r.status, r.corpo?.codigo])',
                expect: '[[500,"erro-interno"],[500,"erro-interno"]]',
              },
              {
                name: "erro de outra origem não passa por esperado, nem com um código igual",
                hint: "A fronteira é a classe. Use `instanceof`.",
                expr: '(() => { const e = new Error("falhou"); e.codigo = "horario-ocupado"; return responderErro(e, "p7").status; })()',
                expect: "500",
              },
              {
                name: "aguenta receber um texto ou nulo",
                expr: '(() => { registro.length = 0; const s = [null, undefined, "texto solto"].map((e) => responderErro(e, "p8").status); return [s, registro.length, String(registro[2]?.detalhe).includes("texto solto")]; })()',
                expect: "[[500,500,500],3,true]",
              },
            ],
            hints: [
              "São só dois caminhos. Comece pelo `if` do esperado, com `return` dentro. O que sobrar é defeito.",
              "`const { status, title } = CATALOGO[erro.codigo];` tira os dois campos de uma vez para duas constantes.",
              "`String(erro?.message ?? erro)` serve para um erro de verdade, um texto e um nulo.",
            ],
            explain:
              "Agora as rotas ficam limpas: elas lançam, e um único `catch`, em volta de todas, chama esta função. O teste do código igual existe porque bibliotecas também põem campos nos erros delas. A classe é sua, e só o seu código a usa.",
          },
        },
      ],
    },
    {
      id: "o-que-fica-em-casa",
      title: "O que fica em casa",
      covers: ["fs-erro-que-a-tela-entende--o-que-nao-sai"],
      blocks: [
        {
          k: "texto",
          text: "A mensagem de um erro que você não criou foi escrita por quem fez a biblioteca, para quem programa. Ela cita tabela, coluna, caminho de pasta, e às vezes o valor que causou o problema, que pode ser dado de outro morador. Para quem lava roupa, é ruído. Para quem procura uma brecha, é um mapa: diz que banco você usa, em que versão, e como as coisas se chamam lá dentro.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Só durante o desenvolvimento",
          text: "Mandar o detalhe para a tela enquanto você programa parece inofensivo. Depois existe um interruptor, e um dia ele fica ligado. Leia o detalhe no terminal, onde ele já está inteiro. Assim a tela que você vê é a mesma que o morador verá.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "conte-menos",
            kind: "achar-linha",
            lang: "json",
            level: "pratica",
            title: "Conte menos",
            prompt:
              "Três recusas copiadas da aba Rede: um horário tomado, um defeito e uma tentativa de entrar com o e-mail de outra pessoa. Marque as cinco linhas que contam o que não deveriam.",
            code: '[\n  {\n    "status": 409,\n    "title": "Este horário acabou de ser reservado. Escolha outro.",\n    "codigo": "horario-ocupado",\n    "causa": "UNIQUE constraint failed: reserva.inicio",\n    "ocupadoPor": "Célia, apto 12",\n    "campos": { "inicio": "escolha outro horário" }\n  },\n  {\n    "status": 500,\n    "title": "Não deu para concluir agora. Tente de novo em alguns minutos.",\n    "codigo": "erro-interno",\n    "onde": "/srv/lavanderia/servidor/banco.ts, linha 41",\n    "versao": "Node 26.15.0",\n    "pedido": "7f3a2c10"\n  },\n  {\n    "status": 401,\n    "title": "Não existe conta com este e-mail.",\n    "codigo": "entrada-recusada"\n  }\n]',
            lines: [6, 7, 14, 15, 20],
            hints: [
              "Para cada linha, imagine um desconhecido lendo. O que ele aprendeu sobre o prédio ou sobre o programa?",
              "Um dos vazamentos está numa frase bem escrita, sem palavra técnica nenhuma.",
              "O código, o status e o número do pedido não contam nada a ninguém.",
            ],
            explain:
              "A última é a mais discreta. Com ela, alguém testa uma lista de e-mails e descobre quem mora no prédio. Diga que o e-mail ou a senha não conferem, sem dizer qual. O nome da Célia também não era necessário: para escolher outro horário, basta saber que este não serve.",
          },
        },
      ],
    },
    {
      id: "o-numero-do-pedido",
      title: "O número do pedido",
      covers: ["fs-erro-que-a-tela-entende--numero-do-pedido"],
      blocks: [
        {
          k: "texto",
          text: "Você escondeu o detalhe, e agora ninguém sabe o que houve, nem você. O síndico diz que ontem à noite deu erro para alguém. No registro há duzentas linhas de ontem à noite. O que liga a reclamação à linha certa é um número, criado na entrada e carregado até o fim.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "No servidor, em volta de todas as rotas",
          code: "const servidor = http.createServer(async (requisicao, resposta) => {\n  const pedido = crypto.randomUUID();\n  try {\n    const { status, corpo } = await atender(requisicao, pedido);\n    responder(resposta, status, corpo);\n  } catch (erro) {\n    const { status, corpo } = responderErro(erro, pedido);\n    responder(resposta, status, corpo);\n  }\n});",
          notes: [
            {
              from: 2,
              text: "Sorteia um texto comprido, como `7f3a2c10-5d1e-4c8b-9a77-0b6d2f41e8aa`. A chance de sair repetido é tão pequena que ninguém se preocupa com ela.",
            },
            {
              from: 4,
              text: "O número entra em `atender` para que cada linha que o servidor escrever no registro possa levá-lo.",
            },
            {
              from: 7,
              text: "Um `catch` só. Toda recusa, esperada ou não, sai por esta porta.",
            },
          ],
        },
        {
          k: "terminal",
          lines: [
            { cmd: "grep 7f3a2c10 registro.txt" },
            {
              out: "21:14:03 7f3a2c10 POST /reservas\n21:14:03 7f3a2c10 erro-interno: database is locked",
            },
          ],
        },
        {
          k: "texto",
          text: "`grep` procura um texto dentro de um arquivo e mostra as linhas em que ele aparece. Bastou o começo do número. A história inteira saiu em duas linhas: o que a pessoa tentou fazer e o que o banco respondeu, sem perguntar a ninguém que horas eram. No registro, vale a mesma cautela da resposta: nada de senha, telefone ou corpo inteiro do pedido.",
        },
        {
          k: "texto",
          text: "Ensaie antes de precisar. Mude o nome do arquivo do banco, faça uma reserva pela tela e siga o caminho: a frase neutra, o código, a linha no registro. Se faltar o número em algum ponto, você descobriu hoje, com calma, e não no sábado à noite.",
        },
        {
          k: "pense",
          question:
            "Por que não mostrar ao morador só a hora do erro, em vez de um código esquisito?",
          answer:
            "Porque a hora do aparelho dele pode estar errada, e no mesmo segundo chegam pedidos de várias pessoas. O número aponta para um pedido só. Na tela, mostre os primeiros oito caracteres, que bastam para achar a linha e cabem num recado de voz.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-tela-ao-registro",
            kind: "ordenar",
            level: "pratica",
            title: "Da tela ao registro",
            prompt:
              "O banco falhou durante a reserva da Célia. Ponha em ordem o que acontece, do envio até você achar a causa.",
            items: [
              "O servidor recebe o pedido e sorteia um número para ele",
              "A gravação falha e lança um erro que ninguém previu",
              "`responderErro` escreve a mensagem original no registro, com o número",
              "A resposta 500 sai com a frase neutra e o mesmo número",
              "A tela mostra a frase, e embaixo o código para informar",
              "Célia lê o código para o síndico, que o repassa a você",
              "Você procura o número no registro e lê a mensagem original",
            ],
            hints: [
              "O número precisa existir antes de qualquer coisa dar errado.",
              "Dentro da função, a linha do registro vem antes do `return` com a resposta.",
            ],
            explain:
              "O número passou por cinco mãos, e o detalhe nunca saiu do servidor. Se ele fosse sorteado só no `catch`, serviria para o erro e não para as linhas anteriores, que contam o que a pessoa estava fazendo.",
          },
        },
      ],
    },
    {
      id: "a-frase-que-ajuda",
      title: "A frase que ajuda",
      covers: ["fs-erro-que-a-tela-entende--frase-que-ajuda"],
      blocks: [
        {
          k: "texto",
          text: "Agora a parte que o morador lê. Uma boa frase responde a duas perguntas: o que houve, e o que eu faço agora. Este horário acabou de ser reservado; escolha outro. Pronto. Não culpa, não pede desculpas três vezes, não inventa causa.",
        },
        {
          k: "tabela",
          caption: "Antes e depois da revisão",
          head: ["O que estava", "O problema", "O que ficou"],
          rows: [
            ["Operação inválida", "Não diz o que houve", "O fim precisa vir depois do começo."],
            ["Você preencheu errado", "Culpa e não ajuda", "Diga o apartamento, como 12 ou 31B."],
            [
              "Ops! Algo deu errado :(",
              "Não diz o que fazer",
              "Não deu para concluir agora. Tente de novo em alguns minutos.",
            ],
            [
              "Verifique sua internet",
              "Inventa a causa: o pedido chegou",
              "A mesma frase neutra, com o código para informar.",
            ],
          ],
        },
        {
          k: "texto",
          text: "Quando não há nada a fazer, diga isso também. A pessoa que sabe que o conserto termina amanhã para de tentar hoje. O teste é ler a frase em voz alta para alguém com o cesto na mão e perguntar o que ele faria.",
        },
        {
          k: "texto",
          text: "Cuidado também com a frase que serve para tudo. Se dez códigos dizem a mesma coisa, ou você tem um código só com dez nomes, ou nove frases estão devendo uma explicação. E o contrário vale para o defeito: criar um código para cada tipo de queda do banco não ajuda ninguém, porque a tela faria o mesmo em todas. Código novo se justifica por uma reação nova.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-maquina-2-parou",
            kind: "texto",
            level: "pratica",
            title: "A máquina 2 parou",
            prompt:
              "A máquina 2 quebrou hoje cedo e o conserto é amanhã. As máquinas 1 e 3 funcionam. Nair, do 40, tenta reservar a 2. Escreva a frase do código `maquina-quebrada`:\n- diga o que houve com a máquina;\n- diga o que ela pode fazer agora;\n- não use número de código nem palavra de programa, como `status` ou `servidor`;\n- entre 25 e 160 letras.",
            starter: "Erro 409: operação inválida no servidor!",
            rules: [
              {
                name: "diz o que houve com a máquina",
                must: [
                  "m[áa]quina|lavadora|\\b2\\b",
                  "quebr|parad|parou|consert|manuten|funcion|fora de (uso|servi[çc]o|opera)|dispon|defeito|estrag|pif|enguiç|reparo|arrum|deslig|problema|interditad|sem uso|bloquead|avari|n[ãa]o (est[áa] )?(liga|lava|roda)",
                ],
                fix: "Falta contar o que houve: a máquina está quebrada, parada ou em conserto.",
              },
              {
                name: "aponta uma saída",
                must: [
                  "\\b1\\b|\\b3\\b|\\b(um|uma|primeira) (e|ou) |tr[êe]s\\b|terceira|\\boutras?\\b|demais|amanh[ãa]|mais tarde|restante|livres?\\b|escolh|\\buse\\b|reserve\\b|tente\\b|volte\\b|troque\\b|selecion|prefir|marque\\b",
                ],
                fix: "Falta o que fazer agora, como escolher a máquina 1 ou a 3, ou voltar depois do conserto.",
              },
              {
                name: "fala a língua de quem lava roupa",
                mustNot: [
                  "\\b(4\\d\\d|5\\d\\d)\\b|\\b(status|servidor|requisi[çc][ãa]o|exce[çc][ãa]o|json|sql|null|undefined|http)\\b|maquina-quebrada",
                ],
                fix: "Tire o número de código e as palavras de programa.",
              },
              {
                name: "cabe num aviso",
                minChars: 25,
                maxChars: 160,
                fix: "Entre 25 e 160 letras: duas frases curtas bastam.",
              },
            ],
            model: "A máquina 2 está em conserto até amanhã. Escolha a 1 ou a 3.",
            hints: [
              "Duas frases: a primeira conta, a segunda sugere.",
              "Comece pela máquina, que é o que ela acabou de escolher, e termine com uma alternativa.",
            ],
            explain:
              "A conferência só procura os elementos, e não julga o tom. Leia a sua frase como quem está com pressa. Se ela acusa, exagera na desculpa ou deixa dúvida sobre o que tocar em seguida, reescreva: por ter o código ao lado, a tela continua funcionando seja qual for a frase.",
          },
        },
      ],
    },
    {
      id: "o-campo-certo-na-tela",
      title: "O campo certo, na tela",
      covers: ["fs-erro-que-a-tela-entende--campos-marcados"],
      blocks: [
        {
          k: "texto",
          text: "A sua porta devolve uma lista de erros, e a recusa quer um objeto, com o caminho de um lado e a frase do outro. A conversão cabe em três linhas. Se um campo tem dois problemas, fique com o primeiro: a pessoa conserta uma coisa por vez.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Da lista para o objeto",
          code: 'const erros = [\n  { campo: "apto", motivo: "diga o apartamento" },\n  { campo: "horarios.1.fim", motivo: "depois do começo" },\n  { campo: "apto", motivo: "use algo como 12 ou 31B" },\n];\n\nconst campos = {};\nfor (const { campo, motivo } of erros) {\n  if (!Object.hasOwn(campos, campo)) campos[campo] = motivo;\n}\nconsole.log(JSON.stringify(campos));',
          output: '{"apto":"diga o apartamento","horarios.1.fim":"depois do começo"}',
          notes: [
            {
              from: 8,
              text: "As chaves no `for` tiram os dois campos de cada item, como na linha do catálogo.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-segunda-reserva-da-lista",
            kind: "lacunas",
            lang: "json",
            level: "pratica",
            title: "A segunda reserva da lista",
            prompt:
              "Nair pediu dois horários de uma vez, em `horarios`, cada um com `inicio` e `fim`. O primeiro está livre. O `inicio` do segundo bate com a reserva da Célia. Complete a recusa.",
            template:
              '{\n  "status": {{1}},\n  "title": "Este horário acabou de ser reservado. Escolha outro.",\n  "{{2}}": "horario-ocupado",\n  "campos": { "{{3}}": "este já tem dono" },\n  "{{4}}": "b81d04e2"\n}',
            blanks: [
              { accept: ["409"] },
              { accept: ["codigo"] },
              { accept: ["horarios.1.inicio"] },
              { accept: ["pedido"] },
            ],
            hints: [
              "O pedido está bem escrito. Ele bate com algo que já existe.",
              "O caminho tem três pedaços: a lista, a posição e o campo. As posições começam no zero.",
            ],
            explain:
              "Com a posição no caminho, a tela marca o segundo horário e deixa o primeiro em paz. Se a chave fosse só `inicio`, a Nair teria de adivinhar qual dos dois está tomado.",
          },
        },
        {
          k: "texto",
          text: "Do outro lado, a tela faz três coisas com esse objeto. A mesma resposta que diz o que há de errado diz onde, e isso poupa a pessoa de reler o formulário inteiro. Escreve cada frase junto do campo dela. Põe no campo o atributo `aria-invalid`, que conta a quem usa leitor de tela que ele está com problema. E leva o cursor ao primeiro campo marcado, com `focus()`, para a pessoa já sair digitando. O primeiro na ordem da tela, e não na ordem em que o servidor listou: quem recebe é gente, que lê de cima para baixo.",
        },
        {
          k: "texto",
          text: "E se vier uma chave que a tela não conhece? Vai acontecer: a aba está aberta desde ontem, e o servidor ganhou um campo hoje. Se a tela ignorar, a pessoa lê que deve conferir os campos marcados, e não há nenhum. Frase sem lugar vai para o aviso geral. É feio, e ela consegue sair do lugar.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-tela-que-ouve",
    kind: "web",
    level: "desafio",
    title: "A tela que ouve",
    prompt:
      "O envio e a limpeza das marcas antigas estão prontos, e um servidor de mentira responde com o formato da aula. Escreva `mostrarRecusa(corpo)`:\n- o `title` aparece em `#geral`;\n- cada frase de `campos` vai para o parágrafo do campo: a de `apto`, para `#erro-apto`;\n- o campo com erro ganha `aria-invalid` com o valor `true`, e os outros não;\n- o foco vai para o primeiro campo marcado, na ordem da tela;\n- frase de uma chave que não tem campo na tela aparece em `#geral`, junto do `title`.\n\nPara testar na prévia: a máquina 3 devolve uma chave desconhecida, e 08:00 está ocupado.",
    editable: ["js"],
    starter: {
      html: TELA,
      css: CSS,
      js: `${ENVIO}
function mostrarRecusa(corpo) {
  geral.textContent = corpo.title;
}
`,
    },
    solution: {
      html: TELA,
      css: CSS,
      js: `${ENVIO}
function mostrarRecusa(corpo) {
  const semLugar = [];
  for (const [campo, frase] of Object.entries(corpo.campos)) {
    const lugar = document.getElementById("erro-" + campo);
    if (!lugar) {
      semLugar.push(frase);
      continue;
    }
    lugar.textContent = frase;
    document.getElementById(campo).setAttribute("aria-invalid", "true");
  }
  geral.textContent = [corpo.title, ...semLugar].join(" ");
  form.querySelector('[aria-invalid="true"]')?.focus();
}
`,
    },
    tests: [
      {
        name: "cada frase aparece junto do seu campo",
        hint: '`document.getElementById("erro-" + campo)` acha o parágrafo.',
        check: `${FRASE} ${enviar("abc", "9", "")} return f('apto') === 'use algo como 12 ou 31B' && f('maquina') === 'escolha de 1 a 3' && f('inicio') === 'use algo como 14:00'`,
      },
      {
        name: "só o campo com erro fica marcado",
        hint: 'O atributo se põe com `setAttribute("aria-invalid", "true")`, no campo, e não no parágrafo.',
        check: `${FRASE} ${MARCA} ${enviar("12", "9", "14:00")} return !m('apto') && m('maquina') && !m('inicio') && f('apto') === '' && f('inicio') === ''`,
      },
      {
        name: "o foco vai para o primeiro campo marcado, na ordem da tela",
        hint: "O servidor manda as chaves na ordem dele. `querySelector` devolve o primeiro da página.",
        check: `${enviar("abc", "1", "")} return document.activeElement === $('#apto')`,
      },
      {
        name: "o foco acompanha: se só o começo está errado, vai para ele",
        check: `${enviar("12", "1", "")} return document.activeElement === $('#inicio')`,
      },
      {
        name: "sem campo nenhum, a frase da recusa aparece e nada fica marcado",
        hint: "Com `campos` vazio não há primeiro campo. `?.focus()` não reclama disso.",
        check: `${MARCA} ${enviar("31", "1", "08:00")} return textOf('#geral').includes('Este horário acabou de ser reservado') && !m('apto') && !m('maquina') && !m('inicio')`,
      },
      {
        name: "frase sem campo na tela vai para o aviso geral, com o `title`",
        hint: "Se `getElementById` devolveu nulo, guarde a frase numa lista e junte no fim.",
        check: `${enviar("31", "3", "14:00")} const t = textOf('#geral'); return t.includes('A máquina 3 só funciona com cartão.') && t.includes('Confira os campos marcados.')`,
      },
      {
        name: "ao enviar de novo, já certo, as marcas somem",
        check: `${FRASE} ${MARCA} ${enviar("abc", "9", "")} if (!m('apto')) return false; ${enviar("12", "1", "14:00")} return !m('apto') && !m('maquina') && f('apto') === '' && /reserva feita/i.test(textOf('#geral'))`,
      },
    ],
    hints: [
      "`Object.entries(corpo.campos)` devolve pares, e `for (const [campo, frase] of ...)` dá os dois nomes de uma vez.",
      "Em cada volta: ache o parágrafo; se ele não existe, guarde a frase; se existe, escreva nele e marque o campo.",
      "Só mexa no foco depois do laço, quando todas as marcas já estão postas.",
    ],
    explain:
      "A tela não compara frase nem adivinha campo: segue o objeto que recebeu. Amanhã o servidor acrescenta uma conferência, e a mensagem aparece no lugar certo sem que você toque aqui. No seu projeto, mostre também o `pedido`, pequeno, embaixo do aviso. É ele que vai evitar a próxima foto no grupo do prédio.",
  },
  recap: [
    "Toda recusa sai no mesmo formato: `status`, `title`, `codigo`, `campos` e `pedido`.",
    "O programa lê o código, que não muda. A pessoa lê a frase, que pode mudar.",
    "Esperado vem do catálogo e explica. Defeito vira 500 neutro, e o detalhe vai para o registro.",
    "O número do pedido nasce na entrada e liga a tela ao registro.",
    "Frase boa diz o que houve e o que fazer agora.",
    "A tela marca o campo pelo caminho, foca o primeiro e não esconde chave desconhecida.",
  ],
};
