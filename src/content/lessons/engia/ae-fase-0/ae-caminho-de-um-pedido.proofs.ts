import type { LessonProofs } from "../../proofs";

const CASOS = (etapas: readonly string[], conferencias: readonly string[]) => {
  const linhas = (v: readonly string[]) =>
    ["A", "B", "C", "D"].map((l, i) => `"${l}": "${v[i]}"`).join(", ");
  return `ETAPA_CULPADA = {${linhas(etapas)}}\nCONFERENCIA = {${linhas(conferencias)}}\ninvestigar(ETAPA_CULPADA, CONFERENCIA)\n`;
};
const ETAPAS = ["buscar", "montar", "chamar", "agir"];
const CERTAS = ["política em vigor", "entrada completa", "decisão respeitada", "gravação feita"];

export const proofs: LessonProofs = {
  "uma-busca-so": {
    accept: [{ answer: "3,70" }, { answer: "3.7" }, { answer: "3,7 s" }],
    reject: [
      { why: "tirou as três buscas", answer: "1,8" },
      { why: "tirou uma busca só", answer: "5,6" },
      { why: "respondeu quanto economiza", answer: "3,8" },
    ],
  },
  "prazo-calculado": {
    accept: [
      {
        answer:
          "from datetime import date, timedelta\nENTREGUE_EM = date(2026, 2, 20)\nPRAZO_EM_DIAS = 15\nHOJE = date(2026, 3, 6)\nultimo_dia = ENTREGUE_EM + timedelta(days=PRAZO_EM_DIAS)\npode_trocar = HOJE <= ultimo_dia\n",
      },
      { swap: [["date(2026, 2, 20)", "date(year=2026, month=2, day=20)"]] },
    ],
    reject: [
      { why: "manteve o prazo antigo", swap: [["= 15", "= 30"]] },
      { why: "trocou mês e dia de hoje", swap: [["date(2026, 3, 6)", "date(2026, 6, 3)"]] },
      { why: "não corrigiu a data de hoje", swap: [["date(2026, 3, 6)", "date(2025, 11, 10)"]] },
      {
        why: "chegou ao dia certo compensando uma data errada com outro prazo",
        swap: [
          ["date(2026, 2, 20)", "date(2026, 2, 5)"],
          ["= 15", "= 30"],
        ],
      },
    ],
  },
  "guarda-chuva-de-outro": {
    accept: [{ answer: ["2"] }],
    reject: [
      { why: "culpou o modelo", answer: ["5"] },
      { why: "marcou também quem só levou o erro adiante", answer: ["2", "3"] },
    ],
  },
  "setas-do-contexto": {
    accept: [
      {
        answer:
          "Sistema: agenda da clínica\n\npaciente → agenda: pedido de horário por áudio\nagenda → API de voz do Google: o áudio\nagenda → recepção: pedidos que ela não entendeu\nagenda → paciente: horário marcado\n",
      },
      {
        answer:
          "Sistema: resumo de reuniões\n1. eu -> resumo: gravação da reunião\n2. resumo -> IA: transcrição sem nomes\n3. IA -> resumo: texto com as decisões\n4. resumo -> equipe: e-mail com as tarefas",
      },
      {
        answer:
          "sistema: Triagem\nCliente > Triagem: mensagem\nTriagem > Modelo: mensagem sem telefone\nModelo > Triagem: assunto\nisso acontece a cada mensagem\nTriagem > Atendente: caso difícil",
      },
    ],
    reject: [
      {
        why: "só três setas",
        answer:
          "Sistema: triagem\ncliente -> triagem: mensagem\ntriagem -> modelo: texto\ntriagem -> atendente: dúvidas",
      },
      {
        why: "as setas não dizem o que passa",
        answer:
          "Sistema: triagem\ncliente -> triagem:\ntriagem -> modelo:\nmodelo -> triagem:\ntriagem -> atendente:",
      },
      {
        why: "o fornecedor do modelo não aparece",
        answer:
          "Sistema: triagem\ncliente -> triagem: mensagem\ntriagem -> pedidos: número\npedidos -> triagem: produto\ntriagem -> atendente: dúvidas",
      },
      {
        why: "não disse qual é o sistema",
        swap: [["Sistema: triagem de mensagens da loja", "Sistema:"]],
      },
    ],
  },
  "quatro-pedidos-errados": {
    accept: [
      { answer: CASOS(ETAPAS, CERTAS) },
      { answer: CASOS(["Buscar", "montar a entrada", "chamar o modelo", "agir "], CERTAS) },
      { answer: CASOS(ETAPAS, ["Política em vigor", "ENTRADA COMPLETA", ...CERTAS.slice(2)]) },
    ],
    reject: [
      { why: "culpou o modelo nos quatro", answer: CASOS(Array(4).fill("chamar"), CERTAS) },
      {
        why: "em C, culpou quem deixou passar",
        swap: [['"C": "chamar"', '"C": "validar"']],
      },
      { why: "em D, culpou o registro", swap: [['"D": "agir"', '"D": "registrar"']] },
      { why: "em A, culpou a montagem", swap: [['"A": "buscar"', '"A": "montar"']] },
      {
        why: "a mesma conferência para todos",
        answer: CASOS(ETAPAS, Array(4).fill("política em vigor")),
      },
      {
        why: "uma conferência que aprova o pedido errado",
        swap: [['"D": "gravação feita"', '"D": "motivo fim"']],
      },
      {
        why: "nome de conferência que não existe",
        swap: [['"B": "entrada completa"', '"B": "ver a entrada"']],
      },
    ],
  },
};
