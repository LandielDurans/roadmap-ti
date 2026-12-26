import type { LessonProofs } from "../../proofs";

const NOME = ' aria-label="Ligar para a pastelaria"';
const CONTA = `
  <script type="module">
    const total = document.querySelectorAll("#cardapio li").length;
    document.querySelector("#sabores").textContent = total + " sabores hoje";
  </script>
`;

export const proofs: LessonProofs = {
  "script-apressado": {
    accept: [
      { swap: [['type="module"', "type='module'"]] },
      { swap: [['type="module"', 'defer type="module"']] },
    ],
    reject: [
      {
        why: "`defer` não tem efeito em script escrito na página",
        swap: [['type="module"', "defer"]],
      },
      { why: "`async` também não", swap: [['type="module"', "async"]] },
      {
        why: "o script saiu do lugar",
        swap: [
          [
            `  <script type="module">
    const itens = document.querySelectorAll("#sacola li");
    document.querySelector("#total").textContent = itens.length + " itens na sacola";
  </script>
`,
            "",
          ],
          [
            "  </ul>\n",
            `  </ul>
  <script>
    const itens = document.querySelectorAll("#sacola li");
    document.querySelector("#total").textContent = itens.length + " itens na sacola";
  </script>
`,
          ],
        ],
      },
      {
        why: "o número foi escrito à mão, no lugar da conta",
        swap: [['itens.length + " itens na sacola"', '"3 itens na sacola"']],
      },
      {
        why: "o código de dentro mudou",
        swap: [
          ['<script type="module">', "<script>"],
          [
            'document.querySelector("#total").textContent = itens.length + " itens na sacola";',
            'setTimeout(() => { const itens = document.querySelectorAll("#sacola li"); document.querySelector("#total").textContent = itens.length + " itens na sacola"; }, 0);',
          ],
        ],
      },
    ],
  },
  "gaveta-sem-layout": {
    accept: [
      { swap: [["transform 250ms", "transform 300ms ease-out"]] },
      { swap: [["transform 250ms", "transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1)"]] },
      { swap: [["translateX(-100%)", "translateX(-240px)"]] },
      { swap: [["  transform: none;\n", "  transform: translateX(0);\n"]] },
      // A propriedade `translate`, e a posição base escrita de outro jeito.
      {
        swap: [
          ["transform: translateX(-100%)", "translate: -100%"],
          ["transition: transform", "transition: translate"],
          ["  transform: none;\n", "  translate: 0;\n"],
          ["  left: 0;\n", "  inset-inline-start: 0;\n"],
        ],
      },
      {
        swap: [["transform 250ms", "transform 250ms, visibility 250ms"]],
      },
    ],
    reject: [
      {
        why: "continua mudando `left`",
        swap: [
          ["  left: 0;\n", "  left: -240px;\n"],
          ["  transform: translateX(-100%);\n", ""],
          ["  transform: none;\n", "  left: 0;\n"],
          ["transition: transform", "transition: left"],
        ],
      },
      {
        why: "fechada, um pedaço da gaveta fica na tela",
        swap: [["translateX(-100%)", "translateX(-90%)"]],
      },
      {
        why: "o deslocamento somou com o `left` antigo, e ela abre fora da tela",
        swap: [["  left: 0;\n", "  left: -240px;\n"]],
      },
      { why: "a gaveta não abre", swap: [["  transform: none;\n", ""]] },
      {
        why: "a transição ainda é do `left`",
        swap: [["transition: transform", "transition: left"]],
      },
      { why: "o movimento ficou sem transição", swap: [["  transition: transform 250ms;\n", ""]] },
    ],
  },
  "narre-o-caminho": {
    accept: [
      {
        answer:
          "DNS: como uma agenda de telefones, troca o nome do site por um número.\nConexão: abre a conversa com o servidor e já cifra tudo.\nPedido: GET na página; volta um 200 com o HTML dentro.\nDOM: as etiquetas viram galhos de uma árvore.\nEstilo: casa cada regra do CSS com os elementos.\nLayout: mede tudo e põe cada caixa no lugar.\nPintura: colore letra por letra, borda por borda.\nComposição: junta as camadas numa imagem só.\nServidor não encontrado: foi o DNS que falhou\nBotão que desce: é o layout sendo refeito",
      },
      {
        answer:
          "1. DNS: pasteldapraca vira um endereço IP\n2. Conexao: TCP e depois TLS, uma ida e volta cada\n3. Pedido: o navegador pede, o servidor manda o HTML\n4. DOM: o HTML lido vira objetos ligados entre si\n5. Estilo: escolhe a regra que vence em cada um\n6. Layout: largura, altura e posição das caixas\n7. Pintura: preenche os pixels de cada camada\n8. Composicao: empilha as camadas e mostra\nServidor nao encontrado: etapa DNS\nBotao que desce: Layout.",
      },
      {
        answer:
          "- **DNS:** pergunta em que máquina a página mora.\n- **Conexão:** combina com ela um canal seguro.\n- **Pedido:** diz qual página quer e recebe o texto dela.\n- **DOM:** transforma esse texto em árvore, consertando erros.\n- **Estilo:** descobre a cor e a letra de cada galho.\n- **Layout:** faz as contas de tamanho e lugar.\n- **Pintura:** desenha tudo, sem mostrar ainda.\n- **Composição:** monta as folhas desenhadas na tela.\n\n- **Servidor não encontrado:** DNS, ninguém respondeu qual é o número.\n- **Botão que desce:** layout, porque a posição mudou.",
      },
    ],
    reject: [
      {
        why: "as etapas estão em ordem alfabética, e não na ordem em que acontecem",
        answer:
          "Composição: as camadas pintadas são empilhadas na tela.\nConexão: os dois lados combinam a criptografia.\nDNS: o navegador pergunta qual é o número de IP.\nDOM: o texto do HTML vira uma árvore de objetos.\nEstilo: decide que regras do CSS valem.\nLayout: calcula o tamanho e a posição das caixas.\nPedido: o navegador pede a página ao servidor.\nPintura: letras, cores e bordas viram pixels.\nServidor não encontrado: DNS\nBotão que desce: layout",
      },
      {
        why: "a pintura vem antes do layout",
        swap: [
          ["Layout: calcula o tamanho e a posição de cada caixa.\n", ""],
          [
            "Pintura: letras, cores e bordas viram pixels.\n",
            "Pintura: letras, cores e bordas viram pixels.\nLayout: calcula o tamanho e a posição de cada caixa.\n",
          ],
        ],
      },
      {
        why: "uma etapa não foi explicada",
        swap: [["Estilo: para cada elemento, decide que regras do CSS valem.", "Estilo: CSS"]],
      },
      {
        why: "falta uma das oito etapas",
        swap: [["Conexão: os dois lados se cumprimentam e combinam a criptografia.\n", ""]],
      },
      {
        why: "culpou a etapa errada pelo servidor não encontrado",
        swap: [["Servidor não encontrado: DNS", "Servidor não encontrado: pedido"]],
      },
      {
        why: "culpou a pintura pelo botão que desce",
        swap: [["Botão que desce: layout", "Botão que desce: pintura"]],
      },
    ],
  },
  "pastelaria-na-rua": {
    accept: [
      // O nome dentro do SVG, de dois jeitos.
      {
        swap: [
          [NOME, ""],
          ['<svg width="20"', '<svg role="img" aria-label="Ligar para a pastelaria" width="20"'],
        ],
      },
      {
        swap: [
          [NOME, ""],
          ['<path d="M4', '<title>Telefone da pastelaria</title><path d="M4'],
        ],
      },
      // Texto à vista ao lado do ícone.
      {
        swap: [
          [NOME, ""],
          ["</svg></button>", "</svg> Ligar</button>"],
          ["  width: 48px;\n", "  grid-auto-flow: column;\n  gap: 8px;\n"],
        ],
      },
      // O script no fim, a proporção pelo CSS e altura fixa no lugar do anúncio.
      {
        swap: [
          [CONTA, ""],
          ["</main>", `${CONTA.replace(' type="module"', "")}</main>`],
          [' width="600" height="240"', ""],
          ["  height: auto;\n", "  width: 100%;\n  aspect-ratio: 600 / 240;\n"],
          ["  min-height: 90px;\n", "  height: 90px;\n"],
        ],
      },
      { swap: [["  min-height: 90px;\n", "  min-height: 100px;\n"]] },
    ],
    reject: [
      {
        why: "a página continua dizendo 0 sabores",
        swap: [['<script type="module">', "<script>"]],
      },
      {
        why: "o número foi escrito à mão, sem o script",
        swap: [
          [CONTA, ""],
          ['<p id="sabores">contando</p>', '<p id="sabores">4 sabores hoje</p>'],
        ],
      },
      { why: "a foto empurra o botão", swap: [[' width="600" height="240"', ""]] },
      {
        why: "a proporção da foto está errada, e o lugar guardado também",
        swap: [['width="600" height="240"', 'width="600" height="600"']],
      },
      { why: "a foto sai espremida", swap: [["  height: auto;\n", ""]] },
      { why: "o anúncio empurra o botão", swap: [["  min-height: 90px;\n", ""]] },
      {
        why: "o espaço do anúncio é menor que o anúncio",
        swap: [["  min-height: 90px;\n", "  min-height: 60px;\n"]],
      },
      {
        why: "um buraco de 300 pixels no lugar do anúncio",
        swap: [["  min-height: 90px;\n", "  min-height: 300px;\n"]],
      },
      { why: "o botão do telefone continua sem nome", swap: [[NOME, ""]] },
      {
        why: "o nome só repete o papel",
        swap: [["Ligar para a pastelaria", "botão"]],
      },
      {
        why: "o nome descreve o desenho",
        swap: [["Ligar para a pastelaria", "Botão de ícone"]],
      },
    ],
  },
};
