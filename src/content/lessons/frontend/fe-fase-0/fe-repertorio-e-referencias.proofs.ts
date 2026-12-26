import type { LessonProofs } from "../../proofs";

const FICHA_CORES = '<dd id="cores">2</dd>';
const TABULARES = "  font-variant-numeric: tabular-nums;\n";

export const proofs: LessonProofs = {
  "meca-a-peca": {
    accept: [
      {
        swap: [
          ['"primeiro">20h', '"primeiro">A hora do concerto'],
          ['"proporcao">7', '"proporcao">7,0 vezes'],
          ['"linha">28', '"linha">28 caracteres'],
        ],
      },
      // Quem conta sem o ponto final erra por um.
      { swap: [['"linha">28', '"linha">27']] },
    ],
    reject: [
      {
        why: "o que se vê primeiro é a hora, não o título",
        swap: [['"primeiro">20h', '"primeiro">Quarteto da Estação']],
      },
      {
        why: "dividiu pelo título, e não pelo texto",
        swap: [['"proporcao">7', '"proporcao">4']],
      },
      {
        why: "contou textos no lugar de tamanhos diferentes",
        swap: [['"tamanhos">3', '"tamanhos">4']],
      },
      { why: "contou o fundo como cor de letra", swap: [[FICHA_CORES, '<dd id="cores">3</dd>']] },
      { why: "contou outra linha", swap: [['"linha">28', '"linha">22']] },
      { why: "contou sem os espaços", swap: [['"linha">28', '"linha">24']] },
      { why: "deixou uma resposta em branco", swap: [[FICHA_CORES, '<dd id="cores">?</dd>']] },
    ],
  },
  "da-ficha-para-a-tela": {
    accept: [
      { swap: [["--largura-da-linha: 55ch", "--largura-da-linha: 520px"]] },
      {
        swap: [
          ["--letra-do-corpo: 19px", "--letra-do-corpo: 1.1875rem"],
          ["--letra-do-titulo: 48px", "--letra-do-titulo: 3rem"],
          ["--entrelinha-do-corpo: 1.6", "--entrelinha-do-corpo: 1.6em"],
        ],
      },
      // A largura no bloco inteiro, e uma letra capitular na primeira linha.
      {
        swap: [
          ["--largura-da-linha: 55ch", "--largura-da-linha: none"],
          ["  max-width: 44rem;\n", "  max-width: 34rem;\n"],
          [
            ".destaque {",
            "p:first-of-type::first-letter {\n  float: left;\n  font-size: 3em;\n  line-height: 0.8;\n}\n.destaque {",
          ],
        ],
      },
      // Destaque sem negrito, em outra cor, e o título em maiúsculas.
      {
        swap: [
          ["  font-weight: 700;\n", "  font-weight: 400;\n"],
          ["--cor-do-destaque: #a31515", "--cor-do-destaque: #1d4ed8"],
          ["  max-width: 14ch;\n", "  text-transform: uppercase;\n"],
          ["--letra-do-titulo: 48px", "--letra-do-titulo: clamp(47.5px, 15vw, 60px)"],
        ],
      },
    ],
    reject: [
      {
        why: "o corpo não tem 19 px",
        swap: [["--letra-do-corpo: 19px", "--letra-do-corpo: 18px"]],
      },
      {
        why: "a entrelinha não é 1,6",
        swap: [["--entrelinha-do-corpo: 1.6", "--entrelinha-do-corpo: 1.5"]],
      },
      {
        why: "linhas com mais de 75 caracteres",
        swap: [["--largura-da-linha: 55ch", "--largura-da-linha: 75ch"]],
      },
      {
        why: "linhas com menos de 45 caracteres",
        swap: [["--largura-da-linha: 55ch", "--largura-da-linha: 32ch"]],
      },
      {
        why: "o título tem menos de 2,5 vezes o corpo",
        swap: [["--letra-do-titulo: 48px", "--letra-do-titulo: 46px"]],
      },
      {
        why: "sobrou um terceiro peso no destaque",
        swap: [["  font-weight: 700;\n", "  font-weight: 600;\n"]],
      },
      {
        why: "só um peso na página",
        swap: [
          ["--peso-do-titulo: 700", "--peso-do-titulo: 400"],
          ["  font-weight: 700;\n", "  font-weight: 400;\n"],
        ],
      },
      {
        why: "o destaque tem a cor do texto",
        swap: [["--cor-do-destaque: #a31515", "--cor-do-destaque: #1c1917"]],
      },
      {
        why: "o destaque ficou claro demais",
        swap: [["--cor-do-destaque: #a31515", "--cor-do-destaque: #e07a5f"]],
      },
      {
        why: "o link tem uma cor diferente da dos outros dois",
        swap: [[".destaque {", "a.destaque {\n  color: #1d4ed8 !important;\n}\n.destaque {"]],
      },
      {
        why: "o título vaza em 320 pixels",
        swap: [["--letra-do-titulo: 48px", "--letra-do-titulo: 90px"]],
      },
    ],
  },
  "escreva-a-cadeia": {
    accept: [
      {
        answer:
          "Decisão: duas letras enormes em cada pilar, e nada mais.\nEfeito: dá para ler o andar de dentro do carro, sem parar.\nCusto: não sobra lugar para dizer onde ficam a saída e o elevador.\nFalha quando: quem chega a pé procura o elevador e só acha B2.",
      },
      {
        answer:
          "Decisão: cor chapada do chão ao teto.\nEfeito: a memória guarda o azul mesmo se a pessoa esquecer o número.\nCusto: repintar o prédio inteiro para mudar um andar.\nQuando falha: a luz queima e o azul vira cinza.",
      },
      // Usa a palavra limpa no sentido de limpeza, longe das duas primeiras linhas.
      {
        answer:
          "Decisão: pilar pintado do chão ao teto com uma cor por andar.\nEfeito: o motorista acha o andar pela cor.\nCusto: a parte de baixo suja com pneu e alguém precisa manter limpa toda semana.\nFalha quando: o daltônico confunde o verde com o vermelho.",
      },
      {
        answer:
          "1) Decisao: letras do tamanho do pilar\n2) Efeito: leitura em movimento\n3) Custo: nenhum espaço para outras informações\n4) Falha quando: o carro para atrás do pilar",
      },
    ],
    reject: [
      {
        why: "a decisão não aponta nada que esteja na peça",
        answer:
          "Decisão: a decisão que tomaram ali é boa mesmo.\nEfeito: o efeito é que fica muito bom de ver.\nCusto: o custo é que custa um pouco mais caro.\nFalha quando: falha quando não funciona direito.",
      },
      {
        why: "gosto no lugar da decisão e do efeito",
        answer:
          "Decisão: deixar o pilar estiloso e agradável.\nEfeito: as pessoas acham bacana e sofisticado.\nCusto: talvez alguém não goste do estilo.\nFalha quando: sai de moda daqui a uns anos.",
      },
      {
        why: "o efeito não diz o que muda para a pessoa",
        swap: [
          [
            "Efeito: na volta, a pessoa reconhece o andar do carro antes de ler qualquer letra.",
            "Efeito: chama atenção",
          ],
        ],
      },
      {
        why: "falta o custo",
        swap: [
          [
            "Custo: a cor fica presa a essa função, e nenhum outro aviso do andar pode usar a mesma.",
            "Custo: nenhum",
          ],
        ],
      },
      {
        why: "falta a situação de falha",
        swap: [
          [
            "Falha quando: dois andares têm tons próximos ou a pessoa não distingue vermelho de verde; aí só as letras salvam.",
            "Falha quando:",
          ],
        ],
      },
    ],
  },
  "de-memorando-a-cartaz": {
    accept: [
      // Fundo escuro com letra clara.
      {
        swap: [
          ["--cor-do-fundo: #facc15", "--cor-do-fundo: #7f1d1d"],
          ["--cor-da-letra: #1c1917", "--cor-da-letra: #fff7ed"],
        ],
      },
      // A cor no `main`, cobrindo a tela inteira.
      {
        swap: [
          ["--cor-do-fundo: #facc15", "--cor-do-fundo: #ffffff"],
          [
            "  padding: 1rem 4vw;\n",
            "  min-height: 100vh;\n  padding: 1rem 4vw;\n  background: #fb923c;\n",
          ],
        ],
      },
      // Tudo em maiúsculas, com letra um pouco menor para caber.
      {
        swap: [
          ["--letra-do-titulo: 11.5vw", "--letra-do-titulo: 9.5vw"],
          ["--letra-da-data: 9vw", "--letra-da-data: 6vw"],
          ["  white-space: nowrap;", "  text-transform: uppercase;\n  white-space: nowrap;"],
        ],
      },
      { swap: [["--cor-do-fundo: #facc15", "--cor-do-fundo: linear-gradient(#facc15, #fb923c)"]] },
    ],
    reject: [
      {
        why: "o título ocupa pouco da largura",
        swap: [
          ["--letra-do-titulo: 11.5vw", "--letra-do-titulo: 8vw"],
          ["--letra-da-data: 9vw", "--letra-da-data: 6vw"],
        ],
      },
      {
        why: "o título em pixels só acerta em uma das larguras",
        swap: [["--letra-do-titulo: 11.5vw", "--letra-do-titulo: 115px"]],
      },
      {
        why: "o título vaza da tela",
        swap: [["--letra-do-titulo: 11.5vw", "--letra-do-titulo: 16vw"]],
      },
      {
        why: "o título quebrou em duas linhas",
        swap: [["  white-space: nowrap;", "  max-width: 60vw;"]],
      },
      {
        why: "a data tem menos da metade do título",
        swap: [["--letra-da-data: 9vw", "--letra-da-data: 5vw"]],
      },
      {
        why: "a data empata com o título",
        swap: [["--letra-da-data: 9vw", "--letra-da-data: 11.5vw"]],
      },
      {
        why: "a nota cresceu demais",
        swap: [["--letra-da-nota: 18px", "--letra-da-nota: 21px"]],
      },
      {
        why: "a nota ficou pequena demais",
        swap: [["--letra-da-nota: 18px", "--letra-da-nota: 13px"]],
      },
      {
        why: "o fundo é quase branco",
        swap: [["--cor-do-fundo: #facc15", "--cor-do-fundo: #fefefe"]],
      },
      {
        why: "um creme ainda não é cor forte",
        swap: [["--cor-do-fundo: #facc15", "--cor-do-fundo: #fef3c7"]],
      },
      {
        why: "a cor não cobre a tela inteira",
        swap: [
          ["--cor-do-fundo: #facc15", "--cor-do-fundo: #ffffff"],
          ["  padding: 1rem 4vw;\n", "  padding: 1rem 4vw;\n  background: #facc15;\n"],
        ],
      },
      {
        why: "a letra some no fundo",
        swap: [["--cor-da-letra: #1c1917", "--cor-da-letra: #ffffff"]],
      },
    ],
  },
  "tres-fontes-uma-pagina": {
    accept: [
      // A largura em pixels, o número em `vw` puro e outra paleta.
      {
        swap: [
          ["--largura-da-nota: 32ch", "--largura-da-nota: 300px"],
          ["--letra-do-numero: clamp(140px, 44vw, 280px)", "--letra-do-numero: 40vw"],
          ["--cor-da-letra: #1c1917", "--cor-da-letra: #f8fafc"],
          ["--cor-do-numero: #a31515", "--cor-do-numero: #fde047"],
          ["--cor-do-fundo: #eceadf", "--cor-do-fundo: #14213d"],
        ],
      },
      {
        swap: [
          ["--alinhamento-da-nota: left", "--alinhamento-da-nota: start"],
          ["--alinhamento-das-horas: right", "--alinhamento-das-horas: end"],
          ["--letra-do-numero: clamp(140px, 44vw, 280px)", "--letra-do-numero: 90px"],
        ],
      },
      // Letra capitular e a nota em duas colunas, como no jornal.
      {
        swap: [
          [
            "/* do jornal */\n",
            ".nota::first-letter {\n  float: left;\n  padding-right: 4px;\n  font-size: 3.2em;\n  line-height: 0.8;\n}\n",
          ],
        ],
      },
      {
        swap: [
          ["--largura-da-nota: 32ch", "--largura-da-nota: 40rem"],
          ["/* do jornal */\n", ".nota {\n  columns: 2;\n  column-gap: 2rem;\n}\n"],
        ],
      },
    ],
    reject: [
      {
        why: "o número tem menos de 5 vezes a nota",
        swap: [["--letra-do-numero: clamp(140px, 44vw, 280px)", "--letra-do-numero: 80px"]],
      },
      {
        why: "o número invade a tabela",
        swap: [["  line-height: 0.9;\n", "  line-height: 0.2;\n"]],
      },
      {
        why: "a tabela subiu por cima do número",
        swap: [["  margin: 0 0 2rem;\n", "  margin: 0 0 -5rem;\n"]],
      },
      {
        why: "as horas não estão à direita",
        swap: [["--alinhamento-das-horas: right", "--alinhamento-das-horas: left"]],
      },
      { why: "os algarismos têm larguras diferentes", swap: [[TABULARES, ""]] },
      {
        why: "a nota ficou larga",
        swap: [["--largura-da-nota: 32ch", "--largura-da-nota: 60ch"]],
      },
      {
        why: "a nota ficou estreita demais",
        swap: [["--largura-da-nota: 32ch", "--largura-da-nota: 18ch"]],
      },
      {
        why: "a entrelinha é menor que 1,4",
        swap: [["--entrelinha-da-nota: 1.5", "--entrelinha-da-nota: 1.3"]],
      },
      {
        why: "a nota continua centralizada",
        swap: [["--alinhamento-da-nota: left", "--alinhamento-da-nota: center"]],
      },
      {
        why: "sobrou um degradê",
        swap: [
          [
            "/* do cartaz */\n",
            "body {\n  background-image: linear-gradient(#eceadf, #ffffff);\n}\n",
          ],
        ],
      },
      {
        why: "sobrou uma sombra",
        swap: [["/* do cartaz */\n", ".horario {\n  box-shadow: 0 1px 2px #00000033;\n}\n"]],
      },
      {
        why: "o número ficou claro demais",
        swap: [["--cor-do-numero: #a31515", "--cor-do-numero: #f59e0b"]],
      },
      {
        why: "a letra continua branca, agora no fundo claro",
        swap: [["--cor-da-letra: #1c1917", "--cor-da-letra: #ffffff"]],
      },
      {
        why: "o número não cabe em 320 pixels",
        swap: [["--letra-do-numero: clamp(140px, 44vw, 280px)", "--letra-do-numero: 260px"]],
      },
    ],
  },
};
