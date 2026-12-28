import type { LessonProofs, ProofAnswer } from "../../proofs";

const textos = (
  t: Partial<Record<"botao" | "erro" | "vazio" | "confirmacao" | "espera", string>>,
) =>
  [
    t.botao ?? "Botão: Renovar empréstimo",
    t.erro ?? "Erro: Faltou um número. A carteirinha tem seis, como 104 552.",
    t.vazio ??
      "Vazio: Você ainda não pegou nenhuma ferramenta. Escolha uma para sábado, e ela aparece aqui.",
    t.confirmacao ??
      "Confirmação: Quer mesmo largar a furadeira? A próxima pessoa fica com ela hoje. [Largar a furadeira] [Continuar com ela]",
    t.espera ?? "Espera: Avisando quem está na fila. Demora uns 20 segundos.",
  ].join("\n");

/** O fluxo da reserva com uma frase a mais na primeira tela, outro resumo ou outro link. */
const instrucao = (texto: string): ProofAnswer => ({
  swap: [["Livre neste sábado. Antes,", `Livre neste sábado. ${texto} Antes,`]],
});
const resumo = (texto: string): ProofAnswer => ({
  swap: [["Furadeira de impacto, sábado, das 9h às 12h. <a", `${texto} <a`]],
});
const link = (texto: string): ProofAnswer => ({ swap: [["Ver endereço no mapa", texto]] });
/** A janela da Iara com outro texto no botão que desiste ou no que fica. */
const sim = (texto: string): ProofAnswer => ({
  swap: [["Cancelar a reserva</button>\n    <", `${texto}</button>\n    <`]],
});
const nao = (texto: string): ProofAnswer => ({ swap: [["Manter minha vez", texto]] });
/** Cada chave é o texto recusado, e o motivo é o mesmo para todos. */
const recusas = (why: string, prova: (texto: string) => ProofAnswer, textos: readonly string[]) =>
  textos.map((texto) => ({ why: `${why}: ${texto}`, ...prova(texto) }));

export const proofs: LessonProofs = {
  "reservar-do-comeco-ao-fim": {
    accept: [
      // Outras palavras da mesma família, links em outro ponto da frase.
      {
        swap: [
          ["Reservar furadeira</button>", "Quero reservar</button>"],
          ["Confira a sua reserva", "Sua reserva, antes de confirmar"],
          ["Confirmar reserva", "Reservar para sábado"],
          ["Furadeira reservada", "Reserva feita: furadeira de impacto"],
          [
            'Antes, leia as <a href="#regras">regras de devolução</a>.',
            '<a href="#regras">Como funciona a devolução</a>',
          ],
        ],
      },
      // `aria-label` completa o nome do link sem mudar o que se vê.
      {
        swap: [
          [
            '<a href="#endereco">Ver endereço no mapa</a>',
            '<a href="#endereco" aria-label="Endereço da biblioteca no mapa">Endereço</a>',
          ],
        ],
      },
      // Ponto de referência no endereço não é instrução por lugar.
      {
        swap: [
          ["com um documento.", "na rua do Poço, 40, ao lado da padaria."],
          ["Ver endereço no mapa", "Mais sobre a retirada"],
        ],
      },
      // A frase que manda tocar cita o nome do botão; o lugar é da biblioteca.
      {
        swap: [
          [
            "Livre neste sábado. Antes,",
            "Livre neste sábado. Toque em Reservar furadeira. Retire na porta azul, no fim da rua. Antes,",
          ],
        ],
      },
      // Cor e lugar dos dados, da campainha e da porta não apontam o botão.
      resumo("Confira os dados acima e clique em Confirmar reserva."),
      resumo("Se os dados acima estão certos, toque no botão Confirmar reserva."),
      {
        swap: [["com um documento.", "ao lado da padaria, e toque a campainha."]],
      },
      { swap: [["com um documento.", "à direita do portão azul, e toque o interfone."]] },
    ],
    reject: [
      {
        why: "o primeiro botão ainda é genérico",
        swap: [["Reservar furadeira</button>", "Continuar agora</button>"]],
      },
      {
        why: "a palavra mudou no título da segunda tela",
        swap: [["Confira a sua reserva", "Confira o seu pedido"]],
      },
      { why: "o botão tem uma palavra só", swap: [["Confirmar reserva", "Reservar"]] },
      {
        why: "a palavra antiga voltou no texto",
        swap: [["Retire no sábado, das", "Agendamento feito. Retire no sábado, das"]],
      },
      {
        why: "a última tela não diz o dia",
        swap: [["Retire no sábado, das 9h às 12h, com um documento.", "Retire com um documento."]],
      },
      {
        why: "um link continua dizendo clique aqui",
        swap: [[">regras de devolução</a>", ">clique aqui agora</a>"]],
      },
      {
        why: "dois links têm o mesmo nome",
        swap: [["Ver endereço no mapa", "Regras de devolução"]],
      },
      {
        why: "o link diz só mapa",
        swap: [["Ver endereço no mapa", "Mapa"]],
      },
      {
        why: "a instrução ainda aponta pela cor",
        swap: [["Livre neste sábado. Antes,", "Livre neste sábado. Aperte o botão verde. Antes,"]],
      },
      {
        why: "a cor é outra, e a instrução é a mesma",
        swap: [
          ["Livre neste sábado. Antes,", "Livre neste sábado. Aperte o botão vermelho. Antes,"],
        ],
      },
      {
        why: "a instrução aponta pelo lugar na página",
        swap: [["Livre neste sábado. Antes,", "O botão está no fim da página. Antes,"]],
      },
      {
        why: "a instrução manda procurar em cima",
        swap: [["Livre neste sábado. Antes,", "Para reservar, toque lá em cima. Antes,"]],
      },
      {
        why: "o link tem três palavras e não diz aonde leva",
        swap: [["Ver endereço no mapa", "Ver mais detalhes"]],
      },
      ...recusas("a instrução aponta o botão pela cor ou pelo lugar", instrucao, [
        "Aperte o botão de cima.",
        "Use o botão de baixo.",
        "Aperte o botão preto.",
        "O botão certo é o da direita.",
        "Aperte Reservar furadeira, à direita.",
      ]),
      ...recusas("o link não diz aonde leva", link, [
        "Para saber mais",
        "Acesse este link",
        "Mais informações importantes",
      ]),
    ],
  },
  "mensagens-que-abandonam": {
    accept: [{ answer: ["7", "4", "3", "1"] }],
    reject: [
      { why: "a linha 6 assume a falha e diz quando volta", answer: ["1", "3", "6", "7"] },
      { why: "faltou a que põe a culpa na pessoa", answer: ["1", "3", "7"] },
    ],
  },
  "a-janela-da-iara": {
    accept: [
      // O foco pela ordem dos botões, sem `autofocus`.
      {
        swap: [
          [
            '    <button type="button" value="sim">Cancelar a reserva</button>\n    <button type="button" value="nao" autofocus>Manter minha vez</button>\n',
            '    <button type="button" value="nao">Ficar com a furadeira</button>\n    <button type="button" value="sim">Desistir da reserva</button>\n',
          ],
        ],
      },
      {
        swap: [
          ["Desistir da furadeira de sábado?", "Cancelar a reserva da furadeira, no Sábado?"],
          [
            "Ela vai para a próxima pessoa da fila, e você volta para o fim.",
            "Quem está na fila fica com ela ainda hoje.",
          ],
        ],
      },
      // Outros verbos para abrir mão.
      { swap: [["Cancelar a reserva</button>\n    <", "Excluir a reserva</button>\n    <"]] },
      { swap: [["Cancelar a reserva</button>\n    <", "Encerrar minha reserva</button>\n    <"]] },
      { swap: [["Cancelar a reserva</button>\n    <", "Largar a reserva</button>\n    <"]] },
      {
        swap: [["Cancelar a reserva</button>\n    <", "Passar a reserva adiante</button>\n    <"]],
      },
      { swap: [["Cancelar a reserva</button>\n    <", "Tirar minha reserva</button>\n    <"]] },
      {
        swap: [
          ["Cancelar a reserva</button>\n    <", "Não quero mais a reserva</button>\n    <"],
          ["Manter minha vez", "Não desistir"],
        ],
      },
      ...["Não quero ficar com a reserva", "Não manter a reserva", "Ceder a reserva"].map(sim),
      ...["Voltar sem perder a vez", "Não perder a vez", "Deixar como está"].map(nao),
    ],
    reject: [
      {
        why: "a pergunta não diz o que se perde",
        swap: [["Desistir da furadeira de sábado?", "Deseja cancelar a reserva?"]],
      },
      {
        why: "o título perdeu a ligação com o diálogo",
        swap: [['<h2 id="pergunta">', "<h2>"]],
      },
      {
        why: "a consequência não aparece",
        swap: [
          [
            "Ela vai para a próxima pessoa da fila, e você volta para o fim.",
            "Esta ação não pode ser desfeita.",
          ],
        ],
      },
      {
        why: "o botão que desiste diz só OK",
        swap: [["Cancelar a reserva</button>\n    <", "OK</button>\n    <"]],
      },
      {
        why: "o botão que desiste diz que ela fica",
        swap: [
          ["Cancelar a reserva</button>\n    <", "Continuar com a reserva</button>\n    <"],
          ["Manter minha vez", "Voltar para a tela"],
        ],
      },
      {
        why: "o botão que desiste não tem verbo",
        swap: [["Cancelar a reserva</button>\n    <", "Minha reserva</button>\n    <"]],
      },
      {
        why: "o botão que desiste parece confirmar a reserva",
        swap: [["Cancelar a reserva</button>\n    <", "Confirmar a reserva</button>\n    <"]],
      },
      {
        why: "os dois botões desistem",
        swap: [["Manter minha vez", "Desistir da furadeira"]],
      },
      {
        why: "o outro botão ainda usa cancelar",
        swap: [["Manter minha vez", "Cancelar e voltar"]],
      },
      { why: "o outro botão diz só não", swap: [["Manter minha vez", "Não"]] },
      { why: "o foco começa no botão que desiste", swap: [[" autofocus>", ">"]] },
      {
        why: "o parágrafo da reserva perdeu o `id`, e o JavaScript parou no meio",
        swap: [['<p id="reserva">', "<p>"]],
      },
      {
        why: "os valores foram trocados junto com o texto",
        swap: [
          ['value="sim">Cancelar a reserva', 'value="nao">Cancelar a reserva'],
          ['value="nao" autofocus>Manter minha vez', 'value="sim" autofocus>Manter minha vez'],
        ],
      },
      ...recusas("o botão que desiste diz que ela fica", sim, [
        "Finalizar reserva",
        "Garantir minha reserva",
        "Seguir com a reserva",
        "Concluir a reserva",
        "Não perder a reserva",
      ]),
      ...recusas("o outro botão também abre mão", nao, [
        "Não quero a furadeira",
        "Passar a vez",
        "Perder a vez",
      ]),
    ],
  },
  "o-texto-que-serve-para-tudo": {
    accept: [{ answer: ["8", "6", "3", "2"] }],
    reject: [
      { why: "a regra do conserto é da biblioteca", answer: ["2", "3", "5", "6"] },
      { why: "faltou a frase da revolução", answer: ["2", "3", "6"] },
    ],
  },
  "um-e-varios": {
    accept: [
      { answer: ["resta", "restam", "aguarda", "aguardam"] },
      { answer: ["Falta", "Faltam", "está esperando", "estão esperando"] },
      { answer: ["falta", "faltam", "está aguardando", "estão aguardando"] },
    ],
    reject: [
      { why: "o verbo não acompanhou o número", answer: ["Falta", "Falta", "espera", "esperam"] },
      { why: "os casos estão trocados", answer: ["Faltam", "Falta", "esperam", "espera"] },
    ],
  },
  "a-planilha-de-textos": {
    accept: [
      { answer: textos({}) },
      {
        answer: textos({
          botao: "- **Botão:** Ficar mais uma semana com ela",
          erro: "- **Erro:** O número da carteirinha tem 6 dígitos (exemplo: 204518). Você digitou 5.",
          vazio:
            "- **Vazio:** Seus empréstimos aparecem aqui, com a data de devolver. Ver ferramentas livres.",
          confirmacao:
            "- **Confirmação:** Desistir do empréstimo? A furadeira vai para quem está na fila. [Desistir agora] [Manter comigo]",
          espera: "- **Espera:** Estamos falando com a próxima pessoa. Em vinte segundos termina.",
        }),
      },
      {
        answer: textos({
          botao: "Botao: Prorrogar por 7 dias",
          espera: "Espera: Procurando a próxima pessoa da fila, leva menos de 30 segundos",
        }),
      },
      {
        answer: textos({
          confirmacao:
            "Confirmação: Você quer desistir da furadeira? Há 4 pessoas na fila. [Sim, desistir] [Não, ficar com ela]",
        }),
      },
      {
        answer: textos({
          botao: "Botão: Continuar com a furadeira",
          espera: "Espera: Ligando para a próxima pessoa. Uns 20 segundos",
        }),
      },
      {
        answer: textos({
          botao: "Botão: Quero mais uma semana",
          espera: "Espera: Mandando mensagem para quem está na fila (20s)",
        }),
      },
    ],
    reject: [
      { why: "o botão não diz o quê", answer: textos({ botao: "Botão: OK" }) },
      { why: "o botão tem só o verbo", answer: textos({ botao: "Botão: Renovar" }) },
      { why: "o botão serve para qualquer tela", answer: textos({ botao: "Botão: Clique aqui" }) },
      {
        why: "o botão virou uma frase",
        answer: textos({
          botao: "Botão: Renovar a furadeira por mais uma semana",
        }),
      },
      {
        why: "o erro não tem exemplo",
        answer: textos({ erro: "Erro: A carteirinha tem 6 números." }),
      },
      {
        why: "o erro usa a palavra inválido",
        answer: textos({ erro: "Erro: Carteirinha inválida. São 6 números, como 204518." }),
      },
      {
        why: "o vazio parece defeito",
        answer: textos({ vazio: "Vazio: Nenhum registro encontrado. Veja as ferramentas." }),
      },
      {
        why: "o vazio não aponta um começo",
        answer: textos({ vazio: "Vazio: Você não tem empréstimos." }),
      },
      {
        why: "os botões são sim e não",
        answer: textos({
          confirmacao: "Confirmação: Desistir da furadeira? Ela vai para a fila. [Sim] [Não]",
        }),
      },
      {
        why: "a confirmação não conta a consequência",
        answer: textos({
          confirmacao: "Confirmação: Desistir da furadeira? [Desistir dela] [Ficar com ela]",
        }),
      },
      { why: "a espera não conta nada", answer: textos({ espera: "Espera: Carregando..." }) },
      {
        why: "a espera não diz quanto demora",
        answer: textos({ espera: "Espera: Chamando a próxima pessoa da fila." }),
      },
    ],
  },
};
