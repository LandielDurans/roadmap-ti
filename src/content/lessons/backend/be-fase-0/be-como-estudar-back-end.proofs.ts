import type { LessonProofs } from "../../proofs";

const CONDICAO = "if (pedido.quantidade() < 1 || pedido.quantidade() > 20) return RECUSADO;";
const PRECO = "int preco = precoNoCardapio(pedido.prato());";

export const proofs: LessonProofs = {
  "o-preco-que-veio-do-celular": {
    accept: [
      {
        swap: [
          [CONDICAO, "if (!(pedido.quantidade() >= 1 && pedido.quantidade() <= 20)) return -1;"],
        ],
      },
      {
        swap: [
          [PRECO, "String prato = pedido.prato();\n    int preco = precoNoCardapio(prato);"],
          [CONDICAO, "int q = pedido.quantidade();\n    if (q <= 0 || q >= 21) return RECUSADO;"],
        ],
      },
    ],
    reject: [
      {
        why: "o preço continua vindo da mensagem",
        swap: [[PRECO, "int preco = pedido.precoEmCentavos();"]],
      },
      { why: "o preço virou um número fixo", swap: [[PRECO, "int preco = 2200;"]] },
      {
        why: "a quantidade não é conferida",
        swap: [[CONDICAO, "if (false) return RECUSADO;"]],
      },
      {
        why: "só o limite de baixo é conferido",
        swap: [[CONDICAO, "if (pedido.quantidade() < 1) return RECUSADO;"]],
      },
      {
        why: "zero passa",
        swap: [
          [CONDICAO, "if (pedido.quantidade() < 0 || pedido.quantidade() > 20) return RECUSADO;"],
        ],
      },
      {
        why: "20 é recusado",
        swap: [
          [CONDICAO, "if (pedido.quantidade() < 1 || pedido.quantidade() >= 20) return RECUSADO;"],
        ],
      },
      {
        why: "a condição usa e no lugar de ou, e nunca acontece",
        swap: [
          [CONDICAO, "if (pedido.quantidade() < 1 && pedido.quantidade() > 20) return RECUSADO;"],
        ],
      },
    ],
  },
  "o-compilador-recusou": {
    accept: [
      { swap: [["int quantidade", "Integer quantidade"]] },
      {
        swap: [
          ["String resumo(String cliente, int quantidade)", "String resumo(String c, int q)"],
          ["return cliente", "return c"],
          ["quantidade * preco", "q * preco"],
        ],
      },
    ],
    reject: [
      {
        why: "a frase não muda com o pedido",
        answer:
          'String resumo(String cliente, int quantidade) {\n    return "Bia deve 22000 centavos";\n}\n',
      },
      {
        why: "a quantidade vem antes do cliente",
        swap: [["String cliente, int quantidade", "int quantidade, String cliente"]],
      },
    ],
  },
  "desenhe-um-pedido-seu": {
    accept: [
      {
        answer:
          "Ação: apertar play num episódio\nCliente: manda o código do episódio e quem está logado\nRegra: verifica se a assinatura está em dia e quantas telas já estão abertas\nBanco: grava em que minuto eu parei\nExterno: a empresa de cobrança do cartão\nResposta: o endereço do vídeo e o minuto certo\nFalha 1: cobrança fora do ar -> continuo assistindo, a conferência fica para depois\nFalha 2: banco lento → o vídeo abre do começo\nFalha 3: internet do metrô cai => a imagem congela e volta sozinha",
      },
      {
        answer:
          "- Ação: chamar um carro\n- Cliente: envia onde estou e para onde vou\n- Regra: calcula o valor da corrida pela rota do servidor e recusa se eu tiver dívida\n- Banco: corrida, motorista, valor combinado\n- Externo: serviço de mapas\n- Resposta: nome do motorista e placa\n- Falha 1: mapas não responde -> aviso de que o preço é uma estimativa\n- Falha 2: nenhum motorista aceita -> tela oferece tentar de novo ou agendar\n- Falha 3: pagamento recusado -> pede outro cartão antes de chamar",
      },
      {
        answer:
          "1. Acao: tocar em Comprar ingresso\n2. Cliente: envia sessão, assento e o cartão\n3. Regra: só vende se a poltrona ainda estiver livre, e o preço sai da tabela do cinema\n4. Banco: assento marcado como vendido, com o número da compra\n5. Externo: operadora do cartão\n6. Resposta: ingresso com um código para mostrar na porta\n7. Falha 1: duas pessoas pegam a mesma poltrona -> a segunda recebe um aviso e escolhe outra\n8. Falha 2: a operadora demora demais -> a poltrona fica reservada por alguns minutos\n9. Falha 3: o e-mail do ingresso não sai -> o código continua no aplicativo",
      },
      // Rótulos com mais palavras e respostas em mais de uma linha.
      {
        answer:
          "**Ação:** marcar consulta\nCliente (celular):\n  o médico, o dia e a hora escolhidos\nRegra:\n  confere se o horário ainda está vago\n  e se o plano cobre a consulta\nBanco de dados: a consulta marcada\nExterno: sistema do plano de saúde\nResposta: dia, hora e endereço\nFalha 1: plano fora do ar\n  -> a consulta fica pendente\nFalha 2: outra pessoa pegou o horário -> a lista volta atualizada\nFalha 3: sem internet -> aviso para tentar de novo",
      },
    ],
    reject: [
      {
        why: "falta a terceira falha",
        swap: [
          [
            "\nFalha 3: o serviço que manda o comprovante por e-mail está fora -> nada muda na tela, e o e-mail chega mais tarde",
            "",
          ],
        ],
      },
      {
        why: "a falha 2 não diz o que a pessoa vê",
        swap: [[" -> a transferência aparece como em processamento, com o dinheiro reservado", ""]],
      },
      {
        why: "a falha 1 não diz o que quebrou",
        swap: [["Falha 1: a rede cai depois do envio ->", "Falha 1: ->"]],
      },
      {
        why: "nenhuma decisão do servidor",
        swap: [
          [
            "o servidor confere o meu saldo e o limite do horário, sem usar o saldo que aparece na tela",
            "saldo",
          ],
        ],
      },
      {
        why: "nenhum sistema de fora",
        swap: [["o sistema de pagamentos que liga o meu banco ao banco dela", ""]],
      },
    ],
  },
};
