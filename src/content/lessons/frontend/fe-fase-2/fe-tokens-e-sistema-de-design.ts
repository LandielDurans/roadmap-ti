import type { Lesson } from "@/domain/lesson";

// ---------- Três temas lado a lado ----------
const ficha = (tema: string, nome: string) => `  <section class="tela" data-theme="${tema}">
    <h2>${nome}</h2>
    <div class="cartao">
      <p>Papelão, 32 kg</p>
      <p class="apoio">Pesado hoje, às 8h10</p>
      <button class="botao" type="button">Pesar outro</button>
    </div>
  </section>
`;
const TEMAS_HTML = `<main class="mesa">
${ficha("claro", "Claro")}${ficha("escuro", "Escuro")}${ficha("mar", "Recicla do Mar")}</main>
`;
const TEMAS_BASE = `/* Componentes. Nenhum deles sabe que tema está valendo. */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}
.mesa {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
}
.tela {
  padding: 1rem;
  color: var(--cor-texto);
  background: var(--cor-fundo);
}
h2 {
  margin: 0 0 0.75rem;
  font-size: 1rem;
}
.cartao {
  padding: 1rem;
  border-radius: 12px;
  background: var(--cor-superficie);
}
.cartao p {
  margin: 0 0 0.5rem;
}
.cartao .apoio {
  color: var(--cor-texto-apoio);
}
.botao {
  min-height: 44px;
  padding: 0.5rem 1rem;
  border: 0;
  border-radius: 8px;
  font: inherit;
  font-weight: 700;
  color: var(--cor-sobre-acao);
  background: var(--cor-acao);
}
`;

// ---------- Desafio: a tela da balança ----------
const BALANCA_HTML = `<main class="tela">
  <h1>Balança do galpão</h1>
  <p class="apoio">Turno da manhã. <a class="ligacao" href="#ontem">Ver pesagens de ontem</a></p>
  <section class="cartao">
    <p class="material">Papelão</p>
    <p class="peso">32,4 kg</p>
    <p class="aceita">Carga aceita</p>
    <button class="pesar" type="button">Pesar outra carga</button>
  </section>
  <p class="nota">Peso conferido por duas pessoas.</p>
  <button class="tema" type="button" id="tema">Trocar tema</button>
</main>
`;
const BALANCA_JS = `// Pronto: liga e desliga data-theme="escuro" no <html>.
const raiz = document.documentElement;
document.querySelector("#tema").addEventListener("click", () => {
  raiz.dataset.theme = raiz.dataset.theme === "escuro" ? "claro" : "escuro";
});
`;
const balanca = (c: {
  texto: string;
  fundo: string;
  apoio: string;
  acao: string;
  acaoSolta: string;
  sobre: string;
  superficie: string;
  borda: string;
  sucesso: string;
  nota: string;
}) => `body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: ${c.texto};
  background: ${c.fundo};
}
.tela {
  max-width: 24rem;
}
h1 {
  margin: 0;
  font-size: 1.5rem;
}
p {
  margin: 0 0 0.75rem;
}
.apoio {
  color: ${c.apoio};
}
.ligacao {
  color: ${c.acao};
}
.cartao {
  margin-bottom: 1rem;
  padding: 1.25rem;
  border: 1px solid ${c.borda};
  border-radius: 12px;
  background: ${c.superficie};
}
.peso {
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.1;
}
.aceita {
  color: ${c.sucesso};
}
.pesar {
  color: ${c.sobre};
  background: ${c.acaoSolta};
}
.nota {
  color: ${c.nota};
}
.tema {
  color: ${c.texto};
  background: ${c.superficie};
}
button {
  min-height: 44px;
  padding: 0.5rem 1rem;
  border: 1px solid ${c.borda};
  border-radius: 8px;
  font: inherit;
  font-weight: 700;
}
`;
/**
 * Todas as regras da folha, inclusive as de dentro de `@layer`, `@media` e de outra regra. `inteiro`
 * devolve o seletor completo de uma regra aninhada, com o do pai no lugar do `&`.
 */
const REGRAS =
  "const abre = (l) => [...l].flatMap((r) => [r, ...(r.cssRules ? abre(r.cssRules) : [])]); const regras = abre([...document.styleSheets].flatMap((f) => [...f.cssRules])); const inteiro = (r) => { const s = []; for (let x = r; x; x = x.parentRule) if (x.selectorText) s.unshift(x.selectorText); return s.reduce((pai, x) => !pai ? x : x.includes('&') ? x.replace(/&/g, ':is(' + pai + ')') : ':is(' + pai + ') ' + x, ''); };";
/** Regra que cita o tema só declara tokens, e vale no elemento que carrega o tema. */
const SO_TOKENS =
  "const soTokens = () => regras.filter((r) => r.style && inteiro(r).includes('data-theme')).every((r) => [...r.style].every((p) => p.startsWith('--') || p === 'color-scheme') && $$(inteiro(r)).every((e) => e.matches('html, body, [data-theme]')));";
/**
 * Cor escrita à mão fora de `:root` e dos blocos de tema: hexadecimal, função de cor ou nome que o
 * navegador reconheça, até como reserva de um `var()`. Mistura feita a partir de um token pode, e
 * também as cores de sistema, que são da pessoa (`ButtonText`, em `forced-colors`).
 */
const COR_SOLTA = String.raw`
const raizPura = (r) => inteiro(r) !== '' && inteiro(r).split(',').every((s) => /^(?::is\()*(?:html|:root)?(?::root)?\)*(?:(?::not\()?\[data-theme[^\]]*\]\)*)*$/.test(s.trim()));
const semCor = /^(?:currentcolor|transparent|inherit|initial|unset|revert|canvas(?:text)?|(?:link|visited|active)text|button(?:face|text|border)|field(?:text)?|(?:highlight|selecteditem|mark|accentcolor)(?:text)?|graytext)$/i;
const solta = (r) => r.style.cssText.replace(/url\([^)]*\)|"[^"]*"|'[^']*'/g, '').split(';').some((d) => {
  const nome = d.slice(0, d.indexOf(':')).trim();
  if (!nome || /^(?:transition|animation|will-change|font|content|grid|cursor|view|container|counter|appearance)/.test(nome)) return false;
  const valor = d.slice(d.indexOf(':') + 1).replace(/color-mix\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, (m) => m.includes('var(') ? '' : m).replace(/var\(\s*--[-\w]+/g, '(');
  if (/\b(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab|color|color-mix)\((?!\s*from \()/i.test(valor)) return true;
  return (valor.match(/[-#\w.%]+/g) ?? []).some((p) => /^(?:#[0-9a-f]+|[a-z]+)$/i.test(p) && !semCor.test(p) && CSS.supports('color', p));
});`;
/** Põe a raiz num tema, sem animação nem clique, e devolve a cor calculada. */
const PINTE =
  "const raiz = document.documentElement; const cor = (s, p) => css(s, p); const troque = (token, valor) => raiz.style.setProperty(token, valor);";

export const lesson: Lesson = {
  topicId: "fe-tokens-e-sistema-de-design",
  opening:
    "A cooperativa de reciclagem trocou o verde da marca por um azul. O Edson abriu o projeto, procurou `#2e8558`, substituiu nos 41 lugares e foi almoçar. Na segunda-feira o botão da balança continuava verde: ali alguém tinha escrito `rgb(46 133 88)`, que é a mesma cor. Pior foi o aviso de carga aceita, que ficou azul. Ele usava aquele código por coincidência, e ninguém no galpão entendeu mais se a carga tinha passado. O que faltava escrito no código?",
  goal: "No fim você separa valor de decisão em camadas, reconhece o nome que não sobrevive à troca de marca, monta temas sem tocar nos componentes, escreve a ficha de um botão e refaz a tela da balança sem nenhuma cor solta.",
  chapters: [
    {
      id: "o-nome-guarda-o-motivo",
      title: "O nome guarda o motivo",
      covers: [
        "fe-tokens-e-sistema-de-design--decisao-com-nome",
        "fe-tokens-e-sistema-de-design--o-que-vira-token",
      ],
      blocks: [
        {
          k: "texto",
          text: "`#2e8558` diz que cor é. Não diz por que ela está ali. O verde do botão era a cor da marca, e o verde do aviso queria dizer que deu certo. Duas decisões, com o mesmo valor por acaso. Token de design é uma decisão com nome: `--cor-acao` num lugar, `--cor-sucesso` no outro. No dia da troca, o Edson mudaria uma linha, e a linha certa.",
        },
        {
          k: "texto",
          text: "Vira token o que se repete porque alguém decidiu: cores, tamanhos de letra, espaços, raios, bordas, sombras, a duração e a curva das animações, a ordem de empilhamento. Não vira token o valor que só existe num lugar. O recuo de 3 px que alinha um ícone é um ajuste, e dar nome a ele só enche a lista. Um teste ajuda: se este número mudar, outro lugar tem de mudar junto? Se não, deixe o número onde está.",
        },
        {
          k: "texto",
          text: "Num projeto que já existe, comece por um inventário. Busque no código todo `#`, `rgb(` e `hsl(` e anote cada cor com o número de vezes em que aparece. É comum achar dezenas de cinzas. Junte os que ninguém distingue lado a lado e pergunte de cada grupo: para que serve? Se o mesmo grupo responde duas coisas, são dois tokens com um valor só, como o verde da cooperativa. Faça o mesmo com os espaços. Só depois escreva a primeira linha do arquivo.",
        },
        {
          k: "pense",
          question:
            "O raio de 12 px aparece no cartão, no campo de texto e na foto de perfil. Um token ou três?",
          answer:
            "Depende da decisão, e não do número. Se alguém escolheu um arredondado para tudo o que é caixa, é um token só. A foto de perfil talvez tenha 12 px por acaso e amanhã vire um círculo. Pergunte a quem desenhou. Quando ninguém lembra, comece com um: separar depois é mais fácil que descobrir quais dos três eram iguais de propósito.",
        },
        {
          k: "comparacao",
          left: {
            title: "Só o valor",
            verdict: "evite",
            text: "Quem trocar a marca precisa adivinhar qual verde é qual.",
            code: {
              lang: "css",
              code: ".pesar {\n  background: #2e8558;\n}\n.aceita {\n  color: #2e8558;\n}",
            },
          },
          right: {
            title: "A decisão",
            verdict: "prefira",
            text: "Os dois podem até ter a mesma cor hoje. Amanhã se separam sem briga.",
            code: {
              lang: "css",
              code: ".pesar {\n  background: var(--cor-acao);\n}\n.aceita {\n  color: var(--cor-sucesso);\n}",
            },
          },
        },
      ],
    },
    {
      id: "tres-camadas",
      title: "Três camadas, e a do meio trabalha",
      covers: [
        "fe-tokens-e-sistema-de-design--tres-camadas",
        "fe-tokens-e-sistema-de-design--nome-por-funcao",
      ],
      blocks: [
        {
          k: "diagrama",
          caption: "Cada camada só conhece a de baixo. A tela consome a do meio.",
          diagram: {
            type: "camadas",
            layers: [
              {
                label: "Componente: `--botao-perigo-fundo`",
                text: "só nasce quando há uma exceção de verdade",
              },
              {
                label: "Semântico: `--cor-acao`",
                text: "para que serve; é o que os componentes usam",
                accent: true,
              },
              {
                label: "Primitivo: `--azul-60`",
                text: "o que existe na paleta, sem dizer para quê",
              },
            ],
          },
        },
        {
          k: "texto",
          text: "A camada de baixo é a caixa de lápis: ali pode haver nomes de cor, porque ela só descreve o que existe. A do meio diz a função e aponta para a de baixo com `var()`. É nela que os componentes se apoiam. A de cima é rara. Criar `--cartao-fundo`, `--menu-fundo` e `--rodape-fundo` por precaução triplica a lista sem decidir nada.",
        },
        {
          k: "texto",
          text: "Na camada do meio, o nome precisa sobreviver a duas mudanças: o tema escuro e a troca de marca. `--cinza-claro` vira mentira quando o fundo escurece, porque o texto de apoio é escuro no tema claro e claro no escuro. `--cor-texto-apoio` continua verdade. Combine também a gramática: categoria, papel, variação, sempre nessa ordem. Sem isso, em três meses convivem `--cor-borda-campo`, `--campo-borda` e `--bordaCampo`, com três valores.",
        },
        {
          k: "texto",
          text: "Um bom teste para o nome é a pergunta de quem chega. Alguém vai escrever a legenda de uma foto e abre a lista: por qual palavra procura? Texto, apoio, legenda. Ninguém procura por cinza 70. Se duas pessoas da equipe escolhem tokens diferentes para o mesmo caso, o nome ainda não está pronto, ou falta uma linha dizendo quando usar cada um.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "nomes-que-vao-mentir",
            title: "Nomes que vão mentir",
            level: "aquecimento",
            lang: "css",
            prompt:
              "Esta é a camada semântica da cooperativa. Marque as quatro linhas com nome que descreve a aparência, e que viraria mentira num tema escuro ou na próxima troca de marca.",
            code: `:root {
  --cor-acao: var(--azul-60);
  --azul-do-botao: var(--azul-60);
  --fundo-branco: var(--branco);
  --cor-texto-apoio: var(--cinza-70);
  --cor-borda-campo: var(--cinza-50);
  --cinza-claro: var(--cinza-20);
  --espaco-entre-cartoes: var(--espaco-6);
  --cor-erro: var(--vermelho-60);
  --verde-novo: var(--verde-60);
}`,
            lines: [3, 4, 7, 10],
            hints: [
              "Leia só o lado esquerdo dos dois-pontos. O lado direito pode ter nome de cor à vontade.",
              "Imagine o tema escuro ligado. O nome ainda descreve o que se vê?",
            ],
            explain:
              "`--verde-novo` tem dois defeitos: a cor e o novo, que envelhece no dia seguinte. Repare que o valor de `--azul-do-botao` é o mesmo de `--cor-acao`. Quando dois nomes dizem a mesma coisa, fique com o que diz a função.",
          },
        },
        {
          k: "texto",
          text: "Há uma armadilha do CSS bem aqui, e ela pega gente experiente. Um `var()` dentro de uma propriedade personalizada é resolvido no elemento em que ela foi declarada. O que os filhos herdam é o resultado pronto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-faixa-que-nao-mudou",
            title: "A faixa que não mudou",
            level: "pratica",
            lang: "css",
            prompt:
              'A página tem um `<div class="faixa">` com um `<button>` dentro. A faixa redefine a cor da ação para roxo. De que cor fica o fundo do botão? Responda com o nome que está no CSS.',
            code: `:root {
  --cor-acao: green;
  --botao-fundo: var(--cor-acao);
}
.faixa {
  --cor-acao: purple;
}
button {
  background: var(--botao-fundo);
}`,
            accept: ["green", "Green", "verde", "Verde"],
            hints: [
              "Em que elemento `--botao-fundo` foi declarada? Quanto vale `--cor-acao` ali?",
              "A conta foi feita em `:root`, antes da faixa. O botão herda o resultado.",
            ],
            explain:
              "O botão continua verde. Se ele usasse `var(--cor-acao)` direto, ficaria roxo, porque aí a conta seria feita no próprio botão. É mais um motivo para os componentes consumirem o semântico, e para a camada de cima ser rara.",
          },
        },
      ],
    },
    {
      id: "um-arquivo-varias-saidas",
      title: "Um arquivo, várias saídas",
      covers: [
        "fe-tokens-e-sistema-de-design--formato-de-intercambio",
        "fe-tokens-e-sistema-de-design--tokens-no-codigo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Num site só, um arquivo CSS com as propriedades personalizadas resolve, e pode parar por aí. Quando há também um aplicativo, um editor de design e um e-mail, a mesma decisão precisa sair em vários idiomas. Para isso existe um formato em JSON, escrito pelo grupo comunitário Design Tokens, da W3C. A versão estável é a 2025.10. Vale saber o peso dela: relatório de grupo comunitário não é padrão oficial da W3C.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-arquivo-da-cooperativa",
            title: "O arquivo da cooperativa",
            level: "pratica",
            lang: "json",
            prompt:
              "No formato, o valor fica em `$value` e o tipo em `$type`, que o grupo passa para os tokens de dentro. Uma referência é o caminho do outro token, separado por pontos, entre chaves. Medida é do tipo `dimension`, com `value` e `unit`, em `px` ou `rem`. Complete: a ação usa o azul 60, e o espaço médio tem 16 px.",
            template: `{
  "cor": {
    "$type": "color",
    "azul": {
      "60": {
        "{{1}}": {
          "colorSpace": "srgb",
          "components": [0, 0.4, 0.8],
          "hex": "#0066cc"
        }
      }
    },
    "acao": { "$value": "{{2}}" }
  },
  "espaco": {
    "medio": {
      "$type": "{{3}}",
      "$value": { "value": 16, "unit": "{{4}}" }
    }
  }
}`,
            blanks: [
              { accept: ["$value"] },
              { accept: ["{cor.azul.60}"] },
              { accept: ["dimension"] },
              { accept: ["px"] },
            ],
            hints: [
              "As chaves que começam com `$` são do formato. As outras são os seus nomes.",
              "O caminho desce pelos grupos: `cor`, depois `azul`, depois `60`.",
            ],
            explain:
              "A referência é a camada do meio em JSON: `cor.acao` aponta, e quem guarda o valor é o primitivo. A cor vem como objeto porque o formato aceita espaços além do sRGB. O `hex` é opcional, para ferramentas que só entendem ele.",
          },
        },
        {
          k: "texto",
          text: "Uma ferramenta como o Style Dictionary lê esse arquivo e gera o CSS, o arquivo do Android, o do iOS. Em dezembro de 2026, a documentação dele avisava que o suporte à versão 2025.10 do formato ainda estava incompleto: abra cada arquivo gerado e confira as unidades antes de confiar. O importante é a direção: só um lugar é editado por gente, e o resto é gerado. Se alguém corrige uma cor na saída, a próxima geração apaga a correção. Escreva um comentário no topo do arquivo gerado dizendo isso.",
        },
        {
          k: "tabela",
          caption: "Uma decisão, `cor.acao`, em quatro lugares",
          head: ["Onde", "Como aparece", "Quem escreve"],
          rows: [
            ["Arquivo de tokens", "`cor.acao`, com a referência `{cor.azul.60}`", "Uma pessoa"],
            ["CSS", "`--cor-acao`", "A ferramenta"],
            ["Tailwind", "`bg-acao`", "O próprio Tailwind, a partir do CSS"],
            ["Editor de design", "Uma variável com o mesmo nome", "Importada do arquivo"],
          ],
        },
        {
          k: "texto",
          text: "O nome igual nos quatro lugares vale mais que a ferramenta. Quando quem desenha diz ação e quem programa lê ação, a conversa sobre a tela fica curta. E não comece pelo JSON se só existe um site: ele acrescenta um passo entre mudar e ver, e esse passo precisa se pagar.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "No Tailwind, os tokens viram classes",
          code: `@import "tailwindcss";

:root {
  --cor-acao: oklch(0.45 0.1 245);
}
@theme inline {
  --color-*: initial;
  --color-acao: var(--cor-acao);
}`,
          notes: [
            {
              from: 6,
              text: "`inline` faz a classe usar a sua variável direto. Sem ele, cai-se na armadilha do capítulo anterior.",
            },
            {
              from: 7,
              text: "Apaga as cores de fábrica. `bg-red-500` deixa de existir, e ninguém usa cor fora do sistema sem querer.",
            },
            { from: 8, text: "Cria `bg-acao`, `text-acao`, `border-acao` e as irmãs." },
          ],
        },
      ],
    },
    {
      id: "tema-troca-o-meio",
      title: "O tema troca só o meio",
      covers: ["fe-tokens-e-sistema-de-design--temas"],
      blocks: [
        {
          k: "texto",
          text: 'Um tema é uma segunda lista de valores para os mesmos nomes semânticos. Pode ser o escuro, o de alto contraste ou a marca de outra cooperativa. Ponha cada lista num seletor de atributo, como `[data-theme="escuro"]`, e os componentes dentro daquele elemento mudam sozinhos. O sinal de alarme é uma regra como `[data-theme="escuro"] .cartao`. Se um componente precisa saber em que tema está, falta um token, e a próxima tela vai precisar da mesma gambiarra.',
        },
        {
          k: "texto",
          text: "Cada tema é uma promessa que alguém confere. Os pares de cor que passavam no claro precisam ser medidos de novo, e a lista de pares da aula de cor serve de roteiro. Para quem pede mais contraste no sistema, a consulta `prefers-contrast: more` pode trocar os mesmos nomes por valores mais fortes, sem uma classe nova sequer.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "tres-temas-um-cartao",
            title: "Três temas, um cartão",
            level: "pratica",
            prompt:
              'A mesma tela aparece três vezes, e só a primeira tem tema. Escreva os outros dois no CSS:\n- `[data-theme="escuro"]` e `[data-theme="mar"]` dão valor aos seis tokens semânticos da lista clara;\n- no escuro, o fundo é mais escuro que o cartão, e o cartão é mais escuro que o texto;\n- a Recicla do Mar tem outra cor de ação, diferente da do claro e da do escuro;\n- em todas, cada texto tem contraste de 4,5 ou mais;\n- nenhuma regra de componente cita `data-theme`: as que citam só dão valor a tokens.',
            editable: ["css"],
            starter: {
              html: TEMAS_HTML,
              css: `[data-theme="claro"] {
  --cor-fundo: #f6f5f1;
  --cor-superficie: #ffffff;
  --cor-texto: #1f2a24;
  --cor-texto-apoio: #55635b;
  --cor-acao: #1d5b8f;
  --cor-sobre-acao: #ffffff;
}
[data-theme="escuro"] .cartao {
  background: #333333;
}

${TEMAS_BASE}`,
              js: "",
            },
            solution: {
              html: TEMAS_HTML,
              css: `[data-theme="claro"] {
  --cor-fundo: #f6f5f1;
  --cor-superficie: #ffffff;
  --cor-texto: #1f2a24;
  --cor-texto-apoio: #55635b;
  --cor-acao: #1d5b8f;
  --cor-sobre-acao: #ffffff;
}
[data-theme="escuro"] {
  --cor-fundo: #121a16;
  --cor-superficie: #1e2923;
  --cor-texto: #e9ede9;
  --cor-texto-apoio: #adb9b1;
  --cor-acao: #8fc3ee;
  --cor-sobre-acao: #10202e;
}
[data-theme="mar"] {
  --cor-fundo: #fdf6ee;
  --cor-superficie: #ffffff;
  --cor-texto: #2b2118;
  --cor-texto-apoio: #6a5a4a;
  --cor-acao: #9a3f12;
  --cor-sobre-acao: #ffffff;
}

${TEMAS_BASE}`,
              js: "",
            },
            tests: [
              {
                name: "os três temas dão valor aos seis tokens",
                hint: "Copie a lista do claro duas vezes e troque os valores.",
                check:
                  "return ['claro', 'escuro', 'mar'].every((t) => { const s = getComputedStyle($('.tela[data-theme=' + t + ']')); return ['--cor-fundo', '--cor-superficie', '--cor-texto', '--cor-texto-apoio', '--cor-acao', '--cor-sobre-acao'].every((n) => CSS.supports('color', s.getPropertyValue(n).trim())); })",
              },
              {
                name: "no escuro, fundo, cartão e texto vão do mais escuro ao mais claro",
                hint: "Sem sombra, é a claridade que diz quem está por cima.",
                check:
                  "const lum = (cor) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = cor; c.fillRect(0, 0, 1, 1); const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => (v / 255) ** 2.2); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const t = '[data-theme=escuro]'; const f = lum(css('.tela' + t, 'background-color')), c = lum(css(t + ' .cartao', 'background-color')), x = lum(css(t + ' .cartao p', 'color')); return f < c && c < x && f < 0.1",
              },
              {
                name: "a Recicla do Mar tem outra cor de ação",
                hint: "Só o `--cor-acao` dela precisa contar que a marca é outra.",
                check:
                  "const b = ['claro', 'escuro', 'mar'].map((t) => css('[data-theme=' + t + '] .botao', 'background-color')); return new Set(b).size === 3",
              },
              {
                name: "nos três, cada texto tem contraste de 4,5 ou mais",
                hint: "No escuro, a ação costuma ficar clara, e aí o texto em cima dela fica escuro.",
                check:
                  "return ['.tela h2', '.cartao p', '.botao'].every((s) => $$(s).length >= 3 && $$(s).every((e) => contrast(e) >= 4.5))",
              },
              {
                name: "nenhuma regra de componente cita `data-theme`",
                hint: "Apague a regra que pintava o cartão. O token faz o trabalho dela.",
                check: `${REGRAS} ${SO_TOKENS} return soTokens()`,
              },
            ],
            hints: [
              "O CSS dos componentes já está certo. Todo o trabalho fica no topo do arquivo.",
              "Comece pelo escuro: fundo quase preto, cartão um pouco mais claro, texto quase branco e ação em tom claro.",
              "Meça cada par no seletor de cor do DevTools. O par que mais falha é o texto do botão.",
            ],
            explain:
              "Dezoito linhas, três telas, e nenhum componente mudou. É assim que uma equipe pequena atende outra cooperativa sem duplicar o site. Falta uma decisão de verdade: quem confere os pares quando alguém criar o quarto tema?",
          },
        },
      ],
    },
    {
      id: "o-componente-e-a-ficha",
      title: "O componente e a ficha dele",
      covers: [
        "fe-tokens-e-sistema-de-design--terceira-vez",
        "fe-tokens-e-sistema-de-design--ficha-de-componente",
        "fe-tokens-e-sistema-de-design--documentacao-viva",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando um pedaço de tela merece virar componente? Use a regra da terceira vez. Na primeira, resolva ali mesmo. Na segunda, copie, sem culpa. Na terceira, você já viu três usos reais e sabe o que varia e o que é fixo: extraia. Quem extrai na primeira adivinha as variações, e erra. O mesmo vale para variante nova, que pede dois casos reais. Sem essa regra, o botão chega a quarenta opções, e ninguém sabe quais ainda estão em uso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-botao-de-natal",
            title: "O botão de Natal",
            level: "pratica",
            prompt:
              "A campanha de Natal pede um botão vermelho com um laço, que fica duas semanas numa página só. O que você faz com o componente `Botao`?",
            options: [
              {
                text: "Cria a variante `natal`, porque assim ela já fica pronta para o ano que vem",
                correct: false,
                feedback:
                  "No ano que vem o laço será outro. Até lá, toda pessoa que abrir a ficha vai ler uma variante que não pode usar.",
              },
              {
                text: "Aceita as propriedades `cor` e `enfeite`, e cada página escolhe o que quiser",
                correct: false,
                feedback:
                  "O componente deixa de decidir qualquer coisa. Em um mês há doze vermelhos, e o sistema só guarda o nome.",
              },
              {
                text: "Faz o botão na própria página, com os tokens, e deixa o componente como está",
                correct: true,
                feedback:
                  "É a primeira vez, num lugar só e com data para acabar. Usando os tokens de espaço e raio, ele parece da família sem entrar nela.",
              },
              {
                text: "Recusa o pedido, porque o sistema não prevê botão vermelho nem laço",
                correct: false,
                feedback:
                  "Sistema que só diz não é abandonado. O pedido é legítimo, e o que falta é o lugar certo para ele.",
              },
            ],
            hints: ["Quantos casos reais existem hoje? E quantos existirão em fevereiro?"],
            explain:
              "Anote o pedido. Se em março aparecer outra campanha, você terá dois casos e poderá ver o que eles têm em comum. O sistema cresce por repetição observada, e cada coisa que entra nele alguém vai manter.",
          },
        },
        {
          k: "texto",
          text: 'O componente vem com uma ficha: para que serve, quando não usar, as partes, as variantes, os estados, as regras do texto, o que o teclado e o foco fazem, o que acontece quando o conteúdo é longo. "Quando não usar" é a linha que mais economiza conversa. Um botão, por exemplo, faz algo na página. Para levar a pessoa a outro endereço existe o link, e quem troca os dois tira dela o abrir em nova aba. No teclado, Tab chega ao botão, e Enter ou Espaço acionam. Isso o navegador dá de graça num `<button>`, e a ficha só registra para ninguém estragar.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "a-ficha-do-botao",
            title: "A ficha do botão",
            level: "pratica",
            prompt:
              "Escreva a ficha curta do `Botao` da cooperativa, uma linha para cada item:\n- `Serve para:` o tipo de coisa que ele faz;\n- `Não use:` o caso em que o certo é outro elemento, e qual;\n- `Estados:` pelo menos o de foco, o desativado e o de espera enquanto a ação roda;\n- `Teclado:` as duas teclas que acionam um `<button>`;\n- `Texto longo:` o que acontece com a caixa quando o rótulo não cabe, sem cortar palavra.",
            starter: "Serve para:\nNão use:\nEstados:\nTeclado:\nTexto longo:",
            rules: [
              {
                name: "Diz para que serve",
                must: ["^[\\W\\d]{0,6}serve para[\\s*]*:.*\\p{L}{4,}.{8,}"],
                fix: "Que tipo de coisa acontece quando alguém aperta? Dê um ou dois exemplos da balança.",
              },
              {
                name: "Diz quando não usar, e o que usar no lugar",
                must: ["^[\\W\\d]{0,6}n[ãa]o use[\\s*]*:.*(\\blinks?\\b|<a|[âa]ncora)"],
                fix: "Pense em quem quer ir para outra página. Que elemento já faz isso?",
              },
              {
                name: "Lista os três estados",
                must: [
                  "^[\\W\\d]{0,6}estados[\\s*]*:.*foc[oau]",
                  "^[\\W\\d]{0,6}estados[\\s*]*:.*(desativ|desabilit|inativ|indispon)",
                  "^[\\W\\d]{0,6}estados[\\s*]*:.*(esper|carreg|envian|pesando|andamento|ocupad|aguard|process)",
                ],
                fix: "Percorra o botão no tempo: alguém chega nele pelo teclado, ele ainda não pode ser usado, ele está trabalhando.",
              },
              {
                name: "Diz as duas teclas",
                must: [
                  "^[\\W\\d]{0,6}teclado[\\s*]*:.*\\benter\\b",
                  "^[\\W\\d]{0,6}teclado[\\s*]*:.*(espa[çc]o|\\bspace\\b)",
                ],
                fix: "O navegador já dá as duas de graça num `<button>`. Vá até um botão com Tab e experimente.",
              },
              {
                name: "O texto longo não é cortado",
                must: [
                  "^[\\W\\d]{0,6}texto longo[\\s*]*:.*(quebr|cresc|aument|linha|altura|mais alt|estic|expand)",
                ],
                mustNot: [
                  "^[\\W\\d]{0,6}texto longo[\\s*]*:(?!.*(\\bsem\\b|\\bn[ãa]o\\b|\\bnunca\\b|\\bnada\\b)).*(cort|retic[êe]nc|esconde)",
                ],
                fix: "Um rótulo traduzido pode ter o dobro do tamanho. A caixa faz o quê?",
              },
            ],
            model:
              "Serve para: fazer algo nesta página, como pesar uma carga ou salvar um cadastro.\nNão use: para ir a outra página. Aí é um link, que a pessoa pode abrir em nova aba.\nEstados: normal, com o mouse em cima, com foco, apertado, desativado e em espera, com o rótulo Pesando.\nTeclado: Tab chega nele, Enter e Espaço acionam.\nTexto longo: quebra em duas linhas, e a altura cresce, com 44 px no mínimo.",
            hints: [
              "Escreva para quem entrou na equipe hoje e nunca viu este botão.",
              "Nos estados, lembre de quem usa teclado e de quem tem internet lenta.",
              "No texto longo, a resposta é a mesma da aula de tipografia: altura mínima no lugar da fixa.",
            ],
            explain:
              "Cinco linhas já evitam metade das perguntas. O que falta na sua, em comparação com o modelo, talvez seja um estado que ninguém desenhou. A plataforma confere se os itens estão lá. Se a ficha é boa, você descobre quando alguém usa o botão sem perguntar nada.",
          },
        },
        {
          k: "texto",
          text: "Guarde a ficha onde o componente mora, com exemplos que rodam. Pode ser o Storybook, uma ferramenta que monta um catálogo a partir do código, ou uma página simples do próprio projeto. Mostre os casos difíceis: o rótulo enorme, o desativado, o erro, os três temas. Um PDF bonito fica velho na semana seguinte, e ninguém percebe.",
        },
        {
          k: "texto",
          text: "Vale o mesmo para a tela de verdade: a cada tanto, abra três páginas do site ao lado do catálogo. Se o botão de uma delas não está na ficha, descubra por quê. Às vezes é descuido. Às vezes alguém tinha um problema que o sistema não resolvia, e resolveu sozinho. Essa segunda resposta é a melhor fonte de ideias que um sistema tem.",
        },
      ],
    },
    {
      id: "mudar-sem-quebrar",
      title: "Mudar sem quebrar quem usa",
      covers: [
        "fe-tokens-e-sistema-de-design--mudanca-e-descarte",
        "fe-tokens-e-sistema-de-design--sistema-para-a-ia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um sistema usado por três telas já tem três clientes. Dê versão a ele: em versão semântica, o primeiro número só muda quando algo que funcionava deixa de funcionar, e tirar um token é isso. Mantenha uma lista de mudanças escrita para quem usa. E, em vez de apagar, marque como obsoleto, com o substituto e um prazo. O formato JSON tem até um campo para isso, `$deprecated`.",
        },
        {
          k: "texto",
          text: 'Escreva a mudança do ponto de vista de quem recebe. "Refatoração dos tokens de cor" não ajuda. "O azul dos links escureceu; se você usa `--cor-acao` como fundo de texto, confira o contraste" diz o que fazer na segunda-feira. Mudar um valor também pode quebrar a tela de alguém, mesmo com o nome intacto.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "aposentar-um-nome",
            title: "Aposentar um nome",
            level: "pratica",
            prompt:
              "O token `--verde-marca` agora é azul e precisa virar `--cor-acao`. Outras duas equipes usam o sistema. Ponha os passos na ordem em que nada quebra em nenhum momento, e em que o aviso chega antes de alguém ver o código mudar.",
            items: [
              "Criar `--cor-acao` e fazer `--verde-marca` apontar para ele",
              "Publicar o aviso de obsoleto, com o substituto e o prazo",
              "Trocar os usos nas telas, uma por vez",
              "Procurar no código e confirmar que o nome antigo não aparece mais",
              "Apagar `--verde-marca` e publicar uma versão nova, com o primeiro número maior",
            ],
            hints: [
              "O aviso precisa indicar um substituto que já exista.",
              "Apagar é o último passo, e há uma conferência logo antes dele.",
            ],
            explain:
              "Durante semanas os dois nomes funcionam, e ninguém precisa mudar tudo na mesma tarde. A busca do quarto passo também é o seu termômetro: conte quantas cores e espaços soltos existem no código a cada mês. Se o número sobe, falta um token, ou falta alguém saber que ele existe.",
          },
        },
        {
          k: "texto",
          text: "A inteligência artificial aumenta a pressa e o desvio juntos. Pedida sem contexto, ela inventa um cinza por tela. Dê a ela um arquivo curto, na raiz do projeto, com três partes: os nomes, para que serve cada um e o que é proibido.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "SISTEMA.txt, uma página basta",
          code: `CORES
--cor-acao: botões e links. Um por tela em destaque.
--cor-sucesso: só para dizer que deu certo. Nunca em botão.
ESPAÇO
--espaco-1 a --espaco-8. Não existe valor no meio.
PROIBIDO
Cor em hexadecimal, rgb ou nome fora de tokens.css.
Componente novo sem ficha. Procure em /catalogo antes.`,
          notes: [
            {
              from: 3,
              text: "O uso proibido vale tanto quanto o permitido. Foi o que faltou no galpão.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-recibo-gerado",
            title: "O recibo que a IA gerou",
            level: "pratica",
            lang: "css",
            prompt:
              "A IA recebeu o arquivo e obedeceu quase sempre. O sistema tem tokens de cor, espaço, raio, sombra e letra. Marque as quatro linhas com valor solto.",
            code: `.recibo {
  padding: var(--espaco-4);
  border-radius: 10px;
  background: var(--cor-superficie);
  box-shadow: 0 2px 8px #00000022;
}
.recibo h2 {
  margin: 0;
  color: #2e8559;
  font-size: var(--letra-titulo);
}
.recibo .data {
  margin-top: 13px;
  color: var(--cor-texto-apoio);
}
.recibo .total {
  width: 100%;
  text-align: right;
}`,
            lines: [3, 5, 9, 13],
            hints: [
              "Zero e 100% não são decisões do sistema. Procure medidas e cores escritas à mão.",
              "Uma das cores é quase o verde antigo, com um dígito de diferença.",
            ],
            explain:
              "O `#2e8559` passaria por qualquer revisão no olho. Por isso a instrução precisa de um par: um lint, um verificador automático que reprova valor solto fora do arquivo de tokens. O arquivo ensina a ferramenta, e o lint confere se ela aprendeu.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "web",
    id: "a-balanca-sem-cor-solta",
    title: "A balança sem cor solta",
    level: "desafio",
    prompt:
      'A tela da balança tem treze cores escritas à mão. Refaça o CSS em duas camadas, sem mudar o HTML:\n- em `:root`, crie os primitivos com os nomes que quiser e oito semânticos que apontam para eles com `var()`: `--cor-fundo`, `--cor-superficie`, `--cor-texto`, `--cor-texto-apoio`, `--cor-borda`, `--cor-acao`, `--cor-sobre-acao` e `--cor-sucesso`;\n- `.pesar` e `.ligacao` seguem a ação, `.aceita` segue o sucesso, e `.apoio` e `.nota` seguem o texto de apoio;\n- a ação deixa de ser verde: use o azul novo, `#1d5b8f`; o sucesso continua com cor própria;\n- `:root[data-theme="escuro"]` só dá outro valor aos semânticos, e é por eles que o fundo escurece; nenhum componente cita o tema;\n- fora dos blocos `:root` não sobra cor escrita à mão;\n- nos dois temas, todo texto tem contraste de 4,5 ou mais.',
    editable: ["css"],
    starter: {
      html: BALANCA_HTML,
      css: balanca({
        texto: "#222222",
        fundo: "#f6f5f1",
        apoio: "#777777",
        acao: "#2e8558",
        acaoSolta: "rgb(46 133 88)",
        sobre: "white",
        superficie: "#fff",
        borda: "#d0d0d0",
        sucesso: "#2e8558",
        nota: "#7a7a7a",
      }),
      js: BALANCA_JS,
    },
    solution: {
      html: BALANCA_HTML,
      css: `:root {
  /* Primitivos: o que existe. */
  --branco: #ffffff;
  --areia-10: #f6f5f1;
  --musgo-10: #e9ede9;
  --musgo-30: #adb9b1;
  --musgo-50: #75847b;
  --musgo-70: #55635b;
  --musgo-85: #1e2923;
  --musgo-90: #1f2a24;
  --musgo-95: #121a16;
  --azul-30: #8fc3ee;
  --azul-60: #1d5b8f;
  --azul-90: #10202e;
  --verde-30: #93d3a4;
  --verde-60: #2b6b3f;

  /* Semânticos: para que serve. */
  --cor-fundo: var(--areia-10);
  --cor-superficie: var(--branco);
  --cor-texto: var(--musgo-90);
  --cor-texto-apoio: var(--musgo-70);
  --cor-borda: var(--musgo-50);
  --cor-acao: var(--azul-60);
  --cor-sobre-acao: var(--branco);
  --cor-sucesso: var(--verde-60);
}
:root[data-theme="escuro"] {
  --cor-fundo: var(--musgo-95);
  --cor-superficie: var(--musgo-85);
  --cor-texto: var(--musgo-10);
  --cor-texto-apoio: var(--musgo-30);
  --cor-acao: var(--azul-30);
  --cor-sobre-acao: var(--azul-90);
  --cor-sucesso: var(--verde-30);
}
${balanca({
  texto: "var(--cor-texto)",
  fundo: "var(--cor-fundo)",
  apoio: "var(--cor-texto-apoio)",
  acao: "var(--cor-acao)",
  acaoSolta: "var(--cor-acao)",
  sobre: "var(--cor-sobre-acao)",
  superficie: "var(--cor-superficie)",
  borda: "var(--cor-borda)",
  sucesso: "var(--cor-sucesso)",
  nota: "var(--cor-texto-apoio)",
})}`,
      js: BALANCA_JS,
    },
    tests: [
      {
        name: "os oito semânticos existem e apontam para primitivos",
        hint: "Cada `--cor-…` recebe um `var(--…)`. O valor de verdade mora no primitivo.",
        check: `${REGRAS} const r = regras.filter((x) => (x.selectorText ?? '').split(',').some((s) => /^\\s*(:root|html)\\s*$/.test(s))); return ['fundo', 'superficie', 'texto', 'texto-apoio', 'borda', 'acao', 'sobre-acao', 'sucesso'].every((n) => r.some((x) => /var\\(\\s*--/.test(x.style.getPropertyValue('--cor-' + n))) && CSS.supports('color', css(':root', '--cor-' + n).trim()))`,
      },
      {
        name: "trocar um semântico repinta só quem depende dele",
        hint: "Mude o valor de `--cor-acao` na prévia: o botão e o link mudam, e o aviso de carga aceita não.",
        check: `${PINTE} const ler = () => [cor('.pesar', 'background-color'), cor('.ligacao', 'color'), cor('.aceita', 'color'), cor('.apoio', 'color'), cor('.nota', 'color')]; const antes = ler(); troque('--cor-acao', 'rgb(1, 2, 3)'); await settle(); const a = ler(); troque('--cor-sucesso', 'rgb(4, 5, 6)'); troque('--cor-texto-apoio', 'rgb(7, 8, 9)'); await settle(); const b = ler(); return a[0] === 'rgb(1, 2, 3)' && a[1] === 'rgb(1, 2, 3)' && a[2] === antes[2] && a[3] === antes[3] && b[2] === 'rgb(4, 5, 6)' && b[3] === 'rgb(7, 8, 9)' && b[4] === 'rgb(7, 8, 9)'`,
      },
      {
        name: "a ação é o azul novo, e o sucesso tem cor própria",
        hint: "`#1d5b8f` vai num primitivo, e `--cor-acao` aponta para ele.",
        check:
          "return css('.pesar', 'background-color') === 'rgb(29, 91, 143)' && css('.ligacao', 'color') === 'rgb(29, 91, 143)' && css('.aceita', 'color') !== 'rgb(29, 91, 143)' && css('.aceita', 'color') !== css('.material', 'color')",
      },
      {
        name: "o tema escuro só troca tokens, e nenhum componente cita o tema",
        hint: 'Um bloco `:root[data-theme="escuro"]` só com linhas `--cor-…`: `background` e `color` ficam no `body`. Nada de `[data-theme] .cartao`.',
        check: `${REGRAS} ${SO_TOKENS} const lum = (cor) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = cor; c.fillRect(0, 0, 1, 1); const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => (v / 255) ** 2.2); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const claro = lum(css('body', 'background-color')); await click('#tema'); await settle(); const escuro = lum(css('body', 'background-color')); return claro > 0.5 && escuro < 0.1 && soTokens()`,
      },
      {
        name: "fora dos blocos de tokens não sobra cor escrita à mão",
        hint: "Procure `#`, `rgb` e nomes como `white` depois dos blocos `:root`, inclusive na reserva de um `var(--nome, …)`.",
        check: `${REGRAS} ${COR_SOLTA} return regras.filter((r) => r.style && !raizPura(r)).every((r) => !solta(r))`,
      },
      {
        name: "nos dois temas, todo texto tem contraste de 4,5 ou mais",
        hint: "Confira também o texto do botão, que muda junto com a ação.",
        check:
          "const ok = () => ['h1', '.apoio', '.ligacao', '.material', '.peso', '.aceita', '.pesar', '.nota', '.tema'].every((s) => $$(s).length > 0 && $$(s).every((e) => contrast(e) >= 4.5)); const a = ok(); await click('#tema'); await settle(); return a && ok()",
      },
    ],
    hints: [
      "Antes de escrever, dê um papel a cada cor do arquivo. Os três cinzas do texto viram dois tokens.",
      "Faça o claro inteiro primeiro: primitivos, semânticos e `var(--cor-…)` nos componentes. Depois copie os semânticos para o bloco escuro e aponte para outros primitivos.",
      "No escuro, ação clara pede texto escuro em cima. Se um componente não mudou de cor ao trocar o tema, ainda há um valor solto nele.",
    ],
    explain:
      "Era esta a tela do Edson. Agora a próxima troca de marca é uma linha, e o aviso de carga aceita não vai junto. As cores soltas eram treze, os nomes são oito, e cada um diz o seu motivo. O passo seguinte no seu projeto é repetir isso com os espaços e deixar um lint tomando conta.",
  },
  recap: [
    "Token é decisão com nome. O valor diz o que é, e o nome diz para que serve.",
    "Primitivo descreve, semântico dá função, e os componentes consomem o semântico.",
    "Nome por função sobrevive ao tema escuro e à troca de marca.",
    "Um arquivo é editado por gente, e o resto é gerado. O formato JSON é de um grupo comunitário.",
    "Tema troca os semânticos. Se o componente precisa saber o tema, falta um token.",
    "Extraia na terceira vez, escreva a ficha, aposente com aviso e deixe um lint conferindo.",
  ],
};
