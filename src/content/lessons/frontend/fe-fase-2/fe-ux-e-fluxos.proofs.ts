import type { LessonProofs, ProofAnswer } from "../../proofs";

const achado = (linhas: Partial<Record<"fez" | "disse" | "sev" | "muda" | "nao", string>>) =>
  [
    linhas.fez ??
      "Fez: quatro das cinco pessoas tocaram em voltar e perderam o horário que tinham escolhido.",
    linhas.disse ?? "Disse: todas falaram que a tela é fácil.",
    linhas.sev ?? "Severidade: 3, é frequente e se repete a cada volta.",
    linhas.muda ?? "Muda: voltar guarda o horário escolhido.",
    linhas.nao ?? "Não sabemos: se quem usa leitor de tela percebe que o horário mudou.",
  ].join("\n");

/** A tela de erro, ou a de sem conexão, com outra mensagem. */
const noErro = (texto: string): ProofAnswer => ({
  swap: [["O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.", texto]],
});
const semRede = (texto: string): ProofAnswer => ({
  swap: [
    [
      "Você está sem internet. A consulta de terça, às 14h, continua marcada, e nada foi trocado.",
      texto,
    ],
  ],
});
/** Cada chave é o motivo da recusa, e cada valor é a mensagem recusada. */
const recusas = (casos: Record<string, string>) =>
  Object.entries(casos).map(([why, texto]) => ({ why, ...noErro(texto) }));

export const proofs: LessonProofs = {
  "o-roteiro-da-entrevista": {
    accept: [{ answer: ["8", "6", "3", "2"] }],
    reject: [
      { why: "pergunta sobre o passado não é palpite", answer: ["2", "3", "4", "6"] },
      { why: "faltou a pergunta que já traz a resposta", answer: ["2", "3", "8"] },
    ],
  },
  "decisoes-ou-toques": {
    accept: [{ answer: "4" }],
    reject: [
      { why: "contou a confirmação", answer: "5" },
      { why: "contou os toques em botões", answer: "8" },
      { why: "já descontou o que o sistema sabe", answer: "2" },
    ],
  },
  "os-estados-que-faltavam": {
    accept: [
      // Outras palavras, links no lugar de botões, mensagem em dois parágrafos e hora com dois-pontos.
      {
        swap: [
          [
            '    <p>O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.</p>\n    <button type="button">Tentar de novo</button>\n',
            '    <p>Falha nossa: não deu para trocar agora.</p>\n    <p>Sua vaga de terça (14 h) segue garantida.</p>\n    <a href="#de-novo">Repetir a troca</a>\n',
          ],
          [
            '    <p>Sua consulta agora é quinta, às 9h30, com a doutora Lia. A de terça foi liberada.</p>\n    <button type="button">Pôr na agenda</button>\n',
            '    <p>Marcado para quinta, 09:30, no posto do Centro.</p>\n    <button type="button">Guardar comprovante</button>\n    <a href="#inicio">Voltar ao início</a>\n',
          ],
        ],
      },
      { swap: [["Guardar minha escolha", "Tentar quando voltar o sinal"]] },
      // Outros jeitos de afirmar que nada mudou.
      {
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "O sistema caiu. A consulta de terça, às 14h, permanece marcada.",
          ],
          [
            "Você está sem internet. A consulta de terça, às 14h, continua marcada, e nada foi trocado.",
            "Sem sinal agora. Sua consulta de terça, às 14h, não foi alterada.",
          ],
        ],
      },
      {
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "Nada mudou: sua consulta é terça, às 14h.",
          ],
          [
            "Você está sem internet. A consulta de terça, às 14h, continua marcada, e nada foi trocado.",
            "Você está sem internet, mas a sua consulta de terça, às 14h, está confirmada.",
          ],
        ],
      },
      {
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "Não sabemos se a troca deu certo. Até você receber o aviso, a consulta de terça, às 14h, segue valendo.",
          ],
          [
            "Você está sem internet. A consulta de terça, às 14h, continua marcada, e nada foi trocado.",
            "Você não perdeu a vaga: terça, às 14h.",
          ],
        ],
      },
      // A mesma ação com o mesmo nome nas duas telas que a recepção resolve.
      {
        swap: [
          ["Ligar para a recepção", "Falar com a recepção"],
          ["Ver documentos aceitos", "Falar com a recepção"],
        ],
      },
      // A dúvida pode ser sobre a troca, a internet ou depois: só a oração da terça conta.
      ...[
        "A troca não foi salva, e a consulta de terça, às 14h, continua marcada.",
        "A quinta não foi marcada, então sua consulta de terça, às 14h, continua valendo.",
        "O sistema falhou. Sua consulta de terça, às 14h, continua sem alteração.",
        "Sua consulta de terça, às 14h, continua marcada, e você pode mudar mais tarde.",
        "O sistema falhou. Sua consulta de terça, às 14h, está agendada.",
        "O sistema falhou. Sua consulta de terça, às 14h, não sofreu alteração.",
        "O sistema falhou. Não houve mudança na sua consulta de terça, às 14h.",
        "Não foi possível trocar a consulta de terça, às 14h. Ela continua marcada.",
        "Não se preocupe: seu horário de terça, às 14h, está garantido.",
      ].map(noErro),
      ...[
        "Você não está mais conectado, e sua consulta de terça, às 14h, continua marcada.",
        "Parece que a internet caiu. Se ela voltar, tente outra vez. A consulta de terça, às 14h, não mudou.",
      ].map(semRede),
    ],
    reject: [
      {
        why: "a mensagem continua seca",
        swap: [
          [
            "Não há vaga nas próximas duas semanas. A recepção pode encaixar você no mesmo dia.",
            "Sem vaga. Fale na recepção.",
          ],
        ],
      },
      {
        why: "uma tela ficou sem ação",
        swap: [['    <button type="button">Tentar de novo</button>\n', ""]],
      },
      { why: "o botão diz só OK", swap: [["Pôr na agenda", "OK"]] },
      {
        why: "duas telas têm ações com o mesmo nome",
        swap: [["Guardar minha escolha", "Tentar de novo"]],
      },
      {
        why: "o link não leva a lugar nenhum",
        swap: [['<a href="#documentos">', "<a>"]],
      },
      {
        why: "sem conexão não fala da consulta antiga",
        swap: [
          [
            "Você está sem internet. A consulta de terça, às 14h, continua marcada, e nada foi trocado.",
            "Você está sem internet. Procure um lugar com sinal melhor e tente outra vez.",
          ],
        ],
      },
      {
        why: "o erro põe em dúvida a consulta antiga",
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "O nosso sistema não respondeu. A consulta de terça, às 14h, talvez tenha mudado.",
          ],
        ],
      },
      {
        why: "o erro diz que não sabe se a consulta existe",
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "O sistema não respondeu. Não sabemos se a consulta de terça, às 14h, ainda existe.",
          ],
        ],
      },
      {
        why: "o erro diz que a consulta não vale mais",
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "O sistema não respondeu. A consulta de terça, às 14h, não vale mais.",
          ],
        ],
      },
      {
        why: "o erro tira a garantia",
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "O sistema não respondeu. A consulta de terça, às 14h, não está mais garantida.",
          ],
        ],
      },
      {
        why: "o erro só cita a consulta e não diz se ela continua",
        swap: [
          [
            "O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.",
            "O sistema não respondeu. Não foi possível trocar a consulta de terça, às 14h.",
          ],
        ],
      },
      {
        why: "sem permissão não diz quem resolve",
        swap: [["leve um documento à recepção", "ela precisa entrar na conta"]],
      },
      { why: "o sucesso não diz a hora", swap: [["quinta, às 9h30, com", "quinta, com"]] },
      {
        why: "o código continua na tela",
        swap: [["O nosso sistema não respondeu.", "Erro 504: o sistema não respondeu."]],
      },
      ...recusas({
        "o erro manda a pessoa conferir se a consulta continua":
          "O sistema falhou. Confira na recepção se a consulta de terça, às 14h, continua marcada.",
        "quem está garantida é a vaga de quinta":
          "Sua vaga de quinta está reservada. A consulta de terça, às 14h, será trocada depois.",
        "o erro só acha que a consulta continua":
          "O sistema falhou. Achamos que a consulta de terça, às 14h, continua marcada.",
        "o erro responde com uma pergunta":
          "O sistema falhou. A consulta de terça, às 14h, continua marcada?",
        "o que continua é a tentativa de trocar":
          "O sistema continua tentando trocar a consulta de terça, às 14h.",
        "o erro afirma e volta atrás":
          "A consulta de terça, às 14h, continua marcada, mas pode ter mudado.",
      }),
    ],
  },
  "a-moderadora-falou-demais": {
    accept: [{ answer: ["13", "11", "7"] }],
    reject: [
      { why: "pedir para pensar em voz alta faz parte do método", answer: ["5", "7", "11"] },
      { why: "a tarefa tem objetivo e não entrega o caminho", answer: ["3", "7", "11", "13"] },
    ],
  },
  "o-convite-que-nao-aceita-nao": {
    accept: [
      // Botões lado a lado, em `flex`, com outra recusa.
      {
        swap: [
          [
            '    <button class="aceitar" type="button">Quero o Lembrete Mais</button>\n    <button class="recusar" type="button">Não, obrigado</button>\n',
            '    <div class="par"><button class="recusar" type="button">Agora não</button>\n    <button class="aceitar" type="button">Quero assinar</button></div>\n',
          ],
          ["  width: 100%;\n", "  flex: 1;\n"],
          [".desmarcar {\n", ".par {\n  display: flex;\n  gap: 1rem;\n}\n.desmarcar {\n"],
        ],
      },
      { swap: [["Não, obrigado", "Não quero"]] },
      { swap: [["  min-height: 48px;\n", "  height: 44px;\n"]] },
      {
        swap: [["Cobrado todo mês, até você cancelar pelo telefone do posto.", "R$ 9,90 por mês"]],
      },
    ],
    reject: [
      {
        why: "a caixa continua marcada",
        swap: [['id="mensal">', 'id="mensal" checked>']],
      },
      {
        why: "o custo continua depois dos botões",
        swap: [
          [
            '    <p class="custo">Cobrado todo mês, até você cancelar pelo telefone do posto.</p>\n',
            "",
          ],
          [
            '    <button class="recusar" type="button">Não, obrigado</button>\n',
            '    <button class="recusar" type="button">Não, obrigado</button>\n    <p class="custo">Cobrado todo mês, até você cancelar pelo telefone do posto.</p>\n',
          ],
        ],
      },
      {
        why: "o custo subiu e continua miúdo",
        swap: [[".desmarcar {\n", ".custo {\n  font-size: 0.75rem;\n}\n.desmarcar {\n"]],
      },
      {
        why: "a recusa é mais baixa",
        swap: [
          [
            ".recusar {\n  color: #14532d;\n",
            ".recusar {\n  min-height: 44px;\n  color: #14532d;\n",
          ],
        ],
      },
      {
        why: "a recusa tem letra menor",
        swap: [
          [
            ".recusar {\n  color: #14532d;\n",
            ".recusar {\n  font-size: 0.75rem;\n  color: #14532d;\n",
          ],
        ],
      },
      { why: "a recusa ainda envergonha", swap: [["Não, obrigado", "Não, prefiro esquecer"]] },
      { why: "a recusa ainda julga", swap: [["Não, obrigado", "Não, sou descuidado"]] },
      {
        why: "o parágrafo do custo ficou vazio",
        swap: [["Cobrado todo mês, até você cancelar pelo telefone do posto.", ""]],
      },
      {
        why: "a recusa pede explicação demais",
        swap: [["Não, obrigado", "Não, eu já anoto tudo em casa"]],
      },
      {
        why: "desmarcar continua miúdo",
        swap: [["  color: #1d4ed8;\n", "  font-size: 0.75rem;\n  color: #1d4ed8;\n"]],
      },
      {
        why: "desmarcar continua apagado",
        swap: [["  color: #1d4ed8;\n", "  color: #a8a29e;\n"]],
      },
    ],
  },
  "o-achado-que-vira-conserto": {
    accept: [
      { answer: achado({}) },
      {
        answer: achado({
          fez: "- **Fez:** 4 de 5 voltaram para olhar o dia; o horário sumiu e ninguém foi avisado.",
          disse: "- **Disse:** as 5 disseram que é simples, fácil de usar.",
          sev: "- **Severidade:** nota 4. Quase todo mundo volta, e perde a escolha sempre.",
          muda: "- **Muda:** o horário continua escolhido quando a pessoa volta uma etapa.",
          nao: "- **Não sabemos:** quantas desistem de vez quando isso acontece em casa.",
        }),
      },
      {
        answer: achado({
          sev: "Severidade: 3 de 4, porque quatro perderam a escolha e isso acontece toda vez.",
          muda: "Muda: antes de apagar a escolha, a tela avisa e pergunta se quer manter.",
        }),
      },
      { answer: achado({ muda: "Muda: não limpar o horário quando a pessoa volta." }) },
      { answer: achado({ muda: "Muda: o horário fica marcado mesmo se ela voltar uma etapa." }) },
      { answer: achado({ muda: "Muda: ao voltar, a escolha reaparece do jeito que estava." }) },
      // Mudança curta também é mudança.
      ...[
        "Muda: voltar guarda o horário.",
        "Muda: guardar a escolha.",
        "Muda: a tela mantém os dados preenchidos ao retornar.",
      ].map((muda) => ({ answer: achado({ muda }) })),
    ],
    reject: [
      {
        why: "não conta quantas pessoas",
        answer: achado({ fez: "Fez: a maioria voltou e perdeu o horário." }),
      },
      {
        why: "a opinião não foi registrada",
        answer: achado({ disse: "Disse:" }),
      },
      {
        why: "a severidade ficou baixa",
        answer: achado({ sev: "Severidade: 2, porque as pessoas conseguiram recomeçar depois." }),
      },
      { why: "a severidade não tem motivo", answer: achado({ sev: "Severidade: 4" }) },
      {
        why: "a mudança não diz o que fazer",
        answer: achado({ muda: "Muda: melhorar a experiência" }),
      },
      { why: "não admite dúvida", answer: achado({ nao: "Não sabemos: nada" }) },
      {
        why: "transformou cinco pessoas em porcentagem",
        answer: achado({
          fez: "Fez: 4 pessoas, 80% do total, voltaram e perderam o horário.",
        }),
      },
      {
        why: "cita o nome de quem participou",
        answer: achado({
          fez: "Fez: Dalva e mais 3, ou seja, 4 de 5, voltaram e perderam o horário.",
        }),
      },
      {
        why: "a mudança cita o horário e não diz o que fazer",
        answer: achado({ muda: "Muda: rever o horário" }),
      },
      {
        why: "a mudança só promete melhorar a tela",
        answer: achado({ muda: "Muda: melhorar a experiência da tela" }),
      },
    ],
  },
};
