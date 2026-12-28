import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "fs-cv-lado-mais-forte",
    group: "curriculo",
    text: "No topo, “desenvolvimento full stack” seguido do seu lado mais forte e do que você já levou até o ar, em uma linha.",
    why: "Full stack sozinho não diz nada a quem lê. O lado forte ajuda a pessoa a imaginar onde você começa a trabalhar.",
  },
  {
    id: "fs-cv-fatia-inteira",
    group: "curriculo",
    text: "Cada projeto descrito como uma fatia: o que a pessoa faz na tela, a regra que o servidor ou o banco segura e como você provou.",
    why: "Lista de tecnologias qualquer um copia. A ligação entre as camadas mostra o trabalho de quem atravessa todas.",
  },
  {
    id: "fs-cv-numero-com-condicao",
    group: "curriculo",
    text: "Pelo menos um resultado medido por você, com a condição ao lado, como “cinquenta reservas simultâneas, uma aceita”, com o seu número.",
    why: "Número com condição vira conversa técnica. Número solto cai na primeira pergunta.",
  },
  {
    id: "fs-cv-estudo-declarado",
    group: "curriculo",
    text: "Projeto de estudo escrito como projeto de estudo, com quantas pessoas usaram, mesmo que sejam cinco.",
    why: "Cinco pessoas de verdade são uma experiência defensável. Estudo disfarçado de emprego acaba com a confiança no resto.",
  },
  {
    id: "fs-cv-tecnologia-com-uso",
    group: "curriculo",
    text: "Tecnologias separadas entre as que você usou num projeto entregue e as que só estudou.",
    why: "Quem entrevista escolhe a pergunta pela lista. Deixe na frente só o que você quer que perguntem.",
  },
  // --- LinkedIn ---
  {
    id: "fs-in-titulo-com-entrega",
    group: "linkedin",
    text: "Título com o papel procurado e o que você entrega, como “full stack, da tela ao PostgreSQL”, sem fila de siglas.",
    why: "O título aparece em toda busca e em todo convite. Precisa se sustentar sem o resto do perfil.",
  },
  {
    id: "fs-in-projeto-em-destaque",
    group: "linkedin",
    text: "Um produto no ar em destaque, com link que abre sem cadastro e uma frase sobre o problema que ele resolve.",
    why: "Quem visita tem pouco tempo. Um link que funciona substitui três parágrafos de apresentação.",
  },
  {
    id: "fs-in-relato-curto",
    group: "linkedin",
    text: "Um texto curto sobre um defeito que atravessou camadas: o sintoma, onde você procurou, a causa e o teste que ficou.",
    why: "Mostra o raciocínio de investigação, que o código pronto esconde.",
  },
  {
    id: "fs-in-sem-dado-alheio",
    group: "linkedin",
    text: "Nenhuma captura de tela com nome, e-mail, endereço interno ou dado de cliente em publicações e no destaque.",
    why: "Quem contrata para cuidar de dados repara em como você trata os dos outros.",
  },
  // --- GitHub ---
  {
    id: "fs-gh-readme-que-roda",
    group: "github",
    text: "README com o que é, para quem, a versão do Node, os comandos para subir aplicação e banco e uma imagem da tela, testado por outra pessoa.",
    why: "Projeto que não sobe na máquina de quem avalia conta como projeto que não existe.",
  },
  {
    id: "fs-gh-tres-caixas",
    group: "github",
    text: "Um desenho com navegador, aplicação e banco, e o que passa em cada seta.",
    why: "Em dez segundos a pessoa entende o que você construiu e escolhe onde olhar.",
  },
  {
    id: "fs-gh-prova-da-corrida",
    group: "github",
    text: "Um programa no repositório que dispara pedidos simultâneos e imprime a contagem, citado no README.",
    why: "Dizer que o código aguenta duas pessoas ao mesmo tempo é fácil. A prova que qualquer um roda dispensa a afirmação.",
  },
  {
    id: "fs-gh-migracoes-e-dados",
    group: "github",
    text: "Migrações numeradas e dados de exemplo inventados, com um comando que refaz o banco do zero.",
    why: "Mostra que o banco faz parte do projeto, e deixa quem avalia ver a tela cheia em vez de uma lista vazia.",
  },
  {
    id: "fs-gh-sem-segredo",
    group: "github",
    text: "Histórico conferido com um verificador de segredos, `.env.example` só com nomes e qualquer chave que já tenha passado por ali trocada.",
    why: "Apagar o arquivo não apaga o histórico, e a conferência é fácil para quem avalia: melhor que você a faça antes.",
  },
  {
    id: "fs-gh-ajuda-declarada",
    group: "github",
    text: "Uma seção dizendo o que veio de curso, modelo pronto, colega ou IA e quais decisões são suas.",
    why: "A pergunta virá na entrevista. Já respondida, vira sinal de honestidade em vez de tropeço.",
  },
  // --- Candidatura ---
  {
    id: "fs-ap-uma-pessoa-ou-tres",
    group: "candidatura",
    text: "Antes de se candidatar, marcar no anúncio o que é tela, servidor, operação e atendimento, e anotar as perguntas sobre quem cuida de cada um.",
    why: "O rótulo full stack cobre desde uma fatia por semana até três empregos num só. É melhor descobrir antes da proposta.",
  },
  {
    id: "fs-ap-projeto-parecido",
    group: "candidatura",
    text: "Mensagem que aponta um projeto seu parecido com o que a vaga faz e a parte exata que vale abrir.",
    why: "Mandar o perfil inteiro transfere o trabalho para quem lê. Apontar uma pasta mostra que você leu a vaga.",
  },
  {
    id: "fs-ap-demonstracao-testada",
    group: "candidatura",
    text: "Demonstração aberta em janela anônima e no celular no dia do envio, com dado inventado e aviso de que ela se refaz.",
    why: "Plano gratuito adormece, certificado vence e a demonstração cai justamente quando alguém clica.",
  },
  {
    id: "fs-ap-quarenta-minutos",
    group: "candidatura",
    text: "Um ensaio com relógio: desenhar uma funcionalidade do botão à tabela em 40 minutos, com permissão, corrida e falha, falando em voz alta.",
    why: "Saber e explicar com alguém olhando são habilidades diferentes, e o relógio mostra em que camada você se demora.",
  },
  {
    id: "fs-ap-historia-de-falha",
    group: "candidatura",
    text: "Uma falha sua contada em dois minutos, com o que as pessoas viram, o que você fez primeiro e o que mudou no sistema.",
    why: "A pergunta aparece com outros nomes. Pronta, ela sai sem culpa de terceiros e sem elogio disfarçado.",
  },
];
