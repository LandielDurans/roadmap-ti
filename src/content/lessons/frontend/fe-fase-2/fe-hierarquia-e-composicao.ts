import type { Lesson } from "@/domain/lesson";

const BASE_CSS = `body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #0f172a;
  background: #f8fafc;
}
h1,
h2,
p,
ol {
  margin: 0;
}
`;

// ---------- Rebaixe o resto ----------
const GRITO_HTML = `<main>
  <p class="faixa">Nova tabela para motos a partir de sábado</p>
  <section class="saida">
    <p class="rotulo">Próxima saída</p>
    <p class="hora">14h40</p>
    <p class="detalhe">Embarque pelo portão 2</p>
  </section>
  <a class="acao" href="#historia">Ver a história da travessia</a>
</main>
`;
const HORA_CSS = `.hora {
  font-size: 1.75rem;
  font-weight: 700;
}
`;
const GRITO_CSS = `${BASE_CSS}main {
  display: grid;
  gap: 1.5rem;
  justify-items: start;
}
${HORA_CSS}
/* Daqui para baixo, tudo pode mudar. */
.faixa {
  padding: 0.75rem;
  border: 3px solid #0f172a;
  font-size: 1.5rem;
  font-weight: 800;
  background: #facc15;
}
.saida {
  padding: 1rem;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 4px 16px rgb(15 23 42 / 0.3);
}
.rotulo {
  font-size: 1.5rem;
  font-weight: 700;
  color: #b91c1c;
}
.detalhe {
  font-size: 1.5rem;
  font-weight: 700;
}
.acao {
  padding: 1rem 2rem;
  border-radius: 12px;
  font-size: 1.5rem;
  font-weight: 700;
  color: #ffffff;
  text-decoration: none;
  background: #b91c1c;
}
`;

// ---------- Grupos sem caixa ----------
const FICHA_HTML = `<main>
  <h1>Embarque das 14h40</h1>
  <section class="grupo">
    <h2>Onde</h2>
    <p>Portão 2, fila da direita</p>
    <p>Chegue 20 minutos antes</p>
  </section>
  <section class="grupo">
    <h2>Quem vai</h2>
    <p>Jussara Nunes e 2 passageiros</p>
    <p>Um carro de passeio</p>
  </section>
  <section class="grupo">
    <h2>Se mudar de ideia</h2>
    <p>Troque o horário até as 14h10</p>
    <p>Depois disso, fale com a cabine</p>
  </section>
</main>
`;
const FICHA_CSS = `${BASE_CSS}h1 {
  margin-bottom: 18px;
  font-size: 1.5rem;
}
h2 {
  font-size: 1rem;
}
.grupo {
  margin-bottom: 18px;
  padding: 18px;
  border: 1px solid #64748b;
  border-radius: 12px;
  background: #ffffff;
}
.grupo > * + * {
  margin-top: 18px;
}
`;

// ---------- A lista das saídas ----------
const SAIDAS_HTML = `<main>
  <h1>Saídas de hoje</h1>
  <ol class="saidas">
    <li class="saida proxima">
      <span class="hora">14h40</span>
      <span class="lugares">12 lugares</span>
    </li>
    <li class="saida">
      <span class="hora">16h00</span>
      <span class="lugares">lotada</span>
    </li>
    <li class="saida">
      <span class="hora">17h20</span>
      <span class="lugares">34 lugares</span>
    </li>
    <li class="saida">
      <span class="hora">18h40</span>
      <span class="lugares">8 lugares</span>
    </li>
    <li class="saida">
      <span class="hora">20h00</span>
      <span class="lugares">40 lugares</span>
    </li>
  </ol>
  <p class="nota">A cancela fecha 10 minutos antes.</p>
</main>
`;
const SAIDAS_BASE = `${BASE_CSS}h1 {
  font-size: 1.25rem;
}
.saidas {
  padding: 0;
  list-style: none;
}
.nota {
  margin-top: 1.5rem;
}
`;
const SAIDAS_CSS = `${SAIDAS_BASE}
/* Cada linha foi feita num dia diferente. */
h1 {
  text-align: center;
}
.saida {
  display: flex;
  gap: 1rem;
  padding: 0.5rem 0;
}
.saida:nth-child(2) {
  justify-content: center;
  color: #b91c1c;
}
.saida:nth-child(3) {
  padding-left: 2.5rem;
  background: #bae6fd;
}
.saida:nth-child(4) {
  justify-content: space-between;
  font-size: 1.25rem;
}
.saida:nth-child(5) {
  font-weight: 700;
}
.nota {
  text-align: right;
}
`;

// ---------- Desafio ----------
const HISTORIA = `  <section class="bloco">
    <h2>História da travessia</h2>
    <p>A primeira balsa cruzou o canal levando sal e gado. Hoje são nove saídas por dia.</p>
  </section>
`;
const PAGAMENTO = `  <section class="bloco">
    <h2>Pagamento</h2>
    <p>Cartão ou dinheiro, na cabine.</p>
  </section>
`;
const PROXIMA = `  <section class="bloco agora">
    <h2>Próxima saída</h2>
    <p class="hora">14h40</p>
    <p class="vagas">12 lugares para carro</p>
    <p class="portao">Embarque pelo portão 2</p>
  </section>
`;
const OUTRAS = `  <section class="bloco">
    <h2>Outras saídas</h2>
    <ol>
      <li>16h00</li>
      <li>17h20</li>
      <li>18h40</li>
    </ol>
  </section>
`;
const BALSA_CSS = `${BASE_CSS}main {
  max-width: 34rem;
}
h1 {
  margin-bottom: 1rem;
  font-size: 1.75rem;
  text-align: center;
}
.bloco {
  margin-bottom: 1rem;
  padding: 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 4px 12px rgb(15 23 42 / 0.15);
}
h2 {
  margin-bottom: 1rem;
  font-size: 1.375rem;
}
.hora {
  font-size: 1.125rem;
}
.vagas {
  font-size: 1rem;
}
.portao {
  font-size: 0.8125rem;
  color: #94a3b8;
}
`;

/** Limites do conteúdo de um elemento, sem `padding` nem borda: o espaço conta de qualquer jeito. */
const MIOLO =
  "const n = (e, p) => parseFloat(css(e, p)) || 0; const miolo = (e) => { const b = box(e); return { top: b.top + n(e, 'padding-top') + n(e, 'border-top-width'), bottom: b.bottom - n(e, 'padding-bottom') - n(e, 'border-bottom-width') }; };";
/** `lados`: os que têm borda visível. `caixa`: fundo próprio, sombra ou borda em mais de dois lados. */
const CAIXA =
  "const some = (c) => /^rgba\\(.*, 0\\)$| \\/ 0\\)$/.test(c); const lados = (e) => ['top', 'right', 'bottom', 'left'].filter((l) => parseFloat(css(e, 'border-' + l + '-width')) > 0 && css(e, 'border-' + l + '-style') !== 'none' && !some(css(e, 'border-' + l + '-color'))); const caixa = (e) => { const s = getComputedStyle(e); const f = s.backgroundColor; const fundo = !some(f) && f !== css('body', 'background-color'); return fundo || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || lados(e).length > 2 || (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0); };";
/** Posições horizontais em que algum texto começa, juntando as que diferem em até 2 px. */
const COMECOS =
  "const comecos = (sel) => { const xs = $$(sel).map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects()[0]?.left ?? 0; }).sort((a, b) => a - b); return xs.filter((x, i) => i === 0 || x - xs[i - 1] > 2).length; };";

export const lesson: Lesson = {
  topicId: "fe-hierarquia-e-composicao",
  opening:
    "São 14h26. A Jussara está no banco do carona, na fila da balsa, e abre o site no celular para saber se dá tempo. Aparecem seis cartões do mesmo tamanho: história da travessia, pagamento, passeios, clima, próxima saída, contato. Quando ela chega ao quinto, a cancela desce na frente do carro. A resposta estava na tela o tempo todo. O que ninguém decidiu?",
  goal: "No fim você põe em ordem o que uma tela precisa responder e faz a página obedecer, com um destaque só, grupos feitos de espaço e poucos alinhamentos.",
  chapters: [
    {
      id: "a-fila-de-perguntas",
      title: "A fila de perguntas",
      covers: ["fe-hierarquia-e-composicao--uma-prioridade"],
      blocks: [
        {
          k: "texto",
          text: "Quem fez a tela da balsa reuniu seis assuntos verdadeiros e úteis, e deu o mesmo tamanho a todos. Foi uma decisão também: a de deixar a busca por conta da Jussara. Antes de abrir qualquer ferramenta, escreva numa folha o que a pessoa precisa ver em primeiro, em segundo e em terceiro lugar. A resposta vem da situação dela, e muda quando a situação muda.",
        },
        {
          k: "tabela",
          caption: "O mesmo conteúdo, três ordens",
          head: ["Quem abre a página", "1º", "2º", "3º"],
          rows: [
            [
              "Jussara, na fila, com pressa",
              "Hora da próxima saída",
              "Se cabe o carro",
              "O portão",
            ],
            [
              "Uma família planejando o sábado",
              "Os horários do dia todo",
              "Quanto antes chegar",
              "Regras para animais",
            ],
            [
              "Quem ouviu que a balsa quebrou",
              "Se está funcionando agora",
              "Quando volta",
              "O caminho por terra",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repare que nenhuma linha tem empate. Quando três itens disputam o primeiro lugar no papel, vão disputar na tela, e aumentar letra não resolve. O que falta é decisão de conteúdo. Volte à pessoa e pergunte qual das três respostas muda o próximo gesto dela. A hora faz a Jussara ficar ou ir embora. A história da travessia não muda nada nos próximos quatro minutos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-que-ela-precisa-antes",
            title: "O que ela precisa antes?",
            level: "aquecimento",
            prompt:
              'Você perguntou à Jussara como ela decide na fila. Ela contou: "Primeiro quero saber a que horas sai. Se der tempo, vejo se ainda cabe carro. Cabendo, procuro para onde ir. Pagar eu resolvo na cabine. O resto eu leio dentro da balsa." Ponha as informações na ordem em que a tela deve responder.',
            items: [
              "Próxima saída às 14h40",
              "12 lugares para carro",
              "Embarque pelo portão 2",
              "Cartão ou dinheiro, na cabine",
              "A travessia existe desde o tempo do sal",
            ],
            hints: [
              "Siga a fala dela: cada frase só importa se a anterior deu certo.",
              "O que ela resolve na cabine vem depois do que ela resolve no carro.",
            ],
            explain:
              "A ordem saiu de uma conversa, e não do gosto de quem desenha. Com a lista na mão, dá para discutir a tela sem discutir preferência: se a história aparece antes da hora, a tela está errada, por mais bonita que seja.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Ninguém quer ficar em segundo",
          text: 'Cada setor da empresa acha o próprio assunto importante, e muitas vezes tem razão. Peça que cada um complete a frase "a pessoa na fila precisa disto nos próximos quatro minutos porque…". Quem não consegue completar já sabe em que lugar da página vai ficar.',
        },
      ],
    },
    {
      id: "o-que-pesa-no-olho",
      title: "O que pesa no olho",
      covers: [
        "fe-hierarquia-e-composicao--pistas-de-peso",
        "fe-hierarquia-e-composicao--rebaixar-o-resto",
      ],
      blocks: [
        {
          k: "texto",
          text: "Com a ordem escrita, falta fazer o olho segui-la. Você tem cinco pistas para dar peso a um elemento, e elas se somam. Por isso basta mexer em uma ou duas de cada vez.",
        },
        {
          k: "tabela",
          caption: "Cinco pistas de peso",
          head: ["Pista", "Quando pesa mais", "Onde engana"],
          rows: [
            ["Tamanho", "A letra é bem maior que a vizinha", "Ocupa espaço e empurra o resto"],
            ["Espessura", "Negrito ao lado de texto comum", "Três negritos juntos se anulam"],
            ["Cor", "Contrasta forte com o fundo", "Some para quem não distingue o matiz"],
            ["Espaço em volta", "O elemento está sozinho", "Sozinho demais, parece esquecido"],
            [
              "Posição",
              "Está no alto, no começo da linha",
              "No celular, o que era ao lado vira embaixo",
            ],
          ],
        },
        {
          k: "texto",
          text: "O salto precisa ser visível. Um título de 18 px sobre um texto de 16 px é 12% maior, e quem olha não lê hierarquia, lê descuido: parece que alguém errou o número. Com 28 px a diferença se explica sozinha. Se você não tem coragem de dar o salto, deixe os dois iguais e use outra pista, como o peso.",
        },
        {
          k: "comparacao",
          left: {
            title: "Diferença tímida",
            verdict: "evite",
            text: "Duas pistas mudaram um pouco, e nenhuma decide.",
            code: {
              lang: "css",
              code: ".rotulo {\n  font-size: 16px;\n  font-weight: 500;\n}\n.hora {\n  font-size: 18px;\n  font-weight: 600;\n}",
            },
          },
          right: {
            title: "Salto claro",
            verdict: "prefira",
            text: "O tamanho manda sozinho, e o peso confirma.",
            code: {
              lang: "css",
              code: ".rotulo {\n  font-size: 16px;\n}\n.hora {\n  font-size: 28px;\n  font-weight: 700;\n}",
            },
          },
        },
        {
          k: "texto",
          text: 'Agora o pedido que você vai ouvir a vida inteira: "destaca mais a hora". A mão vai direto para o tamanho da hora. Só que peso é uma relação, e há outro lado para mexer. Se a faixa amarela, a sombra e o botão vermelho gritam junto, uma hora maior só grita mais alto na mesma confusão. Rebaixe os vizinhos primeiro: tire a borda, tire o negrito, troque o botão secundário por um link, acalme a cor do rótulo. Muitas vezes a hora nem precisa crescer.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "rebaixe-o-resto",
            title: "Rebaixe o resto",
            level: "pratica",
            prompt:
              "Na prévia, a hora disputa com quatro gritos. Deixe a regra `.hora` como está e acalme os vizinhos, só no CSS:\n- nenhum outro texto passa de 18 px, e nenhum fica abaixo de 14 px;\n- nenhum outro texto em negrito (peso menor que 600);\n- nada em volta ou atrás deles: sem borda em lado nenhum, sem fundo próprio e sem sombra;\n- `.acao` continua com cara de link, sublinhada (vale `border-bottom`);\n- tudo continua na tela, com contraste de 4,5 ou mais.",
            editable: ["css"],
            starter: { html: GRITO_HTML, css: GRITO_CSS, js: "" },
            solution: {
              html: GRITO_HTML,
              css: `${BASE_CSS}main {
  display: grid;
  gap: 1.5rem;
  justify-items: start;
}
${HORA_CSS}
/* Daqui para baixo, tudo pode mudar. */
.faixa {
  font-size: 1rem;
}
.rotulo {
  font-size: 1rem;
  color: #475569;
}
.detalhe {
  font-size: 1rem;
}
.acao {
  font-size: 1rem;
  color: #1d4ed8;
  text-decoration: underline;
}
`,
              js: "",
            },
            tests: [
              {
                name: "a hora continua com 28 px, em negrito",
                hint: "O exercício é mexer nos vizinhos. Devolva a regra `.hora` ao que era.",
                check:
                  "return Math.abs(parseFloat(css('.hora', 'font-size')) - 28) < 0.5 && Number(css('.hora', 'font-weight')) >= 700 && textOf('.hora') === '14h40'",
              },
              {
                name: "os outros textos têm de 14 a 18 px",
                hint: "Procure os quatro `font-size: 1.5rem`: cada um vale 24 px.",
                check:
                  "return ['.faixa', '.rotulo', '.detalhe', '.acao'].every((s) => { const t = parseFloat(css(s, 'font-size')); return t >= 13.9 && t <= 18.1; })",
              },
              {
                name: "nenhum vizinho em negrito",
                hint: "Sem `font-weight`, o parágrafo volta ao peso comum.",
                check:
                  "return ['.faixa', '.rotulo', '.detalhe', '.acao'].every((s) => Number(css(s, 'font-weight')) < 600)",
              },
              {
                name: "sem borda, fundo próprio ou sombra em volta de ninguém",
                hint: "São três caixas: a faixa, a seção da saída e o botão.",
                check: `${CAIXA} return !['.faixa', '.saida', '.rotulo', '.detalhe', '.hora', '.acao'].some((s) => caixa($(s)) || lados($(s)).some((l) => s !== '.acao' || l !== 'bottom'))`,
              },
              {
                name: "`.acao` está sublinhada",
                hint: "Sem o fundo, é o sublinhado que diz que aquilo é um link.",
                check:
                  "const s = getComputedStyle($('.acao')); return s.textDecorationLine.includes('underline') || (parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== 'none')",
              },
              {
                name: "tudo aparece, com contraste de 4,5 ou mais",
                hint: "O texto do botão era branco. Sem o fundo vermelho, ele some.",
                check:
                  "return ['.faixa', '.rotulo', '.hora', '.detalhe', '.acao'].every((s) => textOf(s) !== '' && contrast(s) >= 4.5)",
              },
            ],
            hints: [
              "Aqui você apaga mais do que escreve. Comece pelas linhas de `border`, `background` e `box-shadow`.",
              "Troque os quatro tamanhos por `1rem` e apague os `font-weight` dos vizinhos.",
              "Em `.acao`, sobram três linhas: `font-size: 1rem`, uma cor escura e `text-decoration: underline`.",
            ],
            explain:
              "Você não tocou na hora e ela virou a primeira coisa da tela. O destaque aparece por contraste, então cada elemento que você acalma é um pouco de volume que a hora ganha de graça. Quando alguém pedir mais destaque, conte quantos destaques já existem.",
          },
        },
      ],
    },
    {
      id: "perto-e-junto",
      title: "Perto quer dizer junto",
      covers: [
        "fe-hierarquia-e-composicao--espaco-que-agrupa",
        "fe-hierarquia-e-composicao--escala-de-espacos",
      ],
      blocks: [
        {
          k: "pense",
          question:
            "Um formulário tem 16 px entre cada linha, sempre. Na sequência aparecem: o campo do nome, o rótulo `Placa`, o campo da placa. A qual campo o rótulo pertence?",
          answer:
            "O desenho não diz. O rótulo está a 16 px dos dois, e a pessoa precisa ler para descobrir. Com 8 px até o campo dele e 32 px até o de cima, ninguém precisa pensar, e a linha que alguém ia desenhar para separar os campos deixa de fazer falta.",
        },
        {
          k: "texto",
          text: "O olho junta o que está perto antes de ler qualquer palavra. Os psicólogos da Gestalt, na primeira metade do século passado, chamaram isso de proximidade, e a pista é tão forte que ganha até de cor e de forma. A regra que sai daí é uma comparação: a distância dentro do grupo é sempre menor que a distância entre grupos. Deixe a diferença grande, o dobro ou mais. Se dentro são 16 e fora são 20, você voltou à diferença tímida.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Dois valores fazem o agrupamento inteiro",
          code: ".formulario {\n  display: grid;\n  gap: 32px;\n}\n.campo {\n  display: grid;\n  gap: 8px;\n}",
          notes: [
            { from: 3, text: "Entre um campo e outro." },
            { from: 7, text: "Entre o rótulo e o campo dele. Nenhuma borda, nenhum fundo." },
          ],
        },
        {
          k: "texto",
          text: "E por que 8 e 32, e não 9 e 30? Porque alguém vai fazer a próxima tela. Combine uma escala curta e use só o que está nela: 4, 8, 12, 16, 24, 32, 48, 64. Os degraus crescem conforme o número cresce, pois 4 px a mais mudam muito em 8 e nada em 48. A escala acaba com a reunião sobre 18 ou 20, porque nenhum dos dois existe, e telas feitas por pessoas diferentes passam a parecer da mesma família.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "grupos-sem-caixa",
            title: "Três grupos, nenhuma caixa",
            level: "pratica",
            prompt:
              "A ficha de embarque usa 18 px em todo lugar e precisa de caixas para se explicar. Só no CSS, separe os três grupos com espaço:\n- nenhum `.grupo` tem borda, fundo ou sombra;\n- dentro do grupo, de 4 a 8 px de uma linha até a seguinte;\n- entre um grupo e o próximo, de 32 a 64 px;\n- todo espaço vertical, inclusive o do título da ficha, sai da escala 4, 8, 12, 16, 24, 32, 48, 64.",
            editable: ["css"],
            starter: { html: FICHA_HTML, css: FICHA_CSS, js: "" },
            solution: {
              html: FICHA_HTML,
              css: `${BASE_CSS}main {
  display: grid;
  gap: 48px;
}
h1 {
  font-size: 1.5rem;
}
h2 {
  font-size: 1rem;
}
.grupo {
  display: grid;
  gap: 4px;
}
`,
              js: "",
            },
            tests: [
              {
                name: "nenhum grupo tem borda, fundo ou sombra",
                hint: "Apague `border`, `background` e o que mais desenha a caixa em `.grupo`.",
                check: `${CAIXA} return !$$('.grupo').some(caixa)`,
              },
              {
                name: "dentro do grupo, de 4 a 8 px entre as linhas",
                hint: "Quem define essa distância é `.grupo > * + *`, ou um `gap` no `.grupo`.",
                check: `${MIOLO} return $$('.grupo').every((g) => [...g.children].slice(1).every((e, i) => { const d = miolo(e).top - miolo(g.children[i]).bottom; return d >= 3.5 && d <= 8.5; }))`,
              },
              {
                name: "entre os grupos, de 32 a 64 px",
                hint: "Conte tudo o que separa a última linha de um grupo da primeira do outro: `margin`, `padding` e `gap` se somam.",
                check: `${MIOLO} const g = $$('.grupo'); return g.slice(1).every((e, i) => { const d = miolo(e.firstElementChild).top - miolo(g[i].lastElementChild).bottom; return d >= 31.5 && d <= 64.5; })`,
              },
              {
                name: "todos os espaços saem da escala",
                hint: "Procure os 18 px que sobraram, começando pelo título da ficha.",
                check: `${MIOLO} const l = $$('h1, h2, .grupo p'); const escala = [4, 8, 12, 16, 24, 32, 48, 64]; return l.slice(1).every((e, i) => { const d = miolo(e).top - miolo(l[i]).bottom; return escala.some((v) => Math.abs(v - d) < 0.6); })`,
              },
            ],
            hints: [
              "São duas distâncias: uma pequena dentro, uma grande fora.",
              "`display: grid` com `gap` resolve cada uma num lugar só: no `main` a de fora, no `.grupo` a de dentro.",
              "Tire `margin`, `padding` e `border` do `.grupo`. Depois: `main { display: grid; gap: 48px }` e `.grupo { display: grid; gap: 4px }`.",
            ],
            explain:
              "A caixa fazia o trabalho que o espaço faz sozinho, e cobrava por isso: borda, respiro dos quatro lados e quatro linhas novas na tela para cada grupo. Com `gap` as distâncias moram em dois lugares, e mudar o ritmo da ficha inteira vira trocar dois números.",
          },
        },
      ],
    },
    {
      id: "linhas-que-ninguem-desenhou",
      title: "Linhas que ninguém desenhou",
      covers: [
        "fe-hierarquia-e-composicao--poucos-alinhamentos",
        "fe-hierarquia-e-composicao--ritmo-e-quebra",
      ],
      blocks: [
        {
          k: "texto",
          text: "Encoste uma régua na tela, em pé, e marque cada posição em que um texto começa. O título centralizado marca uma. A lista recuada, outra. O parágrafo à direita, outra. Sete marcas deixam a página nervosa mesmo com cores calmas, porque o olho procura uma linha para descer e encontra sete. Reduza para três sem mudar nenhuma cor e compare: é a mudança que mais acalma uma tela pelo menor preço.",
        },
        {
          k: "texto",
          text: "O número do DevTools às vezes mente para o olho. Uma letra de 64 px traz um espaço vazio dentro do próprio desenho e parece começar uns pixels depois da letra pequena de baixo, embora as duas caixas comecem juntas. Um triângulo de tocar, centralizado por conta num círculo, parece caído para a esquerda. Nesses casos vale o ajuste óptico: um empurrão como `margin-inline-start: -0.04em`, conferido a olho e anotado num comentário, para ninguém o corrigir de volta.",
        },
        {
          k: "texto",
          text: "Na horizontal você alinha, e na vertical você repete. Cinco linhas com a mesma forma ensinam o olho na segunda: hora aqui, lugares ali. Daí em diante a pessoa procura em vez de ler. Essa expectativa também é matéria-prima. A linha que quebra o padrão salta, desde que seja uma só. Se todas têm a mesma força, a lista vira papel de parede. Se cada uma inventa um estilo, a diferença deixa de significar qualquer coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "uma-quebra-so",
            title: "Uma quebra só",
            level: "pratica",
            prompt:
              "Cada linha desta lista foi feita num dia. Arrume só o CSS:\n- as quatro saídas comuns ficam iguais em tamanho, peso, cor, fundo e altura;\n- a hora da `.proxima` tem pelo menos 1,5 vez o tamanho das outras horas. É a única quebra: os lugares e o fundo dessa linha ficam como nas outras;\n- título, horas, lugares e nota começam em no máximo duas posições, em 360 e em 1000 px;\n- em 320 px nada vaza para o lado;\n- todo texto tem contraste de 4,5 ou mais.",
            editable: ["css"],
            starter: { html: SAIDAS_HTML, css: SAIDAS_CSS, js: "" },
            solution: {
              html: SAIDAS_HTML,
              css: `${SAIDAS_BASE}
.saida {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  padding: 0.5rem 0;
}
.hora {
  flex: 0 0 8rem;
}
.proxima .hora {
  font-size: 2rem;
  font-weight: 700;
}
`,
              js: "",
            },
            tests: [
              {
                name: "as quatro saídas comuns são iguais",
                hint: "Apague as regras com `:nth-child()`: são elas que tratam cada linha de um jeito.",
                check:
                  "const props = ['font-size', 'font-weight', 'font-style', 'color', 'background-color', 'background-image', 'text-decoration-line']; const jeito = (li) => [li, ...li.children].map((e) => props.map((p) => css(e, p)).join()).join('|'); const l = $$('.saida:not(.proxima)'); return l.length === 4 && l.every((li) => jeito(li) === jeito(l[0]) && Math.abs(box(li).height - box(l[0]).height) < 2.5)",
              },
              {
                name: "a hora da próxima tem 1,5 vez ou mais o tamanho das outras",
                hint: "Falta uma regra para `.proxima .hora`.",
                check:
                  "const t = (e) => parseFloat(css(e, 'font-size')); return textOf('.proxima .hora') === '14h40' && $$('.saida:not(.proxima) .hora').every((h) => t('.proxima .hora') >= t(h) * 1.5 - 0.1)",
              },
              {
                name: "na próxima saída, só a hora é diferente",
                hint: "Os lugares, o fundo e o contorno dessa linha são os mesmos das outras. Uma quebra basta.",
                check:
                  "const props = ['font-size', 'font-weight', 'font-style', 'color', 'background-color', 'background-image', 'text-decoration-line', 'text-transform', 'border-top-style', 'outline-style']; const fundo = ['background-color', 'background-image', 'box-shadow', 'outline-style', 'border-left-style']; const outra = $('.saida:not(.proxima)'); return props.every((p) => css('.proxima .lugares', p) === css(outra.querySelector('.lugares'), p)) && fundo.every((p) => css('.proxima', p) === css(outra, p))",
              },
              {
                name: "os textos começam em no máximo duas posições",
                hint: "Centralizado e à direita criam um começo por texto. Se a hora tiver largura fixa, os lugares começam sempre no mesmo ponto.",
                check: `${COMECOS} const sel = 'h1, .hora, .lugares, .nota'; await width(360); const a = comecos(sel); await width(1000); return a <= 2 && comecos(sel) <= 2`,
              },
              {
                name: "tudo aparece, e em 320 px nada vaza",
                hint: "Some a primeira coluna, a segunda e os respiros: cabe em 320?",
                check:
                  "await width(320); return document.documentElement.scrollWidth <= innerWidth && $$('h1, .hora, .lugares, .nota').every((e) => textOf(e) !== '' && box(e).right <= innerWidth)",
              },
              {
                name: "todo texto tem contraste de 4,5 ou mais",
                hint: "Texto de apoio também precisa ser lido no sol, dentro do carro.",
                check: "return $$('h1, .hora, .lugares, .nota').every((e) => contrast(e) >= 4.5)",
              },
            ],
            hints: [
              "Primeiro apague, depois escreva: as quatro regras com `:nth-child()`, o título centralizado e a nota à direita.",
              "Para a segunda coluna começar sempre no mesmo lugar, a primeira precisa de uma largura que não dependa do texto.",
              "`.saida { display: flex; flex-wrap: wrap }`, `.hora { flex: 0 0 8rem }` e `.proxima .hora { font-size: 2rem }`.",
            ],
            explain:
              "Quatro linhas iguais fizeram a quinta falar, e ninguém sentiu falta do fundo colorido. O `flex-wrap` cuida de quem usa letra grande: os lugares descem para baixo da hora, em vez de sair da tela. No próximo projeto, quando pensarem em pintar também a segunda linha, lembre: duas quebras já são outro padrão.",
          },
        },
      ],
    },
    {
      id: "quanto-cabe-quanto-sobra",
      title: "Quanto cabe, quanto sobra",
      covers: [
        "fe-hierarquia-e-composicao--densidade-pela-tarefa",
        "fe-hierarquia-e-composicao--vazio-ativo",
      ],
      blocks: [
        {
          k: "texto",
          text: "O Nivaldo trabalha na cabine e olha o painel das saídas o dia inteiro. Ele sabe onde fica cada coluna e quer comparar uma viagem com a outra. Para ele, espaço generoso é rolagem. Já quem compra a passagem pela primeira vez decide uma coisa de cada vez, com medo de errar, e agradece o ar em volta. A densidade certa depende de quantas vezes por dia alguém faz aquilo e se precisa comparar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "saidas-a-mais",
            title: "Quantas saídas a mais?",
            level: "aquecimento",
            prompt:
              "No painel do Nivaldo a lista ocupa 600 px de altura, e o cabeçalho da tabela gasta 40 deles. Cada linha tinha 56 px e passou a ter 32 px. Quantas saídas inteiras ele vê a mais, sem rolar?",
            answer: 7,
            tolerance: 0,
            unit: "saídas",
            hints: [
              "Tire o cabeçalho antes de dividir.",
              "Com 56 px cabem 10. Com 32 px, conte só as linhas inteiras.",
            ],
            explain:
              "Sobram 560 px: 10 linhas de 56, ou 17 inteiras de 32. São 7 a mais, e a viagem das 20h entra na mesma olhada que a das 14h40. Não aperte até o fim: se a linha recebe clique, a WCAG 2.2 pede alvo de pelo menos 24 por 24 px no nível AA, com algumas exceções.",
          },
        },
        {
          k: "texto",
          text: "Espaço também serve para dar direção. Uma página de abertura com tudo centralizado é estável, simétrica e parada: nenhum lado chama. Agora ponha o texto num bloco largo à esquerda e deixe o terço da direita vazio. O vazio empurra o olho para o texto, e a página ganha tensão. Esse vazio é ativo porque trabalha para alguém. O que não trabalha, como a faixa branca que sobrou embaixo de um cartão curto, é só sobra.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Dois terços para o texto, um para o nada",
          code: "@media (width >= 48rem) {\n  .abertura {\n    display: grid;\n    grid-template-columns: 2fr 1fr;\n  }\n}",
          notes: [
            {
              from: 4,
              text: "A segunda coluna fica sem nenhum elemento. Não precisa de `div` vazia: a trilha existe do mesmo jeito.",
            },
          ],
        },
        {
          k: "texto",
          text: "Assimetria pede um motivo e uma conferência no celular, onde a coluna vazia some e a tensão precisa vir de outro lugar, do tamanho ou do espaço acima. Centralizar continua valendo para coisa curta e isolada: uma confirmação, um aviso, três linhas de um convite.",
        },
      ],
    },
    {
      id: "testes-de-um-minuto",
      title: "Três testes de um minuto",
      covers: ["fe-hierarquia-e-composicao--testes-do-olho"],
      blocks: [
        {
          k: "texto",
          text: "Depois de uma hora olhando a mesma tela, você não a vê mais: sabe onde está tudo. Três testes devolvem o olhar de quem chega.",
        },
        {
          k: "lista",
          items: [
            "Borrão: afaste-se, aperte os olhos ou borre a tela. Sobram manchas. A mais forte devia ser o seu primeiro lugar.",
            "Cinza: tire a cor. Se a ordem se desfez, era a cor que segurava tudo, e ela falha no sol, na impressão e para parte das pessoas.",
            'Cinco segundos: mostre a tela a alguém por cinco segundos, esconda e pergunte: "do que ela trata?" e "o que você faria nela?".',
          ],
        },
        {
          k: "codigo",
          lang: "css",
          title: "Os dois primeiros numa linha, colada no DevTools",
          code: "main {\n  filter: blur(6px) grayscale(1);\n}",
        },
        {
          k: "texto",
          text: 'No teste dos cinco segundos, anote as palavras exatas e resista a explicar a tela. "Bonita" não diz nada sobre a ordem. O que você procura é se a primeira resposta coincide com o primeiro item da sua lista.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "cinco-segundos",
            title: "O que cinco segundos deixaram",
            level: "pratica",
            lang: "texto",
            prompt:
              "A lista de prioridade dizia: 1º a hora da próxima saída, 2º se há lugar. Seis pessoas viram a tela por cinco segundos e disseram do que ela tratava. Marque as três respostas que mostram que o primeiro lugar da tela está ocupado por outra coisa.",
            code: `Bia: tem balsa às 14h40, acho que ainda cabe carro.
Otávio: é um site de passeio, tinha uma foto grande de barco.
Lia: balsa. A próxima era duas e quarenta.
Rui: alguma promoção para moto, em amarelo.
Dora: sai uma às 14h40. Não vi mais nada.
Caio: conta a história de uma travessia antiga.`,
            lines: [2, 4, 6],
            hints: [
              "Procure quem não citou a hora e veja o que a pessoa citou no lugar.",
              "A Dora só viu a hora. Isso é um problema para o segundo lugar da lista, e não para o primeiro.",
            ],
            explain:
              "Cada resposta errada traz o endereço do defeito: a foto, a faixa amarela e o texto de história estão pesando mais que a hora. A Dora aponta outro ajuste, menor: a hora venceu, e os lugares ficaram fracos. Conserte rebaixando os três e repita com outras pessoas, porque quem já viu a tela não serve mais para este teste.",
          },
        },
      ],
    },
    {
      id: "precisava-de-caixa",
      title: "Precisava de caixa?",
      covers: ["fe-hierarquia-e-composicao--sair-do-cartao"],
      blocks: [
        {
          k: "texto",
          text: "O cartão é a resposta automática de quem não quer decidir: põe borda, canto redondo e sombra em volta de cada assunto, e todos ficam iguais. Ele tem um uso bom. Serve para o item independente, que se abre, se move, se compara ou aparece em outra página: um passeio com foto e botão, uma tarefa num quadro. Para o resto, faça a pergunta curta: o que muda se eu tirar a caixa? Se a resposta é nada, tire.",
        },
        {
          k: "texto",
          text: "Quase sempre existe uma forma melhor, e ela vem da relação entre os itens. Ideias que dependem uma da outra são texto. Ações em ordem são lista numerada. Valores que se comparam em duas direções são tabela. Assuntos vizinhos pedem só um título e 48 px. Escolher a forma também ajuda quem ouve a página, porque lista, tabela e seção existem na árvore de acessibilidade, e sombra não existe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "a-forma-do-conteudo",
            title: "A forma que o conteúdo pede",
            level: "pratica",
            prompt:
              "Quatro conteúdos do site da balsa estão em cartões iguais. Ligue cada um à forma que ele pede.",
            pairs: [
              {
                left: "Validar o bilhete, entrar na fila, desligar o motor, subir ao convés",
                right: "Lista numerada",
              },
              {
                left: "Saídas de cada dia da semana, de ida e de volta",
                right: "Tabela",
              },
              {
                left: "Por que a balsa para com vento forte e quem decide isso",
                right: "Seção de texto corrido, com título",
              },
              {
                left: "Seis passeios de barco, cada um com foto, duração e página própria",
                right: "Cartões numa grade",
              },
            ],
            hints: [
              "Pergunte de cada um: a ordem importa? Alguém compara em duas direções? Cada item vive sozinho?",
              "Só um dos quatro conteúdos é feito de itens que se abrem por conta própria.",
            ],
            explain:
              "A sequência perderia o sentido fora de ordem, os horários se cruzam por dia e por sentido, e a explicação do vento só funciona inteira. Sobrou um caso para o cartão, e agora ele significa algo: isto aqui você abre.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "web",
    id: "a-tela-da-balsa",
    title: "A tela da balsa, sem nenhum cartão",
    level: "desafio",
    prompt:
      "Refaça a página para a Jussara usando tamanho, peso e espaço. Você pode mudar a ordem dos blocos no HTML:\n- o bloco `.agora` vem antes dos outros três;\n- 1º lugar: `.hora` tem pelo menos 2 vezes o tamanho de qualquer outro texto;\n- 2º lugar: `.vagas` tem pelo menos 1,25 vez o tamanho dos textos que restam;\n- no máximo quatro tamanhos de letra, nenhum abaixo de 14 px, todos com contraste de 4,5 ou mais;\n- nenhuma caixa dentro de `main`: sem fundo próprio, sem sombra, sem contorno;\n- em 360 px, até 16 px entre as linhas de um bloco e de 32 a 64 px entre os blocos;\n- os textos começam em no máximo três posições, em 360 e em 1000 px;\n- em 320 px, com a letra da pessoa em 200%, nada vaza.",
    editable: ["html", "css"],
    starter: {
      html: `<main>\n  <h1>Balsa do Canal</h1>\n${HISTORIA}${PAGAMENTO}${PROXIMA}${OUTRAS}</main>\n`,
      css: BALSA_CSS,
      js: "",
    },
    solution: {
      html: `<main>\n  <h1>Balsa do Canal</h1>\n${PROXIMA}${OUTRAS}${PAGAMENTO}${HISTORIA}</main>\n`,
      css: `${BASE_CSS}main {
  display: grid;
  gap: 48px;
  max-width: 34rem;
}
h1 {
  font-size: 1rem;
}
.bloco {
  display: grid;
  gap: 8px;
}
h2 {
  font-size: 1rem;
  font-weight: 400;
  color: #475569;
}
ol {
  display: grid;
  gap: 4px;
  padding: 0;
  list-style: none;
}
.hora {
  font-size: min(4rem, 20vw);
  font-weight: 700;
  line-height: 1;
}
.vagas {
  font-size: 1.375rem;
  font-weight: 600;
}
`,
      js: "",
    },
    tests: [
      {
        name: "o bloco da próxima saída vem primeiro no HTML",
        hint: "Recorte a `section` inteira e cole logo depois do `h1`. Mudar só com `order` deixa o leitor de tela na ordem antiga.",
        check:
          "const b = $$('.bloco'); return b.length === 4 && b[0].matches('.agora') && /história/i.test(textOf('main')) && /pagamento/i.test(textOf('main')) && $$('li').length === 3",
      },
      {
        name: "1º: a hora tem 2 vezes ou mais o tamanho de qualquer texto",
        hint: "Compare com o segundo maior texto da página, que devia ser `.vagas`.",
        check:
          "const t = (e) => parseFloat(css(e, 'font-size')); return textOf('.hora') === '14h40' && $$('h1, h2, .bloco p:not(.hora), li').every((e) => t('.hora') >= t(e) * 2 - 0.1)",
      },
      {
        name: "2º: os lugares vêm logo depois da hora",
        hint: "`.vagas` precisa de 1,25 vez o tamanho do maior texto entre os que sobram, inclusive os títulos.",
        check:
          "const t = (e) => parseFloat(css(e, 'font-size')); return textOf('.vagas') !== '' && $$('h1, h2, .bloco p:not(.hora):not(.vagas), li').every((e) => t('.vagas') >= t(e) * 1.25 - 0.1)",
      },
      {
        name: "até quatro tamanhos de letra, de 14 px ou mais e com contraste de 4,5",
        hint: "Conte os `font-size` diferentes. O portão estava com 13 px e cinza claro.",
        check:
          "const l = $$('h1, h2, .bloco p, li'); const t = l.map((e) => Math.round(parseFloat(css(e, 'font-size')) * 10) / 10); return new Set(t).size <= 4 && Math.min(...t) >= 14 && l.every((e) => textOf(e) !== '' && contrast(e) >= 4.5)",
      },
      {
        name: "nenhuma caixa dentro de `main`",
        hint: "Em `.bloco`, apague `border`, `background` e `box-shadow`.",
        check: `${CAIXA} return !$$('main *').some(caixa)`,
      },
      {
        name: "perto dentro do bloco, longe entre os blocos",
        hint: "`margin`, `padding` e `gap` se somam. Meça da última linha de um bloco até a primeira do seguinte.",
        check: `${MIOLO} await width(360); const linhas = (b) => [...b.querySelectorAll('h2, p, li')].map(miolo).sort((x, y) => x.top - y.top); const b = $$('.bloco').map(linhas); const dentro = b.every((l) => l.slice(1).every((x, i) => x.top - l[i].bottom <= 16.5)); return dentro && b.slice(1).every((l, i) => { const d = l[0].top - b[i].at(-1).bottom; return d >= 31.5 && d <= 64.5; })`,
      },
      {
        name: "os textos começam em no máximo três posições",
        hint: "Título centralizado, lista recuada e bloco com `padding` criam um começo cada um.",
        check: `${COMECOS} const sel = 'h1, h2, .bloco p, li'; await width(360); const a = comecos(sel); await width(1000); return a <= 3 && comecos(sel) <= 3`,
      },
      {
        name: "em 320 px, com a letra em 200%, nada vaza",
        hint: "A hora dobra junto com o resto. Um teto ligado à janela, como `min(4rem, 20vw)`, resolve.",
        check:
          "document.documentElement.style.fontSize = '200%'; await width(320); return document.documentElement.scrollWidth <= innerWidth && $$('h1, h2, .bloco p, li').every((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right <= innerWidth + 0.5 && e.scrollHeight <= e.clientHeight + 24; })",
      },
    ],
    hints: [
      "Comece pela ordem no HTML, depois apague todas as caixas. Só então mexa nos tamanhos.",
      "Três regras de espaço bastam: `gap: 48px` no `main`, `gap: 8px` no `.bloco` e a lista sem `padding` nem marcador.",
      "Tamanhos que cumprem as contas: `min(4rem, 20vw)` na hora, `1.375rem` nos lugares e `1rem` no resto.",
    ],
    explain:
      "A página ficou com menos coisas e responde mais rápido. Aplique agora os três testes na prévia: borrada, resta a hora. Em cinza, nada muda. Mostrada por cinco segundos, ela diz 14h40. O título da página ficou do tamanho do texto, e tudo bem: `h1` é um papel na estrutura, e quem decide o tamanho é a prioridade.",
  },
  recap: [
    "Escreva o 1º, o 2º e o 3º lugar antes de desenhar. Empate no papel vira empate na tela.",
    "Peso é relação: rebaixe os vizinhos antes de aumentar o destaque, e dê saltos que se vejam.",
    "Dentro do grupo, perto. Entre grupos, o dobro ou mais. Todo espaço sai de uma escala curta.",
    "Conte onde os textos começam e reduza. Repita a forma e quebre uma vez só.",
    "Densidade vem da frequência de uso e da necessidade de comparar.",
    "Borrão, cinza e cinco segundos mostram a ordem que a tela tem de verdade.",
  ],
};
