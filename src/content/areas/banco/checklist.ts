import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "bd-cv-cargo-da-vaga",
    group: "curriculo",
    text: "O cargo pretendido no topo, escrito como a vaga escreve: administração de banco, desenvolvimento SQL, modelagem ou confiabilidade.",
    why: "O mesmo nome cobre trabalhos diferentes, e a leitura começa procurando o da própria empresa.",
  },
  {
    id: "bd-cv-banco-e-versao",
    group: "curriculo",
    text: "Cada experiência com o produto e a versão que você usou, e o que só estudou marcado como estudo.",
    why: "Saber PostgreSQL e ter lido sobre Oracle são coisas diferentes, e a segunda pergunta mostra qual é qual.",
  },
  {
    id: "bd-cv-medida-propria",
    group: "curriculo",
    text: "Cada projeto com um número medido por você, antes e depois: páginas lidas, tempo de restauração, linhas conferidas.",
    why: "Uma medida sua vira a pergunta que você sabe responder; lista de comandos não vira.",
  },
  {
    id: "bd-cv-verbo-com-dado",
    group: "curriculo",
    text: "Frases com o que você fez com o dado, como “modelei, restaurei, migrei, conferi”, no lugar de “conhecimento em”.",
    why: "O verbo mostra que houve decisão e risco, e não só leitura.",
  },
  {
    id: "bd-cv-certificacao-com-pratica",
    group: "curriculo",
    text: "Certificação, se houver, com o nome oficial, a data e o projeto em que você usou aquilo.",
    why: "Versões e provas mudam; a data e o projeto situam o que o nome sozinho não diz.",
  },

  // --- LinkedIn ---
  {
    id: "bd-in-titulo-com-foco",
    group: "linkedin",
    text: "Título com cargo e foco, como “Banco de dados: PostgreSQL, desempenho e recuperação”, sem fila de siglas.",
    why: "É a primeira linha que aparece, e uma fila de produtos não diz o que você faz.",
  },
  {
    id: "bd-in-caso-contado",
    group: "linkedin",
    text: "Uma publicação contando um ensaio de laboratório: o defeito, a pista, o conserto e a prova, dito que é ensaio.",
    why: "Mostra método de um jeito que um selo não mostra.",
  },
  {
    id: "bd-in-sem-dado-alheio",
    group: "linkedin",
    text: "Nenhuma captura com nome, consulta, esquema ou número de empresa ou de cliente.",
    why: "Quem contrata para cuidar de dado repara em quem expõe o dos outros.",
  },
  {
    id: "bd-in-projeto-fixado",
    group: "linkedin",
    text: "O projeto principal em destaque, com o link e uma frase sobre o que ele prova.",
    why: "Ninguém procura no histórico; o que não está à vista não é visto.",
  },

  // --- GitHub ---
  {
    id: "bd-gh-sobe-com-um-comando",
    group: "github",
    text: "O repositório principal sobe com um comando numa máquina limpa, com versão fixa e dados gerados.",
    why: "Se quem avalia não consegue rodar, sobra acreditar na sua palavra.",
  },
  {
    id: "bd-gh-saida-real",
    group: "github",
    text: "Planos, conferências e recusas guardados como saída real, com o roteiro que os produz.",
    why: "“Funciona” é afirmação; o arquivo gerado é prova que se repete.",
  },
  {
    id: "bd-gh-sem-segredo-nem-pessoa",
    group: "github",
    text: "Nenhuma senha, chave, despejo de banco ou dado de pessoa real, nem no histórico de commits.",
    why: "O histórico guarda o que foi enviado uma vez, e apagar depois não desfaz a exposição.",
  },
  {
    id: "bd-gh-decisoes",
    group: "github",
    text: "Duas ou três decisões registradas com a alternativa descartada e o que faria rever.",
    why: "Mostra que você escolheu, e não só copiou o primeiro exemplo.",
  },
  {
    id: "bd-gh-limites",
    group: "github",
    text: "Um trecho do texto dizendo o que ficou de fora e o que você só leu.",
    why: "Quem sabe onde o trabalho acaba é mais fácil de confiar.",
  },

  // --- Candidatura e entrevista ---
  {
    id: "bd-cd-ler-a-vaga",
    group: "candidatura",
    text: "Ler a vaga e separar o que ela pede de fazer: cópia e plantão, consulta e modelo, ou migração.",
    why: "Define qual projeto mostrar primeiro e o que estudar antes da conversa.",
  },
  {
    id: "bd-cd-quadro",
    group: "candidatura",
    text: "Treinar em voz alta: modelar um caso novo em dez minutos e escrever uma consulta com empate e vazio.",
    why: "Saber fazer sozinho e explicar enquanto faz são habilidades diferentes.",
  },
  {
    id: "bd-cd-plano-alheio",
    group: "candidatura",
    text: "Treinar a leitura de um plano que você não gerou, dizendo o que conferiria antes de mudar algo.",
    why: "É o jeito mais rápido de mostrar método diante de um problema desconhecido.",
  },
  {
    id: "bd-cd-incidente",
    group: "candidatura",
    text: "Um incidente de laboratório pronto para três minutos: o que viu, o que fez primeiro, o efeito e o que mudou.",
    why: "A história ensaiada evita culpar alguém e não esconder que foi ensaio.",
  },
  {
    id: "bd-cd-perguntas-da-casa",
    group: "candidatura",
    text: "Perguntas suas: quando restauraram pela última vez, quem aprova mudança no banco e como é o plantão.",
    why: "As respostas dizem como é o trabalho de verdade antes de você aceitar.",
  },
];
