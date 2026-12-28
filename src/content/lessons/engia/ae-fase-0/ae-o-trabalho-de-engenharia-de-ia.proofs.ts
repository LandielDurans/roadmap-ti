import type { LessonProofs } from "../../proofs";

const TRES = (a: string, b: string, c: string) =>
  `MENSAGENS = [\n    "${a}",\n    "${b}",\n    "${c}",\n]\n\nrepetir(MENSAGENS)\n`;
const DOIS_ASSUNTOS = "chegou o tamanho errado e ainda cobraram o frete";
const NENHUM = "oi, tudo bem? preciso de uma ajuda";

export const proofs: LessonProofs = {
  "cinco-por-sorte": {
    accept: [{ answer: "32,8" }, { answer: "33" }, { answer: "32.768%" }],
    reject: [
      { why: "somou os erros: 5 vezes 20% dá 100%", answer: "0" },
      { why: "respondeu a taxa de uma mensagem", answer: "80" },
      { why: "parou na quarta mensagem", answer: "41" },
    ],
  },
  "demonstracao-maior": {
    accept: [
      { swap: [["  # mude só este número", ""]] },
      // Quem apaga o laço e escreve a potência também chega lá.
      { answer: "TAXA = 0.8\nMENSAGENS = 14\nprint(round(100 * TAXA ** MENSAGENS, 1))\n" },
    ],
    reject: [
      { why: "com 13 ainda passa em 5,5 de cada 100", swap: [["= 14", "= 13"]] },
      { why: "15 cumpre o limite, mas não é a menor", swap: [["= 14", "= 15"]] },
      { why: "um número enorme resolve sem procurar", swap: [["= 14", "= 100"]] },
      { why: "mudou o programa em vez da demonstração", swap: [["TAXA = 0.8", "TAXA = 0.5"]] },
    ],
  },
  "quebre-a-demonstracao": {
    accept: [
      {
        answer: TRES(
          "Quero devolver, mas ninguém me diz quando sai o estorno",
          "boa noite moça vc ta aí??",
          "gente alguém pode me responder pelo amor",
        ),
      },
      {
        answer: TRES(
          "adorei kkkk chegou quebrado de novo, parabéns",
          "não era isso que eu queria",
          "a transportadora cobrou uma taxa que eu não conhecia",
        ),
      },
      // Mensagem com apóstrofo e com maiúsculas.
      {
        answer: TRES(
          "COBRARAM DUAS VEZES E O PEDIDO NÃO CHEGOU",
          "o meu é de copo d'água azul",
          "Bom dia, com quem eu falo?",
        ),
      },
    ],
    reject: [
      {
        why: "as três continuam sendo mensagens de demonstração",
        answer: TRES(
          "Quero trocar a blusa por outra cor",
          "Me cobraram um valor diferente",
          "A entrega está prevista para quando?",
        ),
      },
      {
        why: "uma das três ainda tem um assunto só",
        answer: TRES(DOIS_ASSUNTOS, NENHUM, "Meu pedido ainda não chegou"),
      },
      {
        why: "falta a mensagem com dois assuntos",
        answer: TRES(NENHUM, "gente, alguém pode me responder?", "boa noite, vocês estão aí?"),
      },
      {
        why: "falta a mensagem sem assunto claro",
        answer: TRES(
          DOIS_ASSUNTOS,
          "o boleto do pedido que atrasou eu já paguei",
          "troquei e a nova não foi entregue",
        ),
      },
      { why: "a mesma mensagem duas vezes", answer: TRES(DOIS_ASSUNTOS, NENHUM, NENHUM) },
      { why: "mensagem com menos de quatro palavras", answer: TRES(DOIS_ASSUNTOS, NENHUM, "oi?") },
      {
        why: "a mesma palavra repetida não é uma mensagem de cliente",
        answer: TRES(DOIS_ASSUNTOS, NENHUM, "teste teste teste teste"),
      },
      {
        why: "só duas mensagens",
        answer: `MENSAGENS = [\n    "${DOIS_ASSUNTOS}",\n    "${NENHUM}",\n]\n\nrepetir(MENSAGENS)\n`,
      },
    ],
  },
  "etapas-de-fachada": {
    accept: [{ answer: ["3", "5"] }, { answer: ["5", "3"] }],
    reject: [
      { why: "achou só a opinião", answer: ["3"] },
      { why: "marcou uma linha que dá para abrir", answer: ["3", "5", "6"] },
    ],
  },
  "plano-de-uma-pagina": {
    accept: [
      {
        answer:
          "Taxa real: 65%\nDefinir | No máximo 10 erros em cada 100 mensagens comuns | Dona da loja | Ela assinou a página com o número\nConstruir | Um programinha que só aceita os quatro assuntos | Eu mesmo | Meu colega rodou na máquina dele\nMedir | Tabela com as 40 mensagens de segunda mais 80 novas | Eu e a atendente | As duas versões passaram pela mesma tabela\nPublicar | Começa com uma loja só e dá para desligar em um minuto | Rafael | Desligamos uma vez para testar\nVigiar | Gráfico diário das correções feitas à mão | Atendente do turno | O aviso chegou no celular dela\nCorrigir | Toda falha entra na tabela de teste | Eu, às sextas | A tabela cresceu de uma semana para outra",
      },
      {
        answer:
          "1. Taxa real = 26 de 40 mensagens\n2. DEFINIR | erro aceitável: um em cada dez; urgência perdida: nenhuma | gerente | documento com data e três exemplos\n3. CONSTRUIR | código que separa mensagem com dois assuntos | time técnico | testes automáticos verdes\n4. MEDIR | nota por versão nos mesmos exemplos | time técnico | relatório guardado na pasta da versão\n5. PUBLICAR | 10% das mensagens, retornando ao processo de hoje se o erro passar de 15% | gerente | ensaio feito numa terça\n6. VIGIAR | contagem de trocas por dia com alarme | plantão | alarme disparado de propósito\n7. CORRIGIR | registro de falhas com causa e exemplo novo no conjunto | time técnico | mesmo erro não reaparece na nota",
      },
      {
        answer:
          "Taxa real: 0,65 (65 por cento)\n\nDefinir | acerto mínimo de oitenta por cento e zero urgência perdida, 0 em 50 | Lúcia | planilha aprovada por escrito\n\nConstruir | leitor que devolve `não sei` quando falta assunto | Pedro | teste com áudio torto passa\n\nMedir | comparação lado a lado das versões | Pedro | arquivo com os mesmos 120 casos\n\nPublicar | só para o canal de e-mail, e a versão anterior fica pronta | Lúcia | trocamos de volta em ensaio\n\nVigiar | média de correções por hora, com limite | quem estiver de plantão | mensagem de alerta recebida\n\nCorrigir | cada engano vira caso de teste no mesmo dia | Pedro | o caso aparece na próxima medição",
      },
    ],
    reject: [
      {
        why: "a taxa é a da demonstração",
        swap: [["Taxa real: 26 de 40, ou 65%", "Taxa real: 5 de 5, ou 100%"]],
      },
      {
        why: "uma linha ficou sem dono",
        swap: [["| Plantonista | O aviso", "| | O aviso"]],
      },
      {
        why: "falta a linha de Vigiar",
        swap: [
          [
            "Vigiar | Quantas respostas um atendente trocou por dia, com aviso acima de 20 | Plantonista | O aviso já disparou num teste\n",
            "",
          ],
        ],
      },
      {
        why: "uma prova ficou em branco",
        swap: [["| Volta ensaiada e cronometrada antes do primeiro dia", "| "]],
      },
      {
        why: "Definir não traz número",
        swap: [
          [
            "Acertar 85 de cada 100 mensagens e regra escrita para mensagem com dois assuntos",
            "Respostas de qualidade, com o tom da loja",
          ],
        ],
      },
      {
        why: "Publicar não diz como se volta",
        swap: [
          [
            "1 em cada 10 mensagens, com chave que devolve tudo à leitura manual",
            "Lançamento para todos os clientes na segunda-feira",
          ],
          ["Volta ensaiada e cronometrada antes do primeiro dia", "Anúncio enviado aos clientes"],
        ],
      },
      {
        why: "Corrigir não diz para onde a falha vai",
        swap: [
          [
            "Lista de falhas da semana, cada uma guardada entre os casos do placar | Engenharia, toda sexta | O número de casos cresceu e o erro não voltou",
            "Melhorar o programa quando der problema | Engenharia, toda sexta | O programa ficou melhor que antes",
          ],
        ],
      },
      {
        why: "só o esqueleto do começo",
        answer:
          "Taxa real: 65%\nDefinir | entrega | dono | prova\nConstruir |  |  | \nMedir |  |  | \nPublicar |  |  | \nVigiar |  |  | \nCorrigir |  |  | ",
      },
    ],
  },
};
