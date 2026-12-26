import type { LessonProofs } from "../../proofs";

const NOME = `<label for="nome">Nome</label>`;
const NOITE = `<label><input type="radio" name="turma" value="noite"> Noite</label>`;
const ERRO_NOME = "Escreva o nome que vai no crachá.";
const ERRO_CELULAR = "O celular tem 11 números, com o DDD. Confira se falta algum.";
const ROTULO = `      <label for="cpf">CPF</label>\n`;
const TIPO = `type="text" inputmode="numeric"`;
const ERRO_CPF = "O CPF tem 11 números. Confira se falta algum.";
const ENVIANDO = "Enviando a sua reserva…";
const CAIU =
  "A internet caiu e a vaga ainda não foi guardada. O que você escreveu continua aqui: toque em Reservar de novo.";
const CHEGOU = "Vaga guardada. Até sábado, às 9h.";
const COM_ERRO = "  outline: 3px solid #b91c1c;\n";
const FOCO = `:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
`;
const ESPERA = "  background: #4b5563;\n";

export const proofs: LessonProofs = {
  "ficha-que-ajuda": {
    accept: [
      // Rótulos que falam como gente, campo dentro do rótulo e grupo com `role`.
      {
        swap: [
          [NOME, `<label for="nome">Como você se chama?</label>`],
          [
            `<label for="email">E-mail</label>
      <input id="email" name="email" type="email" autocomplete="email">`,
            `<label>Para onde mandamos a confirmação?
        <input name="email" type="email" autocomplete="email"></label>`,
          ],
          [
            `<label for="celular">Celular</label>`,
            `<label for="celular">Um telefone, se a aula mudar</label>`,
          ],
          [`autocomplete="tel"`, `autocomplete="tel-national"`],
          [`<legend>Turma</legend>`, `<legend>Qual horário você prefere?</legend>`],
        ],
      },
      {
        swap: [
          [
            `<fieldset>
      <legend>Turma</legend>`,
            `<div role="radiogroup" aria-labelledby="g"><b id="g">Escolha a turma</b>`,
          ],
          ["</fieldset>", "</div>"],
          [
            NOITE,
            `<input type="radio" name="turma" value="noite" id="n"> <label for="n">Noite</label>`,
          ],
        ],
      },
    ],
    reject: [
      { why: "um rótulo não está ligado", swap: [[NOME, "<label>Nome</label>"]] },
      { why: "o nome só existe no `placeholder`", swap: [[`${NOME}\n`, ""]] },
      {
        why: "rótulo invisível",
        swap: [[NOME, `<input hidden><label for="nome" hidden>Nome</label>`]],
      },
      {
        why: "todos os rótulos iguais",
        swap: [
          [NOME, `<label for="nome">Campo</label>`],
          [`<label for="email">E-mail</label>`, `<label for="email">Campo</label>`],
        ],
      },
      { why: "e-mail sem o tipo", swap: [[` type="email"`, ""]] },
      { why: "celular como número", swap: [[`type="tel"`, `type="number"`]] },
      { why: "celular sem preenchimento automático", swap: [[` autocomplete="tel"`, ""]] },
      {
        why: "nome com valor de preenchimento inventado",
        swap: [[`autocomplete="name"`, `autocomplete="nome"`]],
      },
      {
        why: "CPF como número",
        swap: [[`type="text" inputmode="numeric"`, `type="number" inputmode="numeric"`]],
      },
      { why: "CPF sem teclado de números", swap: [[` inputmode="numeric"`, ""]] },
      { why: "o grupo não tem nome", swap: [["<legend>Turma</legend>", ""]] },
      {
        why: "tocar na palavra não marca a opção",
        swap: [[NOITE, `<div><input type="radio" name="turma" value="noite"> Noite</div>`]],
      },
      { why: "o atributo `name` mudou", swap: [[`name="celular"`, `name="telefone"`]] },
    ],
  },
  "erro-junto-do-campo": {
    accept: [
      {
        swap: [
          [ERRO_NOME, "Falta o seu nome. É ele que vai no crachá"],
          [ERRO_CELULAR, "Faltam números. Não esqueça o DDD"],
          [`"dica-celular erro-celular"`, `"erro-celular dica-celular"`],
        ],
      },
    ],
    reject: [
      {
        why: "continua conferindo a cada tecla",
        swap: [[`data-confere="envio"`, `data-confere="tecla"`]],
      },
      { why: "mensagem que acusa", swap: [[ERRO_NOME, "Campo obrigatório"]] },
      { why: "mensagem vazia de sentido", swap: [[ERRO_CELULAR, "Erro neste campo aqui"]] },
      { why: "celular `inválido`", swap: [[ERRO_CELULAR, "Celular inválido: use o DDD"]] },
      { why: "a mensagem do nome não está ligada", swap: [[` aria-describedby="erro-nome"`, ""]] },
      {
        why: "a do celular não está ligada",
        swap: [["dica-celular erro-celular", "dica-celular"]],
      },
      { why: "a dica deixou de ser lida", swap: [["dica-celular erro-celular", "erro-celular"]] },
      {
        why: "a mensagem já aparece antes do erro",
        swap: [
          [
            `<p class="erro" id="erro-celular"></p>`,
            `<p class="erro" id="erro-celular">${ERRO_CELULAR.replace("O celular", "Ele")}</p>`,
          ],
        ],
      },
    ],
  },
  "a-ficha-da-dona-lucia": {
    accept: [
      // Outras palavras, `aria-live`, borda mais grossa e foco com sombra.
      {
        swap: [
          [ROTULO, `      <label for="cpf">Seu CPF, para a nota</label>\n`],
          [TIPO, `${TIPO} maxlength="20"`],
          [ERRO_CPF, "Faltou número? São onze ao todo."],
          [`role="status"`, `aria-live="polite"`],
          [ENVIANDO, "Reservando… não feche a página."],
          [
            CAIU,
            "Ficamos sem internet, e o seu lugar não foi reservado. Seus dados estão salvos na ficha. Tente outra vez.",
          ],
          [CHEGOU, "Seu lugar está garantido: sábado, 9 h."],
          [COM_ERRO, "  border-width: 5px;\n"],
          [FOCO, ":focus-visible {\n  outline: none;\n  box-shadow: 0 0 0 4px #1d4ed8;\n}\n"],
          [ESPERA, "  color: #500724;\n  background: #fbcfe8;\n"],
        ],
      },
      {
        swap: [
          [`<p id="aviso" role="status"`, `<output id="aviso"`],
          [`às 9h."></p>`, `às 9h."></output>`],
          [
            CAIU,
            "A conexão falhou. Sua vaga ainda não está confirmada, mas nada do que você digitou se perdeu: aperte Reservar novamente.",
          ],
          [CHEGOU, "Reserva confirmada! Esperamos você no sábado às nove."],
          [FOCO, ""],
        ],
      },
    ],
    reject: [
      { why: "o CPF não tem rótulo", swap: [[ROTULO, ""]] },
      {
        why: "o rótulo só existe para o leitor de tela",
        swap: [
          [ROTULO, ""],
          [TIPO, `${TIPO} aria-label="CPF"`],
        ],
      },
      {
        why: "CPF como número: colado com pontos, ele some",
        swap: [[TIPO, `type="number" inputmode="numeric"`]],
      },
      { why: "sem o teclado de números", swap: [[TIPO, `type="text"`]] },
      { why: "o limite corta o CPF com pontos", swap: [[TIPO, `${TIPO} maxlength="11"`]] },
      { why: "mensagem que não conta os números", swap: [[ERRO_CPF, "Erro neste campo aqui"]] },
      { why: "mensagem que acusa", swap: [[ERRO_CPF, "CPF inválido"]] },
      { why: "a mensagem não é lida com o campo", swap: [["dica-cpf erro-cpf", "dica-cpf"]] },
      { why: "a dica deixou de ser lida", swap: [["dica-cpf erro-cpf", "erro-cpf"]] },
      { why: "o aviso não é anunciado", swap: [[` role="status"`, ""]] },
      { why: "a espera não diz nada", swap: [[ENVIANDO, ""]] },
      { why: "a queda não explica nada", swap: [[CAIU, "Ocorreu um erro inesperado."]] },
      {
        why: "a queda não diz o que fazer",
        swap: [[CAIU, "A internet caiu e a vaga não foi guardada. Seus dados continuam aqui."]],
      },
      {
        why: "a queda não diz que os dados ficaram",
        swap: [[CAIU, "A internet caiu e a vaga não foi guardada. Tente de novo."]],
      },
      {
        why: "a queda não fala da vaga",
        swap: [[CAIU, "A internet caiu. Seus dados continuam aqui, tente de novo."]],
      },
      { why: "a confirmação é a mensagem de espera", swap: [[CHEGOU, "Enviando dados"]] },
      { why: "a confirmação não diz de quê", swap: [[CHEGOU, "Sucesso!"]] },
      {
        why: "a confirmação não lembra o dia e a hora",
        swap: [[CHEGOU, "Sua vaga está guardada."]],
      },
      { why: "o foco continua invisível", swap: [[FOCO, ":focus {\n  outline: none;\n}\n"]] },
      { why: "o erro só muda a cor da borda", swap: [[COM_ERRO, "  border-color: #b91c1c;\n"]] },
      { why: "o botão em espera parece igual", swap: [[ESPERA, "  cursor: wait;\n"]] },
      { why: "o botão em espera fica ilegível", swap: [[ESPERA, "  background: #d1d5db;\n"]] },
    ],
  },
};
