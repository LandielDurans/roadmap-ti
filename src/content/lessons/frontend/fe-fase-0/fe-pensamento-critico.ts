import type { Lesson } from "@/domain/lesson";

const HOJE_CSS = `body {
  margin: 16px;
  font-family: sans-serif;
  color: #1f2937;
}
h1 {
  font-size: 20px;
}
.novidades {
  min-height: 560px;
  padding: 16px;
  background: #dbeafe;
}
.novidades h2 {
  font-size: 32px;
}
.hoje {
  font-size: 14px;
}
`;

const CARTAO_CSS = `body {
  margin: 16px;
  font-family: sans-serif;
}
.turma {
  width: 260px;
  padding: 16px;
  border: 1px solid #94a3b8;
}
.professor {
  margin: 0;
  overflow: hidden;
  font-size: 18px;
  font-weight: bold;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vagas {
  width: 24px;
  height: 24px;
  margin: 8px 0;
  font-size: 18px;
  line-height: 24px;
  text-align: center;
  background: #bae6fd;
}
.aviso {
  height: 40px;
  margin: 0;
  overflow: hidden;
  font-size: 16px;
  line-height: 20px;
}
`;

const ESCOLA_CSS = `body {
  margin: 16px;
  font-family: sans-serif;
  color: #1f2937;
  background: #ffffff;
}
.hoje {
  font-size: 28px;
  color: #cbd5e1;
}
.turmas {
  padding: 0;
  list-style: none;
}
.turma {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px 0;
}
.professor {
  width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.estado {
  width: 12px;
  height: 12px;
  border-radius: 6px;
}
.livre {
  background: #86efac;
}
.lotada {
  background: #fca5a5;
}
`;

export const lesson: Lesson = {
  topicId: "fe-pensamento-critico",
  opening:
    'A diretora da escola de natação pede: "põe um carrossel com as novidades, o site está parado". Você entrega em uma tarde, com transição suave, e ela adora. Na primeira manhã de temporal o telefone da recepção toca trinta vezes, sempre com a mesma pergunta: "tem aula hoje?". O código estava certo. O que ninguém perguntou?',
  goal: "No fim você transforma um pedido em problema, inventa o caso que derruba uma tela pronta e conserta essa tela sabendo dizer o que sustenta cada decisão.",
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
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "a-resposta-primeiro",
            title: "A resposta antes das novidades",
            level: "aquecimento",
            prompt:
              "Esta é a página com o pedido cumprido. Faça a tela responder ao problema: o parágrafo `.hoje` vem antes das novidades no HTML, é o maior texto da página e aparece inteiro no alto de um celular de 360 pixels. As novidades continuam na página, mais abaixo.",
            editable: ["html", "css"],
            starter: {
              html: `<main>
  <h1>Escola Golfinho</h1>

  <section class="novidades">
    <h2>Novidades</h2>
    <p>Toucas novas na recepção</p>
    <p>Fotos do festival de março</p>
  </section>

  <p class="hoje">Hoje não tem aula: temporal</p>
</main>
`,
              css: HOJE_CSS,
              js: "",
            },
            solution: {
              html: `<main>
  <h1>Escola Golfinho</h1>

  <p class="hoje">Hoje não tem aula: temporal</p>

  <section class="novidades">
    <h2>Novidades</h2>
    <p>Toucas novas na recepção</p>
    <p>Fotos do festival de março</p>
  </section>
</main>
`,
              css: HOJE_CSS.replace("font-size: 32px", "font-size: 22px").replace(
                "font-size: 14px",
                "font-size: 34px",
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
                hint: "Compare o `font-size` do aviso com o de `.novidades h2`.",
                check:
                  "const t = (e) => parseFloat(css(e, 'font-size')); return $$('h1, h2, section p').every((e) => t(e) < t('.hoje'))",
              },
              {
                name: "em 360 pixels o aviso cabe no alto da tela, sem rolagem para o lado",
                hint: "Ou ainda há algo alto em cima dele, ou a letra ficou grande demais para a largura.",
                check:
                  "await width(360); return box('.hoje').bottom <= 420 && document.documentElement.scrollWidth <= innerWidth",
              },
              {
                name: "as novidades continuam na página",
                check:
                  "const t = $('.novidades').innerText; return t.includes('Toucas novas') && t.includes('festival') && box('.novidades').height > 0",
              },
            ],
            hints: [
              "São duas mudanças: a ordem dos blocos no HTML e os tamanhos no CSS.",
              "O título das novidades tem 32 pixels. Diminua esse e aumente o do `.hoje`.",
              "Mova o parágrafo para baixo do `<h1>` e use, por exemplo, `font-size: 34px` no `.hoje`.",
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
              "Desta vez a sua tarefa é estragar. O cartão da turma parece pronto, e o CSS está travado. Mude só os três textos do HTML, com dados que poderiam existir numa escola de verdade, até que o nome seja cortado, as vagas saiam do quadrado azul e o fim do aviso desapareça.",
            editable: ["html"],
            starter: {
              html: `<article class="turma">
  <h2 class="professor">Ana Lima</h2>
  <p class="vagas">4</p>
  <p class="aviso">Trazer touca.</p>
</article>
`,
              css: CARTAO_CSS,
              js: "",
            },
            solution: {
              html: `<article class="turma">
  <h2 class="professor">Maria Aparecida do Nascimento Cavalcanti</h2>
  <p class="vagas">120</p>
  <p class="aviso">Trazer touca, chinelo e a autorização assinada. Quem chegar depois das oito espera a próxima turma.</p>
</article>
`,
              css: CARTAO_CSS,
              js: "",
            },
            tests: [
              {
                name: "parte do nome some",
                hint: "O nome ainda cabe em 260 pixels. Que combinação de nome e sobrenomes não caberia?",
                check: "const e = $('.professor'); return e.scrollWidth > e.clientWidth",
              },
              {
                name: "as vagas saem do quadrado",
                hint: "O desenho contou com um ou dois algarismos. O que mais pode aparecer ali?",
                check: "const e = $('.vagas'); return e.scrollWidth > e.clientWidth",
              },
              {
                name: "o fim do aviso fica escondido",
                hint: "Cabem duas linhas. Escreva um recado que a recepção mandaria num dia cheio.",
                check: "const e = $('.aviso'); return e.scrollHeight > e.clientHeight + 4",
              },
              {
                name: "os três textos poderiam ser reais",
                hint: "Letra repetida e palavra gigante não valem: um caso impossível não convence ninguém.",
                check:
                  "const [n, v, a] = ['.professor', '.vagas', '.aviso'].map((s) => $(s).textContent.trim().replace(/\\s+/g, ' ')); const ok = (t) => !/(.)\\1\\1\\1/.test(t) && t.split(/\\s+/).every((p) => p.length <= 18); return ok(n) && ok(v) && ok(a) && n.split(/\\s+/).length >= 3 && /^(\\d{1,4}|[\\p{L} ]+)$/u.test(v) && a.split(/\\s+/).length >= 6",
              },
            ],
            hints: [
              "Leia o CSS como uma lista de premissas: o que ele supõe sobre cada texto?",
              "O nome não pode quebrar a linha, o quadrado tem 24 pixels e o aviso tem 40 de altura.",
              "Um nome com três sobrenomes, um número de três algarismos e um aviso de duas frases resolvem.",
            ],
            explain:
              "Em dois minutos você derrubou três premissas que o desenho escondia, sem opinar sobre o visual. Leve o contraexemplo para a conversa em vez da crítica: mostrar o cartão com a Maria Aparecida cortada dispensa discussão. No desafio final o conserto é seu.",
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
              "Um colega olhou a tela de matrícula da escola e escreveu só isto: ficou confusa. A tela tem 18 campos, todos com o mesmo destaque, e os 5 obrigatórios estão misturados aos outros. Quem se matricula costuma estar em pé, no balcão, com o celular na mão. Reescreva a crítica nas quatro partes, uma linha para cada.",
            starter: "Na tela: ficou confusa\nEfeito:\nCritério:\nTeste:",
            rules: [
              {
                name: "Mostra algo que dá para contar ou medir",
                must: ["\\d"],
                fix: "Use um número da própria tela: quantos campos, quantos obrigatórios.",
              },
              {
                name: "Diz quem sente o efeito e em que tarefa",
                must: [
                  "(quem|pessoa|m[ãa]e|pai|respons[áa]ve|alun|fam[íi]lia)",
                  "(matr[íi]cul|preench|inscr|envi|digit|respond)",
                ],
                fix: "Falta a pessoa ou a tarefa. Quem está preenchendo, e onde?",
              },
              {
                name: "Apresenta um critério",
                must: [
                  "crit[ée]rio:\\s*\\S+.{15,}|(heur[íi]stica|WCAG|princ[íi]pio|deveria|precisa|deve )",
                ],
                fix: "Em que regra ou objetivo a crítica se apoia? Escreva depois de Critério.",
              },
              {
                name: "Termina com um teste que alguém pode fazer",
                must: [
                  "(pe[çc]a|pedir|observ|cronometr|cont(e|ar)|me[çd]a|medir|compar|mostr(e|ar)|teste:\\s*\\S+.{15,})",
                ],
                fix: "Descreva uma ação: pedir a alguém, observar, contar, comparar.",
              },
              {
                name: "Não usa adjetivo no lugar da observação",
                mustNot: [
                  "(confus|polu[íi]d|fei[oa]|bonit|moderno|estranh|p[ée]ssim|horr[íi]ve|carregad)",
                ],
                fix: "Troque o adjetivo pela observação que levou você a ele.",
              },
              {
                name: "Cabe num comentário",
                minChars: 160,
                maxChars: 800,
                fix: "Entre 160 e 800 caracteres: as quatro partes, uma linha para cada.",
              },
            ],
            model:
              "Na tela: 18 campos com o mesmo destaque, e os 5 obrigatórios estão espalhados entre eles.\nEfeito: quem se matricula em pé, no balcão, lê os 18 para descobrir que só precisava preencher 5.\nCritério: a matrícula deveria pedir primeiro o que é indispensável e deixar o resto para depois.\nTeste: peça a três pessoas que façam a matrícula no celular e conte quantos campos elas preenchem sem precisar.",
            hints: [
              "Comece copiando do enunciado o que qualquer um veria: 18 campos, 5 obrigatórios.",
              "Para o critério, complete a frase: a tela deveria…",
            ],
            explain:
              "A plataforma confere só a forma; quem julga a força do argumento é você. Releia e pergunte: o autor da tela saberia o que mudar amanhã cedo? Se a resposta depende de adivinhar o que você quis dizer, falta observação na primeira linha.",
          },
        },
        {
          k: "texto",
          text: 'A mesma desconfiança vale para a boa notícia. A faixa com o aviso entrou no ar e, no mês seguinte, as ligações caíram de trinta para quatro. "A faixa funcionou" é uma inferência com concorrentes. Antes de comemorar, escreva outras duas explicações e, ao lado de cada uma, o que deveria aparecer se a verdadeira fosse ela.',
        },
        {
          k: "tabela",
          caption: "Três explicações para a mesma queda",
          head: ["Explicação", "Se for ela, encontraremos"],
          rows: [
            ["A faixa respondeu à pergunta", "Queda também nos dias em que choveu"],
            ["Quase não choveu", "O mesmo número de ligações por dia de chuva"],
            ["A recepção começou a avisar no grupo dos pais", "Queda só entre quem está no grupo"],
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
                text: "O total de pedidos desta semana comparado com o da semana passada.",
                correct: false,
                feedback:
                  "As duas explicações preveem que esse total suba. Um dado que combina com as duas não escolhe nenhuma.",
              },
              {
                text: "Só entre quem não veio da campanha: de cada cem que viram o botão, quantos pediram antes e depois.",
                correct: true,
                feedback:
                  "Tirando o público da campanha, sobra o efeito do botão. Se a proporção não mudou nesse grupo, o botão perde o crédito.",
              },
              {
                text: "A opinião de cinco clientes sobre qual dos dois textos é mais claro.",
                correct: false,
                feedback:
                  "Mostra preferência, e cinco pessoas ainda podem apontar um problema de leitura. Mas não diz por que os pedidos subiram naquela semana.",
              },
              {
                text: "O número de visitas ao site durante a campanha.",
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
          text: "Três ideias sobraram para a escola: o carrossel, uma faixa com o aviso do dia e o grupo de mensagens. Escolher olhando para elas é arriscado, porque depois de gostar de uma é fácil inventar o critério que a favorece. Por isso os critérios, de quatro a seis, e os pesos vêm antes das opções, por escrito.",
        },
        {
          k: "tabela",
          caption:
            "Nota de 0 a 3, sempre com a evidência ao lado. Total = soma de peso vezes nota.",
          head: ["Critério (peso)", "Carrossel", "Faixa do dia", "Grupo"],
          rows: [
            [
              "Diz se tem aula hoje (5)",
              "0: não diz",
              "3: é a primeira frase",
              "2: só a quem está no grupo",
            ],
            [
              "Serve a quem é novo na escola (2)",
              "1: apresenta a escola",
              "2: não pede cadastro",
              "0: ainda não entrou",
            ],
            [
              "Dá pouco trabalho à recepção (3)",
              "1: trocar fotos",
              "1: mudar toda manhã",
              "3: a mensagem já é enviada",
            ],
            ["Mostra as novidades (1)", "3: é só isso", "0: não mostra", "1: misturadas"],
            ["Total", "8", "22", "20"],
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
              "A diretora avisa que a recepção mal dá conta do balcão. O peso do critério sobre trabalho para a recepção vai subir, e o resto da tabela fica igual. A partir de qual peso inteiro o grupo passa a faixa e fica sozinho em primeiro?",
            answer: 5,
            tolerance: 0,
            unit: "de peso",
            hints: [
              "Separe o que não muda. Sem esse critério, a faixa soma 19 e o grupo soma 11.",
              "Cada ponto de peso dá 1 à faixa e 3 ao grupo. Procure onde 11 mais três vezes o peso passa de 19 mais o peso.",
            ],
            explain:
              "Com peso 4 os dois empatam em 23. Com 5, o grupo vence por 26 a 24. O vencedor mudou com pouco, então a matriz mostrou onde está a dúvida: quanto trabalho a faixa dá de verdade. Antes de decidir, vale passar uma manhã na recepção. Se nenhum peso razoável mudasse o resultado, dava para decidir na hora.",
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
          code: "Escolha: faixa com o aviso do dia no topo da página.\nDescartadas: carrossel (não responde à pergunta); só o grupo (exclui quem é novo).\nEvidência: 30 ligações na manhã do temporal; 1 em cada 5 que ligaram tinha aberto o site.\nFaria rever: duas manhãs seguidas com o aviso desatualizado.\nData: 12 de março.",
          notes: [
            {
              from: 2,
              text: "Com o motivo. É o que evita rediscutir a mesma ideia a cada pessoa nova na equipe.",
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
              code: "Criei uma faixa no topo com o\naviso do dia. Acho bem melhor\nque o carrossel. O que acha?",
            },
          },
          right: {
            title: "Pede oposição",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Opção A: carrossel de novidades.\nOpção B: faixa com o aviso do dia.\nPara cada uma: a melhor defesa, o\nataque mais forte e o dado que faria\nvocê mudar de ideia. Marque o que\nvocê supôs e o que não verificou.",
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
    kind: "web",
    id: "passe-no-pre-mortem",
    title: "Passe no pré-mortem",
    level: "desafio",
    prompt:
      "A equipe imaginou que a página fracassou e escreveu cinco causas. (1) No sol, ninguém leu o aviso: cinza claro no branco. (2) O aviso era o de ontem, e nada na tela dizia a hora da atualização. (3) Duas professoras Maria Aparecida pareceram a mesma, porque o sobrenome sumiu. (4) Quem não distingue verde de vermelho foi até lá, e a turma estava lotada. (5) A lista de reposições vazia pareceu defeito, e as famílias ligaram. Mude o HTML e o CSS para que nenhuma delas aconteça. A hora fica dentro do `.hoje`, a palavra do estado fica dentro de cada `.estado` e a mensagem da lista vazia, dentro de `.reposicoes`.",
    editable: ["html", "css"],
    starter: {
      html: `<main>
  <h1>Escola Golfinho</h1>
  <p class="hoje">Hoje não tem aula: temporal</p>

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
    <ul></ul>
  </section>
</main>
`,
      css: ESCOLA_CSS,
      js: "",
    },
    solution: {
      html: `<main>
  <h1>Escola Golfinho</h1>
  <p class="hoje">Hoje não tem aula: temporal. Atualizado às 6h40</p>

  <h2>Turmas de amanhã</h2>
  <ul class="turmas">
    <li class="turma">
      <strong class="professor">Maria Aparecida do Nascimento Cavalcanti</strong>
      <span>7h</span>
      <span class="estado livre">Tem vaga</span>
    </li>
    <li class="turma">
      <strong class="professor">Maria Aparecida do Nascimento Figueiredo</strong>
      <span>8h</span>
      <span class="estado lotada">Lotada</span>
    </li>
  </ul>

  <section class="reposicoes">
    <h2>Suas reposições</h2>
    <p>Nenhuma reposição marcada. Quando você faltar, combine um novo dia na recepção.</p>
  </section>
</main>
`,
      css: ESCOLA_CSS.replace("color: #cbd5e1", "color: #9f1239")
        .replace(
          "  width: 150px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n",
          "  flex: 1;\n",
        )
        .replace("  width: 12px;\n  height: 12px;\n", "  padding: 4px 8px;\n"),
      js: "",
    },
    tests: [
      {
        name: "causa 1: o aviso do dia tem contraste de 4,5 ou mais",
        hint: "Escureça a cor do `.hoje` até ela se destacar do branco.",
        check: "return contrast('.hoje') >= 4.5",
      },
      {
        name: "causa 2: o aviso diz a hora em que foi atualizado",
        hint: "Escreva a hora dentro do parágrafo `.hoje`, no formato 6h40 ou 6:40.",
        check:
          "const t = $('.hoje').innerText; return t.includes('Hoje não tem aula') && /\\d{1,2}(h|:\\d{2})/.test(t)",
      },
      {
        name: "causa 3: em 320 pixels os dois nomes aparecem inteiros, dentro da tela",
        hint: "Três linhas do `.professor` trabalham juntas para cortar o texto. Sem elas, o nome quebra em mais de uma linha.",
        check:
          "await width(320); const nomes = $$('.professor'); return nomes.length === 2 && nomes.every((e) => /Maria Aparecida do Nascimento (Cavalcanti|Figueiredo)/.test(e.innerText) && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 2 && box(e).right <= innerWidth)",
      },
      {
        name: "causa 4: o estado de cada turma está escrito, legível e dentro da etiqueta",
        hint: "Escreva a palavra dentro de cada `.estado` e confira se a caixa de 12 pixels ainda serve.",
        check:
          "const ok = (e, re) => re.test(e.innerText) && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 2 && contrast(e) >= 4.5; return ok($('.lotada'), /lotad|chei|sem vaga|esgotad/i) && ok($('.livre'), /vaga|livre|aberta/i) && !/sem vaga/i.test($('.livre').innerText)",
      },
      {
        name: "causa 5: a lista vazia explica que não há nada e o que fazer",
        hint: "Troque o `<ul>` vazio por uma frase: diga que não há reposição e qual é o próximo passo.",
        check:
          "const t = $('.reposicoes').innerText.replace(/Suas reposições/i, '').trim(); return /(nenhum|ainda não|não há|não tem|não existe|sem repos|vazi)/i.test(t) && t.split(/\\s+/).length >= 7",
      },
    ],
    hints: [
      "Trate uma causa por vez e rode a verificação depois de cada uma. As causas 2 e 5 são só texto.",
      "Na causa 4 há duas mudanças: a palavra no HTML e, no CSS, tirar `width` e `height` do `.estado` para a caixa crescer com o texto.",
      "Na causa 3, apague `width`, `overflow`, `text-overflow` e `white-space` do `.professor` e ponha `flex: 1`, que dá a ele o espaço que sobra na linha.",
    ],
    explain:
      "Cada teste nasceu de um fracasso imaginado, e nenhum depende de alguém achar a página bonita. Falta uma parte que só você faz: escreva as cinco linhas do registro para uma dessas mudanças e mostre a página a alguém que nunca a viu, perguntando apenas se amanhã tem aula com a Maria Aparecida.",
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
