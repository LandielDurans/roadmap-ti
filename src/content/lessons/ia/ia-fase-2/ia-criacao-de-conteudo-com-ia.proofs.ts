import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "qual-e-tese": {
    accept: [{ answer: ["6", "2", "4"] }],
    reject: [
      { why: "marca a frase com que todos concordam", answer: ["1", "2", "4", "6"] },
      { why: "não reconhece a posição sobre o metrônomo", answer: ["2", "4"] },
      { why: "trata frase neutra como tese", answer: ["2", "3", "6"] },
    ],
  },
  "o-destino-de-cada-frase": {
    accept: [
      {
        swap: [
          ['4: "opiniao"', '4: "Opinião"'],
          ['3: "fonte"', '3: " Fonte "'],
        ],
      },
      {
        swap: [
          ['    2: "cortar",\n', ""],
          ['    6: "autor",\n', '    6: "autor",\n    2: "CORTAR",\n'],
        ],
      },
    ],
    reject: [
      { why: "mantém o link que não abre", swap: [['2: "cortar"', '2: "fonte"']] },
      { why: "aceita a página que fala de outra coisa", swap: [['5: "cortar"', '5: "fonte"']] },
      { why: "vende opinião como medida", swap: [['4: "opiniao"', '4: "autor"']] },
      { why: "usa o estudo sem dizer de onde veio", swap: [['3: "fonte"', '3: "autor"']] },
      { why: "corta o que ele pode provar", swap: [['1: "autor"', '1: "cortar"']] },
      { why: "deixa uma frase sem destino", swap: [['6: "autor"', '6: ""']] },
    ],
  },
  "que-frase-sai": {
    accept: [{ answer: ["7", "4", "1"] }],
    reject: [
      { why: "corta o dado do primeiro ano", answer: ["1", "4", "5", "7"] },
      { why: "deixa a lição de moral", answer: ["1", "4"] },
      { why: "deixa a pilha de adjetivos", answer: ["1", "7"] },
    ],
  },
  "traga-para-a-sua-voz": {
    accept: [
      {
        answer: `paragrafo = "São 14 na turma. Cabe todo mundo na garagem, apertado. Dura 8 semanas, uma aula por semana, e a gente começa pelo refrão. Traga a palheta grossa!"
mostrar(paragrafo)
`,
      },
      {
        answer: `paragrafo = """Oito semanas, catorze pessoas, um refrão por vez.
Ficou feio? Fica mesmo.
Depois da quarta aula o dedo para de doer e a música começa a aparecer."""
mostrar(paragrafo)
`,
      },
    ],
    reject: [
      {
        why: "só corta o texto em pedaços e mantém as palavras vazias",
        answer: `paragrafo = "Aprender violão é uma jornada. São oito semanas. A turma tem 14 pessoas. Cada aluno descobre o seu potencial e vive momentos únicos com a música."\nmostrar(paragrafo)\n`,
      },
      {
        why: "perde o tamanho da turma",
        swap: [["A turma tem 14 pessoas.", "A turma é pequena e boa."]],
      },
      {
        why: "perde a duração",
        swap: [
          ["São oito semanas. ", ""],
          ["Na oitava semana você", "No fim você"],
        ],
      },
      {
        why: "uma frase longa entre as curtas",
        swap: [
          [
            "O dedo dói. Na oitava semana você",
            "O dedo dói e na oitava semana, depois de muito refrão repetido, você",
          ],
        ],
      },
      {
        why: "vira etiqueta",
        answer: 'paragrafo = "Turma de 14. Oito semanas. Venha."\nmostrar(paragrafo)\n',
      },
      {
        why: "frases médias demais para a voz dele",
        answer: `paragrafo = "A turma de 14 pessoas se encontra uma vez por semana na garagem da minha casa. O curso dura oito semanas e começa sempre pelo refrão de uma música conhecida. Quem termina consegue tocar uma música do começo ao fim sem olhar para a mão."\nmostrar(paragrafo)\n`,
      },
    ],
  },
  "quantos-acusados-sao-inocentes": {
    accept: [{ answer: "50" }, { answer: "50%" }],
    reject: [
      { why: "repete a taxa de erro", answer: "10" },
      { why: "divide pelos alunos, e não pelos acusados", answer: "9" },
      { why: "conta redações em vez de porcentagem", answer: "18" },
    ],
  },
  "o-esqueleto-do-seu-texto": {
    accept: [
      {
        answer: `Tese: Planilha compartilhada atrapalha equipe pequena, porque todo mundo mexe e ninguém confere.
Quem discorda diz: sem ela, cada um guarda a sua versão e a confusão é maior.
O que eu vi: na nossa loja, três pessoas mudaram o mesmo preço no mesmo dia.
Aviso: usei o Claude para revisar a ortografia, só isso.`,
      },
      {
        answer: `- Tese: criança pequena aprende mais matemática na cozinha do que no caderno, já que ali o erro tem gosto.
- Quem discorda diz: na escola a prova é no caderno, e cozinha não cai na prova.
- O que eu vi: meu filho entendeu metade e um quarto numa receita de bolo, depois de duas semanas travado.
- Aviso: a inteligência artificial não escreveu nada aqui, só apontou repetições.`,
      },
      {
        answer: `tese: vale mais consertar a bicicleta velha que comprar outra, pois a nova quebra igual e custa mais

quem discorda diz: peça antiga some do mercado
e o tempo do conserto também é dinheiro

o que eu vi:
troquei a corrente 1 vez em 4 anos

aviso: uma IA sugeriu a ordem; eu escrevi`,
      },
      {
        answer: `Tese: adulto deve tocar uma música antes de ler partitura, porque quem começa pela folha desiste.
Quem discorda diz: partitura é a base.
O que eu vi: em 2 turmas, só ficou quem começou pela música.
Aviso: a IA revisou o texto.`,
      },
      {
        answer: `Tese: adulto deve tocar uma música antes de ler partitura, porque quem começa pela folha desiste.
Quem discorda diz: sem ler partitura, o aluno depende sempre do professor.
O que eu vi: dos alunos da garagem, dezoito ficaram até o fim.
Aviso: a IA revisou o texto.`,
      },
      {
        answer: `Tese: adulto deve tocar uma música antes de ler partitura, porque quem começa pela folha desiste.
Quem discorda diz: sem ler partitura, o aluno depende sempre do professor.
O que eu vi: em 2 turmas, só ficou quem começou pela música.
Aviso: a IA verificou a ortografia.`,
      },
    ],
    reject: [
      {
        why: "tese com que ninguém discorda, com palavra pronta",
        answer: `Tese: Organização é essencial, porque ajuda as pessoas.
Quem discorda diz: há quem prefira trabalhar sem planejar nada.
O que eu vi: em 3 projetos a organização ajudou.
Aviso: a IA revisou o texto.`,
      },
      {
        why: "não acha objeção nenhuma",
        answer: `Tese: Planilha compartilhada atrapalha equipe pequena, porque ninguém confere.
Quem discorda diz: ninguém.
O que eu vi: três pessoas mudaram o mesmo preço no mesmo dia.
Aviso: a IA revisou o texto.`,
      },
      {
        why: "caso sem número nem cena",
        answer: `Tese: Planilha compartilhada atrapalha equipe pequena, porque ninguém confere.
Quem discorda diz: sem ela, cada pessoa guarda a sua própria versão.
O que eu vi: muita confusão no trabalho com os preços.
Aviso: a IA revisou o texto.`,
      },
      {
        why: "aviso que não diz o que a IA fez",
        answer: `Tese: Planilha compartilhada atrapalha equipe pequena, porque ninguém confere.
Quem discorda diz: sem ela, cada pessoa guarda a sua própria versão.
O que eu vi: três pessoas mudaram o mesmo preço no mesmo dia.
Aviso: este conteúdo pode conter elementos de IA.`,
      },
      {
        why: "a frase que a aula dá como mau exemplo",
        answer: `Tese: Planilha compartilhada atrapalha equipe pequena, porque ninguém confere.
Quem discorda diz: sem ela, cada pessoa guarda a sua própria versão.
O que eu vi: três pessoas mudaram o mesmo preço no mesmo dia.
Aviso: este conteúdo pode conter elementos gerados por IA.`,
      },
      {
        why: "diz que ninguém discorda, em três palavras",
        answer: `Tese: Planilha compartilhada atrapalha equipe pequena, porque ninguém confere.
Quem discorda diz: ninguém discorda disso.
O que eu vi: três pessoas mudaram o mesmo preço no mesmo dia.
Aviso: a IA revisou a ortografia.`,
      },
      {
        why: "posição sem motivo",
        answer: `Tese: Planilha compartilhada atrapalha equipe pequena.
Quem discorda diz: sem ela, cada pessoa guarda a sua própria versão.
O que eu vi: três pessoas mudaram o mesmo preço no mesmo dia.
Aviso: a IA revisou o texto.`,
      },
    ],
  },
};
