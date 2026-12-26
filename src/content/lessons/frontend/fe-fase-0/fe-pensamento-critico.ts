import type { Lesson } from "@/domain/lesson";

const BASE_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #082f49;
  background: #e0f2fe;
}
main {
  max-width: 32rem;
  margin: 0 auto;
}
`;

const HOJE_CSS = `:root {
  --letra-do-aviso: 14px;
  --letra-das-novidades: 32px;
}
${BASE_CSS}h1 {
  margin: 0 0 1rem;
  font-size: 18px;
}
.hoje {
  margin: 0 0 1rem;
  padding: 1.25rem;
  border-radius: 20px;
  font-size: var(--letra-do-aviso);
  font-weight: 700;
  line-height: 1.1;
  color: #ffffff;
  background: #9f1239;
}
.novidades {
  margin: 0 0 1rem;
  padding: 1.25rem;
  border-radius: 20px;
  background: #ffffff;
}
.novidades h2 {
  margin: 0 0 0.75rem;
  font-size: var(--letra-das-novidades);
  line-height: 1.1;
}
.fotos {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 85%;
  gap: 0.75rem;
  overflow-x: auto;
}
.foto {
  margin: 0;
}
.foto svg {
  display: block;
  width: 100%;
  border-radius: 14px;
}
`;
const NOVIDADES = `
  <section class="novidades">
    <h2>Novidades</h2>
    <div class="fotos">
      <figure class="foto">
        <svg viewBox="0 0 240 150" aria-hidden="true">
          <path fill="#7dd3fc" d="M0 0h240v150H0z"/>
          <circle cx="120" cy="80" r="42" fill="#fcd9b6"/>
          <path fill="#f97316" d="M76 74a44 44 0 0 1 88 0q-44-14-88 0z"/>
          <path stroke="#082f49" stroke-width="5" d="M78 84h84"/>
          <path fill="#082f49" d="M92 77h24v15H92zM124 77h24v15h-24z"/>
          <path fill="#0369a1" d="M0 112q30-14 60 0t60 0 60 0 60 0v38H0z"/>
        </svg>
        <figcaption>Toucas novas na recepção</figcaption>
      </figure>
      <figure class="foto">
        <svg viewBox="0 0 240 150" aria-hidden="true">
          <path fill="#0ea5e9" d="M0 0h240v150H0z"/>
          <path stroke="#fff" stroke-width="5" stroke-dasharray="14 10" d="M0 50h240M0 100h240"/>
          <circle cx="60" cy="25" r="10" fill="#fde047"/>
          <circle cx="150" cy="75" r="10" fill="#f97316"/>
          <circle cx="100" cy="125" r="10" fill="#9f1239"/>
        </svg>
        <figcaption>Fotos do festival de março</figcaption>
      </figure>
    </div>
  </section>
`;
const HOJE = `
  <p class="hoje">Hoje não tem aula: temporal</p>
`;

const CARTAO_HTML = `<article class="turma">
  <h2 class="professor">Ana Lima</h2>
  <p class="rotulo">Vagas</p>
  <p class="vagas">4</p>
  <p class="aviso">Trazer touca.</p>
</article>
`;
const CARTAO_CSS = `${BASE_CSS}.turma {
  width: 280px;
  margin: 0 auto;
  padding: 1.25rem;
  border-radius: 20px;
  background: #ffffff;
}
.professor {
  margin: 0 0 0.75rem;
  overflow: hidden;
  font-size: 20px;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.rotulo {
  margin: 0;
  font-size: 14px;
}
.vagas {
  width: 24px;
  height: 24px;
  margin: 0 0 0.75rem;
  font-size: 18px;
  font-weight: 700;
  line-height: 24px;
  text-align: center;
  background: #7dd3fc;
}
.aviso {
  height: 48px;
  margin: 0;
  overflow: hidden;
  line-height: 24px;
}
`;

const ESCOLA_HTML = `<main>
  <h1>Escola Golfinho</h1>

  <div class="hoje">
    <p class="aviso">Hoje não tem aula: temporal</p>
    <p class="atualizado"></p>
  </div>

  <h2>Turmas de amanhã</h2>
  <ul class="turmas">
    <li class="turma">
      <strong class="professor">Maria Aparecida do Nascimento Cavalcanti</strong>
      <span>7h</span>
      <span class="estado livre"></span>
    </li>
    <li class="turma">
      <strong class="professor">Maria Aparecida do Nascimento Figueiredo</strong>
      <span>8h</span>
      <span class="estado lotada"></span>
    </li>
  </ul>

  <section class="reposicoes">
    <h2>Suas reposições</h2>
    <p class="lista"></p>
  </section>
</main>
`;
const ESCOLA_CSS = `:root {
  --cor-do-aviso: #cbd5e1;
}
${BASE_CSS}h1 {
  margin: 0 0 1rem;
  font-size: 18px;
}
h2 {
  margin: 1.75rem 0 0.75rem;
  font-size: 20px;
  line-height: 1.2;
}
.hoje {
  padding: 1.25rem;
  border-radius: 20px;
  background: #ffffff;
}
.aviso {
  margin: 0;
  font-size: 34px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--cor-do-aviso);
}
.atualizado {
  margin: 0.5rem 0 0;
  font-size: 15px;
}
.turmas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.turma {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: 16px;
  background: #ffffff;
}
.professor {
  flex: 1;
  line-height: 1.25;
  overflow: hidden; /* esconde o que passa */
  text-overflow: ellipsis; /* põe reticências no corte */
  white-space: nowrap; /* proíbe quebrar a linha */
}
.estado {
  width: 16px;
  height: 16px;
  /* padding: 0.2rem 0.75rem; */
  border-radius: 999px;
  font-size: 15px;
  font-weight: 700;
}
.livre {
  background: #86efac;
}
.lotada {
  background: #fca5a5;
}
.lista {
  min-height: 3.5rem;
  margin: 0;
  padding: 1rem;
  border-radius: 16px;
  background: #ffffff;
}
`;

export const lesson: Lesson = {
  topicId: "fe-pensamento-critico",
  opening:
    'A diretora da escola de natação pede: "põe um carrossel com as novidades, o site está parado". Você entrega em uma tarde, com transição suave, e ela adora. Na primeira manhã de temporal o telefone da recepção toca trinta vezes, sempre com a mesma pergunta: "tem aula hoje?". O código estava certo. O que ninguém perguntou?',
  goal: "No fim você transforma um pedido em problema, inventa o caso que derruba uma tela pronta, conserta essa tela e registra uma decisão dizendo o que a sustenta.",
  chapters: [
    {
      id: "o-pedido-ja-veio-com-a-resposta",
      title: "O pedido já veio com a resposta",
      covers: [
        "fe-pensamento-critico--do-pedido-ao-problema",
        "fe-pensamento-critico--inverter-o-briefing",
      ],
      blocks: [
        {
          k: "texto",
          text: "Carrossel é uma solução. Quem pede um já decidiu, sozinho, qual é o problema, e esqueceu de contar. Enquanto o problema não aparece, só dá para discutir a velocidade da transição.",
        },
        {
          k: "texto",
          text: 'Uma pergunta costuma trazer o resto: "o que aconteceu que fez você pensar nisso?". A diretora lembrou do feriado: o telefone não parou, e uma mãe reclamou que o site estava parado. Parado queria dizer que ele não contava se havia aula. Com essa conversa você preenche cinco campos.',
        },
        {
          k: "tabela",
          caption: "Do pedido ao problema",
          head: ["Campo", "O que a conversa revelou"],
          rows: [
            ["Quem", "Mães, pais e avós que levam a criança"],
            ["Em que situação", "Manhã de chuva ou feriado, a uma hora da aula"],
            ["Tenta fazer o quê", "Descobrir se tem aula hoje"],
            ["O que atrapalha", "O site fala de novidades; a resposta só existe no telefone"],
            ["Como saberemos que melhorou", "Menos ligações com essa pergunta nos dias de chuva"],
          ],
        },
        {
          k: "texto",
          text: "Leia os cinco campos como uma frase. Se ela não fecha, volte a quem pediu: preencher o campo vazio por conta própria só troca o palpite da diretora pelo seu. O último campo é o que mais falta. Sem um sinal combinado antes, qualquer resultado pode ser chamado de sucesso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "quero-um-aplicativo",
            title: "Quero um aplicativo",
            level: "pratica",
            prompt:
              'O dono de uma oficina de bicicletas pede: "quero um aplicativo". Você pergunta o que aconteceu, e ele conta:\n- "Ontem atendi 22 ligações, todas querendo saber se a bicicleta ficou pronta."\n- "Quem deixa aqui na segunda precisa dela na terça cedo, para ir trabalhar."\n- "Quando fica pronta eu anoto no caderno. Cada ligação me faz largar o conserto."\nEscreva o problema em cinco linhas, começando cada uma por `Quem:`, `Situação:`, `Quer:`, `Atrapalha:` e `Sinal:`. Na última entram dois números: quanto é hoje e quanto você espera. A palavra aplicativo não pode aparecer: ela é a solução, e o problema precisa fechar sem ela.',
            starter: "Quem: quem quer um aplicativo\nSituação:\nQuer:\nAtrapalha:\nSinal:",
            rules: [
              {
                name: "Quem, Situação, Quer e Atrapalha estão preenchidos",
                must: [
                  "^[\\W\\d]{0,8}quem[\\s*]*:.*\\p{L}.{9,}",
                  "^[\\W\\d]{0,8}situa[çc][ãa]o[\\s*]*:.*\\p{L}.{9,}",
                  "^[\\W\\d]{0,8}quer[\\s*]*:.*\\p{L}.{9,}",
                  "^[\\W\\d]{0,8}atrapalha[\\s*]*:.*\\p{L}.{9,}",
                ],
                fix: "Cada campo começa a linha com o próprio nome e dois-pontos, e pede mais que uma palavra. A resposta está na fala do dono.",
              },
              {
                name: "Sinal: compara o número de hoje com o esperado",
                must: [
                  "^[\\W\\d]{0,8}sinal[\\s*]*:.*(\\d|vinte|zero|nenhum|metade).*[^\\d\\n](\\d|vinte|zero|nenhum|metade|um|dois|duas|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez)",
                ],
                fix: "O dono já deu o número de hoje. Escreva também para quanto ele deve cair.",
              },
              {
                name: "O aplicativo ficou de fora",
                mustNot: ["(?<!\\p{L})(aplicativos?|apps?)(?!\\p{L})"],
                fix: "Troque a palavra pelo que a pessoa consegue fazer com ele. Isso é o problema; o aplicativo é um dos jeitos de resolver.",
              },
            ],
            model:
              "Quem: quem deixou a bicicleta no conserto e depende dela para trabalhar\nSituação: na manhã seguinte, antes de sair de casa\nQuer: saber se a bicicleta já ficou pronta\nAtrapalha: a resposta só existe no caderno da oficina, e perguntar interrompe o conserto\nSinal: as 22 ligações por dia caem para 5 em um mês",
            hints: [
              "Quem tem o problema: o dono ou quem liga? Escolha um e escreva os cinco campos do ponto de vista dele.",
              "Para o sinal, pegue o número que o dono já contou e diga quanto seria uma melhora de verdade.",
            ],
            explain:
              "Leia as cinco linhas em sequência, como uma frase. Se ela fecha, o aplicativo ganhou concorrentes: uma mensagem quando a bicicleta fica pronta, uma foto do caderno no fim do dia. A plataforma confere só a forma. A prova de verdade é ler o texto para quem pediu e ouvir se ele diz que é isso mesmo.",
          },
        },
        {
          k: "texto",
          text: "Com o problema na mão, faça mais um teste no pedido: vire-o do avesso. Escreva o pedido oposto e defenda-o por cinco minutos, a sério, como se a ideia fosse sua. Depois jogue a defesa fora e guarde o que ela revelou.",
        },
        {
          k: "comparacao",
          left: {
            title: "O pedido",
            verdict: "neutro",
            text: "Um site sempre cheio de novidades.",
          },
          right: {
            title: "O oposto, defendido",
            verdict: "neutro",
            text: "Um site que diz uma coisa só: hoje tem aula ou não tem. Quem está no ponto de ônibus não escolhe nada, lê e decide. A foto do festival de março não disputa espaço com o temporal de agora.",
          },
        },
        {
          k: "texto",
          text: "Cinco minutos renderam duas descobertas. Naquela página, só uma informação muda todo dia. E alguém precisa mudar essa informação antes das sete da manhã. Quem? Isso não estava no pedido, e derruba a tela mais bonita que você fizer.",
        },
        {
          k: "texto",
          text: 'Nos exercícios com tela, o HTML e o CSS já vêm prontos. No HTML, `<p class="hoje">` abre um parágrafo e dá um nome a ele. No CSS, o trecho que começa com `.hoje` guarda as regras desse bloco. Você vai mover um bloco, trocar um valor ou apagar uma linha. A aula de CSS vem depois, e estas bastam por enquanto:',
        },
        {
          k: "tabela",
          caption: "O CSS que aparece nesta aula",
          head: ["Linha", "O que faz"],
          rows: [
            [
              "`--letra-do-aviso: 14px`",
              "Guarda um valor com nome. Troque o número e a tela acompanha",
            ],
            ["`color` e `background`", "Cor da letra e cor do fundo"],
            ["`width` e `height`", "Largura e altura travadas, caiba o texto ou não"],
            ["`padding`", "Espaço entre a borda e o texto. A caixa cresce com ele"],
            ["`/* … */`", "Comentário: o navegador ignora o que está dentro"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "a-resposta-primeiro",
            title: "A resposta antes das novidades",
            level: "aquecimento",
            prompt:
              "Esta é a página com o pedido cumprido. Faça a tela responder ao problema:\n- No HTML, o parágrafo `.hoje` vem antes da seção de novidades.\n- O aviso é o maior texto da página, maior que qualquer título.\n- Num celular de 360 pixels de largura ele aparece inteiro e legível nos primeiros 400 pixels de altura.\n- As novidades continuam na página, mais abaixo.\nOs dois tamanhos de letra estão no começo do CSS.",
            editable: ["html", "css"],
            starter: {
              html: `<main>\n  <h1>Escola Golfinho</h1>\n${NOVIDADES}\n${HOJE}</main>\n`,
              css: HOJE_CSS,
              js: "",
            },
            solution: {
              html: `<main>\n  <h1>Escola Golfinho</h1>\n${HOJE}\n${NOVIDADES}</main>\n`,
              css: HOJE_CSS.replace("--letra-do-aviso: 14px", "--letra-do-aviso: 36px").replace(
                "--letra-das-novidades: 32px",
                "--letra-das-novidades: 20px",
              ),
              js: "",
            },
            tests: [
              {
                name: "o aviso vem antes das novidades no HTML",
                hint: "Recorte a linha do parágrafo e cole acima da `<section>`.",
                check:
                  "return Boolean($('.hoje').compareDocumentPosition($('.novidades')) & Node.DOCUMENT_POSITION_FOLLOWING)",
              },
              {
                name: "o aviso é o maior texto da página",
                hint: "Compare `--letra-do-aviso` com `--letra-das-novidades`.",
                check:
                  "const t = (e) => parseFloat(css(e, 'font-size')); return $$('main *').every((e) => $('.hoje').contains(e) || textOf(e) === '' || t(e) < t('.hoje'))",
              },
              {
                name: "em 360 pixels o aviso aparece inteiro e legível no alto da tela",
                hint: "Ou ainda há algo alto em cima dele, ou a letra ficou grande demais para a largura, ou a cor sumiu no fundo.",
                check:
                  "await width(360); return /n[ãa]o tem aula/i.test(textOf('.hoje')) && contrast('.hoje') >= 4.5 && box('.hoje').bottom <= 400 && document.documentElement.scrollWidth <= innerWidth",
              },
              {
                name: "as novidades continuam na página",
                hint: "A seção `.novidades` precisa continuar inteira, com as duas fotos e as legendas.",
                check:
                  "const t = textOf('.novidades'); return /toucas novas/i.test(t) && /festival de março/i.test(t) && contrast('.novidades') >= 4.5",
              },
            ],
            hints: [
              "São duas mudanças: a ordem dos blocos no HTML e os dois tamanhos no começo do CSS.",
              "O título das novidades tem 32 pixels e o aviso tem 14. Inverta a relação.",
              "Mova o parágrafo para baixo do `<h1>` e use, por exemplo, 36 pixels no aviso e 20 nas novidades.",
            ],
            explain:
              "Ninguém precisou brigar contra as novidades. Quando o problema está escrito, a ordem da tela vira consequência: a pergunta que a pessoa trouxe vem primeiro. A ordem no HTML também conta, porque é nela que um leitor de tela lê a página em voz alta.",
          },
        },
      ],
    },
    {
      id: "que-frase-e-essa",
      title: "Que tipo de frase é essa?",
      covers: [
        "fe-pensamento-critico--quatro-etiquetas",
        "fe-pensamento-critico--duas-perguntas-de-base",
      ],
      blocks: [
        {
          k: "texto",
          text: "Na reunião seguinte, quatro frases saem no mesmo tom de certeza. Cada uma pede uma reação diferente, e discutir todas do mesmo jeito é o que faz a reunião durar duas horas. Ponha uma etiqueta em cada uma: ela já diz o próximo passo.",
        },
        {
          k: "tabela",
          caption: "Quatro etiquetas",
          head: ["Frase", "Etiqueta", "O que fazer"],
          rows: [
            ["O aviso está em letra de 14 pixels", "Fato", "Confira: abra a tela e meça"],
            [
              "Por isso os pais não veem",
              "Inferência",
              "Teste: é uma conclusão tirada do fato, e pode estar errada",
            ],
            [
              "Todo mundo abre pelo celular",
              "Suposição",
              "Confirme com quem tem o dado, ou anote que ninguém confirmou",
            ],
            ["Esse azul é frio", "Gosto", "Declare que é gosto e combine quem decide"],
          ],
        },
        {
          k: "texto",
          text: "A inferência é a que mais engana, porque anda colada num fato. Para abrir uma delas, use duas perguntas tiradas de John Dewey, filósofo que em 1910 descreveu o que chamava de pensamento reflexivo: o que sustenta esta ideia? E, se ela for verdade, o que mais eu deveria encontrar?",
        },
        {
          k: "texto",
          text: 'A primeira olha para trás. "Os pais não veem o aviso" se apoia em trinta ligações e numa letra pequena. É alguma coisa, e é pouco. A segunda olha para a frente e dá uma tarefa: se os pais não veem o aviso, quem ligou deveria ter aberto o site antes de ligar. Isso você consegue ir procurar.',
        },
        {
          k: "pense",
          question:
            "Você pergunta a cinco pais que ligaram. Quatro nem lembravam que a escola tem site. O que acontece com a ideia de aumentar a letra do aviso?",
          answer:
            "Ela perde o apoio. Letra maior só ajuda quem abre a página, e eles não abrem. O obstáculo passa a ser outro: não sabem que a resposta está lá. O conserto pode ser um link na mensagem que a escola já manda toda semana, sem tocar no CSS. Cinco conversas custaram menos que refazer a tela errada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-fazer-com-a-frase",
            title: "O que fazer com cada frase?",
            level: "aquecimento",
            prompt:
              "Quatro frases sobre a tela de pagamento da escola. Descubra a etiqueta de cada uma e ligue a frase ao próximo passo.",
            pairs: [
              {
                left: "O botão Pagar tem 28 pixels de altura",
                right: "Medir o elemento na tela",
              },
              {
                left: "Com esse tamanho, muita gente vai errar o toque",
                right: "Observar alguém usando o botão com o polegar",
              },
              {
                left: "Quem paga por aqui já é aluno antigo",
                right: "Pedir o número a quem cuida das matrículas",
              },
              {
                left: "Esse verde lembra hospital",
                right: "Dizer que é preferência e seguir a pauta",
              },
            ],
            hints: [
              "Pergunte: dá para conferir agora, na própria tela? Então é fato.",
              "Uma das frases fala do futuro a partir de uma medida. Outra fala do público, e ninguém trouxe o dado.",
            ],
            explain:
              "A medida se confere, a conclusão se testa com gente, a suposição se confirma com quem tem o dado e o gosto se declara. Etiquetar em voz alta também esfria a conversa: ninguém está errado por ter um gosto, só por vender gosto como fato.",
          },
        },
      ],
    },
    {
      id: "o-caso-que-derruba",
      title: "Procure o caso que derruba",
      covers: ["fe-pensamento-critico--contraexemplo", "fe-pensamento-critico--premortem"],
      blocks: [
        {
          k: "texto",
          text: 'Toda tela carrega frases que ninguém disse. O nome cabe numa linha. Todo mundo tem foto. São poucos itens. Com os dados do desenho, todas parecem verdade. Para enxergar essas premissas, escreva cada uma com a palavra "sempre" e procure a pessoa que desmente. Um caso real basta, e ele se chama contraexemplo.',
        },
        {
          k: "tabela",
          caption: "Premissas comuns e quem as desmente",
          head: ["Premissa escondida", "Contraexemplo", "O que costuma quebrar"],
          rows: [
            ["O nome sempre cabe", "Nome de 60 letras", "Sobrenome cortado, botão empurrado"],
            ["Sempre há algo na lista", "Primeiro dia de uso", "Um vazio que parece defeito"],
            ["São sempre poucos itens", "Mil itens", "Rolagem sem fim, nenhuma busca"],
            [
              "Todos leem nesse tamanho",
              "Zoom de 400%",
              "Blocos que se cobrem: uma janela de 1280 pixels passa a valer 320",
            ],
            ["A resposta sempre chega logo", "Rede de ônibus", "Toque repetido, pedido em dobro"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "quebre-o-cartao",
            title: "Quebre este cartão",
            level: "pratica",
            prompt:
              "Desta vez a sua tarefa é estragar. O cartão da turma parece pronto, e o CSS está travado. Mude só os três textos do HTML até que:\n- o nome seja cortado;\n- as vagas saiam do quadrado azul;\n- o fim do aviso desapareça.\nSó valem dados que poderiam existir numa escola de verdade. Letra triplicada, palavra repetida em sequência e palavra com mais de 20 letras não convencem ninguém, e a verificação recusa.",
            editable: ["html"],
            starter: { html: CARTAO_HTML, css: CARTAO_CSS, js: "" },
            solution: {
              html: CARTAO_HTML.replace("Ana Lima", "Maria Aparecida do Nascimento Cavalcanti")
                .replace(">4<", ">120<")
                .replace(
                  "Trazer touca.",
                  "Trazer touca, chinelo e a autorização assinada. Quem chegar depois das oito espera a próxima turma.",
                ),
              css: CARTAO_CSS,
              js: "",
            },
            tests: [
              {
                name: "parte do nome some",
                hint: "O nome ainda cabe na largura do cartão. Que combinação de nome e sobrenomes não caberia?",
                check: "const e = $('.professor'); return e.scrollWidth > e.clientWidth + 1",
              },
              {
                name: "as vagas saem do quadrado",
                hint: "O desenho contou com um ou dois algarismos. O que mais pode aparecer ali?",
                check:
                  "const e = $('.vagas'); const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), c = box(e); return textOf(e) !== '' && (t.right > c.right + 1 || t.bottom > c.bottom + 4)",
              },
              {
                name: "o fim do aviso fica escondido",
                hint: "Cabem duas linhas. Escreva um recado que a recepção mandaria num dia cheio.",
                check: "const e = $('.aviso'); return e.scrollHeight > e.clientHeight + 4",
              },
              {
                name: "os três textos poderiam ser reais",
                hint: "Procure letra triplicada, palavra repetida em sequência ou palavra com mais de 20 letras.",
                check:
                  "return ['.professor', '.vagas', '.aviso'].every((s) => { const t = textOf(s).toLowerCase(); const p = t.split(/[^\\p{L}\\d]+/u).filter(Boolean); return p.length > 0 && !/([a-hj-zà-ú])\\1\\1/.test(t) && p.every((x, i) => x.length <= 20 && x !== p[i - 1]); })",
              },
            ],
            hints: [
              "Leia o CSS como uma lista de premissas: o que ele supõe sobre cada texto?",
              "O nome não pode quebrar a linha, o quadrado tem 24 pixels e o aviso tem 48 de altura, duas linhas.",
              "Um nome com três sobrenomes, um número de três algarismos e um aviso de duas frases resolvem.",
            ],
            explain:
              "Em dois minutos você derrubou três premissas que o desenho escondia, sem opinar sobre o visual. Leve o contraexemplo para a conversa em vez da crítica: mostrar o cartão com a Maria Aparecida cortada dispensa discussão. No próximo exercício o conserto é seu.",
          },
        },
        {
          k: "texto",
          text: "O contraexemplo testa uma frase. Para testar o projeto inteiro existe o pré-mortem, uma conversa de vinte minutos antes de construir:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Anuncie: passaram seis meses e esta tela fracassou. Já aconteceu.",
            "Cada pessoa escreve sozinha, em silêncio, três causas. Dita em voz alta, a primeira puxa todas as outras.",
            "Juntem as listas e marquem as mais prováveis.",
            "Cada causa marcada vira um teste ou uma mudança no desenho de hoje. Se não vira nada, era só desabafo.",
          ],
        },
        {
          k: "texto",
          text: 'Dar o fracasso como certo muda o que as pessoas contam. "Pode dar errado?" deixa quem responde com cara de pessimista. "Deu errado, por quê?" pede só uma explicação. Na escola, a recepcionista escreveu: "o aviso dizia aula normal, mas era o de ontem". Ninguém da equipe técnica tinha pensado nisso, e o aviso passou a mostrar a hora em que foi atualizado.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "passe-no-pre-mortem",
            title: "Passe no pré-mortem",
            level: "pratica",
            prompt:
              "A equipe imaginou que a página da escola fracassou e escreveu cinco causas. Conserte o HTML e o CSS para que nenhuma aconteça:\n1. No sol, ninguém leu o aviso. Ele precisa de contraste de 4,5 ou mais, o mínimo da WCAG para texto comum.\n2. O aviso era o de ontem. Em `.atualizado`, escreva a hora com a palavra Atualizado, em letra menor que a do aviso.\n3. Duas professoras Maria Aparecida pareceram a mesma, porque o sobrenome sumiu. Em 320 pixels de largura os nomes aparecem inteiros.\n4. Quem não distingue verde de vermelho foi até lá, e a turma estava lotada. Cada `.estado` diz com palavras se há lugar, dentro da etiqueta e em letra de 14 pixels ou mais.\n5. A lista vazia pareceu defeito. Em `.lista`, uma frase conta que não há reposição marcada e outra diz o que fazer.\nTudo o que você escrever segue a mesma regra de contraste.",
            editable: ["html", "css"],
            starter: { html: ESCOLA_HTML, css: ESCOLA_CSS, js: "" },
            solution: {
              html: ESCOLA_HTML.replace(
                '<p class="atualizado"></p>',
                '<p class="atualizado">Atualizado às 6h40</p>',
              )
                .replace(
                  '<span class="estado livre"></span>',
                  '<span class="estado livre">Tem vaga</span>',
                )
                .replace(
                  '<span class="estado lotada"></span>',
                  '<span class="estado lotada">Lotada</span>',
                )
                .replace(
                  '<p class="lista"></p>',
                  '<p class="lista">Nenhuma reposição marcada. Quando você faltar, combine um novo dia na recepção.</p>',
                ),
              css: ESCOLA_CSS.replace("--cor-do-aviso: #cbd5e1", "--cor-do-aviso: #9f1239")
                .replace(
                  "  overflow: hidden; /* esconde o que passa */\n  text-overflow: ellipsis; /* põe reticências no corte */\n  white-space: nowrap; /* proíbe quebrar a linha */\n",
                  "",
                )
                .replace("  width: 16px;\n  height: 16px;\n", "")
                .replace("  /* padding: 0.2rem 0.75rem; */\n", "  padding: 0.2rem 0.75rem;\n"),
              js: "",
            },
            tests: [
              {
                name: "causa 1: o aviso do dia tem contraste de 4,5 ou mais",
                hint: "Troque o valor de `--cor-do-aviso` por uma cor escura. O fundo do aviso é branco.",
                check:
                  "return /n[ãa]o tem aula/i.test(textOf('.aviso')) && contrast('.aviso') >= 4.5",
              },
              {
                name: "causa 2: a hora da atualização aparece, em letra menor que a do aviso",
                hint: "Escreva dentro do parágrafo `.atualizado`, por exemplo no formato Atualizado às 6h40.",
                check:
                  "const a = $$('.hoje *').filter((e) => /atualiza/i.test(textOf(e)) && /\\d{1,2}\\s*(h|:|hora)/i.test(textOf(e))).at(-1); const t = (e) => parseFloat(css(e, 'font-size')); return Boolean(a) && contrast(a) >= 4.5 && t(a) < t('.aviso')",
              },
              {
                name: "causa 3: em 320 pixels os dois nomes aparecem inteiros, dentro da tela",
                hint: "Três linhas do `.professor` trabalham juntas para cortar o texto. O comentário ao lado diz o que cada uma faz.",
                check:
                  "await width(320); const nomes = $$('.professor'); return nomes.length === 2 && nomes.every((e) => /Maria Aparecida do Nascimento (Cavalcanti|Figueiredo)/i.test(textOf(e)) && contrast(e) >= 4.5 && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 2 && box(e).right <= innerWidth)",
              },
              {
                name: "causa 4: cada turma diz com palavras se há lugar, dentro da etiqueta",
                hint: "Depois de escrever a palavra, veja se ela cabe na bolinha de 16 pixels. O CSS tem uma linha pronta para isso, dentro de um comentário.",
                check:
                  "const ok = (e) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), c = box(e); return textOf(e).length >= 3 && contrast(e) >= 4.5 && parseFloat(css(e, 'font-size')) >= 14 && t.right <= c.right + 1 && t.left >= c.left - 1 && t.bottom <= c.bottom + 2; }; const [l, c] = [$('.livre'), $('.lotada')]; return ok(l) && ok(c) && textOf(l).toLowerCase() !== textOf(c).toLowerCase() && !/lotad|chei[ao]|esgotad|sem vaga/i.test(textOf(l))",
              },
              {
                name: "causa 5: a lista vazia conta que não há nada e o que fazer",
                hint: "São duas frases, separadas por ponto: o que está acontecendo e o próximo passo.",
                check:
                  "const s = $('.reposicoes'); const f = s.innerText.replace(s.querySelector('h2')?.innerText ?? '', '').split(/[.!?;\\n]+/).filter((x) => x.trim().split(/\\s+/).length >= 2); return f.length >= 2 && $$('.reposicoes *').every((e) => textOf(e) === '' || contrast(e) >= 4.5)",
              },
            ],
            hints: [
              "Trate uma causa por vez e rode a verificação depois de cada uma. As causas 2 e 5 são só texto.",
              "Na causa 3, apague do `.professor` as três linhas comentadas. O nome passa a quebrar em mais de uma linha.",
              "Na causa 4 há duas mudanças: a palavra no HTML e, no CSS, apagar `width` e `height` do `.estado` e tirar o `padding` de dentro do comentário.",
            ],
            explain:
              "Cada teste nasceu de um fracasso imaginado, e nenhum depende de alguém achar a página bonita. A hora ficou menor que o aviso de propósito: ela responde a uma dúvida que só aparece depois da primeira. Falta uma parte que só você faz: mostre a página a alguém que nunca a viu e pergunte apenas se amanhã tem aula com a Maria Aparecida.",
          },
        },
      ],
    },
    {
      id: "critique-com-prova",
      title: "Critique com prova",
      covers: [
        "fe-pensamento-critico--critica-em-quatro-partes",
        "fe-pensamento-critico--explicacao-rival",
      ],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "Está poluído",
            verdict: "evite",
            text: "Quem fez a tela não sabe o que mudar. Resta defender o próprio trabalho, e a conversa vira disputa de gosto.",
          },
          right: {
            title: "O telefone vem depois de 14 fotos",
            verdict: "prefira",
            text: "Quem quer ligar agora rola quatro telas até achar o número. Falar com a escola é a segunda tarefa da página e deveria caber na primeira. Teste: peça o telefone a alguém de fora e conte os segundos.",
          },
        },
        {
          k: "texto",
          text: "A versão da direita tem quatro partes: o que está na tela, o efeito em quem faz qual tarefa, o critério que sustenta e o próximo teste. A primeira precisa ser algo que o autor aponte com o dedo. O critério pode sair do problema que vocês escreveram, de uma norma de acessibilidade como a WCAG ou das dez heurísticas de usabilidade, a lista de Jakob Nielsen que está nos recursos deste tópico.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "critica-em-quatro-partes",
            title: "Reescreva a crítica",
            level: "pratica",
            prompt:
              "Um colega olhou a tela de matrícula da escola e escreveu só isto: ficou confusa. A tela tem 18 campos, todos com o mesmo destaque, e os 5 obrigatórios estão misturados aos outros. Quem se matricula costuma estar em pé, no balcão, com o celular na mão. Reescreva a crítica em quatro linhas:\n- `Na tela:` só o que qualquer um veria, com os dois números.\n- `Efeito:` o que acontece com quem está fazendo a matrícula.\n- `Critério:` a regra ou o objetivo que sustenta a crítica.\n- `Teste:` o que fazer para descobrir se você está certo, e o que observar.",
            starter: "Na tela: ficou confusa\nEfeito:\nCritério:\nTeste:",
            rules: [
              {
                name: "Na tela: traz os dois números",
                must: [
                  "^[\\W\\d]{0,8}na tela[\\s*]*:(?=.*(18|dezoito)).*(\\b5\\b|cinco|\\b13\\b|treze)",
                ],
                fix: "Descreva a tela com os números do enunciado: quantos campos são e quantos são obrigatórios.",
              },
              {
                name: "Efeito: conta o que acontece com a pessoa",
                must: ["^[\\W\\d]{0,8}efeito[\\s*]*:.*\\p{L}.{35,}"],
                fix: "Uma ou duas palavras não bastam. Quem está preenchendo, onde, e o que perde por causa disso?",
              },
              {
                name: "Critério: diz em que a crítica se apoia",
                must: ["^[\\W\\d]{0,8}crit[ée]rio[\\s*]*:.*\\p{L}.{18,}"],
                fix: "Escreva a regra ou o objetivo inteiro. Se ajudar, complete a frase: esta tela deveria…",
              },
              {
                name: "Teste: descreve algo que dá para fazer",
                must: ["^[\\W\\d]{0,8}teste[\\s*]*:.*\\p{L}.{25,}"],
                fix: "Diga com quem, fazendo o quê, e o que você vai observar.",
              },
            ],
            model:
              "Na tela: 18 campos com o mesmo destaque, e os 5 obrigatórios estão espalhados entre eles.\nEfeito: quem se matricula em pé, no balcão, lê os 18 para descobrir que só precisava preencher 5.\nCritério: a matrícula deveria pedir primeiro o que é indispensável e deixar o resto para depois.\nTeste: peça a três pessoas que façam a matrícula no celular e conte quantos campos elas preenchem sem precisar.",
            hints: [
              "Comece copiando do enunciado o que qualquer um veria: 18 campos, 5 obrigatórios.",
              "Para o critério, complete a frase: a tela deveria…",
            ],
            explain:
              "A plataforma confere só a forma; quem julga a força do argumento é você. Releia e pergunte: o autor da tela saberia o que mudar amanhã cedo? Se a resposta depende de adivinhar o que você quis dizer, falta observação na primeira linha. E procure adjetivos: cada um costuma esconder algo que você viu e não contou.",
          },
        },
        {
          k: "texto",
          text: 'A mesma desconfiança vale para a boa notícia. Pule para o mês seguinte: a escola passou a avisar às 6h30, e as ligações caíram de trinta para quatro. "O aviso funcionou" é uma inferência com concorrentes. Antes de comemorar, escreva outras duas explicações e, ao lado de cada uma, o que deveria aparecer se a verdadeira fosse ela.',
        },
        {
          k: "tabela",
          caption: "Três explicações para a mesma queda",
          head: ["Explicação", "Se for ela, encontraremos"],
          rows: [
            ["O aviso respondeu à pergunta", "Queda também nos dias em que choveu"],
            ["Quase não choveu", "O mesmo número de ligações por dia de chuva"],
            ["A recepção parou de anotar", "Manhãs de chuva sem nenhuma ligação no caderno"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "botao-ou-campanha",
            title: "Foi o botão ou a campanha?",
            level: "pratica",
            prompt:
              "Na segunda-feira a loja da escola trocou o texto do botão de Enviar para Fazer pedido. No mesmo dia começou uma campanha de divulgação. Os pedidos da semana subiram, e o time quer trocar todos os botões do site. Qual dado separa melhor as duas explicações?",
            options: [
              {
                text: "O total de pedidos desta semana comparado com o total da semana passada.",
                correct: false,
                feedback:
                  "As duas explicações preveem que esse total suba. Um dado que combina com as duas não escolhe nenhuma.",
              },
              {
                text: "Pedidos a cada cem visitas de fora da campanha, antes e depois da troca.",
                correct: true,
                feedback:
                  "Tirando o público da campanha, sobra o efeito do botão. Se a proporção não mudou nesse grupo, o botão perde o crédito.",
              },
              {
                text: "A opinião de cinco clientes da loja sobre qual dos dois textos é mais claro.",
                correct: false,
                feedback:
                  "Mostra preferência, e cinco pessoas ainda podem apontar um problema de leitura. Mas não diz por que os pedidos subiram naquela semana.",
              },
              {
                text: "O número de visitas que o site recebeu em cada dia da campanha.",
                correct: false,
                feedback:
                  "Confirma que a campanha trouxe gente. O botão pode ter ajudado também, e esse número não fala dele.",
              },
            ],
            hints: [
              "Para cada opção, pergunte: se foi o botão, o que eu veria? E se foi a campanha?",
              "O dado útil é o que daria resultados diferentes nos dois casos.",
            ],
            explain:
              "Duas mudanças no mesmo dia embaralham a causa. O jeito mais barato de separar é mudar uma coisa por vez. O mais seguro é mostrar as duas versões ao mesmo tempo para grupos sorteados. E, com poucos pedidos, sobra a terceira explicação: acaso.",
          },
        },
      ],
    },
    {
      id: "criterios-na-mesa",
      title: "Ponha os critérios na mesa",
      covers: [
        "fe-pensamento-critico--matriz-de-criterios",
        "fe-pensamento-critico--registro-de-decisao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Volte ao dia da escolha. Três ideias estavam na mesa: o carrossel, uma faixa com o aviso do dia no site e uma mensagem às 6h30 no grupo dos pais. Escolher olhando para elas é arriscado, porque depois de gostar de uma é fácil inventar o critério que a favorece. Por isso os critérios, de quatro a seis, e os pesos vêm antes das opções, por escrito.",
        },
        {
          k: "tabela",
          caption:
            "Nota de 0 a 3, sempre com a evidência ao lado. Total = soma de peso vezes nota.",
          head: ["Critério (peso)", "Carrossel", "Faixa no site", "Mensagem no grupo"],
          rows: [
            [
              "Alcança quem ligou (5)",
              "1: 4 de 5 nem lembravam do site",
              "1: pelo mesmo motivo",
              "3: já leem a mensagem da semana",
            ],
            [
              "Diz se tem aula hoje (4)",
              "0: não diz",
              "3: é a primeira frase",
              "2: some entre outras mensagens",
            ],
            [
              "Dá pouco trabalho à recepção (3)",
              "1: trocar fotos",
              "1: entrar no site toda manhã",
              "2: escrever uma frase",
            ],
            [
              "Serve a quem é novo na escola (2)",
              "1: apresenta a escola",
              "2: não pede cadastro",
              "0: ainda não entrou no grupo",
            ],
            ["Mostra as novidades (1)", "3: é só isso", "0: não mostra", "1: misturadas"],
            ["Total", "13", "24", "30"],
          ],
        },
        {
          k: "texto",
          text: "Alguns critérios não entram na conta porque eliminam: contraste legível, tarefa que dá para concluir, tela que cabe no celular. Quem falha num deles sai da mesa, tenha os pontos que tiver. Os demais entram, e a última conferência é mexer num peso para ver se o vencedor aguenta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "peso-que-vira-o-jogo",
            title: "O peso que vira o jogo",
            level: "pratica",
            prompt:
              "Em fevereiro entram as turmas novas, e a diretora quer dar mais peso ao critério sobre quem é novo na escola. O resto da tabela fica igual. A partir de qual peso inteiro a faixa passa a mensagem e fica sozinha em primeiro?",
            answer: 6,
            tolerance: 0,
            unit: "de peso",
            hints: [
              "Separe o que não muda. Sem esse critério, a faixa soma 20 e a mensagem soma 30.",
              "Cada ponto de peso dá 2 à faixa e nada à mensagem. Procure onde 20 mais duas vezes o peso passa de 30.",
            ],
            explain:
              "Com peso 5 as duas empatam em 30. Com 6, a faixa vence por 32 a 30. O peso teria de triplicar para trocar o vencedor, então a escolha aguenta um erro de avaliação e dá para seguir. Se um ponto a mais já trocasse, a dúvida estaria naquele critério, e valeria gastar uma manhã investigando antes de decidir.",
          },
        },
        {
          k: "texto",
          text: "Se o resultado incomoda, há duas possibilidades: falta um critério importante, ou o incômodo é apego. Descubra qual antes de mexer nas notas. Depois registre a decisão em cinco linhas. Daqui a três meses ninguém vai lembrar por que foi assim, nem você.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "decisao-aviso-do-dia.txt",
          code: "Escolha: mensagem às 6h30 no grupo dos pais, com o link da página do dia.\nDescartadas: carrossel (não responde à pergunta); só a faixa no site (quem ligou não sabia do site).\nEvidência: 30 ligações na manhã do temporal; 4 dos 5 pais ouvidos nem lembravam do site.\nFaria rever: 10 ligações ou mais na próxima manhã de chuva.\nData: 12 de março.",
          notes: [
            {
              from: 2,
              text: "Com o motivo. É o que evita rediscutir a mesma ideia a cada pessoa nova na equipe.",
            },
            {
              from: 3,
              text: "O que sustenta a escolha, com número e origem. Quem discordar sabe exatamente o que contestar.",
            },
            {
              from: 4,
              text: "A linha mais útil. Mudar de ideia deixa de ser derrota: você já tinha dito o que faria mudar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Nem toda decisão merece esse cuidado. A cor da faixa se troca amanhã, em um minuto: escolha e siga. O endereço da página, impresso em dois mil folhetos, não volta. Gaste tempo na proporção do que custa desfazer.",
        },
      ],
    },
    {
      id: "quem-concorda-com-voce",
      title: "Desconfie de quem concorda",
      covers: [
        "fe-pensamento-critico--interrogar-a-ia",
        "fe-pensamento-critico--armadilhas-de-quem-cria",
      ],
      blocks: [
        {
          k: "texto",
          text: "A IA tende a acompanhar a direção da pergunta. Se você conta qual opção é a sua, ela acha qualidades nela. Peça a crítica numa conversa nova, sem dizer quem fez o quê, e dê às opções o mesmo espaço.",
        },
        {
          k: "comparacao",
          left: {
            title: "Pede aplauso",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Criei uma faixa no topo com o aviso do dia.\nAcho bem melhor que o carrossel.\nO que acha?",
            },
          },
          right: {
            title: "Pede oposição",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Opção A: carrossel de novidades.\nOpção B: faixa com o aviso do dia.\nPara cada uma: a melhor defesa, o ataque mais forte e o dado que faria você mudar de ideia.\nMarque o que você supôs e o que não verificou.",
            },
          },
        },
        {
          k: "texto",
          text: "Quando a resposta chega, leia com três perguntas. Qual premissa ela aceitou sem avisar? O que ela afirma sem ter como saber? Que dado a faria mudar de ideia? As etiquetas do capítulo 2 funcionam aqui do mesmo jeito.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "frases-sem-apoio",
            title: "De onde ela tirou isso?",
            level: "pratica",
            prompt:
              "A IA recebeu o HTML da página e uma frase sua: os pais ligam para saber se tem aula. Mais nada. Marque as duas linhas em que ela afirma algo que não tinha como saber com esse material.",
            lang: "texto",
            code: "Recomendo a faixa com o aviso do dia.\nNo HTML que você enviou, o aviso vem depois das novidades.\nA maioria dos pais abre o site pelo celular, a caminho da escola.\nCom a faixa, o aviso passa a ser a primeira coisa da página.\nFaixas desse tipo reduzem as ligações em 60%.\nSe ninguém atualizar a faixa, ela vai mostrar informação velha.",
            lines: [3, 5],
            hints: [
              "Para cada linha, pergunte: dá para conferir isso no HTML ou na frase enviada?",
              "Uma linha descreve o público. A outra traz um número sem origem.",
            ],
            explain:
              "A linha 3 pode até ser verdade, mas é suposição com cara de fato: confirme com a escola. A linha 5 tem um número sem fonte, o tipo de frase que alguém copia para a apresentação e ninguém confere depois. A linha 6 é uma inferência boa: diz a condição e dá para testar.",
          },
        },
        {
          k: "texto",
          text: "O mesmo interrogatório serve para você, que também tende a concordar consigo. Quem cria cai em três armadilhas com frequência, e cada uma tem um antídoto que cabe numa tarde:",
        },
        {
          k: "tabela",
          caption: "Armadilhas de quem cria",
          head: ["Armadilha", "Como ela fala", "Antídoto"],
          rows: [
            [
              "Apego à primeira versão",
              "Já está quase pronta, só falta ajustar",
              "Faça três versões e compare lado a lado",
            ],
            [
              "Confirmação",
              "Viu? Ele achou o botão",
              "Escreva antes o que provaria que você errou",
            ],
            [
              "Maldição do conhecimento",
              "Está óbvio que ali se clica",
              "Peça a alguém de fora que narre a tela em voz alta, e não ajude",
            ],
          ],
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "registro-de-decisao",
    title: "Decida e assine embaixo",
    level: "desafio",
    prompt:
      "Na semana que vem mudam os horários de 140 alunos, e cada família precisa saber o seu antes da primeira aula. Três opções estão na mesa:\n- Cartaz na recepção: fica pronto hoje. Das 140 famílias, 60 deixam o filho na porta e não entram.\n- Página de consulta por nome: fica pronta em 4 dias. No teste, 2 de 6 avós não acharam o site.\n- Ligar para cada família: alcança todas. São 3 minutos por ligação, e a recepção tem uma pessoa só.\nEscolha uma e registre a decisão em cinco linhas:\n- `Escolha:` a opção e como ela vai funcionar.\n- `Descartadas:` as outras duas pelo nome, cada uma com o motivo.\n- `Evidência:` o que sustenta a escolha, com pelo menos um número do quadro.\n- `Faria rever:` um sinal que dê para contar, com o número que faria você voltar atrás.\n- `Data:` o dia da decisão.",
    starter:
      "Escolha: a melhor das três\nDescartadas: as outras\nEvidência:\nFaria rever: se não der certo\nData:",
    rules: [
      {
        name: "Escolha: diz qual opção e como funciona",
        must: [
          "^[\\W\\d]{0,8}escolha[\\s*]*:(?=.*(cartaz|p[áa]gina|site|consulta|lig|telefon)).{25,}",
        ],
        fix: "Diga o nome da opção e acrescente como ela vai acontecer: quem faz, quando, onde.",
      },
      {
        name: "Descartadas: cita as outras duas, com motivo",
        must: [
          "^[\\W\\d]{0,8}descartadas?[\\s*]*:(?=.{45,})(?=.*(cartaz.*(p[áa]gina|site|consulta|lig|telefon)|(p[áa]gina|site|consulta).*(cartaz|lig|telefon)|(lig|telefon).*(cartaz|p[áa]gina|site|consulta)))",
        ],
        fix: "Escreva as duas opções pelo nome, na mesma linha, e ao lado de cada uma por que ela saiu.",
      },
      {
        name: "Evidência: traz um número do quadro",
        must: [
          "^[\\W\\d]{0,8}evid[êe]ncias?[\\s*]*:(?=.{20,}).*(140|60|80|\\b[2346]\\b|sessenta|oitenta|cento e quarenta|\\bdois\\b|\\bduas\\b|\\btr[êe]s\\b|\\bquatro\\b|\\bseis\\b|\\bsete\\b|\\b7\\b|420)",
        ],
        fix: "Volte ao quadro e copie o número que mais pesou: quantas famílias, quantos dias, quantos minutos.",
      },
      {
        name: "Faria rever: um sinal que dá para contar",
        must: [
          "^[\\W\\d]{0,8}faria (eu )?rever[\\s*]*:(?=.{20,}).*(\\d|\\b(uma?|dois|duas|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|doze|quinze|vinte|trinta|metade|nenhuma?)\\b)",
        ],
        fix: "Se não der certo é vago. Quantas famílias no horário errado, em que dia, fariam você mudar?",
      },
      {
        name: "Data: diz o dia",
        must: [
          "^[\\W\\d]{0,8}data[\\s*]*:.*(\\d|hoje|segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo)",
        ],
        fix: "Escreva o dia. Daqui a três meses, é ele que diz o que vocês ainda não sabiam.",
      },
    ],
    model:
      "Escolha: ligar para as 140 famílias entre hoje e sexta, com a recepção e uma professora dividindo a lista.\nDescartadas: cartaz (60 famílias não entram na escola); página de consulta (fica pronta em cima da hora, e 2 de 6 avós não acharam o site).\nEvidência: a ligação é a única que alcança as 140; são 420 minutos, 7 horas de telefone que cabem em quatro dias.\nFaria rever: menos de 35 famílias avisadas até o fim do primeiro dia.\nData: 9 de abril.",
    hints: [
      "Comece pela conta: quanto tempo levam 140 ligações de 3 minutos? E quantas famílias o cartaz perde?",
      "Nas descartadas, use parênteses: nome da opção (motivo com número); nome da outra (motivo).",
      "Para o sinal, imagine o primeiro dia de aula. Quantas crianças no horário velho fariam você trocar de opção?",
    ],
    explain:
      "As três opções dão um bom registro, e a plataforma confere só se as cinco linhas estão completas. O julgamento é seu: cubra a primeira linha com a mão, mostre as outras a alguém e pergunte qual opção elas defendem. Se a pessoa não adivinhar, a evidência ainda não sustenta a escolha. Leve o arquivo para o projeto, ao lado do código.",
  },
  recap: [
    "Pedido costuma ser solução. Antes de desenhar, escreva quem, em que situação, tenta o quê, o que atrapalha e qual será o sinal de melhora.",
    "Fato se confere, inferência se testa, suposição se confirma, gosto se declara.",
    "Um contraexemplo plausível vale mais que uma opinião. O pré-mortem produz vários de uma vez.",
    "Crítica útil mostra a observação, o efeito, o critério e o próximo teste.",
    "Critérios e pesos vêm antes das opções. Se um peso pequeno troca o vencedor, a dúvida está ali.",
    "Peça oposição à IA numa conversa nova e procure o que ela afirmou sem ter como saber.",
  ],
};
