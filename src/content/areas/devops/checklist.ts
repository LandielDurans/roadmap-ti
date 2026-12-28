import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "dv-cv-cargo-da-vaga",
    group: "curriculo",
    text: "O cargo pretendido no topo, escrito como a vaga escreve: DevOps, SRE, plataforma ou operações.",
    why: "O mesmo trabalho tem vários nomes, e quem faz a triagem procura o da própria empresa.",
  },
  {
    id: "dv-cv-antes-e-depois",
    group: "curriculo",
    text: "Cada projeto com um número medido por você, antes e depois: tempo do pipeline, pedidos perdidos na troca, minutos até voltar.",
    why: "Lista de ferramentas é igual em todo currículo. Uma medida sua vira a pergunta que você sabe responder.",
  },
  {
    id: "dv-cv-verbo-de-operacao",
    group: "curriculo",
    text: "Frases com o que você decidiu e operou, como “publiquei, voltei, investiguei”, no lugar de “conhecimento em”.",
    why: "A vaga procura julgamento em momento ruim, e o verbo mostra que houve um.",
  },
  {
    id: "dv-cv-laboratorio-com-nome",
    group: "curriculo",
    text: "Laboratório identificado como laboratório, com endereço do repositório e memória necessária para ligar.",
    why: "Quem avalia pode conferir. Laboratório contado como emprego desfaz a confiança na primeira conversa.",
  },
  {
    id: "dv-cv-certificacao-e-pratica",
    group: "curriculo",
    text: "Certificação, se houver, com o nome oficial, a data e o projeto em que você usou aquilo.",
    why: "Prova de múltipla escolha mostra vocabulário. O projeto ao lado mostra o resto.",
  },

  // --- LinkedIn ---
  {
    id: "dv-in-titulo-com-foco",
    group: "linkedin",
    text: "Título com cargo e foco, como “DevOps: pipeline, Kubernetes e volta ensaiada”, sem fila de siglas.",
    why: "É a linha que aparece na busca, e uma fila de siglas não diz o que você faz.",
  },
  {
    id: "dv-in-incidente-contado",
    group: "linkedin",
    text: "Uma publicação contando um defeito que você provocou no laboratório: a suspeita errada, a prova e o conserto.",
    why: "Mostra raciocínio, que é difícil de copiar, e rende conversa com quem trabalha na área.",
  },
  {
    id: "dv-in-nada-da-empresa",
    group: "linkedin",
    text: "Nenhum painel, endereço interno, nome de cliente ou detalhe de pane de empregador, nem borrado.",
    why: "Quem contrata para cuidar de produção repara no que você expõe da anterior.",
  },
  {
    id: "dv-in-pessoas-do-plantao",
    group: "linkedin",
    text: "Pedido de recomendação a alguém que já resolveu um problema ao seu lado, citando esse caso.",
    why: "Calma sob pressão é o que o currículo não prova sozinho.",
  },

  // --- GitHub ---
  {
    id: "dv-gh-liga-com-um-comando",
    group: "github",
    text: "Um repositório que liga com um comando numa máquina limpa, testado por outra pessoa enquanto você ficou em silêncio.",
    why: "Quem avalia tem poucos minutos. Se não ligar, o resto não é lido.",
  },
  {
    id: "dv-gh-quebra-e-volta",
    group: "github",
    text: "Um comando que provoca um defeito e mostra o sistema voltando, com a saída gravada no README.",
    why: "Um serviço no ar prova que você sabe subir. A volta prova que você sabe operar.",
  },
  {
    id: "dv-gh-pipeline-que-reprovou",
    group: "github",
    text: "Pelo menos uma execução reprovada à vista, com a mudança ruim que a causou e a que corrigiu.",
    why: "Pipeline sempre verde não prova que ele barra alguma coisa.",
  },
  {
    id: "dv-gh-tres-decisoes",
    group: "github",
    text: "Três decisões em meia página cada, com a opção descartada e o que faria você rever.",
    why: "A entrevista vai perguntar por quê. Aqui a resposta já está pensada.",
  },
  {
    id: "dv-gh-historico-sem-segredo",
    group: "github",
    text: "Verificador de segredos rodado no histórico inteiro, e troca na origem de qualquer valor encontrado.",
    why: "Nesta área, uma chave no histórico pode encerrar a candidatura antes da conversa.",
  },
  {
    id: "dv-gh-contribuicao",
    group: "github",
    text: "Uma contribuição aceita em projeto aberto, de preferência no pipeline ou na documentação de instalação.",
    why: "Prova que você trabalha com revisão de desconhecidos e segue a regra da casa dos outros.",
  },

  // --- Candidatura ---
  {
    id: "dv-ap-vaga-em-verbos",
    group: "candidatura",
    text: "Os verbos da vaga copiados num quadro, cada um com a prova que você tem, inclusive as linhas vazias.",
    why: "As linhas vazias são o seu estudo da semana e as perguntas que podem aparecer.",
  },
  {
    id: "dv-ap-defeito-ao-vivo",
    group: "candidatura",
    text: "Duas sessões de treino achando um defeito plantado por outra pessoa, falando em voz alta.",
    why: "Na prova ao vivo, o silêncio parece desorientação, mesmo quando você está no caminho certo.",
  },
  {
    id: "dv-ap-historia-com-numero",
    group: "candidatura",
    text: "Um incidente e um erro seu ensaiados em dois minutos cada, com hora, decisão e o que mudou no sistema.",
    why: "São perguntas previsíveis, e improvisar leva a contar o susto em vez da decisão.",
  },
  {
    id: "dv-ap-perguntas-do-plantao",
    group: "candidatura",
    text: "Perguntas prontas sobre a escala: quantas pessoas, quantos chamados fora do horário, como é a folga e o que mudou depois da última pane.",
    why: "A resposta diz como será a sua rotina, e a falta dela também.",
  },
  {
    id: "dv-ap-registro-das-candidaturas",
    group: "candidatura",
    text: "Planilha com vaga, data, etapa e a pergunta que você não soube responder em cada conversa.",
    why: "Depois de algumas entrevistas, as perguntas repetidas mostram o que estudar primeiro.",
  },
];
