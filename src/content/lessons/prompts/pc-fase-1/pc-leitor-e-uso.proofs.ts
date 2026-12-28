import type { LessonProofs } from "../../proofs";

const PORTA = "A devolução continua na caixa da entrada.\n";
const OFICINA = "A oficina de sábado será na escola da praça, às 10h.\n";
const LATERAL = "A equipe trabalha no salão dos fundos, com entrada pela lateral.\n";
const DATA = "A biblioteca fecha de 6/4 a 11/4 para a troca do telhado.\n";

export const proofs: LessonProofs = {
  "o-que-cabe-num-olhar": {
    accept: [{ answer: "15" }],
    reject: [
      { why: "dividiu 60 por 6 e esqueceu do ritmo", answer: "10" },
      { why: "usou os 24 segundos como limite", answer: "60" },
    ],
  },
  "tres-lugares": {
    accept: [
      // Outras palavras da tabela, outra ordem no material e a data no fim.
      {
        answer: `PORTA = """
Leitor: quem usa a biblioteca
Uso: cartaz na porta
Tarefa: avisar
Tom: neutro
Formato: lista
Tamanho: até 25 palavras
Não inclua: emoji
<material>
${PORTA}${DATA}</material>
"""

GRUPO = """
Tarefa: avisar
Leitor: pais e mães
Uso: mensagem no grupo
Tom: próximo
Formato: texto corrido
Tamanho: até 40 palavras
Não inclua: emoji
<material>
${DATA}${OFICINA}</material>
"""

EQUIPE = """
Tarefa: avisar
Leitor: colegas da equipe
Uso: email
Tom: neutro
Formato: texto corrido
Tamanho: até 40 palavras
Não inclua: emoji
<material>
${DATA}${LATERAL}</material>
"""

lado_a_lado(PORTA, GRUPO, EQUIPE)
`,
      },
      // A data por extenso e a hora com dois-pontos.
      {
        swap: [
          [`${DATA}${PORTA}`, `${DATA.replace("de 6/4 a 11/4", "de 6 a 11 de abril")}${PORTA}`],
          [
            `${DATA}${OFICINA}`,
            `${DATA.replace("de 6/4 a 11/4", "de 06/04 até 11/04")}${OFICINA.replace("10h", "10:00")}`,
          ],
        ],
      },
      // Com a data mais comprida, a abertura do cartaz cai, e os dois recados ficam.
      {
        swap: [
          [
            `${DATA}${PORTA}`,
            `${DATA.replace("de 6/4 a 11/4", "do dia 6 ao dia 11 de abril")}${PORTA}`,
          ],
          [
            `${DATA}${OFICINA}`,
            `${DATA.replace("de 6/4 a 11/4", "de seis a onze de abril")}${OFICINA.replace("10h", "dez da manhã")}`,
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o recado ficou fora do material",
        swap: [[`${DATA}${PORTA}</material>\n`, `${DATA}</material>\n${PORTA}`]],
      },
      { why: "não diz quem lê o cartaz", swap: [["Leitor: público", "Leitor: ?"]] },
      {
        why: "o do grupo ficou para o público",
        swap: [["Leitor: responsáveis", "Leitor: público"]],
      },
      { why: "o da equipe vai por celular", swap: [["Uso: e-mail", "Uso: celular"]] },
      {
        why: "deixou os quatro fatos no cartaz, e o limite corta o que importa",
        swap: [[`${DATA}${PORTA}`, `${DATA}${LATERAL}${OFICINA}${PORTA}`]],
      },
      {
        why: "mandou aos pais também o recado da equipe",
        swap: [[`${DATA}${OFICINA}`, `${DATA}${LATERAL}${OFICINA}`]],
      },
      { why: "o cartaz perdeu a data", swap: [[`${DATA}${PORTA}`, PORTA]] },
      { why: "a equipe ficou sem saber por onde entra", swap: [[LATERAL, ""]] },
      {
        why: "a data mudou numa das versões",
        swap: [[`${DATA}${OFICINA}`, `${DATA.replace("11/4", "12/4")}${OFICINA}`]],
      },
      {
        why: "apertou o limite e a devolução não coube",
        swap: [["até 25 palavras", "até 15 palavras"]],
      },
    ],
  },
  "no-programa-da-manha": {
    accept: [
      {
        answer:
          'FALA = """\nAtenção, leitores! Do dia seis ao dia onze de abril, a Biblioteca do Largo fica fechada.\nÉ que vamos trocar o telhado, para proteger quase dois mil livros infantis.\nQuem precisa devolver um livro pode usar a caixa da entrada.\nA Secretaria Municipal de Cultura pede um favor: anote os dias.\nSeis a onze de abril.\n"""\n\nouvir(FALA)\n',
      },
      {
        answer:
          'FALA = """Vamos trocar o telhado, e a biblioteca fecha entre 6 e 11 de abril.\n\nEntregue o seu livro na caixa que fica na entrada.\n\nRepetindo: fechada entre 6 e 11 de abril"""\n\nouvir(FALA)\n',
      },
      {
        answer:
          'FALA = """\nA biblioteca não vai abrir de 6 a 11 de abril.\nO telhado vai ser trocado.\nPode deixar o seu livro na caixa da entrada.\nLembre: ela não abre de 6 a 11 de abril.\n"""\n\nouvir(FALA)\n',
      },
    ],
    reject: [
      {
        why: "voltou com um parêntese",
        swap: [["na caixa da entrada", "na caixa da entrada (à direita)"]],
      },
      {
        why: "juntou tudo num fôlego só",
        swap: [
          [
            " de abril. O motivo é a troca do telhado.",
            " de abril, porque o telhado, que é antigo, vai ser trocado.",
          ],
        ],
      },
      { why: "a sigla ficou", swap: [["O motivo é", "Segundo a SMC, o motivo é"]] },
      {
        why: "número exato no ouvido",
        swap: [["Seu livro vence", "São 1.987 livros. O seu vence"]],
      },
      {
        why: "número exato por extenso, que o ouvido também não guarda",
        swap: [["Seu livro vence", "São mil novecentos e oitenta e sete livros. O seu vence"]],
      },
      {
        why: "data com barra",
        swap: [["vai fechar de 6 a 11 de abril", "vai fechar de 6/4 a 11/4"]],
      },
      {
        why: "disse o período uma vez só",
        swap: [["\nVou repetir: a biblioteca fecha de 6 a 11 de abril.", ""]],
      },
      {
        why: "repetiu, mas não no fim",
        swap: [["fecha de 6 a 11 de abril.\n", "fecha de 6 a 11 de abril. Obrigado a todos.\n"]],
      },
      {
        why: "cortou a devolução para encurtar",
        swap: [["Seu livro vence nesses dias? A devolução continua na caixa da entrada.\n", ""]],
      },
      { why: "o motivo sumiu", swap: [[" O motivo é a troca do telhado.", ""]] },
      {
        why: "não disse o mês",
        swap: [
          ["vai fechar de 6 a 11 de abril", "vai fechar de 6 a 11"],
          ["biblioteca fecha de 6 a 11 de abril", "biblioteca fecha de 6 a 11"],
        ],
      },
    ],
  },
  "o-traco-que-faltou": {
    accept: [{ answer: ["Sabe", "tem", "teme", "faz"] }],
    reject: [
      { why: "tem e teme trocados", answer: ["sabe", "teme", "tem", "faz"] },
      { why: "sabe e faz trocados", answer: ["faz", "tem", "teme", "sabe"] },
    ],
  },
  "o-leitor-da-tarde": {
    accept: [
      {
        answer:
          "Escreva para um rapaz que estuda aqui diariamente e já domina as regras da sala. Ele acha que a mudança favorece quem tem conexão boa em casa. Comece o texto tocando nisso e conte que dá para reservar pessoalmente, no balcão. Vai ser lido no telefone, no caminho. O que ele tem de fazer é garantir a vaga e reservar até a véspera, às 18 horas.",
      },
      {
        answer:
          'Leitor: estudante das duas da tarde.\nSabe: tudo sobre a sala, não explique o funcionamento.\nReclama: "agora só estuda quem tem internet boa".\nAbra respondendo a isso: no balcão a reserva sai sem internet.\nLê: no ônibus, tela pequena.\nFaz: agenda a sala até o dia anterior, seis da tarde.',
      },
      {
        answer:
          "O aviso é para quem frequenta a sala de estudo toda tarde.\nEle vai ler no celular e já chega bravo, dizendo que agora precisa de internet.\nLogo na primeira linha, diga que o balcão também marca, sem computador.\nTermine com o que ele deve fazer: marcar até as 18h de um dia antes.",
      },
      {
        answer:
          "Leitor: aluno que está na sala de estudo diariamente e já sabe as regras.\nTeme ficar de fora por não ter internet boa em casa. Na abertura do aviso, responda a esse medo e diga que o balcão aceita reservas.\nLê no celular, no ônibus.\nFaz depois: reserva até 18h da véspera.",
      },
    ],
    reject: [
      {
        why: "não conta que ele já conhece a sala",
        swap: [
          [
            "Quem lê é um estudante que vem à biblioteca todo dia, às 14h. Ele conhece a sala e as regras de uso, então não explique nada disso.",
            "Quem lê é um estudante.",
          ],
        ],
      },
      {
        why: "esconde a reclamação",
        swap: [
          [
            'e já disse: "agora só estuda quem tem internet boa". Responda a isso na primeira frase',
            "e está insatisfeito. Seja gentil na primeira frase",
          ],
          [", sem internet.", "."],
        ],
      },
      {
        why: "não diz onde a resposta à reclamação aparece",
        swap: [
          ["Responda a isso na primeira frase, sem dizer", "Responda a isso sem dizer"],
          ["A regra começa em 4/5.", "A regra vale desde 4/5."],
        ],
      },
      {
        why: "não oferece a saída do balcão",
        swap: [[" O fato que temos: a reserva também é feita no balcão, sem internet.", ""]],
      },
      {
        why: "não diz onde ele lê",
        swap: [["Ele vai ler no celular, dentro do ônibus. ", ""]],
      },
      {
        why: "não dá o prazo",
        swap: [[" até as 18h da véspera", ""]],
      },
      {
        why: "escreveu o aviso no lugar do pedido",
        answer:
          "Atenção! A partir de 4/5, a sala de estudo da biblioteca só abre com reserva. Reserve até as 18h da véspera. Esperamos você!",
      },
    ],
  },
};
