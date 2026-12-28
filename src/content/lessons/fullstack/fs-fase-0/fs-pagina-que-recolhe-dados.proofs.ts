import type { LessonProofs } from "../../proofs";

const FORM = `<form>
  <label>Apartamento <input name="apto" required></label>
  <label>Dia <input name="dia" type="date" required></label>
  <label>Máquina <select name="maquina"><option value="1">1</option><option value="2">2</option></select></label>
  <button>Enviar</button>
</form>
`;
const APTO = `    <label for="apto">Apartamento</label>
    <input id="apto" name="apto" required>
`;
const FIM = `    <label for="fim">Fim</label>
    <input id="fim" name="fim" type="time" required>
`;
const TABELA = `  <table>
    <tr><th>Apto</th><th>Máquina</th><th>Início</th></tr>
    <tr><td>12</td><td>1</td><td>08:00</td></tr>
    <tr><td>31</td><td>2</td><td>08:00</td></tr>
    <tr><td>40</td><td>1</td><td>10:00</td></tr>
  </table>
`;

export const proofs: LessonProofs = {
  "da-folha-para-o-formulario": {
    accept: [
      // Campo dentro do rótulo.
      { answer: { html: FORM } },
      // Opção vazia no começo, com texto antes, e botão de envio em `input`.
      {
        swap: [
          [
            `    <option value="1">`,
            `    <option value="">Escolha</option>\n    <option value="1">`,
          ],
          ["<button>Reservar</button>", `<input type="submit" value="Quero este horário">`],
          [">Dia</label>", ">Que dia?</label>"],
        ],
      },
      // Primeira opção que só orienta, travada, e um botão de limpar.
      {
        swap: [
          [
            `    <option value="1">`,
            `    <option value="" disabled selected>Escolha</option>\n    <option value="1">`,
          ],
          [
            "<button>Reservar</button>",
            `<button>Reservar</button>\n  <input type="reset" value="Limpar">`,
          ],
        ],
      },
    ],
    reject: [
      { why: "o apartamento sem `name`", swap: [[` name="apto"`, ""]] },
      { why: "o dia como texto comum", swap: [[` type="date"`, ""]] },
      { why: "o apartamento pode ficar vazio", swap: [[`name="apto" required`, `name="apto"`]] },
      { why: "o dia pode ficar vazio", swap: [[`type="date" required`, `type="date"`]] },
      {
        why: "a máquina em campo de digitar",
        answer: {
          html: FORM.replace(/<select[\s\S]*<\/select>/, `<input name="maquina" value="1">`),
        },
      },
      {
        why: "o valor enviado é a palavra, e não o número",
        swap: [
          [`<option value="1">`, "<option>"],
          [`<option value="2">`, "<option>"],
        ],
      },
      { why: "um rótulo solto", swap: [[`<label for="dia">`, "<label>"]] },
      {
        why: "só placeholder",
        answer: {
          html: `<form><input name="apto" placeholder="Apartamento" required><input name="dia" type="date" required><select name="maquina"><option value="1">1</option><option value="2">2</option></select><button>Ok</button></form>`,
        },
      },
      {
        why: "rótulo ligado e vazio",
        swap: [[`<label for="apto">Apartamento</label>`, `<label for="apto"></label>`]],
      },
      {
        why: "os campos fora do `<form>`",
        answer: {
          html: `<form><button>Ok</button></form>${FORM.replace("<form>", "<div>").replace("</form>", "</div>")}`,
        },
      },
      {
        why: "o botão ficou de fora",
        swap: [["  <button>Reservar</button>\n</form>", "</form>\n<button>Reservar</button>"]],
      },
    ],
  },
  "escreva-os-pares": {
    accept: [{ answer: "apto=12\ndia=2027-03-20\nobs=" }],
    reject: [
      { why: "esquece o par vazio", answer: "apto=12\ndia=2027-03-20" },
      {
        why: "conta o campo travado",
        answer: "apto=12\ndia=2027-03-20\npredio=Bloco A\nobs=",
      },
      { why: "escreve o dia como a tela mostra", answer: "apto=12\ndia=20/03/2027\nobs=" },
    ],
  },
  "cabe-na-mao": {
    accept: [
      {
        // Outras unidades, margem só dos lados, altura mínima no lugar do `padding`.
        answer: {
          css: `body { margin: 0; padding: 16px; font-family: Verdana, sans-serif; line-height: 1.6; }
main { max-width: 600px; margin-left: auto; margin-right: auto; }
form { display: flex; flex-direction: column; gap: 14px; }
input, button { font-family: inherit; font-size: 1rem; min-height: 48px; }
`,
        },
      },
      {
        answer: {
          css: `body { margin: 0; padding: 1rem; font-family: Verdana, sans-serif; }
main { width: min(100%, 40rem); margin: 0 auto; }
p { line-height: 1.5; }
form { display: grid; }
input, button { font: inherit; padding: 1rem; }
form > * + * { margin-top: 1rem; }
`,
        },
      },
      // Folga por dentro do bloco: o teto escrito continua sendo 40rem.
      { swap: [["  margin: 0 auto;\n", "  margin: 0 auto;\n  padding: 0 1rem;\n"]] },
    ],
    reject: [
      { why: "largura fixa: não cabe no celular", swap: [["max-width: 40rem", "width: 40rem"]] },
      { why: "o teto continua largo demais", swap: [["max-width: 40rem", "max-width: 960px"]] },
      { why: "encostado na esquerda", swap: [["  margin: 0 auto;\n", ""]] },
      { why: "linhas grudadas", swap: [["  line-height: 1.5;\n", ""]] },
      { why: "itens colados", swap: [["  gap: 1rem;\n", ""]] },
      { why: "intervalo pequeno demais", swap: [["gap: 1rem", "gap: 0.5rem"]] },
      { why: "alvo pequeno para o polegar", swap: [["padding: 0.75rem", "padding: 0.25rem"]] },
      { why: "os campos com letra própria", swap: [["  font: inherit;\n", ""]] },
      {
        why: "esconde o que passa em vez de caber",
        swap: [["max-width: 40rem", "width: 40rem; overflow: hidden"]],
      },
    ],
  },
  "a-pagina-da-lavanderia": {
    accept: [
      {
        // Tabela com cabeçalho e corpo, rótulo em volta do campo, observação em caixa grande.
        swap: [
          [
            TABELA,
            `  <table>
    <thead><tr><th>Quem</th><th>Onde</th><th>Quando</th></tr></thead>
    <tbody>
      <tr><th>12</th><td>Máquina 1</td><td>8h</td></tr>
      <tr><th>31</th><td>Máquina 2</td><td>8h</td></tr>
      <tr><th>40</th><td>Máquina 1</td><td>10h</td></tr>
    </tbody>
  </table>
`,
          ],
          [APTO, `    <label>Seu apartamento <input name="apto" type="text" required></label>\n`],
          [`<input id="obs" name="obs">`, `<textarea id="obs" name="obs"></textarea>`],
          [`method="post"`, `method="POST"`],
        ],
      },
      {
        // A tabela em outra ordem de colunas e o botão com nome próprio.
        swap: [
          [
            `<tr><th>Apto</th><th>Máquina</th><th>Início</th></tr>
    <tr><td>12</td><td>1</td><td>08:00</td></tr>
    <tr><td>31</td><td>2</td><td>08:00</td></tr>
    <tr><td>40</td><td>1</td><td>10:00</td></tr>`,
            `<tr><th>Início</th><th>Máquina</th><th>Apto</th></tr>
    <tr><td>08:00</td><td>1</td><td>12</td></tr>
    <tr><td>08:00</td><td>2</td><td>31</td></tr>
    <tr><td>10:00</td><td>1</td><td>40</td></tr>`,
          ],
          ["<button>Reservar</button>", `<button type="submit">Guardar</button>`],
        ],
      },
      // As palavras da folha dentro das células.
      {
        swap: [
          [`<td>12</td><td>1</td>`, `<td>Apto 12</td><td>Máquina 1</td>`],
          [`<td>31</td>`, `<td>apartamento 31</td>`],
        ],
      },
    ],
    reject: [
      {
        why: "as três informações numa célula só",
        swap: [
          [
            TABELA,
            "  <table><tr><th>Reserva</th></tr><tr><td>12, máquina 1, 08:00</td></tr><tr><td>31, máquina 2, 08:00</td></tr><tr><td>40, máquina 1, 10:00</td></tr></table>\n",
          ],
        ],
      },
      {
        why: "a tabela sem linha de títulos",
        swap: [["    <tr><th>Apto</th><th>Máquina</th><th>Início</th></tr>\n", ""]],
      },
      {
        why: "falta uma reserva",
        swap: [["    <tr><td>31</td><td>2</td><td>08:00</td></tr>\n", ""]],
      },
      { why: "sem `method`, os pares vão no endereço", swap: [[` method="post"`, ""]] },
      { why: "não diz para onde enviar", swap: [[`action="/reservas" `, ""]] },
      { why: "um nome diferente do combinado", swap: [[`name="inicio"`, `name="hora"`]] },
      { why: "a observação sem `name`", swap: [[`id="obs" name="obs"`, `id="obs"`]] },
      {
        why: "um par a mais",
        swap: [
          [
            "<button>Reservar</button>",
            `<input name="predio" type="hidden" value="A"><button>Reservar</button>`,
          ],
        ],
      },
      { why: "a hora como texto", swap: [[`name="inicio" type="time"`, `name="inicio"`]] },
      { why: "falta a hora em que acaba", swap: [[FIM, ""]] },
      { why: "o fim como texto", swap: [[`name="fim" type="time"`, `name="fim"`]] },
      {
        why: "o início pode ficar vazio",
        swap: [[`name="inicio" type="time" required`, `name="inicio" type="time"`]],
      },
      {
        why: "o fim pode ficar vazio",
        swap: [[`name="fim" type="time" required`, `name="fim" type="time"`]],
      },
      { why: "a observação virou obrigatória", swap: [[`name="obs"`, `name="obs" required`]] },
      {
        why: "um rótulo ligado ao campo errado",
        swap: [[`<label for="obs">`, `<label for="apto">`]],
      },
      { why: "sem botão", swap: [["    <button>Reservar</button>\n", ""]] },
      {
        why: "o botão não envia",
        swap: [["<button>Reservar</button>", `<button type="button">Reservar</button>`]],
      },
    ],
  },
};
