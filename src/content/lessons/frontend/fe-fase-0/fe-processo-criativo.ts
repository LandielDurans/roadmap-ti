import type { Lesson } from "@/domain/lesson";

const AVISO_LONGO = `<article class="aviso">
  <p>
    Prezado morador, informamos que uma encomenda destinada à sua
    unidade, apto 304, foi recebida hoje, às 14h20, e encontra-se
    disponível para retirada na portaria do bloco B até as 22h,
    mediante apresentação do código 7K2 e de um documento com foto.
  </p>
</article>
`;
const AVISO_CSS = `body {
  margin: 16px;
  font-family: sans-serif;
  color: #1f2937;
}
.aviso {
  max-width: 420px;
  font-size: 24px;
  line-height: 1.4;
}
`;

const FICHA_HTML = `<article class="aviso">
  <p class="titulo">Encomenda para Marcos, apto 304</p>
  <p class="codigo">7K2</p>
  <p class="prazo">Retire na portaria até 22h</p>
  <p class="detalhe">Chegou hoje às 14h20. Leve um documento.</p>
</article>
`;

const PAINEL_HTML = `<ul class="painel">
  <li class="linha">
    <span class="apto">304</span>
    <span class="item">Caixa grande</span>
    <span class="estado">Na portaria</span>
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
const PAINEL_CSS = `body {
  margin: 16px;
  font-family: sans-serif;
}
.painel {
  max-width: 600px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.linha {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #94a3b8;
}
`;

const DIRECAO = `    <p class="codigo">Código 7K2</p>
    <p class="prazo">Retire até 22h</p>
    <p class="lugar">Portaria do bloco B</p>
    <p class="chegada">Chegou às 14h20</p>`;
const DIRECOES_CSS = `body {
  margin: 16px;
  font-family: sans-serif;
  color: #1f2937;
}
main {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 16px;
}
.direcao {
  padding: 16px;
  border: 1px solid #94a3b8;
}
p {
  margin: 0 0 8px;
  font-size: 18px;
}
`;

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
              "O aviso do condomínio tem mais de 40 palavras. Reescreva em no máximo 12, contando os números, sem perder o que o morador usa: o apartamento, que chegou uma encomenda, onde retirar, até que horas e o código. Mude só o texto do HTML.",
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
                  "const n = $('.aviso').innerText.trim().split(/\\s+/).filter((p) => /[\\p{L}\\d]/u.test(p)).length; return n >= 5 && n <= 12",
              },
              {
                name: "diz para quem é e o que chegou",
                hint: "Sem o apartamento, o vizinho também acha que é dele.",
                check:
                  "const t = $('.aviso').innerText; return t.includes('304') && /encomenda|pacote|entrega|caixa/i.test(t)",
              },
              {
                name: "diz onde, até quando e com qual código",
                hint: "São os três dados que a pessoa consulta no caminho: portaria, 22h e 7K2.",
                check:
                  "const t = $('.aviso').innerText; return /portaria/i.test(t) && /22\\s?h|22:00/.test(t) && /7K2/i.test(t)",
              },
            ],
            hints: [
              "Prezado, informamos, encontra-se disponível e mediante apresentação somem sem fazer falta.",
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
              "Este é o cartão de sempre. Refaça só com letra e espaço: uma cor de texto para tudo, sem fundo, sem borda e sem sombra. No balcão, a pessoa procura o código, então ele fica pelo menos 3 vezes maior que `.detalhe`. O prazo vem em segundo: maior que `.titulo` e que `.detalhe`, menor que o código. Mude só o CSS.",
            editable: ["css"],
            starter: {
              html: FICHA_HTML,
              css: `body {
  margin: 16px;
  font-family: sans-serif;
  color: #1f2937;
}
.aviso {
  max-width: 420px;
  padding: 16px;
  border: 1px solid #c7d2fe;
  border-radius: 16px;
  background: #eef2ff;
  box-shadow: 0 8px 24px #c7d2fe;
}
.titulo {
  font-size: 20px;
  color: #4338ca;
}
.codigo {
  font-size: 16px;
}
.prazo {
  font-size: 16px;
  color: #be123c;
}
.detalhe {
  font-size: 16px;
}
`,
              js: "",
            },
            solution: {
              html: FICHA_HTML,
              css: `body {
  margin: 16px;
  font-family: sans-serif;
  color: #1f2937;
}
.aviso {
  max-width: 420px;
}
.titulo {
  font-size: 16px;
}
.codigo {
  margin: 0;
  font-size: 96px;
  font-weight: bold;
}
.prazo {
  margin: 0 0 32px;
  font-size: 24px;
}
.detalhe {
  font-size: 16px;
}
`,
              js: "",
            },
            tests: [
              {
                name: "todos os textos têm a mesma cor",
                hint: "Dois textos ainda têm cor própria. Sem a regra, eles herdam a cor do `body`.",
                check: "return new Set($$('.aviso p').map((e) => css(e, 'color'))).size === 1",
              },
              {
                name: "não há fundo, borda nem sombra no aviso",
                hint: "Três linhas do `.aviso` desenham a caixa. `border-radius` sozinho não aparece.",
                check:
                  "return [$('.aviso'), ...$$('.aviso p')].every((e) => ['rgba(0, 0, 0, 0)', css('body', 'background-color')].includes(css(e, 'background-color')) && css(e, 'background-image') === 'none' && css(e, 'box-shadow') === 'none' && ['top', 'right', 'bottom', 'left'].every((l) => parseFloat(css(e, 'border-' + l + '-width')) === 0))",
              },
              {
                name: "o código é pelo menos 3 vezes maior que o detalhe",
                hint: "Compare os dois `font-size`. O detalhe precisa continuar legível, com 14 pixels ou mais.",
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
                check:
                  "await width(320); return document.documentElement.scrollWidth <= innerWidth && box('.codigo').height > 0",
              },
            ],
            hints: [
              "Comece apagando. Qual linha do `.aviso` desenha cada parte da caixa?",
              "Depois distribua os tamanhos com `font-size`: código, prazo, e os outros dois iguais.",
              "Por exemplo 96 pixels no código, 24 no prazo e 16 no resto.",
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
              "Na lista do porteiro, o estado aparece cada vez num ponto diferente. Aplique a regra do painel só com CSS: os três `.apto` começam na mesma posição, os três `.item` também e os três `.estado` também, em 360 e em 900 pixels. Tudo continua numa linha por encomenda, sem rolagem para o lado.",
            editable: ["css"],
            starter: { html: PAINEL_HTML, css: PAINEL_CSS, js: "" },
            solution: {
              html: PAINEL_HTML,
              css: PAINEL_CSS.replace(
                "  display: flex;\n",
                "  display: grid;\n  grid-template-columns: 48px 1fr 100px;\n",
              ),
              js: "",
            },
            tests: [
              {
                name: "em 900 pixels, os três estados começam na mesma posição",
                hint: "Com `flex`, cada linha reparte o espaço sozinha. Colunas com medida combinada resolvem.",
                check:
                  "await width(900); const x = $$('.estado').map((e) => box(e).left); return Math.max(...x) - Math.min(...x) < 1",
              },
              {
                name: "em 900 pixels, os itens também se alinham entre si",
                hint: "O número do apartamento tem de 2 a 4 algarismos. A coluna dele precisa ter uma largura fixa.",
                check:
                  "await width(900); const x = $$('.item').map((e) => box(e).left); return Math.max(...x) - Math.min(...x) < 1 && box($$('.item')[0]).left > box($$('.apto')[0]).left",
              },
              {
                name: "em 360 pixels o alinhamento continua, sem rolagem para o lado",
                hint: "Some as larguras fixas e os espaços: sobra lugar para o item?",
                check:
                  "await width(360); const ok = (s) => { const x = $$(s).map((e) => box(e).left); return Math.max(...x) - Math.min(...x) < 1; }; return ok('.item') && ok('.estado') && document.documentElement.scrollWidth <= innerWidth",
              },
              {
                name: "cada encomenda ocupa uma linha, na ordem apartamento, item, estado",
                hint: "Os três textos da mesma encomenda ficam lado a lado.",
                check:
                  "await width(900); return $$('.linha').every((l) => { const [a, i, e] = ['.apto', '.item', '.estado'].map((s) => box(l.querySelector(s))); return a.left < i.left && i.left < e.left && Math.abs(a.top - e.top) < 8; })",
              },
            ],
            hints: [
              "Em `.linha`, troque `display: flex` por `display: grid` e diga a largura das três colunas.",
              "`grid-template-columns` recebe três medidas, uma por coluna. `1fr` significa o espaço que sobrar.",
              "`grid-template-columns: 48px 1fr 100px` dá lugar fixo ao apartamento e ao estado.",
            ],
            explain:
              "Agora dá para achar os pacotes que ainda estão na portaria descendo o olho por uma coluna só, sem ler as linhas. Você trouxe a regra do aeroporto e nada da aparência dele. A mesma regra serve para notas de alunos, pedidos de um restaurante ou exames de um laboratório.",
          },
        },
        {
          k: "texto",
          text: "Quando nenhuma analogia aparece, force o encontro. Escreva formas em uma coluna e situações da pessoa em outra, sorteie três pares e desenhe os três, mesmo os absurdos. O recibo com medo de golpe virou uma tela que mostra quem recebeu o pacote e onde ele está guardado, sem link nenhum para clicar. O jogo de tabuleiro com a volta depois de meses virou uma trilha com uma marca de você parou aqui.",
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
          k: "texto",
          text: "A IA entra depois da sua primeira leva, com um papel definido: aumentar a distância entre as ideias. Peça descrições em texto, porque uma imagem pronta encanta e encerra a busca. Quando for desenvolver as escolhidas, abra uma conversa nova para cada uma, ou a segunda sai parecida com a primeira. Outro estudo de 2024, que analisou 33 pessoas, mostra mais um motivo para começar pelas suas: com o ChatGPT, pessoas diferentes chegaram a ideias mais parecidas entre si do que com um baralho de cartas criativas.",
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
              code: "Já tenho: painel em colunas, recibo, código gigante.\nProibido: cartão com ícone de caixa.\nDescreva em texto 3 direções vindas de lugares onde alguém espera ser chamado.\nDiga o que cada uma piora.",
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
              "Escreva o pedido que você mandaria à IA depois da sua primeira leva, para a tela que avisa a troca de sala de uma aula na faculdade. Conte duas direções que você já desenhou, proíba o caminho comum, dê uma regra nova, peça descrição em texto e pergunte o que cada direção piora.",
            starter: "Me dê 10 ideias criativas e modernas para a tela de troca de sala.",
            rules: [
              {
                name: "Conta o que você já desenhou",
                must: [
                  "(j[áa] (tenho|desenhei|fiz|esbocei|tentei)|minhas dire[çc][õo]es|desenhei)",
                ],
                fix: "Liste as suas direções, para ela não repetir. Comece com: já desenhei.",
              },
              {
                name: "Proíbe o caminho comum",
                must: ["(proibid|sem |n[ãa]o (use|quero|repita|pode|vale)|evite|nada de)"],
                fix: "Diga o que está fora: a solução que qualquer um receberia.",
              },
              {
                name: "Dá uma regra em vez de um adjetivo",
                must: [
                  "(vind[ao]s? de|inspirad|como se|regra|em que|onde |s[óo] (com|texto|tipografia)|no m[áa]ximo|cada uma|sem usar)",
                ],
                mustNot: ["(criativ|modern|ousad|inovador|incr[íi]ve|bonit|diferenciad)"],
                fix: "Troque criativo e moderno por algo que mude a estrutura: um lugar de onde tirar a ideia, um limite, uma forma.",
              },
              {
                name: "Pede texto, e não imagem ou código",
                must: [
                  "(em texto|descrev|descri[çc]|sem c[óo]digo|sem imagem|por escrito|em palavras)",
                ],
                fix: "Peça que ela descreva cada direção em texto.",
              },
              {
                name: "Pergunta o custo de cada direção",
                must: [
                  "(pior|custo|perde|desvantage|sacrific|contra|para quem n[ãa]o|quem sai perdendo|fraquez|risco)",
                ],
                fix: "Pergunte o que cada direção piora, e para quem.",
              },
              {
                name: "Tem tamanho de pedido",
                minChars: 180,
                maxChars: 900,
                fix: "Entre 180 e 900 caracteres.",
              },
            ],
            model:
              "Tela: avisar que a aula das 19h mudou da sala 12 para a 31. O aluno lê andando, no corredor.\nJá desenhei: um mapa do andar e um bilhete com a sala antiga riscada.\nProibido: cartão com sino e botão de OK.\nDescreva em texto 4 direções vindas de lugares onde o destino muda em cima da hora, como estação de trem e hospital.\nPara cada uma: a regra que a governa, o que o aluno vê primeiro e o que fica pior, e para quem.",
            hints: [
              "Comece pela situação e pelas suas duas direções. O adjetivo pode sumir.",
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
                text: "Juntar as três: código no alto, linha do tempo no meio e recibo embaixo.",
                correct: false,
                feedback:
                  "A tela volta a ter tudo com o mesmo peso, e o morador no balcão procura de novo. É a média das três, sem a força de nenhuma.",
              },
              {
                text: "O código governa a tela. Da linha do tempo entra só o último passo, em letra pequena.",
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
    kind: "web",
    id: "tres-direcoes",
    title: "Três direções para o mesmo aviso",
    level: "desafio",
    prompt:
      "Os três quadros abaixo têm o mesmo texto e a mesma estrutura. Escolha três restrições da aula e transforme cada quadro numa direção própria, mudando a ordem dos parágrafos no HTML e o CSS. A plataforma mede quatro diferenças. Em cada quadro, um dado manda: tem letra pelo menos 1,5 vez maior que a dos outros três. O dado que manda muda de um quadro para outro. A ordem dos quatro parágrafos também muda. E pelo menos um quadro põe dois dados lado a lado. Mantenha as classes e os quatro dados em todos.",
    editable: ["html", "css"],
    starter: {
      html: `<main>
  <article class="direcao" id="a">
${DIRECAO}
  </article>

  <article class="direcao" id="b">
${DIRECAO}
  </article>

  <article class="direcao" id="c">
${DIRECAO}
  </article>
</main>
`,
      css: `${DIRECOES_CSS}
/* Regra só do primeiro quadro: #a .codigo { } */
`,
      js: "",
    },
    solution: {
      html: `<main>
  <article class="direcao" id="a">
    <p class="codigo">7K2</p>
    <p class="prazo">Retire até 22h</p>
    <p class="lugar">Portaria do bloco B</p>
    <p class="chegada">Chegou às 14h20</p>
  </article>

  <article class="direcao" id="b">
    <p class="chegada">Chegou às 14h20</p>
    <p class="lugar">Portaria do bloco B</p>
    <p class="prazo">Retire até 22h</p>
    <p class="codigo">Código 7K2</p>
  </article>

  <article class="direcao" id="c">
    <p class="lugar">Portaria do bloco B</p>
    <p class="codigo">Código 7K2</p>
    <p class="prazo">Retire até 22h</p>
    <p class="chegada">Chegou às 14h20</p>
  </article>
</main>
`,
      css: `${DIRECOES_CSS}
/* a: o código manda, para quem está no balcão */
#a .codigo {
  font-size: 96px;
  font-weight: bold;
  line-height: 1;
}

/* b: linha do tempo, do que passou ao que falta */
#b {
  border-left: 12px solid #1f2937;
}
#b .prazo {
  font-size: 40px;
  line-height: 1.1;
}

/* c: placa de lugar, com o resto em duas colunas */
#c {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-content: start;
}
#c .lugar {
  grid-column: 1 / -1;
  font-size: 36px;
  line-height: 1.1;
  text-wrap: balance;
}
#c .chegada {
  grid-column: 1 / -1;
}
`,
      js: "",
    },
    tests: [
      {
        name: "os três quadros mantêm os quatro dados",
        hint: "Cada quadro precisa de um `.codigo`, um `.prazo`, um `.lugar` e uma `.chegada`, com o dado escrito e visível.",
        check:
          "const pede = { codigo: '7K2', prazo: '22h', lugar: 'bloco B', chegada: '14h20' }; const d = $$('.direcao'); return d.length === 3 && d.every((q) => Object.entries(pede).every(([c, t]) => { const e = q.querySelectorAll('.' + c); return e.length === 1 && e[0].innerText.includes(t) && box(e[0]).height > 0; }))",
      },
      {
        name: "em cada quadro um dado manda, com letra 1,5 vez maior que a dos outros",
        hint: "Comece uma regra com o id do quadro, por exemplo `#b .prazo`, e mude o `font-size`.",
        check:
          "const c = ['codigo', 'prazo', 'lugar', 'chegada']; const t = (e) => Math.max(...[e, ...e.querySelectorAll('*')].map((x) => parseFloat(css(x, 'font-size')))); return $$('.direcao').every((q) => { const v = c.map((k) => t(q.querySelector('.' + k))).sort((a, b) => b - a); return v[0] >= 1.5 * v[1] - 0.1; })",
      },
      {
        name: "o dado que manda é diferente nos três quadros",
        hint: "Se o código manda em dois quadros, são duas versões da mesma ideia. O que mais a pessoa pode estar procurando?",
        check:
          "const c = ['codigo', 'prazo', 'lugar', 'chegada']; const t = (e) => Math.max(...[e, ...e.querySelectorAll('*')].map((x) => parseFloat(css(x, 'font-size')))); return new Set($$('.direcao').map((q) => c.reduce((m, k) => (t(q.querySelector('.' + k)) > t(q.querySelector('.' + m)) ? k : m)))).size === 3",
      },
      {
        name: "a ordem de leitura é diferente nos três quadros",
        hint: "Mude a ordem dos parágrafos no HTML. Uma linha do tempo, por exemplo, começa pela chegada.",
        check:
          "const c = ['codigo', 'prazo', 'lugar', 'chegada']; return new Set($$('.direcao').map((q) => [...q.querySelectorAll(c.map((k) => '.' + k).join())].map((e) => c.find((k) => e.classList.contains(k))).join())).size === 3",
      },
      {
        name: "pelo menos um quadro põe dois dados lado a lado",
        hint: "Um quadro com `display: grid` e duas colunas já muda a estrutura.",
        check:
          "await width(1000); return $$('.direcao').some((q) => { const b = [...q.querySelectorAll('.codigo, .prazo, .lugar, .chegada')].map((e) => box(e)); return b.some((x, i) => b.some((y, j) => i !== j && x.right <= y.left + 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 8)); })",
      },
      {
        name: "em 320 pixels os três cabem, sem rolagem para o lado",
        hint: "Alguma letra ficou larga demais para a tela estreita.",
        check:
          "await width(320); return document.documentElement.scrollWidth <= innerWidth && $$('.direcao p').every((e) => e.scrollWidth <= e.clientWidth + 1)",
      },
    ],
    hints: [
      "Decida no papel antes: para cada quadro, uma situação (no balcão, no elevador, em casa) e o dado que ela pede.",
      "O id do quadro limita a regra: `#a .codigo { font-size: 56px; }` só mexe no primeiro.",
      "Para dois dados lado a lado: `#c { display: grid; grid-template-columns: 1fr 1fr; }`. Para um dado ocupar a linha inteira, `grid-column: 1 / -1` nele.",
    ],
    explain:
      "As medidas garantem que as três são estruturas diferentes, e não a mesma com outra tinta. Se elas são boas, quem responde é uma pessoa. Mostre os três quadros a alguém, pergunte o que faria agora em cada um, escolha com a sua matriz de critérios e anote a melhor ideia descartada.",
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
