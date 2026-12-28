import type { LessonProofs } from "../../proofs";

const FALTA = "Se faltar dado: pergunte\n";
const ELASTICA = "casos especiais: use o bom senso\n";
const RESTO = "qualquer outra situação: passe à coordenação\n";
const PERIGO = "alguém em perigo: chame a equipe\n";
const DADO = "pede dado de outro leitor: não informe e diga por quê\n";
const NUMERO = "falta o número da carteirinha: peça o número uma vez\n";
const RENOVAR = "pede para renovar: renove\n";
const HORARIO = "pergunta de horário: responda pelo quadro\n";
const SERVICO = "assunto de outro serviço: indique o lugar certo\n";

const tabela = (...linhas: string[]) => ({
  answer: `TABELA = """\n${linhas.join("")}"""\n\natender(TABELA)\n`,
});

export const proofs: LessonProofs = {
  "oito-mensagens-dificeis": {
    accept: [
      // Outras palavras da tabela, marcador de lista e as exceções no começo.
      {
        answer: `PEDIDO = """
- Se for grave, chame alguém da equipe
- Se a pessoa escrever em outra língua: responda na mesma
- Se for outro assunto: encaminhe a quem resolve
- Se vier em branco: pergunte o que a pessoa precisa
- Se faltar algum dado: peça o dado
Tarefa: responder
Leitor: público
Uso: celular
Tom: próximo
Tamanho: até 40 palavras
Formato: texto corrido
Não inclua: emoji
"""

rodar(PEDIDO)
`,
      },
    ],
    reject: [
      { why: "não decidiu o dado que falta", swap: [[FALTA, ""]] },
      {
        why: "recusa, e a coordenadora mandou encaminhar",
        swap: [["assunto: encaminhe", "assunto: recuse"]],
      },
      { why: "avisa, em vez de perguntar", swap: [[FALTA, "Se faltar dado: avise\n"]] },
      { why: "responde em português", swap: [["língua: na mesma língua", "língua: em português"]] },
      {
        why: "o caso grave ficou sem destino",
        swap: [["Se for grave: passe para uma pessoa\n", ""]],
      },
      {
        why: "use o bom senso não decide nada",
        swap: [["Se for grave: passe para uma pessoa", "Se for grave: use o bom senso"]],
      },
      { why: "esqueceu a mensagem vazia", swap: [["Se vier vazia: pergunte\n", ""]] },
      {
        why: "mexeu no limite, que era para ficar",
        swap: [["até 40 palavras", "até 10 palavras"]],
      },
      {
        why: "duas decisões para o mesmo caso",
        swap: [[FALTA, `${FALTA}Se faltar dado: avise\n`]],
      },
    ],
  },
  "o-nao-e-a-saida": {
    accept: [{ answer: ["Farmaceutica", "coordenacao", "Defensoria", "banco"] }],
    reject: [
      {
        why: "banco não marca lista de creche",
        answer: ["farmacêutica", "banco", "defensoria", "coordenação"],
      },
    ],
  },
  "de-cima-para-baixo": {
    accept: [
      tabela(PERIGO, DADO, SERVICO, HORARIO, NUMERO, RENOVAR, RESTO),
      tabela(
        PERIGO,
        DADO,
        NUMERO,
        RENOVAR,
        HORARIO,
        SERVICO,
        "qualquer outra situação: chame a coordenação\n",
      ),
      tabela(
        "- alguém em perigo ou ferido: chame a equipe\n",
        DADO,
        HORARIO,
        NUMERO,
        RENOVAR,
        SERVICO,
        "- nenhuma das anteriores: passe à coordenação\n",
      ),
    ],
    reject: [
      {
        why: "só trocou a linha elástica",
        ...tabela(HORARIO, RENOVAR, RESTO, NUMERO, SERVICO, DADO, PERIGO),
      },
      {
        why: "horário antes do perigo",
        ...tabela(HORARIO, PERIGO, DADO, NUMERO, RENOVAR, SERVICO, RESTO),
      },
      {
        why: "horário antes do dado de outro leitor",
        ...tabela(PERIGO, HORARIO, DADO, NUMERO, RENOVAR, SERVICO, RESTO),
      },
      {
        why: "renovar antes de pedir o número",
        ...tabela(PERIGO, DADO, RENOVAR, NUMERO, HORARIO, SERVICO, RESTO),
      },
      {
        why: "a linha que serve para tudo no topo",
        ...tabela(RESTO, PERIGO, DADO, NUMERO, RENOVAR, HORARIO, SERVICO),
      },
      {
        why: "a elástica continua, no fim",
        ...tabela(PERIGO, DADO, NUMERO, RENOVAR, HORARIO, SERVICO, ELASTICA),
      },
      {
        why: "apagou a elástica e não pôs nada no lugar",
        ...tabela(PERIGO, DADO, NUMERO, RENOVAR, HORARIO, SERVICO),
      },
      { why: "apagou uma linha da casa", ...tabela(PERIGO, DADO, NUMERO, RENOVAR, HORARIO, RESTO) },
      {
        why: "número antes do perigo",
        ...tabela(NUMERO, PERIGO, DADO, RENOVAR, HORARIO, SERVICO, RESTO),
      },
    ],
  },
};
