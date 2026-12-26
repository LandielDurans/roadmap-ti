import type { Lesson } from "@/domain/lesson";

const BASE_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #0f172a;
  background: #e2e8f0;
}
`;

const AVISO_LONGO = `<article class="aviso">
  <p>
    Prezado morador, informamos que uma encomenda destinada à sua
    unidade, apto 304, foi recebida hoje, às 14h20, e encontra-se
    disponível para retirada na portaria do bloco B até as 22h,
    mediante apresentação do código 7K2 e de um documento com foto.
  </p>
</article>
`;
const AVISO_CSS = `${BASE_CSS}.aviso {
  max-width: 26rem;
  margin: 0 auto;
  padding: 1.75rem;
  border-radius: 24px;
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.35;
  background: #ffffff;
}
.aviso p {
  margin: 0;
}
`;

const FICHA_HTML = `<article class="aviso">
  <p class="titulo">Encomenda para Marcos, apto 304</p>
  <p class="codigo">7K2</p>
  <p class="prazo">Retire na portaria até 22h</p>
  <p class="detalhe">Chegou hoje às 14h20. Leve um documento.</p>
</article>
`;
const FICHA_CSS = `:root {
  --letra-do-codigo: 16px;
  --letra-do-prazo: 16px;
  --letra-do-titulo: 20px;
  --letra-do-detalhe: 16px;
}
${BASE_CSS}.aviso {
  max-width: 24rem;
  margin: 0 auto;
  padding: 1.25rem;
  border-radius: 20px;
  border: 1px solid #fdba74; /* contorno */
  background: #fff7ed; /* fundo */
  box-shadow: 0 8px 24px #fdba74; /* sombra */
}
.aviso p {
  margin: 0 0 0.5rem;
  line-height: 1.2;
  text-wrap: balance;
}
.titulo {
  font-size: var(--letra-do-titulo);
  color: #c2410c;
}
.aviso .codigo {
  font-size: var(--letra-do-codigo);
  font-weight: 800;
  line-height: 1;
}
.prazo {
  font-size: var(--letra-do-prazo);
  font-weight: 700;
  color: #15803d;
}
.detalhe {
  font-size: var(--letra-do-detalhe);
}
`;

const PAINEL_HTML = `<ul class="painel">
  <li class="linha">
    <span class="apto">304</span>
    <span class="item">Caixa grande</span>
    <span class="estado aqui">Na portaria</span>
  </li>
  <li class="linha">
    <span class="apto">1102</span>
    <span class="item">Envelope do banco</span>
    <span class="estado">Retirada</span>
  </li>
  <li class="linha">
    <span class="apto">71</span>
    <span class="item">Pacote</span>
    <span class="estado">Devolvida</span>
  </li>
</ul>
`;
const PAINEL_CSS = `:root {
  --coluna-do-apto: auto;
  --coluna-do-estado: auto;
}
${BASE_CSS}.painel {
  max-width: 40rem;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  list-style: none;
  background: #ffffff;
}
.linha {
  display: grid;
  grid-template-columns: var(--coluna-do-apto) 1fr var(--coluna-do-estado);
  gap: 0.75rem;
  padding: 0.75rem 0;
}
.linha + .linha {
  border-top: 1px solid #cbd5e1;
}
.apto,
.estado {
  font-weight: 700;
}
.aqui {
  color: #c2410c;
}
`;
/** `alinhado()`: cada coluna começa na mesma posição. `ladoALado()`: na ordem, sem se cobrir. */
const PAINEL_TESTE =
  "const alinhado = () => ['.apto', '.item', '.estado'].every((s) => { const x = $$(s).map((e) => box(e).left); return x.length === 3 && Math.max(...x) - Math.min(...x) < 1; }); const texto = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }; const ladoALado = () => $$('.linha').every((l) => { const [a, i, e] = ['.apto', '.item', '.estado'].map((s) => texto(l.querySelector(s))); const junto = (x, y) => x.width > 0 && x.right <= y.left + 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 8; return junto(a, i) && junto(i, e) && e.right <= innerWidth; }); ";

const DIRECAO = `    <p class="codigo">Código 7K2</p>
    <p class="prazo">Retire até 22h</p>
    <p class="lugar">Portaria do bloco B</p>
    <p class="chegada">Chegou às 14h20</p>`;
const DIRECOES_CSS = `${BASE_CSS}main {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1.5rem;
  align-items: start;
  max-width: 64rem;
  margin: 0 auto;
}
.direcao {
  display: grid;
  gap: 0.75rem;
  padding: 1.5rem;
}
.direcao p {
  margin: 0;
  font-size: 1.1rem;
  line-height: 1.3;
}
.direcao .manda {
  font-size: 2.75rem;
  font-weight: 800;
  line-height: 1;
}

/* cartao: o que todo mundo faz */
.cartao {
  border: 1px solid #94a3b8;
  border-radius: 12px;
  background: #ffffff;
}

/* placa: só cabe uma ideia, lida de longe */
.placa {
  padding: 2.5rem 1.5rem;
  border-radius: 24px;
  text-align: center;
  color: #ffffff;
  background: #9a3412;
}

/* trilha: o que já aconteceu e o que falta */
.trilha {
  gap: 1.5rem;
  margin-left: 0.5rem;
  padding: 0 0 0 1.75rem;
  border-left: 6px solid #0f172a;
}
.trilha p {
  position: relative;
}
.trilha p::before {
  content: "";
  position: absolute;
  top: 0;
  left: calc(-1.75rem - 13px);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #c2410c;
}

/* recibo: prova para guardar, em duas colunas */
.recibo {
  grid-template-columns: 1fr 1fr;
  border-block: 3px dashed #0f172a;
  font-family: monospace;
  background: #ffffff;
}
.recibo .manda {
  grid-column: 1 / -1;
}

/* painel: quem manda de um lado, o resto do outro */
.painel {
  grid-template-columns: auto 1fr;
  border-radius: 12px;
  color: #f8fafc;
  background: #0f172a;
}
.painel p {
  grid-column: 2;
  font-size: 1rem;
}
.painel .manda {
  grid-row: 1 / span 3;
  grid-column: 1;
  width: min-content;
  font-size: 2.25rem;
}

/* bilhete: recado colado na porta */
.bilhete {
  padding: 2rem 1.5rem;
  font-family: serif;
  font-style: italic;
  background: #fde68a;
  rotate: -1.5deg;
}
`;
/** `letra(quadro, dado)`: o maior tamanho de letra dentro do dado. */
const LETRA =
  "const dados = ['codigo', 'prazo', 'lugar', 'chegada']; const letra = (q, k) => { const e = q.querySelector('.' + k); return Math.max(...[e, ...e.querySelectorAll('*')].map((x) => parseFloat(css(x, 'font-size')))); }; ";

export const lesson: Lesson = {
  topicId: "fe-processo-criativo",
  opening:
    'Você pede à IA dez versões da tela que avisa o morador: chegou uma encomenda. Vêm dez cartões brancos com uma caixinha no alto e um botão embaixo. Um é azul, outro é verde, um tem o canto mais redondo. Você responde "mais criativo" e ganha outros dez cartões. O que precisa mudar no pedido para a décima primeira tela ser diferente de verdade?',
  goal: "No fim você tira do mesmo texto três telas de estrutura diferente, diz qual regra gerou cada uma e escolhe uma sem fazer média.",
  chapters: [
    {
      id: "gerar-e-julgar",
      title: "Gerar numa hora, julgar em outra",
      covers: [
        "fe-processo-criativo--dois-losangos",
        "fe-processo-criativo--esbocos-em-oito-minutos",
      ],
      blocks: [
        {
          k: "pense",
          question:
            "Pense num ícone para saudade. Agora pense em outro, e em mais um. Qual dos três chegou primeiro?",
          answer:
            "Muita gente começa por um coração ou por uma carta. A primeira ideia vem rápido porque já estava pronta na memória, e estava pronta na memória dos outros também. O terceiro ícone deu mais trabalho e provavelmente é mais seu. Criar com método é organizar esse trabalho para não parar no coração.",
        },
        {
          k: "texto",
          text: "A primeira força contra você é a memória, que entrega o que já estava pronto. A segunda é o exemplo. Num experimento de 2024 com 60 pessoas, todas viram um desenho de amostra e tiveram 20 minutos para criar outros. Quem usou um gerador de imagens repetiu mais traços da amostra e desenhou menos ideias, com menos variedade, do que quem trabalhou sem apoio. É um estudo só, com uma tarefa só. Mesmo assim, custa pouco fazer a sua primeira leva sem IA e sem galeria aberta.",
        },
        {
          k: "texto",
          text: "A terceira força é o juiz que mora na sua cabeça. Uma ideia estranha precisa de alguns minutos para mostrar para que serve, e ele a condena em dois segundos. A saída é dar hora marcada para cada papel. O Design Council, do Reino Unido, desenhou isso como dois losangos, um para o problema e outro para a solução. Em cada um você abre, e só depois fecha.",
        },
        {
          k: "diagrama",
          caption: "O Duplo Diamante. Abrir pede quantidade; fechar pede critério.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "descobrir", label: "Descobrir", hint: "abre o problema" },
              { id: "definir", label: "Definir", hint: "fecha numa frase", accent: true },
              { id: "desenvolver", label: "Desenvolver", hint: "abre soluções" },
              { id: "entregar", label: "Entregar", hint: "testa, corta e escolhe", accent: true },
            ],
            edges: [
              { from: "descobrir", to: "definir" },
              { from: "definir", to: "desenvolver" },
              { from: "desenvolver", to: "entregar" },
            ],
          },
        },
        {
          k: "texto",
          text: "Para abrir soluções, a ferramenta mais barata é uma folha dobrada em oito. Um quadro por minuto, oito minutos no relógio. Caneta grossa, porque ela não deixa caprichar em detalhe. Sem borracha. E com o texto verdadeiro: escreva 7K2 e 22h, já que um risco ondulado no lugar do texto esconde que a frase não cabe. O desenho sai feio, e isso ajuda, porque ninguém tem dó de jogar fora.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "uma-tarde-de-trabalho",
            title: "Monte a sua tarde",
            level: "aquecimento",
            prompt:
              "Você tem uma tarde para a tela da encomenda. Ponha as etapas na ordem dos dois losangos: abrir e fechar o problema, depois abrir e fechar a solução.",
            items: [
              "Ouvir dois moradores e o porteiro sobre a última encomenda",
              "Escrever o problema em uma frase só",
              "Desenhar oito quadros em oito minutos, sem comentar nenhum",
              "Levar três quadros ao mesmo acabamento",
              "Mostrar os três a duas pessoas e escolher pelos critérios",
            ],
            hints: [
              "Duas etapas falam do problema, sem nenhuma tela. Elas vêm antes.",
              "Escolher é sempre o fim de um losango. Para comparar três telas, elas precisam existir.",
            ],
            explain:
              "Repare onde mora o julgamento: na frase do problema e na escolha final. Entre as duas, os oito quadros passam sem comentário. Quem critica durante os oito minutos costuma acabar com três quadros, todos parecidos com o primeiro.",
          },
        },
      ],
    },
    {
      id: "uma-regra-por-vez",
      title: "Uma regra que proíbe a tela anterior",
      covers: ["fe-processo-criativo--dez-variacoes"],
      blocks: [
        {
          k: "texto",
          text: '"Mais criativo" deixa a estrutura em paz, porque um cartão branco pode ser mais criativo trocando de cor. Já "sem nenhuma caixa e com uma cor só" torna o cartão impossível, e alguma coisa precisa ocupar o lugar dele. Uma boa restrição faz isso: proíbe a solução que já está na mesa.',
        },
        {
          k: "texto",
          text: "Use uma por vez e mantenha o texto igual em todas. Cada restrição também funciona como pergunta, e a resposta serve mesmo quando o desenho vai para o lixo:",
        },
        {
          k: "tabela",
          caption: "Dez restrições para o mesmo conteúdo",
          head: ["Restrição", "O que ela obriga você a decidir"],
          rows: [
            ["Só tipografia", "Qual dado merece o maior tamanho"],
            ["Uma cor", "O que dependia da cor para ser entendido"],
            ["No máximo 12 palavras", "Do que ninguém sentiria falta"],
            ["Tudo é uma lista", "Quais coisas são do mesmo tipo"],
            ["Tudo é um mapa", "Onde cada coisa está e o que fica perto dela"],
            ["Como um recibo", "O que a pessoa quer guardar como prova"],
            ["Como linha do tempo", "O que já aconteceu e o que falta"],
            ["Primeiro em 320 pixels", "Quem fica quando só cabe um"],
            ["Para ser lida em voz alta", "Em que ordem a frase faz sentido"],
            ["A que daria vergonha mostrar", "Qual limite você se impôs sem notar"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "doze-palavras",
            title: "Doze palavras",
            level: "aquecimento",
            prompt:
              "O aviso do condomínio tem mais de 40 palavras. Reescreva o parágrafo em no máximo 12, contando os números, sem perder o que o morador usa:\n- para qual apartamento é;\n- que uma encomenda chegou;\n- onde retirar: na portaria, ou no bloco B;\n- até que horas;\n- o código.",
            editable: ["html"],
            starter: { html: AVISO_LONGO, css: AVISO_CSS, js: "" },
            solution: {
              html: `<article class="aviso">
  <p>304, sua encomenda chegou. Código 7K2, na portaria até 22h.</p>
</article>
`,
              css: AVISO_CSS,
              js: "",
            },
            tests: [
              {
                name: "tem no máximo 12 palavras",
                hint: "Corte primeiro o que o morador já sabe e o que só interessa à administração.",
                check:
                  "const n = textOf('.aviso').split(/\\s+/).filter((p) => /[\\p{L}\\d]/u.test(p)).length; return n >= 5 && n <= 12",
              },
              {
                name: "diz para quem é e que uma encomenda chegou",
                hint: "Sem o apartamento, o vizinho também acha que é dele. E uma lista de palavras soltas não conta o que aconteceu.",
                check:
                  "const t = textOf('.aviso'); return /\\b304\\b/.test(t) && /encomenda|pacote|entrega|caixa/i.test(t) && /cheg|receb|est[áa]|aguard|esper|retir|bus[cq]|pegu|pegar|pront|dispon|(encomenda|pacote|entrega|caixa) n[ao] /i.test(t)",
              },
              {
                name: "diz onde, até quando e com qual código",
                hint: "São os três dados que a pessoa consulta no caminho: portaria ou bloco B, 22h e 7K2.",
                check:
                  "const t = textOf('.aviso'); return /portaria|bloco\\s*b\\b/i.test(t) && /22\\s*h|22:00|dez da noite/i.test(t) && /7K2/i.test(t)",
              },
            ],
            hints: [
              'Corte "prezado", "informamos", "encontra-se disponível" e "mediante apresentação". Alguém sentiu falta?',
              "Escreva como um recado colado na porta: quem, o quê, onde, até quando.",
              "Um caminho: apartamento, sua encomenda chegou, código, na portaria até 22h.",
            ],
            explain:
              "O limite obrigou você a separar o que o morador usa do que a administração gosta de dizer. A hora da chegada e o documento caíram fora: talvez voltem em letra menor, ou só quando fizerem falta. Mesmo que esta versão não vença, a lista do que é indispensável vale para todas as outras.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "so-tipografia",
            title: "Só tipografia",
            level: "pratica",
            prompt:
              "Este é o cartão de sempre. Refaça só com letra e espaço, mudando o CSS:\n- Uma cor de texto para tudo, com contraste de 4,5 ou mais.\n- Sem fundo, sem contorno e sem sombra, nem na caixa nem na letra.\n- No balcão a pessoa procura o código: ele fica pelo menos 3 vezes maior que o `.detalhe`, que tem 14 pixels ou mais.\n- O prazo vem em segundo: maior que `.titulo` e que `.detalhe`, menor que o código.\n- Tudo cabe em 320 pixels de largura.\nOs quatro tamanhos estão no começo do CSS. O resto é apagar linhas.",
            editable: ["css"],
            starter: { html: FICHA_HTML, css: FICHA_CSS, js: "" },
            solution: {
              html: FICHA_HTML,
              css: FICHA_CSS.replace("--letra-do-codigo: 16px", "--letra-do-codigo: 120px")
                .replace("--letra-do-prazo: 16px", "--letra-do-prazo: 28px")
                .replace("--letra-do-titulo: 20px", "--letra-do-titulo: 16px")
                .replace(
                  "  border: 1px solid #fdba74; /* contorno */\n  background: #fff7ed; /* fundo */\n  box-shadow: 0 8px 24px #fdba74; /* sombra */\n",
                  "",
                )
                .replace("  color: #c2410c;\n", "")
                .replace("  color: #15803d;\n", ""),
              js: "",
            },
            tests: [
              {
                name: "todos os textos têm a mesma cor, bem legível",
                hint: "Dois textos ainda têm `color` próprio. Sem essa linha, eles usam a cor do `body`.",
                check:
                  "const p = $$('.aviso p'); return p.length === 4 && p.every((e) => textOf(e) !== '' && contrast(e) >= 4.5) && new Set(p.map((e) => css(e, 'color'))).size === 1",
              },
              {
                name: "não há fundo, contorno nem sombra no aviso",
                hint: "Três linhas do `.aviso` desenham a caixa, e o comentário ao lado diz qual é qual. `border-radius` sozinho não aparece.",
                check:
                  "return [$('.aviso'), ...$$('.aviso p')].every((e) => ['rgba(0, 0, 0, 0)', css('body', 'background-color')].includes(css(e, 'background-color')) && css(e, 'background-image') === 'none' && css(e, 'box-shadow') === 'none' && css(e, 'text-shadow') === 'none' && (css(e, 'outline-style') === 'none' || css(e, 'outline-width') === '0px') && ['top', 'right', 'bottom', 'left'].every((l) => parseFloat(css(e, 'border-' + l + '-width')) === 0))",
              },
              {
                name: "o código é pelo menos 3 vezes maior que o detalhe",
                hint: "Compare `--letra-do-codigo` com `--letra-do-detalhe`. O detalhe precisa ter 14 pixels ou mais.",
                check:
                  "const t = (s) => parseFloat(css(s, 'font-size')); return t('.detalhe') >= 14 && t('.codigo') >= 3 * t('.detalhe')",
              },
              {
                name: "o prazo é o segundo maior texto",
                hint: "Ele fica entre o código e os outros dois.",
                check:
                  "const t = (s) => parseFloat(css(s, 'font-size')); return t('.prazo') > t('.titulo') && t('.prazo') > t('.detalhe') && t('.prazo') < t('.codigo')",
              },
              {
                name: "cabe em 320 pixels",
                hint: "O código ficou mais largo que a tela. Diminua até ele caber.",
                check:
                  "await width(320); return document.documentElement.scrollWidth <= innerWidth && box('.codigo').height > 0",
              },
            ],
            hints: [
              "Comece apagando. Qual linha do `.aviso` desenha cada parte da caixa? E quais textos têm cor própria?",
              "Depois distribua os tamanhos no começo do CSS: código, prazo, e os outros dois iguais.",
              "Por exemplo 120 pixels no código, 28 no prazo e 16 no resto.",
            ],
            explain:
              "Sem caixa nem cor, o tamanho e o espaço fizeram todo o trabalho, e você teve de decidir quem manda. É por isso que esta restrição costuma vir cedo: uma tela que funciona só com letra continua funcionando quando a cor entra. O contrário raramente acontece.",
          },
        },
      ],
    },
    {
      id: "troque-a-pergunta",
      title: "Travou? Troque a pergunta",
      covers: [
        "fe-processo-criativo--perguntas-como-poderiamos",
        "fe-processo-criativo--destravar",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Às vezes o que está gasto é a pergunta. "Como avisar que a encomenda chegou?" só aceita avisos como resposta. Escreva o problema de oito jeitos, começando sempre por "como poderíamos", e cada versão abre um corredor. A d.school, a escola de design de Stanford, sugere movimentos como estes, aplicados aqui ao morador que descobre a encomenda quando a portaria já fechou:',
        },
        {
          k: "tabela",
          caption: "Quatro movimentos, quatro perguntas",
          head: ["Movimento", "Como poderíamos…"],
          rows: [
            ["Ampliar o que já é bom", "aproveitar que o porteiro conhece todo mundo?"],
            ["Explorar o oposto", "fazer a encomenda procurar o morador?"],
            ["Levar ao extremo", "entregar sem que a pessoa leia aviso nenhum?"],
            ["Tirar a pior parte", "acabar com o horário de retirada?"],
          ],
        },
        {
          k: "texto",
          text: 'Uma pergunta falha de dois jeitos. Pode trazer a solução dentro ("fazer um aplicativo que avise"), e aí só resta desenhar o aplicativo. Ou pode ser tão larga que serve para qualquer produto ("melhorar a experiência"), e aí não empurra ninguém. Leia em voz alta: se dá para imaginar três respostas bem diferentes, está no tamanho certo.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "perguntas-que-nao-abrem",
            title: "Perguntas que não abrem nada",
            level: "pratica",
            prompt:
              "Seis perguntas sobre o morador que chega depois do fechamento da portaria. Marque as três que você jogaria fora: as que já trazem a solução dentro e a que serviria para qualquer produto.",
            lang: "texto",
            code: "Como poderíamos mandar uma notificação pelo aplicativo?\nComo poderíamos caber na rotina de quem chega às 23h?\nComo poderíamos melhorar a experiência do morador?\nComo poderíamos usar a confiança entre vizinhos?\nComo poderíamos pôr um código QR no elevador?\nComo poderíamos fazer a espera deixar de ser problema?",
            lines: [1, 3, 5],
            hints: [
              "Em duas delas, a resposta já está escrita: só falta construir.",
              "Troque a palavra morador por cliente de banco. Alguma pergunta continua igual?",
            ],
            explain:
              "As linhas 1 e 5 são soluções com ponto de interrogação. A 3 serve a um banco, a uma escola e a um jogo. A 4 abre caminho para o vizinho que retira por você, para o recado na porta, para a lista de quem está em casa. Se você se apegou à notificação, guarde como uma das respostas, não como a pergunta.",
          },
        },
        {
          k: "texto",
          text: "Se nem a pergunta nova destrava, mude outra coisa. Troque o meio: escreva a tela como bilhete, recorte papel, faça direto em HTML. Diminua: esqueça o sistema e desenhe só os três segundos em que a pessoa olha o celular no elevador. Ou inverta: como fazer o morador perder a encomenda de propósito? A lista das maldades, lida ao contrário, vira lista de requisitos.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Parar no quarto quadro",
          text: "Por volta do quarto quadro as ideias óbvias acabam, e a sensação é de que acabaram todas. É a hora em que muita gente escolhe o primeiro desenho e abre o editor. Cumpra a cota até o oitavo, mesmo com quadro ruim: o que aparece depois do vazio já não veio da memória pronta.",
        },
      ],
    },
    {
      id: "regra-emprestada",
      title: "Pegue uma regra emprestada",
      covers: [
        "fe-processo-criativo--analogia-distante",
        "fe-processo-criativo--cruzamento-forcado",
        "fe-processo-criativo--lista-de-operacoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "O porteiro precisa saber, num olhar, o que aconteceu com dezenas de pacotes. Quem já resolveu isso longe das telas? O painel do aeroporto: centenas de pessoas acham o próprio voo em segundos. O que você quer levar de lá é a regra, e não as letras amarelas no fundo preto.",
        },
        {
          k: "lista",
          items: [
            "Cada linha é uma coisa só, e as linhas têm todas a mesma forma.",
            "Cada tipo de informação mora numa coluna, sempre no mesmo lugar. O olho desce em linha reta.",
            "O estado é o que muda, e muda sem sair do lugar.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "painel-da-portaria",
            title: "O painel da portaria",
            level: "pratica",
            prompt:
              "Na lista do porteiro, o estado aparece cada vez num ponto diferente, porque cada linha mede as próprias colunas. Aplique a regra do painel mudando só os dois valores do começo do CSS, ou o CSS que quiser:\n- Os três `.apto` começam na mesma posição, os três `.item` também e os três `.estado` também.\n- Os três dados da mesma encomenda ficam lado a lado, nesta ordem, sem um cobrir o outro.\n- Isso vale em 360 e em 900 pixels de largura, sem rolagem para o lado.",
            editable: ["css"],
            starter: { html: PAINEL_HTML, css: PAINEL_CSS, js: "" },
            solution: {
              html: PAINEL_HTML,
              css: PAINEL_CSS.replace("--coluna-do-apto: auto", "--coluna-do-apto: 3rem").replace(
                "--coluna-do-estado: auto",
                "--coluna-do-estado: 6.5rem",
              ),
              js: "",
            },
            tests: [
              {
                name: "em 900 pixels, as três colunas estão alinhadas",
                hint: "Com `auto`, cada linha escolhe a largura pelo próprio texto. Uma medida igual para todas, como `3rem`, resolve.",
                check: `${PAINEL_TESTE}await width(900); return alinhado()`,
              },
              {
                name: "em 360 pixels, as três colunas continuam alinhadas",
                hint: "Some as larguras fixas e os espaços: sobra lugar para o item?",
                check: `${PAINEL_TESTE}await width(360); return alinhado()`,
              },
              {
                name: "em 900 pixels, os dados ficam lado a lado, sem se cobrir",
                hint: "O maior número tem 4 algarismos, e o maior estado é Na portaria. As colunas precisam caber esses dois.",
                check: `${PAINEL_TESTE}await width(900); return ladoALado()`,
              },
              {
                name: "em 360 pixels, os dados ficam lado a lado, sem se cobrir",
                hint: "Se a coluna do estado ficou estreita, a palavra passa por cima do que está ao lado. Se ficou larga, a página rola.",
                check: `${PAINEL_TESTE}await width(360); return ladoALado() && document.documentElement.scrollWidth <= innerWidth`,
              },
            ],
            hints: [
              "Só duas colunas precisam de medida fixa. A do item fica com o espaço que sobrar.",
              "`1rem` costuma valer 16 pixels. Quanto ocupa 1102? E Na portaria?",
              "Tente `3rem` para o apartamento e `6.5rem` para o estado.",
            ],
            explain:
              "Agora dá para achar os pacotes que ainda estão na portaria descendo o olho por uma coluna só, sem ler as linhas. Você trouxe a regra do aeroporto e nada da aparência dele. A mesma regra serve para notas de alunos, pedidos de um restaurante ou exames de um laboratório.",
          },
        },
        {
          k: "texto",
          text: 'Quando nenhuma analogia aparece, force o encontro. Escreva formas em uma coluna e situações da pessoa em outra, sorteie três pares e desenhe os três, mesmo os absurdos. O recibo com medo de golpe virou uma tela que mostra quem recebeu o pacote e onde ele está guardado, sem link nenhum para clicar. O jogo de tabuleiro com a volta depois de meses virou uma trilha com uma marca de "você parou aqui".',
        },
        {
          k: "texto",
          text: "E quando já existe uma tela, passe por ela as sete operações do SCAMPER, sigla em inglês de uma lista antiga de provocações. Faça todas, em poucas linhas cada, e guarde as duas mais férteis:",
        },
        {
          k: "tabela",
          caption: "SCAMPER no aviso de encomenda",
          head: ["Operação", "O que virou"],
          rows: [
            ["Substituir", "Uma foto do pacote na prateleira no lugar do texto"],
            ["Combinar", "O aviso já traz a escolha de um horário de entrega na porta"],
            ["Adaptar", "A senha de papel da padaria, com número grande"],
            ["Modificar", "O prazo cresce na tela conforme a hora chega"],
            ["Dar outro uso", "O aviso vira autorização para um vizinho retirar"],
            ["Eliminar", "Sem código: o porteiro reconhece quem mora ali"],
            ["Inverter", "O morador avisa a hora em que chega, e a portaria se prepara"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "scamper-no-carrinho",
            title: "SCAMPER no carrinho",
            level: "aquecimento",
            prompt:
              "Cinco ideias para o carrinho de um mercado, cada uma nascida de uma operação. Ligue a ideia à operação que gerou.",
            pairs: [
              {
                left: "O carrinho já chega cheio, e a pessoa tira o que não quer",
                right: "Inverter",
              },
              {
                left: "A lista de compras vira lista de doação que outra pessoa completa",
                right: "Dar outro uso",
              },
              { left: "O passo de criar conta deixa de existir", right: "Eliminar" },
              {
                left: "Carrinho e receita na mesma tela: cada item mostra o prato em que entra",
                right: "Combinar",
              },
              {
                left: "O nome escrito à mão, em letra grande, no lugar da foto do produto",
                right: "Substituir",
              },
            ],
            hints: [
              "Procure o verbo escondido na ideia: tirar, juntar, trocar, virar do avesso.",
              "Em uma delas, quem age primeiro deixou de ser a pessoa.",
            ],
            explain:
              "A operação importa menos que o empurrão. Inverter costuma render muito em telas de escolha, porque troca o trabalho de montar pelo de conferir. Eliminar também rende: se ninguém defende um passo quando você ameaça tirá-lo, ele já podia ter saído.",
          },
        },
      ],
    },
    {
      id: "tres-na-mesa",
      title: "Três na mesa, e então a IA",
      covers: [
        "fe-processo-criativo--prototipos-em-paralelo",
        "fe-processo-criativo--hora-certa-da-ia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Mostre uma tela só e as pessoas comentam a cor do botão. Mostre três, no mesmo acabamento, e elas comparam: esta diz o código mais rápido, aquela explica melhor o prazo. Num estudo de Stanford, 33 pessoas criaram anúncios para uma revista. Todas fizeram a mesma quantidade de peças, no mesmo tempo. Quem fez três antes de ouvir a primeira crítica produziu peças mais variadas, e o anúncio final foi mais bem avaliado que o de quem ouvia uma crítica após cada peça.",
        },
        {
          k: "texto",
          text: "O mesmo acabamento é parte da regra. Se uma direção está colorida e as outras no lápis, a colorida vence por parecer pronta. Leve as três até o mesmo ponto e pare.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "tres-direcoes",
            title: "Três direções para o mesmo aviso",
            level: "pratica",
            prompt:
              "Os três quadros têm o mesmo texto e são o mesmo cartão. No CSS há cinco estruturas prontas, cada uma nascida de uma restrição: `placa`, `trilha`, `recibo`, `painel` e `bilhete`. Troque a palavra `cartao` de cada quadro por uma delas, ou por uma estrutura que você escrever:\n- Em cada quadro um dado manda: ganha a palavra `manda` na `class` e fica pelo menos 2 vezes maior que os outros três.\n- O dado que manda é diferente nos três quadros.\n- A ordem dos quatro parágrafos também é diferente nos três.\n- Comparados dois a dois, os quadros diferem em pelo menos duas destas coisas: fundo, família da letra, alinhamento, fio na lateral e dados lado a lado.\n- Os quatro dados continuam em todos, com contraste de 4,5 ou mais, e cabem em 320 pixels.",
            editable: ["html", "css"],
            starter: {
              html: `<!-- Para cada quadro: qual estrutura, qual dado manda e em que ordem se lê? -->
<main>
  <article class="direcao cartao">
${DIRECAO}
  </article>

  <article class="direcao cartao">
${DIRECAO}
  </article>

  <article class="direcao cartao">
${DIRECAO}
  </article>
</main>
`,
              css: DIRECOES_CSS,
              js: "",
            },
            solution: {
              html: `<main>
  <article class="direcao placa">
    <p class="codigo manda">Código 7K2</p>
    <p class="prazo">Retire até 22h</p>
    <p class="lugar">Portaria do bloco B</p>
    <p class="chegada">Chegou às 14h20</p>
  </article>

  <article class="direcao trilha">
    <p class="chegada">Chegou às 14h20</p>
    <p class="lugar">Portaria do bloco B</p>
    <p class="prazo manda">Retire até 22h</p>
    <p class="codigo">Código 7K2</p>
  </article>

  <article class="direcao recibo">
    <p class="lugar manda">Portaria do bloco B</p>
    <p class="codigo">Código 7K2</p>
    <p class="prazo">Retire até 22h</p>
    <p class="chegada">Chegou às 14h20</p>
  </article>
</main>
`,
              css: DIRECOES_CSS,
              js: "",
            },
            tests: [
              {
                name: "os três quadros mantêm os quatro dados, legíveis",
                hint: "Cada quadro precisa de um `.codigo`, um `.prazo`, um `.lugar` e uma `.chegada`, com o dado escrito e contraste de 4,5 ou mais.",
                check:
                  "const pede = { codigo: /7K2/i, prazo: /22\\s*h/i, lugar: /bloco B/i, chegada: /14h20/i }; const d = $$('.direcao'); return d.length === 3 && d.every((q) => Object.entries(pede).every(([c, t]) => { const e = q.querySelectorAll('.' + c); return e.length === 1 && t.test(textOf(e[0])) && contrast(e[0]) >= 4.5; }))",
              },
              {
                name: "em cada quadro um dado manda, com letra 2 vezes maior que a dos outros",
                hint: 'Acrescente a palavra `manda` depois do nome do dado, por exemplo `class="prazo manda"`, em um parágrafo de cada quadro.',
                check: `${LETRA}return $$('.direcao').every((q) => { const v = dados.map((k) => letra(q, k)).sort((a, b) => b - a); return v[0] >= 2 * v[1] - 0.1; })`,
              },
              {
                name: "o dado que manda é diferente nos três quadros",
                hint: "Se o código manda em dois quadros, são duas versões da mesma ideia. O que mais a pessoa pode estar procurando?",
                check: `${LETRA}return new Set($$('.direcao').map((q) => dados.reduce((m, k) => (letra(q, k) > letra(q, m) ? k : m)))).size === 3`,
              },
              {
                name: "a ordem de leitura é diferente nos três quadros",
                hint: "Mude a ordem dos parágrafos no HTML. Uma linha do tempo, por exemplo, começa pela chegada.",
                check:
                  "const c = ['codigo', 'prazo', 'lugar', 'chegada']; return new Set($$('.direcao').map((q) => [...q.querySelectorAll(c.map((k) => '.' + k).join())].map((e) => c.find((k) => e.classList.contains(k))).join())).size === 3",
              },
              {
                name: "as três estruturas são diferentes de verdade",
                hint: "Dois quadros usam a mesma estrutura, ou ela mudou pouco. Compare fundo, família da letra, alinhamento, fio na lateral e dados lado a lado.",
                check:
                  "await width(1000); const v = $$('.direcao').map((q) => { const p = [...q.querySelectorAll('.codigo, .prazo, .lugar, .chegada')]; const b = p.map((e) => box(e)); const lado = b.some((x, i) => b.some((y, j) => i !== j && x.right <= y.left + 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 8)); return [css(q, 'background-color') + css(q, 'background-image'), css(p[0], 'font-family'), css(p[0], 'text-align').replace('left', 'start'), parseFloat(css(q, 'border-left-width')) > 2, lado]; }); return v.length === 3 && v.every((a, i) => v.every((b, j) => i === j || a.filter((x, k) => x !== b[k]).length >= 2))",
              },
              {
                name: "em 320 pixels os três cabem, sem rolagem para o lado",
                hint: "Alguma letra ficou larga demais para a tela estreita.",
                check:
                  "await width(320); return document.documentElement.scrollWidth <= innerWidth && $$('.direcao p').every((e) => e.scrollWidth <= e.clientWidth + 1)",
              },
            ],
            hints: [
              "Decida antes, no papel: para cada quadro, uma situação (no balcão, no elevador, em casa) e o dado que ela pede.",
              "Um quadro por vez: troque `cartao` pela estrutura, ponha `manda` no dado principal e mova os parágrafos para a ordem em que a pessoa precisa ler.",
              'Por exemplo, `class="direcao trilha"` combina com começar pela chegada e terminar no prazo.',
            ],
            explain:
              "A plataforma mediu que as três se organizam de jeitos diferentes. Se são boas, ela não sabe. Mostre os quadros a alguém, pergunte o que faria agora em cada um e escute. Repare também no que você não precisou inventar: a ousadia ficou em qual dado manda, em que ordem e com que tamanho, e nenhum quadro precisa de instrução para ser lido.",
          },
        },
        {
          k: "texto",
          text: "A IA entra depois da sua primeira leva, com um papel definido: aumentar a distância entre as ideias. Peça descrições em texto, porque uma imagem pronta encanta e encerra a busca. Quando for desenvolver as escolhidas, abra uma conversa nova para cada uma, ou a segunda sai parecida com a primeira. Outro estudo de 2024, que analisou 33 pessoas, mostra o risco de um pedido sem regra: com o ChatGPT, pessoas diferentes chegaram a ideias mais parecidas entre si do que com um baralho de cartas criativas.",
        },
        {
          k: "comparacao",
          left: {
            title: "Muda o adjetivo",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Faça mais 10 versões da tela de encomenda, bem mais criativas, modernas e ousadas.",
            },
          },
          right: {
            title: "Muda a regra",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Já desenhei: painel em colunas, recibo e código gigante.\nProibido: cartão com ícone de caixa.\nRegra: ideias vindas de lugares onde alguém espera ser chamado.\nFormato: 3 direções descritas em texto.\nCusto: o que cada uma piora, e para quem?",
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "peca-uma-familia",
            title: "Peça uma família de ideias",
            level: "pratica",
            prompt:
              "Escreva o pedido que você mandaria à IA depois da sua primeira leva, para a tela que avisa a troca de sala de uma aula na faculdade. Use cinco linhas:\n- `Já desenhei:` duas direções suas, separadas por vírgula ou por e.\n- `Proibido:` a solução comum, que qualquer um receberia.\n- `Regra:` de onde vêm as novas ideias, ou o limite que elas obedecem. Criativo, moderno e ousado não entram aqui.\n- `Formato:` quantas direções e como ela deve descrever cada uma, em texto.\n- `Custo:` a pergunta sobre o que cada direção piora.",
            starter: "Me dê 10 ideias criativas e modernas para a tela de troca de sala.",
            rules: [
              {
                name: "Já desenhei: conta duas direções suas",
                must: [
                  "^[\\W\\d]{0,8}j[áa] desenhei[\\s*]*:.*\\p{L}.{5,}(,|;|/|\\+| e | mais ).*\\p{L}.{3,}",
                ],
                fix: "Escreva as duas na mesma linha, separadas por vírgula ou por e, para ela não repetir nenhuma.",
              },
              {
                name: "Proibido: fecha o caminho comum",
                must: ["^[\\W\\d]{0,8}proibido[\\s*]*:.*\\p{L}.{9,}"],
                fix: "O que viria sem esta linha? Descreva essa solução com detalhe suficiente para ela ser evitada.",
              },
              {
                name: "Regra: muda a estrutura, não o adjetivo",
                must: ["^[\\W\\d]{0,8}regra[\\s*]*:.*\\p{L}.{17,}"],
                mustNot: [
                  "^[\\W\\d]{0,8}regra[\\s*]*:.*(?<!\\p{L})(criativ[oa]s?|modern[oa]s?|ousad[oa]s?)(?!\\p{L})",
                ],
                fix: "Diga um lugar de onde tirar a ideia, ou algo que a tela não pode usar. Um adjetivo deixa o cartão em paz.",
              },
              {
                name: "Formato: pede texto",
                must: [
                  "^[\\W\\d]{0,8}formato[\\s*]*:.*(texto|palavra|frase|linha|par[áa]grafo|escrit|escrev|descri|descrev)",
                ],
                fix: "Peça que cada direção venha descrita em texto. Imagem pronta encanta e encerra a busca.",
              },
              {
                name: "Custo: pergunta o que cada direção piora",
                must: ["^[\\W\\d]{0,8}custo[\\s*]*:.*\\p{L}.{14,}"],
                fix: "Escreva a pergunta inteira: o que piora, e para quem.",
              },
            ],
            model:
              "Já desenhei: um mapa do andar e um bilhete com a sala antiga riscada.\nProibido: cartão com sino e botão de OK.\nRegra: ideias vindas de lugares onde o destino muda em cima da hora, como estação de trem e hospital.\nFormato: 4 direções, cada uma em três frases de texto, dizendo o que o aluno vê primeiro.\nCusto: o que cada direção piora, e para qual aluno?",
            hints: [
              "Comece pelas suas duas direções. Se ainda não tem, faça quatro quadros em quatro minutos antes de escrever.",
              "Para a regra nova, pense em outro lugar onde o destino muda de repente.",
            ],
            explain:
              "Se duas respostas voltarem parecidas, a restrição estava frouxa: troque a regra e peça de novo. E leia a lista com uma pergunta de corte: um concorrente que fizesse este pedido hoje receberia a mesma ideia? Se sim, ela já nasceu comum.",
          },
        },
      ],
    },
    {
      id: "escolher-sem-media",
      title: "Escolha sem fazer média",
      covers: ["fe-processo-criativo--convergir", "fe-processo-criativo--onde-inovar"],
      blocks: [
        {
          k: "texto",
          text: "Agora o juiz pode entrar. Espalhe tudo e agrupe pela ideia central, e não pela aparência: dois quadros com cores opostas e o código no centro são a mesma ideia. Descreva cada grupo numa frase sem citar cor nem fonte. Se a frase serve para dois grupos, junte. Cada pessoa vota em silêncio, para o primeiro voto não arrastar os outros. Depois passe os eliminatórios: a tela que não cabe no celular sai.",
        },
        {
          k: "texto",
          text: 'A armadilha desta etapa é a frase "vamos juntar o melhor de cada uma". Uma direção forte tem uma regra que manda, e três regras mandando juntas voltam a dar um cartão. Combine no máximo duas, e deixe claro qual governa: o esqueleto da 3 com o ritmo da 7. A descartada vai para o registro, com o motivo.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "sem-fazer-media",
            title: "O que a equipe faz agora?",
            level: "pratica",
            prompt:
              "Três direções passaram nos eliminatórios: o código ocupando a tela, uma linha do tempo com cada passo do pacote e um recibo com todos os dados. Os testes mostraram que, no balcão, as pessoas só procuram o código. Em casa, algumas quiseram saber se o pacote já tinha chegado. Qual é o melhor próximo passo?",
            options: [
              {
                text: "Juntar as três numa tela só: código no alto, linha do tempo no meio e recibo embaixo.",
                correct: false,
                feedback:
                  "A tela volta a ter tudo com o mesmo peso, e o morador no balcão procura de novo. É a média das três, sem a força de nenhuma.",
              },
              {
                text: "O código governa, e da linha do tempo entra só o último passo, em letra menor.",
                correct: true,
                feedback:
                  "Uma regra manda e a outra ajuda. O balcão é atendido no primeiro olhar, e quem está em casa acha a chegada sem disputar espaço com o código.",
              },
              {
                text: "Fazer uma votação aberta e ficar com a preferida da equipe.",
                correct: false,
                feedback:
                  "O teste já mostrou o que as pessoas fazem. Votar por gosto joga essa evidência fora, e o primeiro voto em voz alta puxa os seguintes.",
              },
              {
                text: "Pedir à IA que escolha a mais bem resolvida.",
                correct: false,
                feedback:
                  "Ela não estava no balcão. Pode ajudar a atacar cada direção, mas o critério e a evidência estão com você.",
              },
            ],
            hints: [
              "Procure a opção em que dá para dizer qual regra manda.",
              "Duas situações apareceram no teste. Uma delas é a principal, e a outra cabe em letra menor.",
            ],
            explain:
              "Combinar com uma ideia no comando preserva o que fez a direção se destacar. O recibo não some: vai para o registro como melhor ideia descartada, porque pode ser perfeito para outro momento, como a confirmação depois da retirada.",
          },
        },
        {
          k: "texto",
          text: "Falta decidir onde a surpresa pode morar. Quem abre a sua tela já aprendeu em outros lugares como são um link, um campo e o botão de voltar, e reaprender custa atenção. Gaste a ousadia no que é seu: o que contar, em que ordem, com que tamanho, com que imagem. Um código de 96 pixels surpreende e ajuda. Um botão de voltar disfarçado de caminhão surpreende e atrapalha.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Uma surpresa forte por tela",
          text: "Duas competem entre si. Se a surpresa escolhida precisa de uma instrução para ser entendida, ela ainda não está pronta: teste com alguém antes de defender.",
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "qual-regra-manda",
    title: "Qual regra manda?",
    level: "desafio",
    prompt:
      "No posto de saúde, uma TV mostra quem está sendo chamado. Três quadros estão na mesa, feitos com o mesmo texto:\n- Quadro 1: a senha chamada ocupa a tela inteira, com o número da sala logo abaixo.\n- Quadro 2: uma lista com senha, sala e hora, uma pessoa por linha, sempre nas mesmas colunas.\n- Quadro 3: um caminho com quem já foi atendido, quem está na sala e quantas senhas faltam.\nNo teste, 8 pessoas olharam do fundo da sala: 7 leram o quadro 1, 3 leram o 2 e 4 leram o 3. Cinco das oito perguntaram quanto faltava para a vez delas.\nEscreva o registro da escolha em seis linhas:\n- `Regra 1:`, `Regra 2:` e `Regra 3:` dizem o que governa cada quadro, em frases que não citam cor nem fonte.\n- `Escolha:` traz o número do quadro que governa e, se quiser, uma coisa só de um segundo quadro. Os três juntos não valem.\n- `Evidência:` traz o número do teste que sustenta a escolha.\n- `Descartada:` conta a melhor ideia que ficou de fora e em que outro momento ela serviria.",
    starter:
      "Regra 1: senha grande\nRegra 2:\nRegra 3:\nEscolha: juntar o melhor dos quadros 1, 2 e 3\nEvidência:\nDescartada:",
    rules: [
      {
        name: "Regra 1, 2 e 3: uma frase inteira para cada quadro",
        must: [
          "^[\\W\\d]{0,8}regra 1[\\s*]*:.*\\p{L}.{24,}",
          "^[\\W\\d]{0,8}regra 2[\\s*]*:.*\\p{L}.{24,}",
          "^[\\W\\d]{0,8}regra 3[\\s*]*:.*\\p{L}.{24,}",
        ],
        fix: "Duas palavras descrevem o quadro, mas não dizem a regra. Complete: neste quadro, quem manda é… e por isso…",
      },
      {
        name: "As regras não citam cor nem fonte",
        mustNot: [
          "^[\\W\\d]{0,8}regra [123][\\s*]*:.*(?<!\\p{L})(cor|cores|colorid[oa]s?|fontes?|azul|verde|vermelh[oa]|amarel[oa])(?!\\p{L})",
        ],
        fix: "Cor e fonte trocam sem mudar a ideia. Diga o que vem primeiro e como o resto se organiza em volta.",
      },
      {
        name: "Escolha: um quadro governa",
        must: ["^[\\W\\d]{0,8}escolha[\\s*]*:(?=.{15,}).*(\\b[123]\\b|primeir|segund|terceir)"],
        mustNot: [
          "^[\\W\\d]{0,8}escolha[\\s*]*:(?=.*(\\b1\\b(?! de)|primeir))(?=.*(\\b2\\b(?! de)|segund))(?=.*(\\b3\\b(?! de)|terceir))",
        ],
        fix: "Com três regras mandando, a tela volta a ser um cartão. Diga o número do quadro que governa e, no máximo, o que ele pega de mais um.",
      },
      {
        name: "Evidência: usa um número do teste",
        must: [
          "^[\\W\\d]{0,8}evid[êe]ncias?[\\s*]*:(?=.{15,}).*(\\d|\\b(tr[êe]s|quatro|cinco|sete|oito|metade)\\b)",
        ],
        fix: "O que as oito pessoas fizeram? Copie o número que mais pesou na sua escolha.",
      },
      {
        name: "Descartada: a ideia e onde ela serviria",
        must: ["^[\\W\\d]{0,8}descartadas?[\\s*]*:.*\\p{L}.{39,}"],
        fix: "Diga qual ideia ficou de fora e em que tela, lugar ou momento ela seria a melhor.",
      },
    ],
    model:
      "Regra 1: uma informação só ocupa tudo, e o resto espera embaixo.\nRegra 2: cada tipo de dado mora na sua coluna, e o olho desce em linha reta.\nRegra 3: a espera vira um caminho, e a pessoa vê em que ponto está.\nEscolha: o quadro 1 governa; do quadro 3 entra só quantas senhas faltam, em letra menor.\nEvidência: 7 de 8 pessoas leram o quadro 1 do fundo da sala, e 5 perguntaram quanto faltava.\nDescartada: a lista em colunas do quadro 2, que serve na tela do balcão, onde a atendente lê de perto.",
    hints: [
      "Cubra o desenho com a mão e explique o quadro para alguém ao telefone. A frase que você disser é a regra.",
      "O teste mostrou duas necessidades: ler de longe e saber quanto falta. Qual delas não pode falhar?",
      "Um formato que funciona: o quadro 1 governa; do quadro 3 entra só tal coisa.",
    ],
    explain:
      "A plataforma confere a forma do registro. A qualidade da regra se prova assim: entregue só as três frases a um colega e peça que ele desenhe. Se saírem três quadros diferentes, as regras existem. Se saírem três cartões, você descreveu aparência. Agora repita as seis linhas com as direções que montou no capítulo anterior.",
  },
  recap: [
    "Gerar e julgar têm horas separadas. Oito quadros em oito minutos, sem comentário, e só depois o critério.",
    "Troque a restrição, não o adjetivo. Boa restrição torna impossível a tela que já está na mesa.",
    "Pergunta boa não traz a solução dentro nem serve para qualquer produto.",
    "De longe da tela, leve a regra e deixe a aparência.",
    "Três direções no mesmo acabamento antes da primeira opinião. A IA entra depois da sua leva, com regra e proibição.",
    "Na escolha, uma ideia manda e no máximo outra ajuda. Surpresa no conteúdo, convenção nos controles.",
  ],
};
