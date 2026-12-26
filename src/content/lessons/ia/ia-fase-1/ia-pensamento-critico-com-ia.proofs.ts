import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "construa-o-contraexemplo": {
    accept: [
      {
        swap: [
          ["[4, 4, 4, 4, 60]", "[5, 5, 5, 30, 30]"],
          ["[6, 6, 6, 6, 10]", "[6, 6, 6, 10, 10]"],
        ],
      },
    ],
    reject: [
      { why: "a média sobe", swap: [["[4, 4, 4, 4, 60]", "[4, 4, 4, 4, 10]"]] },
      { why: "a média fica igual", swap: [["[4, 4, 4, 4, 60]", "[4, 4, 4, 4, 18]"]] },
      { why: "só dois clientes esperam mais", swap: [["[6, 6, 6, 6, 10]", "[6, 6, 4, 4, 10]"]] },
      {
        why: "são quatro clientes",
        swap: [
          ["[4, 4, 4, 4, 60]", "[4, 4, 4, 60]"],
          ["[6, 6, 6, 6, 10]", "[6, 6, 6, 10]"],
        ],
      },
      { why: "alguém espera zero minuto", swap: [["[6, 6, 6, 6, 10]", "[6, 6, 6, 6, 0]"]] },
    ],
  },
  "registro-de-decisao": {
    accept: [
      {
        answer: `Pergunta: trocar o celular agora ou esperar o fim do ano?
Posição inicial: trocar já, 70 por cento de confiança.
Fato: a parcela do atual acaba em março. Está na fatura do cartão.
Inferência: o preço cai em novembro, porque caiu nos dois últimos anos.
Premissa: a promoção deste ano ser parecida com a dos outros.
O que mudou: esfriei. Eu nem lembrava da parcela aberta.
Decisão: esperar.
Rever em fim de abril. Se a bateria não durar uma tarde, troco antes.`,
      },
      {
        answer: `1. Pergunta: fazer a prova deste ano x estudar mais um e fazer a próxima
2. Posição inicial (cinquenta e cinco por cento): fazer a deste ano
3. Fato: a inscrição fecha no dia 20, está no edital
4. Inferência da IA: seis meses bastam para a matéria toda
5. Premissa que derruba: eu conseguir estudar três horas por dia
6. O que mudou: nada na escolha, mas agora sei do que ela depende
7. Decisão: me inscrever e testar a rotina
8. Rever: daqui a quatro semanas. Mudaria tudo não ter chegado a dez horas por semana.`,
      },
      {
        answer: `PERGUNTA: aceitar o turno da noite ou continuar de manhã?
POSIÇÃO INICIAL: continuar de manhã. Confiança de 80%.
FATOS: o adicional é de 20 por cento; li no meu contrato e liguei no RH para confirmar.
INFERÊNCIAS: dormir de dia prejudica menos do que parece, disse a resposta.
PREMISSA: minha rua ser silenciosa à tarde. Não é.
O QUE MUDOU: a confiança subiu para 95%.
DECISÃO: recusar por enquanto.
REVER EM: julho, quando a obra do vizinho acabar. Caso a rua fique quieta, faço um teste.`,
      },
      {
        answer: `Pergunta: ir de ônibus ou de carona para o curso?
Posição inicial: carona, uns 65%.
Fato (1): o ônibus passa a cada 20 minutos, disse a IA; conferi no site da empresa.
Inferência: a carona economiza meia hora por dia, logo sobra tempo para estudar.
Premissa: a pessoa da carona sair sempre no mesmo horário.
O que mudou: a confiança caiu para 40%.
Decisão: ônibus na ida, carona na volta.
Rever em duas semanas, se eu chegar atrasada mais de duas vezes.`,
      },
    ],
    reject: [
      {
        why: "a fonte do fato é a IA, e a inferência fica em branco",
        answer: `Pergunta: contratar o entregador ou entrar no aplicativo?
Posição inicial: contratar, 80%.
Fato: o entregador sai mais barato, segundo a IA.
Inferência: nenhuma.
Premissa: não encontrei nenhuma premissa.
O que mudou: nada, eu já sabia.
Decisão: contratar o entregador amanhã cedo.
Rever em 30 de abril, se der tempo e se alguém lembrar deste papel aqui.`,
      },
      {
        why: "pergunta que já traz a resposta, fato sem fonte e revisão sem data",
        answer: `Pergunta: a minha ideia de contratar é uma boa ideia ou não?
Posição inicial: tenho certeza de que é.
Fato: todo mundo sabe que aplicativo é caro demais para café pequeno.
Inferência: portanto o entregador é melhor em qualquer situação.
Premissa: que o entregador seja mesmo melhor que o aplicativo.
O que mudou: fiquei mais seguro ainda.
Decisão: contratar já.
Rever em algum momento, quando sobrar tempo.`,
      },
      {
        why: "a pergunta não traz as opções",
        swap: [
          [
            "contratar um entregador, entrar no aplicativo ou não entregar à noite?",
            "contratar um entregador é uma boa ideia?",
          ],
        ],
      },
      { why: "a posição não traz a confiança", swap: [["com 80% de confiança, ", ""]] },
      { why: "a fonte do fato é a IA", swap: [["segundo a planilha do caixa", "segundo a IA"]] },
      {
        why: "falta a premissa",
        swap: [
          [
            `Premissa que derruba tudo: sair pelo menos 15 pedidos por noite, o ponto em que os dois custos empatam.
`,
            "",
          ],
        ],
      },
      {
        why: "não compara com a posição inicial",
        swap: [
          [
            `O que mudou: minha confiança no entregador caiu para 20%. Eu não tinha feito a conta por noite.
`,
            "",
          ],
        ],
      },
      {
        why: "falta a decisão",
        swap: [
          [
            `Decisão: testar o aplicativo por um mês, sem contratar ninguém.
`,
            "",
          ],
        ],
      },
      { why: "não diz quando rever", swap: [["30 de abril", "breve"]] },
      {
        why: "não diz o que faria mudar de ideia",
        swap: [
          [
            " Se passar de 15 pedidos por noite em três semanas seguidas, volto a pensar no entregador.",
            "",
          ],
        ],
      },
      {
        why: "passa de 2.500 caracteres",
        swap: [["São 10 por noite.", `São 10 por noite.${" São 10 por noite.".repeat(130)}`]],
      },
    ],
  },
};
