import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ou-vai-ou-faz": {
    accept: [
      { answer: ["never", "href", "|", "@ts-expect-error"] },
      { answer: ["undefined", "href", "|", "@ts-expect-error"] },
    ],
    reject: [
      { why: "aceita os dois juntos", answer: ["string", "href", "|", "@ts-expect-error"] },
      {
        why: "exige as duas formas ao mesmo tempo",
        answer: ["never", "href", "&", "@ts-expect-error"],
      },
      { why: "cala o erro sem provar nada", answer: ["never", "href", "|", "@ts-ignore"] },
      { why: "chama o destino por outro nome", answer: ["never", "url", "|", "@ts-expect-error"] },
    ],
  },
  "quais-cores-viram-estilo": {
    accept: [{ answer: "bg-veludo\nbg-palco\nbg-[#7c3aed]" }],
    reject: [
      {
        why: "acha que a paleta de fábrica continua",
        answer: "bg-veludo\nbg-palco\ntext-red-600\nbg-[#7c3aed]",
      },
      { why: "acha que o colchete também foi barrado", answer: "bg-veludo\nbg-palco" },
      {
        why: "acha que o Tailwind roda o código",
        answer: "bg-veludo\nbg-palco\ntext-veludo\nbg-[#7c3aed]",
      },
    ],
  },
  "o-guarda-dos-colchetes": {
    accept: [
      // Uma expressão só, com `matchAll`.
      {
        answer: `const coresSoltas = (arquivos) =>
  arquivos.flatMap(({ nome, texto }) =>
    texto.split("\\n").flatMap((linha, i) =>
      [...linha.matchAll(/[^\\s"'\`]*\\[(?:#|rgb|hsl|oklch)[^\\s"'\`]*/g)].map((m) => nome + ":" + (i + 1) + " " + m[0])));`,
      },
      // Letra por letra, sem expressão regular.
      {
        answer: `function coresSoltas(arquivos) {
  const achados = [];
  for (const arquivo of arquivos) {
    let linha = 1, classe = "";
    for (const letra of arquivo.texto + " ") {
      if (" \\t\\n\\r'\\"\`".includes(letra)) {
        if (["[#", "[rgb", "[hsl", "[oklch"].some((c) => classe.includes(c))) achados.push(arquivo.nome + ":" + linha + " " + classe);
        classe = "";
        if (letra === "\\n") linha++;
      } else classe += letra;
    }
  }
  return achados;
}`,
      },
    ],
    reject: [
      { why: "conta a linha a partir do zero", swap: [["i + 1", "i"]] },
      { why: "barra toda medida entre colchetes", swap: [["/\\[(#|rgb|hsl|oklch)/", "/\\[/"]] },
      { why: "só conhece o `#`", swap: [["(#|rgb|hsl|oklch)", "#"]] },
      {
        why: "acusa o `#` fora do colchete",
        swap: [["/\\[(#|rgb|hsl|oklch)/", "/#|\\[(rgb|hsl|oklch)/"]],
      },
      { why: "não separa em aspas simples nem crase", swap: [["/[\\s\"'`]+/", '/[\\s"]+/']] },
      {
        why: "para no primeiro achado da linha",
        swap: [
          [
            `achados.push(\`\${nome}:\${i + 1} \${classe}\`);`,
            `{ achados.push(\`\${nome}:\${i + 1} \${classe}\`); break; }`,
          ],
        ],
      },
      {
        why: "junta achados repetidos",
        swap: [["return achados;", "return [...new Set(achados)];"]],
      },
      {
        why: "perde o `hover:` da frente",
        swap: [[`\${classe}\`);`, `\${classe.split(":").at(-1)}\`);`]],
      },
      {
        why: "diz só o nome do arquivo",
        answer:
          'function coresSoltas(a) { return a.filter((x) => x.texto.includes("[#")).map((x) => x.nome); }',
      },
    ],
  },
  "vista-o-menu": {
    accept: [
      // Sombra no foco, opacidade na opção proibida e tudo pelo mesmo atributo.
      {
        swap: [
          [
            '#menu li[aria-disabled="true"] {\n  color: #6b5f63;\n}\n#menu li[aria-disabled="true"][data-highlighted] {\n  color: #4c4246;\n  background: #ddd4cc;\n}',
            "#menu li[aria-disabled] {\n  opacity: 0.55;\n}",
          ],
          [
            "  outline: 3px solid #1b4f9c;\n  outline-offset: 2px;",
            "  box-shadow: 0 0 0 3px #1b4f9c;",
          ],
        ],
      },
      { swap: [["#menu li[data-highlighted] {", "[role=menuitem]:focus {"]] },
    ],
    reject: [
      {
        why: "o botão continua esperando a classe",
        swap: [['button[aria-expanded="true"]', "button.aberto"]],
      },
      {
        why: "o botão fica pintado aberto ou fechado",
        swap: [['button[aria-expanded="true"]', "button[aria-expanded]"]],
      },
      {
        why: "o destaque só aparece com o mouse",
        swap: [["#menu li[data-highlighted] {", "#menu li:hover {"]],
      },
      {
        why: "o destaque tem contraste baixo",
        swap: [
          ["  color: #fff;\n  background: #6d1f3a;", "  color: #fff;\n  background: #d9a7b6;"],
        ],
      },
      {
        why: "a opção proibida fica igual às outras quando é a da vez",
        swap: [
          [
            '#menu li[aria-disabled="true"][data-highlighted] {\n  color: #4c4246;',
            '#menu li[aria-disabled="true"][data-highlighted] {\n  color: #fff;',
          ],
        ],
      },
      {
        why: "a opção proibida parece normal",
        swap: [['#menu li[aria-disabled="true"] {', "#menu li.desligado {"]],
      },
      {
        why: "o foco do botão não aparece",
        swap: [
          [
            "button:focus-visible {\n  outline: 3px solid #1b4f9c;",
            "button:focus-visible {\n  outline: none;",
          ],
        ],
      },
    ],
  },
  "o-cartao-que-manda-na-tela": {
    accept: [{ answer: ["4", "5", "14"] }],
    reject: [
      { why: "`gap` é do lado de dentro", answer: ["3", "4", "5", "14"] },
      { why: "`padding` é do lado de dentro", answer: ["4", "5", "6"] },
      { why: "a imagem ocupa o cartão, e não a tela", answer: ["4", "5", "11"] },
      { why: "esquece a pergunta pela janela", answer: ["4", "5"] },
    ],
  },
  "o-botao-que-fica": {
    accept: [
      // Sem mapa, com a variante num atributo e estilos aninhados.
      {
        answer: {
          js: `function Botao(props) {
  const { variante, ocupado, children, ...nativos } = props;
  function aoClicar(e) {
    if (ocupado) return e.preventDefault();
    if (props.onClick) props.onClick(e);
  }
  nativos.type ??= "button";
  if (ocupado) nativos["aria-disabled"] = "true";
  return h("button", { ...nativos, className: "bt", "data-variante": variante || "principal", onClick: aoClicar }, h("span", null, children));
}`,
          css: `body { margin: 0; padding: 12px; font-family: sans-serif; color: #111; background: #fff; }
.linha { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); gap: 10px; }
.bt { min-block-size: 3rem; margin: 0; padding: 8px 14px; font: inherit; border: 1px solid; color: #fff; background: #222;
  &[data-variante=discreto] { color: #222; background: transparent; }
  &[data-variante=perigo] { background: #8f0000; }
  &[aria-expanded=true] { box-shadow: inset 0 -4px #222; }
  &[aria-disabled] { text-decoration: underline dotted; }
  &:disabled { opacity: .5; }
  &:focus { outline: 4px double #0a58ca; outline-offset: 2px; }
}`,
        },
      },
      // Booleano no atributo, como o React aceita.
      { swap: [['ocupado ? "true" : undefined', "ocupado"]] },
      { swap: [["  gap: 0.75rem;\n}\n.caso {", "  gap: 8px;\n}\n.caso {"]] },
    ],
    reject: [
      { why: "continua um `<div>`", swap: [['h("button", {', 'h("div", {']] },
      { why: "todo botão envia o formulário", swap: [['    type: "button",\n', ""]] },
      {
        why: "o tipo pedido por quem usa é ignorado",
        swap: [['    type: "button",\n    ...resto,\n', '    ...resto,\n    type: "button",\n']],
      },
      { why: "os atributos nativos se perdem", swap: [["    ...resto,\n", ""]] },
      { why: "sem variante, a classe sai vazia", swap: [['variante = "principal"', "variante"]] },
      {
        why: "ocupado com `disabled` perde o foco",
        swap: [
          [
            '"aria-disabled": ocupado ? "true" : undefined',
            '"aria-disabled": ocupado ? "true" : undefined, disabled: ocupado || resto.disabled',
          ],
        ],
      },
      {
        why: "ocupado ainda chama o `onClick`",
        swap: [["ocupado ? (e) => e.preventDefault() : onClick", "onClick"]],
      },
      {
        why: "ocupado ainda envia o formulário",
        swap: [["(e) => e.preventDefault()", "() => {}"]],
      },
      {
        why: "ocupado troca o texto por pontos",
        swap: [["  }, children);", '  }, ocupado ? "..." : children);']],
      },
      { why: "todos ficam ocupados", swap: [['ocupado ? "true" : undefined', '"true"']] },
      {
        why: "chama o `onClick` ao desenhar, e a tela não para de se refazer",
        swap: [[" : onClick,", " : onClick && onClick(),"]],
      },
      { why: "`onClick` não chega", swap: [[" : onClick,", " : undefined,"]] },
      {
        why: "perigo igual ao principal",
        swap: [['perigo: "botao perigo"', 'perigo: "botao principal"']],
      },
      { why: "aberto não muda nada", swap: [['.botao[aria-expanded="true"]', ".botao.aberto"]] },
      {
        why: "aberto pinta também o fechado",
        swap: [['.botao[aria-expanded="true"]', ".botao[aria-expanded]"]],
      },
      { why: "ocupado parece descansado", swap: [["  border-style: dashed;\n", ""]] },
      { why: "desligado parece disponível", swap: [[".botao:disabled {", ".botao.desligado {"]] },
      {
        why: "o texto claro do discreto não se lê",
        swap: [[".discreto {\n  color: #6d1f3a;", ".discreto {\n  color: #b59aa4;"]],
      },
      {
        why: "aberto perde o contraste",
        swap: [["  background: #ecd5dc;", "  background: #a0526b;"]],
      },
      { why: "o foco não aparece", swap: [["  outline: 3px solid #1b4f9c;", "  outline: none;"]] },
      {
        why: "o botão traz a própria margem",
        swap: [["  min-height: 44px;", "  min-height: 44px;\n  margin: 8px;"]],
      },
      { why: "a linha não dá espaço", swap: [["  gap: 0.75rem;\n", ""]] },
      {
        why: "baixo demais para o dedo",
        swap: [
          ["  min-height: 44px;", "  min-height: 30px;"],
          ["  padding: 0.5rem 1rem;", "  padding: 0 1rem;"],
        ],
      },
      {
        why: "altura fixa, e o texto vaza por baixo",
        swap: [["  min-height: 44px;", "  height: 44px;"]],
      },
      {
        why: "o texto comprido não quebra",
        swap: [["  overflow-wrap: anywhere;", "  white-space: nowrap;"]],
      },
      {
        why: "esconde o que não coube",
        swap: [
          [
            "  overflow-wrap: anywhere;",
            "  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;",
          ],
        ],
      },
      { why: "a linha não quebra em 280 px", swap: [["  flex-wrap: wrap;\n", ""]] },
    ],
  },
};
