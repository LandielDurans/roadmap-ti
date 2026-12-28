import type { Lesson } from "@/domain/lesson";

// ---------- Folha de prova ----------
const PROVA_HTML = `<main class="prova">
  <h1>A casa amarela da rua de baixo</h1>
  <p class="texto">Aqui vai o texto.</p>
  <p class="sinais">Aa Bb Cc</p>
  <ul class="numeros">
    <li>123</li>
  </ul>
</main>
`;
const PROVA_CSS = `:root {
  --familia: Georgia, serif;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: var(--familia);
  font-size: 1.125rem;
  line-height: 1.6;
  color: #292524;
  background: #fffbeb;
}
.prova {
  max-width: 32rem;
  margin-inline: auto;
}
h1 {
  margin: 0 0 1rem;
  font-size: 2.25rem;
  line-height: 1.15;
}
.sinais {
  font-size: 1.5rem;
}
.numeros {
  width: max-content;
  padding: 0;
  list-style: none;
  text-align: right;
}
`;

// ---------- A página das onze ----------
const CONTO_HTML = `<main class="pagina">
  <h1>O vizinho que devolvia os livros com bilhetes dentro</h1>
  <p class="conto">O primeiro bilhete caiu de um livro de receitas. Dizia só "faltou o sal na página quarenta", com letra miúda, a lápis. A Neide foi à página quarenta e o bolo, de fato, não tinha sal.</p>
  <p class="conto">No mês seguinte veio outro, dentro de um romance policial: "não foi o jardineiro". Ela fechou o livro com raiva e ficou uma semana sem abrir. Depois leu até o fim. Tinha sido o jardineiro.</p>
  <p class="conto">Foi quando ela entendeu que ele também lia os bilhetes dela.</p>
</main>
`;
const CONTO_BASE = `body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: Georgia, serif;
  color: #292524;
  background: #fffbeb;
}
`;

// ---------- O espaço que a pessoa pede ----------
const LIVRO_HTML = `<label class="ajuste">
  <input type="checkbox" id="espaco"> Ligar o espaçamento da pessoa
</label>
<article class="livro">
  <h2 class="titulo">Contos da rua de baixo, segunda coletânea</h2>
  <p class="resumo">Oito histórias curtas sobre vizinhos que quase nunca se falam.</p>
  <p class="etiqueta">Disponível na estante 3</p>
  <button class="reservar" type="button">Reservar para sábado</button>
</article>
`;
const LIVRO_BASE = `/* O ajuste da pessoa. Não mude este bloco. */
body:has(#espaco:checked) .livro * {
  line-height: 1.5 !important;
  letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important;
}
body:has(#espaco:checked) .livro p {
  margin-bottom: 2em !important;
}

/* A sua folha começa aqui. */
body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  color: #292524;
  background: #fffbeb;
}
.ajuste {
  display: block;
  margin-bottom: 1rem;
}
.livro {
  box-sizing: border-box;
  max-width: 20rem;
`;

export const lesson: Lesson = {
  topicId: "fe-tipografia",
  opening:
    "A biblioteca do bairro manda um código por mensagem, e a Neide digita no site para retirar o livro: `lO1I0`. O site recusa. Ela tenta quatro vezes, confere letra por letra e desiste. Neide não errou nada: na fonte escolhida, três daqueles sinais são o mesmo risco em pé e dois são a mesma bola. A fonte ganhou a votação por causa do título, em 64 px, e o título é lindo. O que faltou olhar?",
  goal: "No fim você monta uma folha de prova para comparar fontes, acerta a medida e a entrelinha de um texto medindo na tela, solta uma página que cortava palavras e revisa o CSS que carrega as letras.",
  chapters: [
    {
      id: "o-trabalho-da-letra",
      title: "Que trabalho a letra vai fazer?",
      covers: [
        "fe-tipografia--funcao-antes-da-fonte",
        "fe-tipografia--como-avaliar-uma-fonte",
        "fe-tipografia--voz-pela-forma",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um catálogo de fontes mostra a mesma frase bonita em mil desenhos, e a pergunta que ele faz é: de qual você gosta? Troque a pergunta. No site da biblioteca a letra tem quatro trabalhos, e cada um cobra coisas diferentes. Escreva as cobranças primeiro. Depois procure quem as cumpre.",
        },
        {
          k: "tabela",
          caption: "Quatro trabalhos e o que cada um cobra",
          head: ["Trabalho", "Onde aparece", "O que a letra precisa ter"],
          rows: [
            [
              "Texto longo",
              "O conto da semana",
              "Forma aberta, traço uniforme, itálico de verdade",
            ],
            ["Interface", "Botões, rótulos, erros", "Clareza em 14 px, acento que não encosta"],
            ["Título", "O nome do conto", "Personalidade; pode ser delicada, porque é grande"],
            [
              "Dado",
              "Códigos, datas, quantidades",
              "`Il1` e `O0` diferentes, algarismos da mesma largura",
            ],
          ],
        },
        {
          k: "texto",
          text: 'Para falar da forma, use o que dá para apontar. Moderna e elegante não ajudam ninguém a escolher. Já estas palavras ajudam: a serifa é o pequeno arremate na ponta do traço. O contraste é a diferença entre o traço grosso e o fino, e quando é alto o fino some em tamanho pequeno. A altura-x é a altura da letra `x`: quanto maior, mais a fonte parece grande no mesmo `font-size`. A abertura é o vão do `c` e do `e`, que se fecha em fonte apertada e vira um borrão. Depois ligue a forma ao assunto. "Terminais cortados a faca, como letra de caixote de feira" é uma justificativa que alguém pode discutir com você.',
        },
        {
          k: "texto",
          text: "Agora ponha as candidatas para trabalhar. A folha de prova é uma página com o texto do projeto, e não com a frase de amostra em inglês, que não tem um acento sequer. Nela entram `ã õ ç é Ü`, o trio `Il1` ao lado de `O0`, uma coluna de números, os dois pesos que você vai usar e um trecho em itálico. Sem o arquivo do itálico, o navegador inclina a letra comum, e o `a` entrega: no itálico desenhado, ele costuma mudar de forma. Por último, leia a licença na página da própria fonte. Uso em trabalho impresso não quer dizer uso em site.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "folha-de-prova",
            title: "Monte a folha de prova",
            level: "aquecimento",
            prompt:
              "A folha está vazia. Preencha o HTML com o que derruba uma fonte ruim:\n- `.texto` recebe um trecho em português com 25 palavras ou mais, com pelo menos três acentos ou cedilhas diferentes;\n- dentro dele, um pedaço em `<strong>` e outro em `<em>`;\n- `.sinais` mostra `ã õ ç é Ü` e também `Il1 O0`;\n- `.numeros` tem quatro itens ou mais, cada um com um número, entre eles `1.111` e `8.888`, que deviam ocupar a mesma largura.\nDepois troque `--familia` por `Verdana, sans-serif` e por `monospace` e compare. Essa parte é só para os seus olhos.",
            editable: ["html", "css"],
            starter: { html: PROVA_HTML, css: PROVA_CSS, js: "" },
            solution: {
              html: `<main class="prova">
  <h1>A casa amarela da rua de baixo</h1>
  <p class="texto">A <strong>casa amarela</strong> ficou fechada três verões. Ninguém sabia de quem era, e por isso cada vizinho inventou um dono: um capitão, uma viúva, <em>um dentista que não gostava de música</em>.</p>
  <p class="sinais">ã õ ç é Ü Il1 O0</p>
  <ul class="numeros">
    <li>1.111</li>
    <li>8.888</li>
    <li>407</li>
    <li>23</li>
  </ul>
</main>
`,
              css: PROVA_CSS,
              js: "",
            },
            tests: [
              {
                name: "o texto tem 25 palavras ou mais, em português com acentos",
                hint: "Conte as palavras e procure três sinais diferentes entre á, ã, â, é, ê, í, ó, õ, ô, ú e ç.",
                check:
                  "const t = textOf('.texto'); const p = t.split(/\\s+/).filter((x) => /\\p{L}/u.test(x)); return p.length >= 25 && new Set(p.map((x) => x.toLowerCase())).size >= 15 && new Set(t.toLowerCase().match(/[áàãâéêíóõôúç]/g) ?? []).size >= 3",
              },
              {
                name: "há um trecho em negrito e um em itálico dentro do texto",
                hint: "`<strong>` e `<em>`, em volta de palavras do próprio parágrafo.",
                check:
                  "const f = (sel, ok) => $$(sel).some((e) => textOf(e) !== '' && ok(getComputedStyle(e))); return f('.texto strong, .texto b', (s) => Number(s.fontWeight) >= 600) && f('.texto em, .texto i', (s) => s.fontStyle !== 'normal')",
              },
              {
                name: "`.sinais` mostra os acentos e os sinais que se confundem",
                hint: "São cinco sinais com acento e depois `I`, `l`, `1`, `O` e `0`.",
                check:
                  "const t = textOf('.sinais').normalize('NFC').replace(/\\s/g, ''); return ['ã', 'õ', 'ç', 'é', 'Ü'].every((c) => t.includes(c)) && t.includes('Il1') && t.includes('O0')",
              },
              {
                name: "a coluna tem quatro números, com `1.111` e `8.888`",
                hint: "Um valor por `<li>`: quantidade, preço, data ou hora.",
                check:
                  "const n = $$('.numeros li').map(textOf); return n.length >= 4 && n.every((x) => /\\d/.test(x)) && [/(?:^|[^\\d.,])1\\.111(?!\\.?\\d)/, /(?:^|[^\\d.,])8\\.888(?!\\.?\\d)/].every((r) => n.some((x) => r.test(x)))",
              },
            ],
            hints: [
              "O texto pode ser seu: três frases sobre a sua rua já passam de 25 palavras.",
              "`<strong>` e `<em>` entram no meio da frase, sem quebrar o parágrafo.",
              "Copie os sinais do enunciado para `.sinais`. Na lista, escreva um `<li>` para cada número.",
            ],
            explain:
              "Com esta folha, uma troca de linha no CSS responde o que o catálogo esconde: se o til encosta na letra, se o `l` parece `1`, se `1.111` fica mais estreito que `8.888`. Guarde o arquivo. Ele serve para todo projeto, trocando só o texto.",
          },
        },
      ],
    },
    {
      id: "uma-voz-ou-duas",
      title: "Uma voz ou duas",
      covers: ["fe-tipografia--combinar", "fe-tipografia--escala-curta"],
      blocks: [
        {
          k: "texto",
          text: "Uma família bem usada resolve muito site. Ela já traz pesos, larguras e itálico desenhados para conviver. Quando um trabalho pede algo que ela não tem, some outra, com um papel só dela. E que sejam claramente diferentes. Duas sem serifa quase iguais, uma no título e outra no texto, passam a sensação de que alguém errou o arquivo. Diferença grande parece escolha, e diferença pequena parece engano: é a mesma lógica dos tamanhos, da aula anterior.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-par-da-biblioteca",
            title: "O par da biblioteca",
            level: "pratica",
            prompt:
              "O site da biblioteca tem títulos, contos longos, botões e códigos de retirada. A equipe trouxe quatro propostas. Qual delas dá conta dos quatro trabalhos com o menor número de vozes?",
            options: [
              {
                text: "Serifa de texto nos contos e títulos, sem serifa na interface e nos códigos, sem conferir o `Il1`",
                correct: false,
                feedback:
                  "Os papéis estão bem divididos, e falta justamente a prova que derrubou a Neide. Muita fonte sem serifa desenha `I` e `l` iguais.",
              },
              {
                text: "Uma família com vários pesos em quase tudo, e uma monoespaçada só nos códigos",
                correct: true,
                feedback:
                  "Os pesos separam título, texto e botão sem criar outra voz. A monoespaçada entra por um motivo que se aponta: costuma distinguir `Il1` e `O0`, e ainda assim passa pela folha de prova.",
              },
              {
                text: "Duas sem serifa geométricas, parecidas, uma para os títulos e outra para os contos",
                correct: false,
                feedback:
                  "Quem olha percebe que algo mudou e não sabe por quê. Se as duas cumprem o mesmo papel, uma delas sobra.",
              },
              {
                text: "Serifa de traço muito fino em tudo, porque o título em 64 px ficou lindo com ela",
                correct: false,
                feedback:
                  "O traço fino que encanta em 64 px some em 15 px, no conto e no código. O título é o trabalho mais fácil dos quatro.",
              },
            ],
            hints: [
              "Leia cada proposta e pergunte qual dos quatro trabalhos ela deixou sem resposta.",
              "Duas fontes só valem a pena se cada uma fizer algo que a outra não faz.",
            ],
            explain:
              "A segunda família entrou por causa de um trabalho. Escreva assim no projeto: esta fonte está aqui para que ninguém confunda `l` com `1`. No dia em que os códigos virarem botão, ela pode ir embora.",
          },
        },
        {
          k: "pense",
          question:
            "Você troca a fonte do site, mantém todos os `font-size: 16px`, e as pessoas reclamam que a letra diminuiu. Ninguém mudou nenhum número. O que mudou?",
          answer:
            "A altura-x. O `font-size` mede a caixa em que a letra foi desenhada, e cada fonte ocupa essa caixa de um jeito. Se o `x` da nova é mais baixo, o texto inteiro parece menor com o mesmo número. Por isso não copie os tamanhos de um projeto para outro: ponha a fonte na folha de prova e acerte a letra do corpo primeiro. Os outros degraus vêm depois dela.",
        },
        {
          k: "texto",
          text: "Com os tamanhos vale a mesma economia. De quatro a seis bastam para um site inteiro, com saltos que se vejam. Um jeito de achar os degraus é escolher uma base e multiplicar sempre pela mesma razão. Razão pequena, perto de 1,2, serve a painel, onde há muita coisa perto. Razão grande, 1,5 ou mais, serve a página de leitura, onde o título pode falar alto. O resultado é ponto de partida: arredonde e olhe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "os-degraus-da-escala",
            title: "Os degraus da escala",
            level: "aquecimento",
            lang: "css",
            prompt:
              "A biblioteca escolheu base de `1rem` e razão 1,5. Cada degrau é o anterior vezes 1,5. Complete os três que faltam, sem arredondar, e use ponto no lugar da vírgula, como o CSS pede.",
            template: `:root {
  --letra-texto: 1rem;
  --letra-subtitulo: {{1}}rem;
  --letra-titulo: {{2}}rem;
  --letra-capa: {{3}}rem;
}`,
            blanks: [{ accept: ["1.5", "1.50"] }, { accept: ["2.25"] }, { accept: ["3.375"] }],
            hints: [
              "O primeiro degrau é 1 vez 1,5. O segundo parte dele, e não do 1.",
              "2,25 vezes 1,5 dá o último.",
            ],
            explain:
              "Quatro tamanhos: 16, 24, 36 e 54 px na letra padrão, todos seguindo a preferência da pessoa. Quando alguém pedir um 28 no meio, pergunte o que esse texto é. Se for subtítulo, já existe um tamanho para ele. Peso e espaço resolvem a maior parte do resto.",
          },
        },
      ],
    },
    {
      id: "a-linha-e-o-ar",
      title: "A linha e o ar em volta dela",
      covers: ["fe-tipografia--medida-e-entrelinha", "fe-tipografia--acabamento"],
      blocks: [
        {
          k: "texto",
          text: "Quando a linha acaba, o olho volta e procura o começo da seguinte. Numa linha de 130 caracteres a viagem é longa, e ele cai na linha errada: a Neide lê a mesma frase duas vezes, às onze da noite, e acha que é sono. De 45 a 75 caracteres por linha, contando os espaços, é a faixa que a tipografia impressa usa há muito tempo para texto corrido. A WCAG fala em no máximo 80, no critério 1.4.8, que é do nível AAA, mais exigente do que o que se costuma cobrar de um site.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "sessenta-zeros",
            title: "Sessenta zeros, quantas letras?",
            level: "pratica",
            prompt:
              "Você escreveu `max-inline-size: 60ch`. Nesta fonte, com letra de 20 px, o zero mede 10,5 px de largura. A largura média de um caractere do seu texto, contando os espaços, é 9 px. Quantos caracteres cabem na linha?",
            answer: 70,
            tolerance: 0.5,
            unit: "caracteres",
            hints: [
              "Primeiro descubra a largura da caixa: 60 vezes a largura do zero.",
              "630 px divididos pela largura média de um caractere.",
            ],
            explain:
              "Por isso `60ch` é um bom começo e não uma garantia: em outra fonte o zero é mais largo ou mais estreito, e o mesmo número entrega 65 ou 80. Escreva, conte uma linha cheia na tela e ajuste.",
          },
        },
        {
          k: "texto",
          text: "A entrelinha é o corredor por onde o olho volta. Perto de 1,5 no texto corrido, mais justa no título, porque 1,5 vezes 48 px separa tanto as linhas que o título se desmancha. As duas medidas conversam: linha longa pede mais ar, linha curta aceita menos. Escreva sempre sem unidade. Com `line-height: 1.5em` no `body`, o navegador faz a conta ali, chega a 24 px e entrega os 24 px prontos aos filhos. O título de 48 px herda um corredor de 24, e as linhas se atropelam. Sem unidade, cada elemento herda o fator e faz a própria conta.",
        },
        {
          k: "texto",
          text: "O acabamento é o que ninguém elogia e todo mundo sente. Aspas de texto são curvas, `“assim”`, e as retas do teclado ficam para o código. Fala de personagem abre com travessão. Em título, `text-wrap: balance` reparte as palavras entre as linhas e evita uma palavra sozinha no fim. O navegador só faz isso em blocos de poucas linhas, então ele não serve para o parágrafo. Em coluna de números, `font-variant-numeric: tabular-nums` dá a mesma largura a todos os algarismos, se a fonte tiver esse recurso.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Justificar sem hifenizar",
          text: "`text-align: justify` estica os espaços para a margem direita ficar reta. Sem dividir palavras, sobram buracos no meio do parágrafo, piores ainda no celular. `hyphens: auto` ajuda, mas depende do `lang` certo no HTML e de o navegador ter o dicionário daquela língua. Na dúvida, alinhe à esquerda. O mesmo critério 1.4.8 pede texto que não seja justificado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "a-pagina-das-onze",
            title: "A página das onze da noite",
            level: "pratica",
            prompt:
              "Arrume a página do conto para a Neide:\n- em 1280 px, a linha mais longa do conto tem de 45 a 75 caracteres;\n- entrelinha do conto de 1,4 a 1,7 vez a letra e do título de 1 a 1,3, também quando a letra da pessoa dobra;\n- em 700 px, a linha mais curta do título tem pelo menos 60% da largura da mais longa;\n- o conto fica alinhado à esquerda, sem justificar;\n- as aspas retas do texto viram aspas curvas, `“` e `”`.",
            editable: ["html", "css"],
            starter: {
              html: CONTO_HTML,
              css: `${CONTO_BASE}.pagina {
  line-height: 1.75rem;
}
h1 {
  margin: 0 0 1.5rem;
  font-size: 2.5rem;
}
.conto {
  margin: 0 0 1rem;
  font-size: 1.125rem;
  text-align: justify;
}
`,
              js: "",
            },
            solution: {
              html: CONTO_HTML.replace(
                '"faltou o sal na página quarenta"',
                "“faltou o sal na página quarenta”",
              ).replace('"não foi o jardineiro"', "“não foi o jardineiro”"),
              css: `${CONTO_BASE}.pagina {
  line-height: 1.6;
}
h1 {
  margin: 0 0 1.5rem;
  font-size: 2.5rem;
  line-height: 1.15;
  text-wrap: balance;
}
.conto {
  max-inline-size: 50ch;
  margin: 0 0 1rem;
  font-size: 1.125rem;
}
`,
              js: "",
            },
            tests: [
              {
                name: "em 1280 px, a linha mais longa do conto tem de 45 a 75 caracteres",
                hint: "Limite `.conto` com `max-inline-size` em `ch` e conte uma linha: nesta fonte cabem mais letras que o número escrito.",
                check:
                  "const m = Math.max(...$$('.conto').flatMap(linesOf).map((l) => l.length)); return m >= 45 && m <= 75",
              },
              {
                name: "a entrelinha acompanha a letra: 1,4 a 1,7 no conto, 1 a 1,3 no título",
                hint: "O título herdou um tamanho fixo. Escreva os dois `line-height` sem unidade.",
                check:
                  "const f = (s) => parseFloat(css(s, 'line-height')) / parseFloat(css(s, 'font-size')); const ok = () => f('.conto') >= 1.39 && f('.conto') <= 1.71 && f('h1') >= 0.99 && f('h1') <= 1.31; if (!ok()) return false; document.documentElement.style.fontSize = '200%'; return ok()",
              },
              {
                name: "em 700 px, o título não deixa palavra sozinha",
                hint: "`text-wrap: balance` no `h1` reparte as palavras entre as linhas.",
                check:
                  "await width(700); const r = document.createRange(); r.selectNodeContents($('h1')); const linhas = new Map(); for (const x of r.getClientRects()) linhas.set(Math.round(x.top), (linhas.get(Math.round(x.top)) ?? 0) + x.width); const w = [...linhas.values()]; return textOf('h1').length > 30 && Math.min(...w) >= Math.max(...w) * 0.6",
              },
              {
                name: "o conto está alinhado à esquerda",
                hint: "Apague o `text-align: justify`.",
                check:
                  "return $$('.conto').length >= 3 && $$('.conto').every((e) => ['start', 'left', '-webkit-left'].includes(css(e, 'text-align')))",
              },
              {
                name: "as aspas do texto são curvas",
                hint: "São duas falas, com uma aspa que abre e uma que fecha em cada.",
                check:
                  "const t = textOf('.pagina'); return !t.includes('\"') && (t.match(/“[^“”]+”/g) ?? []).length >= 2 && /jardineiro/.test(t) && /sal na página/.test(t)",
              },
            ],
            hints: [
              "Só as aspas moram no HTML. O resto são quatro declarações no CSS.",
              "Em `.pagina`, `line-height: 1.6`. No `h1`, um fator menor e `text-wrap: balance`.",
              "Em `.conto`, troque o `text-align` por `max-inline-size: 50ch` e conte uma linha.",
            ],
            explain:
              "Cinco mudanças pequenas, e a frase repetida das onze da noite acabou. Note que `50ch` rendeu mais de 55 caracteres. Se você trocar a família, conte de novo: a medida em `ch` muda junto com a fonte.",
          },
        },
      ],
    },
    {
      id: "a-letra-viaja",
      title: "A letra viaja pela rede",
      covers: ["fe-tipografia--carregar-leve", "fe-tipografia--troca-sem-salto"],
      blocks: [
        {
          k: "texto",
          text: "Uma fonte da web é um arquivo que alguém precisa baixar antes de ler. `@font-face` só apresenta o arquivo e dá um nome a ele. O navegador vai buscá-lo quando algum texto da página usa aquela família, naquele peso, com aqueles caracteres. Daí vêm as economias: use WOFF2, que já vem comprimido. Traga só os pesos que aparecem. Corte os alfabetos que você não usa, se a licença deixar. E faça a conta antes de adotar um arquivo variável, que guarda todos os pesos num só: ele compensa quando substitui vários, e pesa mais quando substitui um.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "A fonte do conto e a reserva que a imita",
          code: `@font-face {
  font-family: "Conto";
  src: url("/fontes/conto-400.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
  unicode-range: U+0000-00FF, U+2010-201D;
}
@font-face {
  font-family: "Conto reserva";
  src: local("Georgia");
  size-adjust: 94%;
}
.conto {
  font-family: "Conto", "Conto reserva", serif;
}`,
          notes: [
            {
              from: 6,
              text: "Os caracteres que o arquivo tem: letras do português, travessão e aspas curvas. Se a página não usar nenhum deles, o arquivo nem é baixado.",
            },
            {
              from: 10,
              to: 11,
              text: "Uma fonte que já está na máquina, encolhida para ocupar o mesmo espaço da definitiva.",
            },
            {
              from: 14,
              text: "A ordem da espera: a definitiva, a reserva ajustada e, se nada existir, a serifa padrão.",
            },
          ],
        },
        {
          k: "texto",
          text: "Para saber quanto isso custa na sua página, abra a aba Network do DevTools, filtre por fontes, desligue o cache e recarregue. Anote cada arquivo e o tamanho transferido. Para cada um, procure na tela onde ele aparece. É comum achar um peso inteiro servindo a uma palavra, ou dois arquivos quase iguais. Corte, recarregue e anote de novo: a diferença medida vale mais que qualquer opinião sobre fontes.",
        },
        {
          k: "texto",
          text: "Enquanto o arquivo não chega, o que a pessoa vê? Quem decide é `font-display`. Há dois períodos. No de bloqueio, o texto ocupa lugar e fica invisível. No de troca, aparece a reserva, e a definitiva entra quando chegar. A especificação recomenda os tempos, e cada navegador pode ajustar.",
        },
        {
          k: "tabela",
          caption: "O que cada valor de `font-display` pede",
          head: ["Valor", "Texto invisível", "Troca aceita"],
          rows: [
            ["`block`", "Perto de 3 s", "A qualquer momento"],
            ["`swap`", "Quase nada, 0,1 s ou menos", "A qualquer momento"],
            ["`fallback`", "Quase nada, 0,1 s ou menos", "Só nos primeiros 3 s, mais ou menos"],
            ["`optional`", "Quase nada, 0,1 s ou menos", "Nenhuma depois disso"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "esperar-ou-trocar",
            title: "Esperar, trocar ou desistir?",
            level: "pratica",
            prompt:
              "Quatro pedaços do site da biblioteca usam fontes próprias. Ligue cada um ao valor de `font-display` que ele pede numa rede lenta.",
            pairs: [
              {
                left: "O conto: dá para ler na reserva, e a letra certa importa mesmo se chegar tarde",
                right: "`swap`",
              },
              {
                left: "O rodapé: a letra é um capricho, e um pulo no meio da visita incomoda mais que a falta dela",
                right: "`optional`",
              },
              {
                left: "Os ícones feitos em fonte: na reserva aparece uma letra solta que não significa nada",
                right: "`block`",
              },
              {
                left: "O título da coletânea: troque se vier logo; quem já começou a ler não quer surpresa",
                right: "`fallback`",
              },
            ],
            hints: [
              "Dois deles aceitam a troca a qualquer hora. O que muda entre esses dois é o que se vê antes.",
              "Os outros dois põem limite na troca: um espera uns segundos, o outro praticamente não espera.",
            ],
            explain:
              "A pergunta é sempre o que faz menos mal: ver a reserva, ver nada ou ver a página mudar. Ícone em fonte é o caso raro em que nada é melhor que a reserva, e também um bom motivo para trocar por SVG, que não passa por isso.",
          },
        },
        {
          k: "texto",
          text: "Sobra o pulo. As duas fontes têm larguras diferentes, as linhas quebram em outro ponto, o parágrafo ganha uma linha e empurra o que vem embaixo. `size-adjust` aumenta ou diminui a reserva inteira até as larguras baterem. `ascent-override`, `descent-override` e `line-gap-override` acertam a altura. Essas três ficaram recém-disponíveis no Baseline em dezembro de 2026, quando esta aula foi conferida. Onde faltarem, resta o pulo de sempre.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "reserva-sob-medida",
            title: "Uma reserva sob medida",
            level: "pratica",
            lang: "css",
            prompt:
              "A mesma linha do conto mede 612 px na fonte `Conto` e 600 px em `Verdana`, que será a reserva. Complete as regras: a definitiva usa o formato mais leve e troca quando chegar, a qualquer momento. A reserva fica com a largura da definitiva.",
            template: `@font-face {
  font-family: "Conto";
  src: url("/fontes/conto-400.woff2") format("{{1}}");
  font-display: {{2}};
}
@font-face {
  font-family: "Conto reserva";
  src: {{3}}("Verdana");
  size-adjust: {{4}}%;
}`,
            blanks: [
              { accept: ["woff2"], ignoreCase: true },
              { accept: ["swap"], ignoreCase: true },
              { accept: ["local"], ignoreCase: true },
              { accept: ["102", "102.0"] },
            ],
            hints: [
              "O formato está na extensão do arquivo. A reserva não vem de endereço nenhum: já está na máquina.",
              "`size-adjust` é a largura desejada dividida pela largura atual da reserva, em porcentagem.",
              "612 dividido por 600 é 1,02.",
            ],
            explain:
              "Com a reserva 2% maior, a quebra das linhas quase não muda na troca, e a Neide não perde o parágrafo. Meça com uma linha comprida do texto real, porque a proporção varia de letra para letra. No projeto, confira na aba Network quantos arquivos de fonte desceram e o tamanho de cada um.",
          },
        },
      ],
    },
    {
      id: "o-espaco-que-a-pessoa-pede",
      title: "O espaço que a pessoa pede",
      covers: ["fe-tipografia--espacamento-da-pessoa"],
      blocks: [
        {
          k: "texto",
          text: "Parte das pessoas com dislexia ou baixa visão lê melhor quando afasta as letras e as linhas. Elas fazem isso por conta própria, com uma extensão do navegador, por cima do seu CSS. O critério 1.4.12 da WCAG, nível AA, não obriga você a usar esses espaços. Ele exige que a página aguente quem usa, sem perder texto nem função.",
        },
        {
          k: "tabela",
          caption: "Os quatro ajustes do critério 1.4.12, todos juntos",
          head: ["O que muda", "Até quanto precisa aguentar", "Com letra de 16 px"],
          rows: [
            ["Entrelinha", "1,5 vez a letra", "24 px"],
            ["Espaço depois do parágrafo", "2 vezes", "32 px"],
            ["Espaço entre letras", "0,12 vez", "1,92 px"],
            ["Espaço entre palavras", "0,16 vez", "2,56 px"],
          ],
        },
        {
          k: "texto",
          text: "Com esses valores, uma frase fica quase um terço mais larga, ganha linhas, e cada linha fica mais alta. Tudo o que tem tamanho travado arrebenta: o título com `height`, o botão com largura fixa e `nowrap`, a etiqueta em `position: absolute` que ficava no único canto livre. A culpada quase sempre é uma altura. Troque por `min-height`, ou tire, e deixe o `padding` dar o respeito que a caixa precisa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "aguente-o-espaco",
            title: "A ficha que cortava palavras",
            level: "pratica",
            prompt:
              "Marque a caixa da prévia e veja a ficha do livro se despedaçar. Conserte só no CSS, sem mexer no bloco do ajuste:\n- com o espaçamento ligado, em 320 e em 1000 px, os quatro textos aparecem inteiros, dentro da ficha e sem um cobrir o outro;\n- com ele desligado, o mesmo vale;\n- o botão continua com pelo menos 44 px de altura;\n- a ficha continua com no máximo 320 px de largura.",
            editable: ["css"],
            starter: {
              html: LIVRO_HTML,
              css: `${LIVRO_BASE}  position: relative;
  height: 15rem;
  padding: 1rem;
  overflow: hidden;
  background: #ffffff;
}
.titulo {
  height: 3.25rem;
  margin: 0 0 0.5rem;
  overflow: hidden;
  font-size: 1.25rem;
  line-height: 1.3;
}
.resumo {
  height: 3rem;
  margin: 0;
}
.etiqueta {
  position: absolute;
  bottom: 4rem;
  margin: 0;
}
.reservar {
  position: absolute;
  bottom: 1rem;
  width: 11rem;
  height: 44px;
  overflow: hidden;
  font: inherit;
  white-space: nowrap;
}
`,
              js: "",
            },
            solution: {
              html: LIVRO_HTML,
              css: `${LIVRO_BASE}  padding: 1rem;
  background: #ffffff;
}
.titulo {
  margin: 0 0 0.5rem;
  font-size: 1.25rem;
  line-height: 1.3;
}
.resumo {
  margin: 0 0 0.75rem;
}
.etiqueta {
  margin: 0 0 1rem;
}
.reservar {
  min-height: 44px;
  padding: 0.5rem 1rem;
  font: inherit;
}
`,
              js: "",
            },
            tests: [
              {
                name: "com o espaçamento ligado, nada corta nem se cobre",
                hint: "Procure `height`, `overflow: hidden`, `nowrap` e `position: absolute`. Cada um trava um pedaço.",
                check:
                  "const ok = () => { const t = ['.titulo', '.resumo', '.etiqueta', '.reservar'].map((s) => { const e = $(s); const r = document.createRange(); r.selectNodeContents(e); return { e, x: r.getBoundingClientRect(), b: box(e) }; }); const f = box('.livro'); return t.every(({ e, x, b }) => textOf(e) !== '' && x.left >= f.left - 1 && x.right <= f.right + 1 && x.top >= f.top - 1 && x.bottom <= f.bottom + 1 && x.bottom <= b.bottom + 3 && x.right <= b.right + 1 && e.scrollWidth <= e.clientWidth + 1) && t.every((a, i) => t.every((c, j) => j <= i || a.x.bottom <= c.x.top + 1 || c.x.bottom <= a.x.top + 1 || a.x.right <= c.x.left + 1 || c.x.right <= a.x.left + 1)) && document.documentElement.scrollWidth <= innerWidth; }; await click('#espaco'); await width(320); const a = ok(); await width(1000); return a && ok()",
              },
              {
                name: "o ajuste da pessoa continua com os quatro valores",
                hint: "Devolva o primeiro bloco do CSS ao que era. O conserto é todo na sua folha.",
                check:
                  "await click('#espaco'); const n = (s, p) => parseFloat(css(s, p)) / parseFloat(css(s, 'font-size')); const perto = (a, b) => Math.abs(a - b) < 0.01; return ['.titulo', '.resumo', '.etiqueta', '.reservar'].every((s) => perto(n(s, 'line-height'), 1.5) && perto(n(s, 'letter-spacing'), 0.12) && perto(n(s, 'word-spacing'), 0.16)) && ['.resumo', '.etiqueta'].every((s) => perto(n(s, 'margin-bottom'), 2))",
              },
              {
                name: "com ele desligado, a ficha também aparece inteira",
                hint: "Desmarque a caixa e confira em `Celular` e em `Computador`.",
                check:
                  "const ok = () => { const t = ['.titulo', '.resumo', '.etiqueta', '.reservar'].map((s) => { const e = $(s); const r = document.createRange(); r.selectNodeContents(e); return { e, x: r.getBoundingClientRect() }; }); const f = box('.livro'); return t.every(({ e, x }) => textOf(e) !== '' && x.right <= f.right + 1 && x.bottom <= f.bottom + 1 && x.top >= f.top - 1) && t.every((a, i) => t.every((c, j) => j <= i || a.x.bottom <= c.x.top + 1 || c.x.bottom <= a.x.top + 1)); }; await width(320); const a = ok(); await width(1000); return a && ok()",
              },
              {
                name: "o botão tem pelo menos 44 px de altura",
                hint: "`min-height` garante o piso e deixa crescer.",
                check: "return box('.reservar').height >= 43.5",
              },
              {
                name: "a ficha tem no máximo 320 px de largura",
                hint: "O limite `max-width: 20rem` já estava certo. Não precisa mexer nele.",
                check: "return box('.livro').width <= 320.5 && box('.livro').width >= 200",
              },
            ],
            hints: [
              "Faça uma lista de tudo o que tem tamanho fixo e tire um por vez, com a caixa da prévia marcada.",
              "Sem as alturas, os textos empilham sozinhos. A etiqueta e o botão podem voltar para o fluxo: apague os `position: absolute`.",
              "No botão, troque `height` por `min-height: 44px`, tire o `width`, o `nowrap` e o `overflow`, e ponha `padding`.",
            ],
            explain:
              "Quase todo o conserto foi apagar. A ficha travada parecia mais controlada e só funcionava com aquele texto, naquela letra, naquela língua. A mesma mudança salva a tela quando o título é traduzido, quando a letra dobra e quando alguém cadastra um livro de nome comprido.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "a-folha-da-biblioteca",
    title: "Seis queixas, uma folha",
    level: "desafio",
    lang: "css",
    prompt:
      "Esta folha está no ar. Marque a linha que causa cada queixa, uma por queixa:\n- o texto do conto some por um tempo enquanto a fonte viaja;\n- um arquivo inteiro de fonte é baixado por causa de uma palavra só;\n- no computador, perco a linha ao voltar os olhos;\n- com a letra em 200%, as linhas do título se atropelam;\n- com o meu espaçamento ligado, o resumo passa por cima do botão;\n- no código do livro, `I` e `l` são o mesmo risco.",
    code: `@font-face {
  font-family: "Conto";
  src: url("/fontes/conto-400.woff2") format("woff2");
  font-weight: 400;
  font-display: block;
}
@font-face {
  font-family: "Conto";
  src: url("/fontes/conto-900.woff2") format("woff2");
  font-weight: 900;
  font-display: swap;
}
body {
  font-family: "Conto", Georgia, serif;
  line-height: 1.6;
}
h1 {
  font-size: 2.25rem;
  font-weight: 400;
  line-height: 40px;
  text-wrap: balance;
}
.conto {
  max-inline-size: 110ch;
}
.conto .novo {
  font-weight: 900;
}
.resumo {
  height: 72px;
  margin-bottom: 16px;
}
.codigo {
  font-family: Arial, sans-serif;
  letter-spacing: 0.05em;
}
.datas td {
  font-variant-numeric: tabular-nums;
}`,
    lines: [5, 20, 24, 27, 30, 34],
    hints: [
      "Comece pelas queixas com número: 200% aponta para uma medida que não cresce, e o espaçamento aponta para uma altura.",
      "Declarar uma `@font-face` não baixa nada. Quem pede o arquivo é o texto que usa aquele peso.",
      "Uma das linhas escolhe a família do código, outra escolhe o que se vê durante a espera do texto comum.",
    ],
    explain:
      "Repare no peso 900: o `@font-face` das linhas 7 a 12 é inocente, porque sozinho não baixa nada. É a palavra em `.novo` que manda buscar o arquivo, e um sublinhado diria o mesmo. Baixar para `700` não resolve: sem arquivo desse peso, o navegador usa o 900, que é o mais próximo para cima. Nas outras cinco, o conserto cabe na própria linha: `swap`, um fator sem unidade, `50ch`, nenhuma altura e uma família que separe `I` de `l`.",
  },
  recap: [
    "Liste os trabalhos da letra antes de abrir o catálogo, e escolha com a folha de prova e o texto do projeto.",
    "Uma família resolve muito. A segunda entra com um papel só dela e um desenho claramente diferente.",
    "Quatro a seis tamanhos. Linha de 45 a 75 caracteres, contada na tela. Entrelinha sem unidade.",
    "Fonte só desce quando algum texto a usa. `font-display` decide a espera, e `size-adjust` diminui o pulo.",
    "A pessoa pode afastar letras e linhas. Sem altura fixa, a página aguenta.",
  ],
};
