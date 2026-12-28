import type { Lesson } from "@/domain/lesson";

// ---------- A rampa do casco ----------
const RAMPA_HTML = `<ol class="rampa">
  <li class="tom">1. fundo claro</li>
  <li class="tom">2. fundo de destaque</li>
  <li class="tom">3. borda leve</li>
  <li class="tom">4. botão</li>
  <li class="tom">5. botão apertado</li>
  <li class="tom">6. texto</li>
</ol>
`;
const RAMPA_BASE = `body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
}
.rampa {
  margin: 0;
  padding: 0;
  list-style: none;
}
.tom {
  padding: 1rem;
  color: var(--tom-6);
}
.tom:nth-child(n + 4) {
  color: #ffffff;
}
.tom:nth-child(1) {
  background: var(--tom-1);
}
.tom:nth-child(2) {
  background: var(--tom-2);
}
.tom:nth-child(3) {
  background: var(--tom-3);
}
.tom:nth-child(4) {
  background: var(--tom-4);
}
.tom:nth-child(5) {
  background: var(--tom-5);
}
.tom:nth-child(6) {
  background: var(--tom-6);
}
`;

// ---------- As ondas da semana ----------
const dia = (classe: string, nome: string, m: string, estado: string) =>
  `    <li class="dia ${classe}">
      <span class="nome">${nome}</span>
      <span class="barra" style="--altura: ${m.replace(",", ".")}"></span>
      <span class="valor">${m} m</span>
      <span class="estado">${estado}</span>
    </li>
`;
const ondas = (calmo: string, alto: string) => `<main>
  <h1>Ondas na barra</h1>
  <p class="regra">Com mais de 1,5 m a saída fecha. Em julho mudou <a href="#medida">o lugar da medida</a>, e os números antigos não se comparam.</p>
  <ul class="ondas">
${dia("calmo", "Seg", "0,8", calmo)}${dia("alto", "Ter", "2,1", alto)}${dia("calmo", "Qua", "1,3", calmo)}${dia("alto", "Qui", "1,9", alto)}${dia("calmo", "Sex", "1,1", calmo)}  </ul>
</main>
`;
const ONDAS_BASE = `body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #0f2533;
  background: #ffffff;
}
.ondas {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dia {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  padding: 0.5rem 0;
}
.nome {
  width: 2.5rem;
}
.barra {
  box-sizing: border-box;
  width: calc(var(--altura) * 4rem);
  height: 1.5rem;
}
`;

// ---------- Desafio ----------
const MARE_HTML = `<main>
  <h1>Maré em Barra Velha</h1>
  <p class="apoio">Atualizado às 3h50. <a href="#tabua">Como ler a tábua</a></p>
  <section class="painel">
    <p class="hora">Baixa às 5h12</p>
    <p class="apoio">0,3 m no canal</p>
    <p class="aviso">Atenção: vento forte depois das 9h</p>
  </section>
  <label for="barco">Nome do barco</label>
  <input id="barco" value="Es">
  <p class="erro">Erro: escreva o nome inteiro do barco</p>
  <button class="acao" type="button">Avisar a saída</button>
  <fieldset>
    <legend>Tema</legend>
    <label><input type="radio" name="tema" id="automatico" checked> Automático</label>
    <label><input type="radio" name="tema" id="claro"> Claro</label>
    <label><input type="radio" name="tema" id="escuro"> Escuro</label>
  </fieldset>
</main>
`;
const MARE_BASE = `/* Daqui para baixo tudo já usa os papéis. */
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: var(--texto);
  background: var(--fundo);
}
main {
  max-width: 26rem;
}
h1,
p {
  margin: 0 0 0.75rem;
}
a {
  color: var(--acao);
}
.apoio {
  color: var(--apoio);
}
.painel {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border-radius: 12px;
  background: var(--superficie);
}
.hora {
  font-size: 1.75rem;
  font-weight: 700;
}
.aviso {
  color: var(--aviso);
}
.erro {
  color: var(--erro);
}
label {
  display: block;
}
#barco {
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  margin-bottom: 0.5rem;
  padding: 0 0.75rem;
  border: 1px solid var(--borda);
  border-radius: 8px;
  font: inherit;
  color: var(--texto);
  background: var(--superficie);
}
.acao {
  min-height: 44px;
  margin-bottom: 1.5rem;
  padding: 0 1rem;
  border: 0;
  border-radius: 8px;
  font: inherit;
  font-weight: 700;
  color: var(--sobre-acao);
  background: var(--acao);
}
fieldset {
  border: 1px solid var(--borda);
}
:focus-visible {
  outline: 3px solid var(--foco);
  outline-offset: 2px;
}
`;

/** Razão entre duas cores quaisquer, com o mesmo ajudante que mede texto. */
const RAZAO =
  "const razao = (a, b) => { const p = document.createElement('i'); p.style.color = a; p.style.background = b; document.body.append(p); const r = contrast(p); p.remove(); return r; };";
/** A cor que sobra quando uma camada cai sobre a outra: listra transparente conta pelo que está atrás. */
const PINTA =
  "const pinta = (...camadas) => { const c = document.createElement('canvas').getContext('2d'); for (const cor of camadas) { c.fillStyle = cor; c.fillRect(0, 0, 1, 1); } return 'rgb(' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).join(' ') + ')'; };";
/** Luminosidade e croma em OKLCH, de qualquer cor que o navegador entenda. */
const LC =
  "const lc = (cor) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = cor; c.fillRect(0, 0, 1, 1); const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459945 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s) }; };";
const TEXTOS =
  "['h1', '.apoio', '.apoio a', '.hora', '.painel .apoio', '.aviso', 'label', '#barco', '.erro', '.acao', 'legend']";

export const lesson: Lesson = {
  topicId: "fe-cor-e-contraste",
  opening:
    "Meio-dia, sol a pino, e o Tião abre a tábua de marés no celular antes de soltar o barco. A hora da maré baixa está em cinza claro sobre branco. Ele inclina o aparelho, faz sombra com a mão e não lê nada. Às quatro da manhã seguinte, no escuro da cabine, a mesma tela branca o deixa sem enxergar o cais por um minuto. Quem escolheu as cores estava numa sala, às três da tarde. Dá para uma tela servir aos dois momentos?",
  goal: "No fim você monta uma rampa em `oklch()`, calcula o contraste de um par e monta os papéis de uma tela em tema claro e escuro, com cada par medido e nenhum recado que dependa só da cor.",
  chapters: [
    {
      id: "primeiro-o-papel",
      title: "Primeiro o papel, depois a cor",
      covers: [
        "fe-cor-e-contraste--papeis-antes-de-matizes",
        "fe-cor-e-contraste--paleta-com-origem",
        "fe-cor-e-contraste--significado-e-conflito",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma paleta de cinco cores bonitas dura até o segundo dia, quando alguém pede a cor do campo com foco. Comece pelos trabalhos que a cor vai fazer. Quase toda tela tem os mesmos: fundo, superfície (o que fica por cima do fundo, como um painel), texto principal, texto de apoio, borda, ação, foco, sucesso, aviso e erro. Escreva a lista com os espaços em branco. Só depois cada papel ganha uma cor, e uma cor sem papel não entra.",
        },
        {
          k: "texto",
          text: "E de onde vêm as cores? Se você não disser nada, vem o roxo com degradê que todo gerador entrega. Tire de um lugar ligado ao assunto: uma foto, um tecido, um impresso. O barco do Tião, fotografado de lado, rende cinco amostras. Anote também quanto da foto cada uma ocupa, porque a proporção é metade da paleta. O laranja da boia chama tanto justamente por ser pouco.",
        },
        {
          k: "tabela",
          caption: "Do barco aos papéis",
          head: ["Amostra", "Quanto da foto", "Papel na tela"],
          rows: [
            ["Areia clara da praia", "Mais da metade", "Fundo"],
            ["Azul escuro da sombra do casco", "Perto de um quinto", "Texto e texto de apoio"],
            ["Azul do casco", "Uma faixa", "Ação: o único destaque"],
            ["Madeira molhada", "Um pouco", "Aviso"],
            ["Laranja da boia", "Um ponto", "Contorno de foco"],
          ],
        },
        {
          k: "texto",
          text: "Na hora de colher, não confie num ponto só da foto: um grão de areia pode ser preto. Clique em três ou quatro lugares da mesma área e fique com o tom do meio. E não leve a amostra direto para a tela. O azul do casco é claro demais para letra pequena, então ele vira ponto de partida: fica o matiz, e a luminosidade você acerta depois, com o contraste na mão.",
        },
        {
          k: "texto",
          text: "Repare que só uma cor pede clique. Se a ação e o aviso tiverem o mesmo laranja, a pessoa para de saber o que é botão e o que é recado. Reserve as cores de estado para estado. E desconfie do que parece universal: na bolsa de valores chinesa, vermelho é alta e verde é queda.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-marca-e-vermelha",
            title: "A marca é vermelha",
            level: "pratica",
            prompt:
              "A cooperativa de pesca usa vermelho em tudo, do boné ao caminhão. No sistema dela, a mesma tela tem `Vender pescado`, usado o dia inteiro, e `Excluir registro`, que não tem volta. Como você resolve?",
            options: [
              {
                text: "Os dois em vermelho, e uma lixeira desenhada ao lado do texto de `Excluir registro`",
                correct: false,
                feedback:
                  "A lixeira ajuda, mas dois botões cheios da mesma cor pedem o clique com a mesma força. Com pressa, a mão vai no lugar de sempre, sem olhar o desenho.",
              },
              {
                text: "Vermelho cheio em `Vender pescado`; excluir vira botão só de contorno, afastado",
                correct: true,
                feedback:
                  "A cor da marca fica com a ação principal, e o perigo se distingue por forma, posição e verbo. Some uma confirmação que diga o que vai sumir.",
              },
              {
                text: "Um vermelho vivo para vender e um vermelho mais escuro para excluir",
                correct: false,
                feedback:
                  "Lado a lado a diferença aparece. Sozinho na tela, ninguém sabe se aquele é o vivo ou o escuro.",
              },
              {
                text: "Verde para vender e vermelho para excluir, como todo mundo já conhece",
                correct: false,
                feedback:
                  "O verde passa a disputar com a marca, e para quem não separa verde de vermelho os dois botões continuam iguais.",
              },
            ],
            hints: [
              "Imagine a tela impressa em preto e branco. Em qual proposta os dois botões ainda são diferentes?",
            ],
            explain:
              "Quando a cor já tem dono, separe por outra coisa: preenchido contra contorno, perto contra longe, verbo contra verbo. Escreva a decisão junto da paleta, senão a próxima pessoa vai pintar o botão de excluir de vermelho cheio por hábito.",
          },
        },
      ],
    },
    {
      id: "tres-numeros-que-obedecem",
      title: "Três números que obedecem",
      covers: ["fe-cor-e-contraste--oklch", "fe-cor-e-contraste--rampa-de-tons"],
      blocks: [
        {
          k: "texto",
          text: "`#1a5f8a` não conta nada sobre a cor. `oklch(0.48 0.1 240)` conta três coisas. O primeiro número é a luminosidade, de 0, preto, a 1, branco. O segundo é o croma, quanto de cor existe ali: zero é cinza, e na tela comum ele raramente passa de 0,3. O terceiro é o matiz, um ângulo no círculo das cores: perto de 30 é vermelho, 110 é amarelo, 145 é verde, e de 240 a 265 é azul.",
        },
        {
          k: "texto",
          text: "O HSL parece igual e engana no número mais importante. Nele, amarelo e azul puros têm o mesmo L, 50%. Olhe para os dois: um quase some no branco, o outro quase some no preto. Em OKLCH, o amarelo tem luminosidade 0,97 e o azul, 0,45, que é o que o olho diz. Por isso dá para trocar o matiz mantendo a luminosidade e chegar a uma cor de peso parecido.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Mesma luminosidade no papel, peso bem diferente no olho",
          code: ".selo-amarelo {\n  background: hsl(60 100% 50%);\n}\n.selo-azul {\n  background: hsl(240 100% 50%);\n}",
          notes: [
            { from: 2, text: "Contraste com o branco: 1,07." },
            {
              from: 5,
              text: "Contraste com o branco: 8,59. O mesmo L no HSL, oito vezes a razão.",
            },
          ],
        },
        {
          k: "texto",
          text: "Com três números obedientes, a rampa sai por regra. Rampa é a escada de tons de uma cor, do quase branco ao quase preto, de onde os papéis vão tirar valores. Fixe o matiz. Desça a luminosidade em passos iguais. E diminua o croma nas duas pontas, porque perto do branco e do preto a tela não consegue mostrar cor viva. Se você pedir, ela mostra outro tom no lugar, e a escada perde um degrau. Faça os cinzas do mesmo jeito, com um croma de 0,01 ou 0,02 no matiz da marca. Eles param de parecer sujos ao lado dela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "a-rampa-do-casco",
            title: "A rampa do casco",
            level: "pratica",
            prompt:
              "Os seis tons saíram iguais. Faça a rampa trocando os valores de `--tom-1` a `--tom-6`, todos em `oklch()`:\n- o mesmo matiz nos seis, o que você quiser;\n- a luminosidade desce em passos iguais, com folga de 0,02;\n- o primeiro tom tem luminosidade de 0,94 ou mais, e o último, de 0,30 ou menos;\n- o croma do primeiro e o do último valem no máximo metade do maior croma da rampa;\n- algum tom do meio tem croma de 0,08 ou mais, para a cor aparecer.",
            editable: ["css"],
            starter: {
              html: RAMPA_HTML,
              css: `:root {
  --tom-1: oklch(0.6 0.12 240);
  --tom-2: oklch(0.6 0.12 240);
  --tom-3: oklch(0.6 0.12 240);
  --tom-4: oklch(0.6 0.12 240);
  --tom-5: oklch(0.6 0.12 240);
  --tom-6: oklch(0.6 0.12 240);
}
${RAMPA_BASE}`,
              js: "",
            },
            solution: {
              html: RAMPA_HTML,
              css: `:root {
  --tom-1: oklch(0.96 0.02 240);
  --tom-2: oklch(0.82 0.07 240);
  --tom-3: oklch(0.68 0.11 240);
  --tom-4: oklch(0.54 0.11 240);
  --tom-5: oklch(0.4 0.08 240);
  --tom-6: oklch(0.26 0.04 240);
}
${RAMPA_BASE}`,
              js: "",
            },
            tests: [
              {
                name: "os seis tons estão em `oklch()` e têm o mesmo matiz",
                hint: "O terceiro número é igual nos seis. Vírgula entre os números invalida a cor.",
                check:
                  "const t = $$('.tom').map((e) => (/^oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\)$/.exec(css(e, 'background-color')) ?? []).slice(1).map(Number)); return t.length === 6 && t.every((c) => c.length === 3 && Math.abs(c[2] - t[0][2]) <= 1)",
              },
              {
                name: "a luminosidade desce em cinco passos iguais",
                hint: "Subtraia o último do primeiro e divida por 5: é o tamanho do passo.",
                check:
                  "const l = $$('.tom').map((e) => parseFloat(css(e, 'background-color').slice(6))); const passo = (l[0] - l[5]) / 5; return passo > 0.05 && l.slice(1).every((x, i) => Math.abs(l[i] - x - passo) <= 0.0205)",
              },
              {
                name: "começa em 0,94 ou mais e termina em 0,30 ou menos",
                hint: "O primeiro tom vai ser fundo, e o último vai ser texto.",
                check:
                  "const l = $$('.tom').map((e) => parseFloat(css(e, 'background-color').slice(6))); return l[0] >= 0.94 && l[0] <= 1 && l[5] <= 0.3 && l[5] >= 0",
              },
              {
                name: "o croma cai nas pontas e aparece no meio",
                hint: "O segundo número: pequeno no primeiro e no último, maior nos do meio.",
                check:
                  "const c = $$('.tom').map((e) => Number(css(e, 'background-color').split(' ')[1])); const maior = Math.max(...c); return Math.max(...c.slice(1, 5)) >= 0.08 && c[0] <= maior / 2 + 0.0005 && c[5] <= maior / 2 + 0.0005",
              },
            ],
            hints: [
              "Decida as duas pontas da luminosidade primeiro. O resto é conta.",
              "De 0,96 a 0,26 são 0,70. Em cinco passos, 0,14 cada: 0,96, 0,82, 0,68…",
              "Para o croma, algo como 0,02, 0,07, 0,11, 0,11, 0,08 e 0,04.",
            ],
            explain:
              "As pontas estão longe em luminosidade, e por isso os rótulos de lá se leem fácil. No meio aperta: nestes números, o branco sobre o tom do botão fica perto de 5, e o mínimo para texto comum é 4,5. Um quarto tom mais claro, com luminosidade de 0,60, já reprovaria. Medir é o próximo capítulo. Troque o 240 por 30 nas seis linhas e veja uma rampa de telha com o mesmo equilíbrio. Se um tom do meio parecer apagado em outro matiz, é a tela chegando ao limite: diminua um pouco o croma dele.",
          },
        },
      ],
    },
    {
      id: "a-conta-do-contraste",
      title: "A conta do contraste",
      covers: ["fe-cor-e-contraste--contraste-de-texto", "fe-cor-e-contraste--contraste-sem-texto"],
      blocks: [
        {
          k: "texto",
          text: "Contraste é uma relação entre dois, e tem fórmula. A WCAG calcula a luminância relativa de cada cor, um número de 0 a 1 que diz quanta luz ela devolve. Atenção: é outra medida, diferente da luminosidade do OKLCH. Some 0,05 às duas e divida a maior pela menor. Preto no branco dá 1,05 dividido por 0,05: 21, o máximo. No dia a dia, quem faz a conta é o DevTools. O que você precisa guardar é que o resultado muda quando muda o fundo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-cinza-na-areia",
            title: "O cinza foi para a areia",
            level: "pratica",
            prompt:
              "O texto de apoio tem luminância 0,18. Sobre o branco, de luminância 1, a razão dá 4,57, e ele passa. Alguém trocou o fundo da página por areia, de luminância 0,85. Qual é a razão agora, com duas casas?",
            answer: 3.91,
            tolerance: 0.02,
            unit: ": 1",
            hints: [
              "Some 0,05 a cada uma das duas luminâncias antes de dividir.",
              "0,90 dividido por 0,23.",
            ],
            explain:
              "Ninguém tocou no texto, e ele reprovou. É por isso que se mede o par, e não a cor. Toda vez que um fundo novo aparece, volte à lista de textos que ficam em cima dele.",
          },
        },
        {
          k: "tabela",
          caption: "O que a WCAG 2.2 exige no nível AA",
          head: ["O que é", "Mínimo", "Critério"],
          rows: [
            ["Texto comum, inclusive `placeholder`", "4,5", "1.4.3"],
            ["Texto grande: a partir de 24 px, ou de cerca de 18,5 px em negrito", "3", "1.4.3"],
            ["Borda, quando é ela que mostra onde está o campo", "3", "1.4.11"],
            ["Contorno de foco e outros sinais de estado", "3", "1.4.11"],
            ["Partes de um gráfico que carregam informação", "3", "1.4.11"],
            ["Controle desativado, logotipo, enfeite", "Nenhum", "Exceções"],
          ],
        },
        {
          k: "texto",
          text: "Para medir na sua página, abra o DevTools, clique no elemento e depois no quadradinho ao lado de `color`. O seletor mostra a razão contra o fundo e risca, no quadro de tons, as linhas do AA e do AAA: arraste a cor para o lado certo da linha. Faça uma tabela com todos os pares da tela, como a do próximo exercício. Dá trabalho uma vez, e depois ela responde sozinha quando alguém pede um cinza mais suave.",
        },
        {
          k: "texto",
          text: "A própria explicação da W3C avisa que não se arredonda: 4,499 reprova. E o mínimo é o mínimo. O Tião ao sol precisa de mais do que 4,5, então, no dado que ele veio buscar, passe de 7, que é o nível AAA. Você vai encontrar ferramentas que mostram outra medida, a APCA. Use como segunda opinião. A norma em vigor continua pedindo a razão de cima, e o rascunho da WCAG 3, na versão de setembro de 2026, ainda não escolheu a conta que virá.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-tabela-de-pares",
            title: "Quem reprova na tabela de pares?",
            level: "pratica",
            lang: "texto",
            prompt:
              "Esta é a tabela de pares da tela de marés, medida no DevTools. Marque as quatro linhas que reprovam no nível AA.",
            code: `texto comum de 16 px sobre o fundo: 4,49
título de 28 px, peso comum, sobre o fundo: 3,20
rótulo do botão, 19 px em negrito, sobre a ação: 3,40
nome da aba, 19 px, peso comum, sobre o fundo: 3,40
dica dentro do campo, 16 px, sobre a superfície: 3,90
única borda que mostra o campo, contra o fundo: 2,60
contorno de foco contra o fundo: 3,10
botão desativado, texto de 16 px: 2,30`,
            lines: [1, 4, 5, 6],
            hints: [
              "Para cada linha, primeiro decida o mínimo: é texto comum, texto grande, parte de um controle ou exceção?",
              "Duas linhas têm 19 px e a mesma razão. Só uma delas conta como texto grande.",
              "A dica dentro do campo é o `placeholder`, e ela é texto como outro qualquer.",
            ],
            explain:
              "4,49 não vira 4,5. Com 19 px, só o negrito entra na faixa de 3. O botão desativado está isento, e mesmo assim pense nele: se a pessoa precisa entender o que falta para ativá-lo, um aviso em texto ajuda mais que qualquer razão.",
          },
        },
      ],
    },
    {
      id: "e-sem-a-cor",
      title: "E sem a cor?",
      covers: ["fe-cor-e-contraste--cor-nunca-sozinha"],
      blocks: [
        {
          k: "pense",
          question:
            "O painel mostra bolinhas: verde para saída aberta, vermelha para saída fechada. As duas passam no contraste de 3 contra o fundo. O que ainda falha?",
          answer:
            "Quem não separa verde de vermelho vê duas bolinhas iguais. Quem imprime em preto e branco também. O critério 1.4.1, nível A, pede que a cor nunca seja o único jeito de dizer algo. Contraste e pista extra são exigências separadas, e cumprir uma não cumpre a outra.",
        },
        {
          k: "texto",
          text: "A pista extra pode ser palavra, forma, posição ou padrão. A palavra é a melhor, porque também chega ao leitor de tela. Erro tem frase, estado tem rótulo, e link no meio do parágrafo tem sublinhado. Existe uma saída para quem insiste em tirar o sublinhado: a W3C descreve uma técnica em que o link precisa ter 3 de razão contra o texto em volta, além dos 4,5 contra o fundo. É difícil achar uma cor que cumpra as duas contas. O sublinhado custa menos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "as-ondas-da-semana",
            title: "As ondas da semana",
            level: "pratica",
            prompt:
              "Este gráfico só fala por cor, e fala baixo. Conserte o HTML e o CSS:\n- em cada `.estado`, escreva se a saída está aberta ou fechada, pela regra do parágrafo: a mesma palavra nos três dias calmos, outra nos dois dias altos;\n- as barras contrastam pelo menos 3 com o fundo da página, no preenchimento ou num contorno de 2 px ou mais;\n- as barras `.alto` têm mais uma diferença que não seja cor: contorno, listras (`repeating-linear-gradient`) ou outra altura;\n- o link do parágrafo se reconhece em preto e branco, sublinhado;\n- todo texto tem contraste de 4,5 ou mais.",
            editable: ["html", "css"],
            starter: {
              html: ondas("", ""),
              css: `${ONDAS_BASE}.calmo .barra {
  background: #86efac;
}
.alto .barra {
  background: #fca5a5;
}
.estado {
  color: #94a3b8;
}
a {
  color: #0369a1;
  text-decoration: none;
}
`,
              js: "",
            },
            solution: {
              html: ondas("Aberta", "Fechada"),
              css: `${ONDAS_BASE}.calmo .barra {
  background: #15803d;
}
.alto .barra {
  border: 3px solid #7f1d1d;
  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);
}
.estado {
  font-weight: 700;
}
a {
  color: #0369a1;
}
`,
              js: "",
            },
            tests: [
              {
                name: "cada dia diz com palavras se a saída abre ou fecha",
                hint: "O texto vai no HTML, dentro de cada `.estado`. Com mais de 1,5 m, a saída fecha.",
                check:
                  "const nao = /(?:n[ãa]o|nunca|sem)(?: est[áa])? /.source; const p = (s) => $$(s).map((e) => textOf(e).toLowerCase().replace(/[.!]/g, '').replace(new RegExp(nao + '(?:abert|abre|liber|permit|pode)', 'g'), 'fechada ').replace(new RegExp(nao + '(?:fech|proib|interdit|bloque)', 'g'), 'aberta ')); const c = p('.calmo .estado'), a = p('.alto .estado'); const fecha = /fech|proib|interdit|suspens|cancel|bloque|sem sa[íi]da/, abre = /abert|\\babre|liber|permit|pode sair/; return c.length === 3 && a.length === 2 && new Set(c).size === 1 && new Set(a).size === 1 && abre.test(c[0]) && !fecha.test(c[0]) && fecha.test(a[0]) && !abre.test(a[0])",
              },
              {
                name: "as barras contrastam pelo menos 3 com o fundo",
                hint: "Escureça as duas cores. Em listras sem contorno, as duas cores da listra contam.",
                check: `${RAZAO} ${PINTA} const fundo = css('body', 'background-color'); return $$('.barra').every((b) => { const s = getComputedStyle(b); let op = 1; for (let e = b; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity); const ve = (...cs) => razao(pinta(fundo, pinta(fundo, ...cs).replace(')', ' / ' + op + ')')), fundo) >= 3; const linha = (l, estilo, cor) => parseFloat(l) >= 1.99 && estilo !== 'none' && ve(cor); const contorno = linha(s.outlineWidth, s.outlineStyle, s.outlineColor) || ['top', 'right', 'bottom', 'left'].every((x) => linha(css(b, 'border-' + x + '-width'), css(b, 'border-' + x + '-style'), css(b, 'border-' + x + '-color'))); const cores = s.backgroundImage.match(/(?:rgba?|oklch|oklab|lch|lab|hsla?|color)\\([^()]*\\)/g) ?? [s.backgroundColor]; return box(b).width > 20 && box(b).height > 7 && (contorno || cores.every((c) => ve(s.backgroundColor, c))); })`,
              },
              {
                name: "as barras altas têm outra diferença além da cor",
                hint: "Um `border` largo, um `repeating-linear-gradient` ou uma `height` maior já bastam.",
                check:
                  "const f = (b) => { const s = getComputedStyle(b); return [s.backgroundImage !== 'none', s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) >= 2, s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2, Math.round(box(b).height / 4), s.borderRadius].join(); }; return $$('.alto .barra').every((a) => $$('.calmo .barra').every((c) => f(a) !== f(c)))",
              },
              {
                name: "o link do parágrafo está sublinhado",
                hint: "Alguém escreveu `text-decoration: none`.",
                check:
                  "const s = getComputedStyle($('.regra a')); return s.textDecorationLine.includes('underline') || (parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== 'none')",
              },
              {
                name: "todo texto tem contraste de 4,5 ou mais",
                hint: "O `.estado` nasceu em cinza claro.",
                check:
                  "return ['h1', '.regra', '.regra a', '.nome', '.valor', '.estado'].every((s) => $$(s).every((e) => contrast(e) >= 4.5 && textOf(e) !== ''))",
              },
            ],
            hints: [
              "Comece pelas palavras. Depois delas, a cor vira reforço.",
              "Verde e vermelho escuros passam fácil de 3 sobre o branco. Experimente `#15803d` e `#b91c1c`.",
              "Na barra alta, `border: 3px solid` com um tom mais escuro já é outra forma.",
            ],
            explain:
              "Agora o gráfico responde à pergunta em cinza, no papel e em voz alta. No DevTools, a aba de renderização simula as deficiências de visão de cores mais comuns: use nas suas telas antes de publicar. E não perca tempo caçando a cor perfeita: a palavra já fez o trabalho.",
          },
        },
      ],
    },
    {
      id: "quatro-da-manha",
      title: "Quatro da manhã",
      covers: ["fe-cor-e-contraste--tema-escuro", "fe-cor-e-contraste--tema-no-css"],
      blocks: [
        {
          k: "texto",
          text: "O tema escuro do Tião não é o claro do avesso. No claro, um painel parece mais alto por causa da sombra. No escuro a sombra some, e quem está por cima precisa ser mais claro que o fundo. Preto absoluto tira o espaço dessas camadas, então comece um pouco acima, com luminosidade perto de 0,2. Cor viva sobre escuro parece vibrar: suba a luminosidade e baixe o croma. Os papéis são os mesmos, os valores são outros, e a tabela de pares se mede de novo, inteira.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Um papel, dois valores",
          code: ":root {\n  color-scheme: light dark;\n  --fundo: light-dark(oklch(0.97 0.01 85), oklch(0.2 0.02 240));\n  --texto: light-dark(oklch(0.25 0.04 240), oklch(0.93 0.01 85));\n}\n:root:has(#claro:checked) {\n  color-scheme: light;\n}",
          notes: [
            {
              from: 2,
              text: "Avisa que a página sabe viver nos dois. O navegador escolhe pelo sistema e acerta também campos e barras de rolagem.",
            },
            { from: 3, text: "O primeiro valor vale no claro, o segundo no escuro." },
            {
              from: 6,
              to: 8,
              text: "A escolha manual ganha do sistema. Basta mudar o `color-scheme`: todos os `light-dark()` acompanham.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-escolhe-o-tema",
            title: "Quem escolhe o tema?",
            level: "aquecimento",
            lang: "css",
            prompt:
              "O celular do Tião está no tema escuro. A página tem um parágrafo com a classe `hora` e só este CSS. Escreva o nome da cor que a letra terá.",
            code: `:root {
  color-scheme: light;
}
.hora {
  color: light-dark(navy, white);
}`,
            accept: [
              "navy",
              "Navy",
              "azul-marinho",
              "azul marinho",
              "Azul-marinho",
              "Azul marinho",
            ],
            hints: [
              "`light-dark()` não pergunta ao celular. Ele olha para o `color-scheme` do elemento.",
              "A página declarou que só conhece um dos dois temas.",
            ],
            explain:
              "Com `color-scheme: light`, a página nunca fica escura, seja qual for o sistema. É o primeiro lugar para olhar quando o tema escuro não aparece. O outro engano é esquecer a linha: sem ela, vale o claro.",
          },
        },
        {
          k: "texto",
          text: "Ofereça também a escolha manual, porque tem quem goste do sistema escuro e leia melhor no claro. E lembre dela na próxima visita. Essa parte pede JavaScript, que chega na fase 3: guardar a escolha no navegador e aplicá-la antes de a página aparecer, para não piscar. `light-dark()` e `oklch()` já constavam como amplamente disponíveis no Baseline em dezembro de 2026.",
        },
      ],
    },
    {
      id: "o-fundo-que-nao-para",
      title: "O fundo que não para quieto",
      covers: ["fe-cor-e-contraste--fundo-variavel"],
      blocks: [
        {
          k: "texto",
          text: "Sobre uma foto não existe uma razão de contraste, existem milhares, uma por ponto. Você não controla a próxima foto, então garanta o pior caso. Para letra branca, o pior fundo é o branco puro, a espuma da onda. Ponha uma camada escura entre a foto e o texto e calcule como se a foto fosse toda branca. Se passa ali, passa em qualquer foto. O mesmo cuidado vale para toda cor transparente: um cinza a 60% tem um contraste sobre o papel e outro sobre o painel.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-camada-e-a-espuma",
            title: "A camada e a espuma",
            level: "pratica",
            prompt:
              "Uma foto tem espuma branca, com 255 em cada canal. Por cima dela vai `rgb(0 0 0 / 0.6)`: a camada cobre 60%, e 40% do que está atrás continua aparecendo. Que valor, de 0 a 255, cada canal mostra na tela?",
            answer: 102,
            tolerance: 0.5,
            unit: "por canal",
            hints: ["O preto contribui com 60% de zero. Falta a parte da espuma.", "40% de 255."],
            explain:
              "`rgb(102 102 102)` com letra branca dá 5,74, e passa. Com a camada em 50%, o resultado seria um cinza de 128 e a razão cairia para 3,95: reprovado, mesmo que a foto de hoje, mais escura, pareça ótima.",
          },
        },
        {
          k: "texto",
          text: "Falta um trabalho repetitivo: o tom do botão com o mouse em cima, o do botão apertado, o fundo clarinho do aviso. `color-mix()` calcula esses tons a partir da cor base, e eles acompanham a troca de tema sem você inventar mais valores.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Um estado que nasce da cor base",
          code: `.acao {
  color: var(--sobre-acao);
  background: var(--acao);
}
.acao:hover {
  background: color-mix(in oklch, var(--acao), black 15%);
}`,
          notes: [
            {
              from: 6,
              text: "85% da ação e 15% de preto. Com texto quase branco sobre `oklch(0.45 0.1 245)`, a razão sobe de 7,15 para 9,65. Já no escuro, com ação clara e texto escuro, ela cai de 9,86 para 6,40: escurecer o botão ajuda num tema e atrapalha no outro.",
            },
          ],
        },
        {
          k: "texto",
          text: "Por isso a cor calculada forma um par novo e vai para a tabela com os outros. O computador faz a mistura. Quem confere se dá para ler é você.",
        },
      ],
    },
  ],
  challenge: {
    kind: "web",
    id: "mare-de-dia-e-de-noite",
    title: "A maré, de dia e de noite",
    level: "desafio",
    prompt:
      "A tela do Tião já usa os dez papéis, e o primeiro bloco do CSS traz valores ruins e um tema só. Reescreva esse bloco e escolha as suas cores:\n- `Claro` e `Escuro` trocam o tema, e `Automático` declara os dois, para seguir o sistema: nos três casos, com `color-scheme` no `:root`;\n- nos dois temas, todo texto tem contraste de 4,5 ou mais;\n- nos dois, a borda do campo e o contorno de foco têm 3 ou mais contra o fundo da página;\n- no claro, o fundo tem luminosidade OKLCH de 0,9 ou mais; no escuro, de 0,12 a 0,30;\n- no escuro, `.painel` é mais claro que o fundo, com diferença de 0,03 ou mais na luminosidade;\n- a cor do botão tem menos croma no escuro que no claro.",
    editable: ["css"],
    starter: {
      html: MARE_HTML,
      css: `:root {
  --fundo: #ffffff;
  --superficie: #f8fafc;
  --texto: #64748b;
  --apoio: #94a3b8;
  --borda: #e2e8f0;
  --acao: #38bdf8;
  --sobre-acao: #ffffff;
  --foco: #bae6fd;
  --aviso: #f59e0b;
  --erro: #f87171;
}

${MARE_BASE}`,
      js: "",
    },
    solution: {
      html: MARE_HTML,
      css: `:root {
  color-scheme: light dark;
  --fundo: light-dark(oklch(0.97 0.01 85), oklch(0.2 0.02 240));
  --superficie: light-dark(oklch(1 0 85), oklch(0.27 0.025 240));
  --texto: light-dark(oklch(0.25 0.04 240), oklch(0.93 0.01 85));
  --apoio: light-dark(oklch(0.45 0.04 240), oklch(0.78 0.02 240));
  --borda: light-dark(oklch(0.58 0.04 240), oklch(0.6 0.03 240));
  --acao: light-dark(oklch(0.45 0.1 245), oklch(0.8 0.08 235));
  --sobre-acao: light-dark(oklch(0.99 0.005 85), oklch(0.2 0.02 240));
  --foco: light-dark(oklch(0.55 0.15 45), oklch(0.8 0.12 65));
  --aviso: light-dark(oklch(0.45 0.09 70), oklch(0.85 0.1 80));
  --erro: light-dark(oklch(0.45 0.16 28), oklch(0.78 0.1 25));
}
:root:has(#claro:checked) {
  color-scheme: light;
}
:root:has(#escuro:checked) {
  color-scheme: dark;
}

${MARE_BASE}`,
      js: "",
    },
    tests: [
      {
        name: "`Automático` declara os dois temas, e os outros dois escolhem um",
        hint: "São três regras: `:root` com os dois, e uma para cada botão marcado, com `:has()`.",
        check:
          "const e = () => css(':root', 'color-scheme'); const a = e(); await click('#claro'); await settle(); const c = e(); await click('#escuro'); await settle(); const d = e(); return /light/.test(a) && /dark/.test(a) && /light/.test(c) && !/dark/.test(c) && /dark/.test(d) && !/light/.test(d)",
      },
      {
        name: "no claro, todo texto tem contraste de 4,5 ou mais",
        hint: "Meça cada papel de texto contra o fundo e contra a superfície, e o texto do botão contra a ação.",
        check: `await click('#claro'); await settle(); return ${TEXTOS}.every((s) => $$(s).every((e) => contrast(e) >= 4.5))`,
      },
      {
        name: "no escuro, todo texto tem contraste de 4,5 ou mais",
        hint: "Texto claro sobre escuro. Se a ação ficou clara, o texto em cima dela precisa ser escuro.",
        check: `await click('#escuro'); await settle(); return ${TEXTOS}.every((s) => $$(s).every((e) => contrast(e) >= 4.5))`,
      },
      {
        name: "nos dois temas, borda e foco têm 3 ou mais contra o fundo",
        hint: "Borda clarinha é bonita e invisível. O contorno de foco aparece fora do campo, sobre o fundo da página.",
        check: `${RAZAO} const ok = async () => { $('#barco').focus(); await settle(); const f = css('body', 'background-color'); return razao(css('#barco', 'border-top-color'), f) >= 3 && razao(css('#barco', 'outline-color'), f) >= 3 && css('#barco', 'outline-style') !== 'none'; }; await click('#claro'); await settle(); const a = await ok(); await click('#escuro'); await settle(); return a && (await ok())`,
      },
      {
        name: "o fundo é claro no claro e escuro no escuro, sem preto absoluto",
        hint: "O primeiro número do `oklch()`: 0,9 ou mais num tema, de 0,12 a 0,30 no outro.",
        check: `${LC} const f = () => lc(css('body', 'background-color')).l; await click('#claro'); await settle(); const c = f(); await click('#escuro'); await settle(); const e = f(); return c >= 0.899 && e >= 0.118 && e <= 0.302`,
      },
      {
        name: "no escuro, o painel fica mais claro que o fundo",
        hint: "Sem sombra, é a luminosidade que mostra quem está por cima.",
        check: `${LC} await click('#escuro'); await settle(); return lc(css('.painel', 'background-color')).l - lc(css('body', 'background-color')).l >= 0.028`,
      },
      {
        name: "a ação tem menos croma no escuro",
        hint: "O segundo número do `oklch()` de `--acao`.",
        check: `${LC} const c = () => lc(css('.acao', 'background-color')).c; await click('#claro'); await settle(); const a = c(); await click('#escuro'); await settle(); return a - c() >= 0.004`,
      },
    ],
    hints: [
      "Faça um tema de cada vez. Marque `Claro` na prévia, acerte os dez papéis e só depois escreva o segundo valor de cada `light-dark()`.",
      "Um jeito de começar: no claro, textos com luminosidade de 0,25 a 0,45 sobre fundo de 0,97. No escuro, textos de 0,78 a 0,93 sobre fundo de 0,2.",
      "O texto do botão também é um par: `--sobre-acao` claro num tema e escuro no outro. A troca de tema são três regras de `color-scheme`, como no exemplo do capítulo.",
    ],
    explain:
      "Nenhum componente soube que o tema mudou: só o bloco de papéis tem dois valores. Se você quiser um terceiro tema, de alto contraste, a lista de papéis serve de novo. O que muda é o jeito: `light-dark()` só tem dois lugares, e o terceiro pede outro bloco, com os mesmos nomes e valores próprios. Falta o teste que a plataforma não faz: abra a sua tela no sol do meio-dia e depois com a luz apagada.",
  },
  recap: [
    "Liste os papéis, tire as cores de um lugar ligado ao assunto e anote a proporção. Um destaque só.",
    "Em OKLCH, a luminosidade acompanha o olho. Rampa: matiz fixo, luminosidade em passos, menos croma nas pontas.",
    "Contraste é do par. Texto comum pede 4,5, texto grande e partes de controle pedem 3, sem arredondar.",
    "Nada depende só da cor: erro tem frase, estado tem palavra, link tem sublinhado.",
    "Tema escuro é outra paleta para os mesmos papéis, com `light-dark()` e `color-scheme`, e tudo medido de novo.",
    "Fundo que varia se resolve pelo pior caso.",
  ],
};
