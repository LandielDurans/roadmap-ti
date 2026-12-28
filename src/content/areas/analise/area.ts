import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "analise",
  order: 9,
  label: "Análise de dados",
  short: "Análise de dados",
  icon: "sliders",
  headline: "Análise de dados: da dúvida à resposta que se confere",
  tagline:
    "Planilha, SQL, limpeza, gráfico honesto, painel, Python, incerteza, medição de produto, experimento e conversa com quem decide.",
  summary:
    "Fio solto não diz nada; no tear, vira pano que se lê. E o avesso mostra os nós: é por ali que se confere o trabalho. Aqui você parte de uma pergunta de alguém, junta os dados, faz a conta e entrega a resposta com o limite dito. Não precisa ter aberto uma planilha antes. O caso é uma rede de casas que emprestam ferramentas, e todo número dele é inventado.",
  destination: "Da primeira planilha a uma resposta que outra pessoa refaz",
  tabs: {
    inicio: {
      label: "Sala do tear (início)",
      short: "Início",
      icon: "house",
      title: "Sala do tear",
      intro: "",
    },
    roadmap: {
      label: "Panos (roadmap)",
      short: "Panos",
      icon: "map",
      title: "Panos",
      intro:
        "São catorze panos, e o número na etiqueta diz a ordem. Nunca fez uma conta em planilha? Comece no zero. Já faz relatório no trabalho? Abra o pano em que você tem dúvida. Os filtros separam por trilha, prioridade e status.",
    },
    trilhas: {
      label: "Fios (trilhas)",
      short: "Fios",
      icon: "route",
      title: "Fios",
      intro:
        "Um fio atravessa vários panos com a mesma cor. Puxe um, como planilha, gráfico ou cuidado com as pessoas, e estude só aquele assunto, do mais simples ao mais difícil.",
    },
    projetos: {
      label: "Mantas (projetos)",
      short: "Mantas",
      icon: "grid",
      title: "Mantas",
      intro:
        "Cada manta junta o que você aprendeu numa análise inteira, com começo e fim. Você entrega a resposta, mostra como conferiu e escreve o que ainda não dá para afirmar. As ferramentas têm versão gratuita, e cada projeto diz de onde tirar os dados.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "O que faz cada cargo que trabalha com dados, o que estudar para ele e que análise mostrar. Há também cursos, com a data em que a página oficial foi lida, e perguntas de entrevista para treinar em voz alta.",
    },
    glossario: {
      label: "Mostruário (glossário)",
      short: "Mostruário",
      icon: "book",
      title: "Mostruário",
      intro:
        "Média, taxa, turma, intervalo: palavras curtas que mudam a conta quando cada um entende de um jeito. Procure a que apareceu na reunião e veja o que ela quer dizer e onde estudar.",
    },
    plano: {
      label: "Meadas da semana (plano de estudo)",
      short: "Meadas",
      icon: "calendar",
      title: "Meadas da semana",
      intro:
        "Diga quantas horas você tem e o plano separa a meada de cada semana. Ele põe antes o que serve de base, guarda 15% do tempo para rever o que já passou (depois de 1, 3 e 8 semanas) e deixa de fora o que você concluiu. Semana ruim acontece: é só continuar da próxima.",
    },
  },
  labels: { setup: "Antes do primeiro pano", timeline: "Panos da casa" },
};
