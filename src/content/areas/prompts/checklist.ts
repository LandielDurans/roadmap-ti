import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "pc-cv-funcao-no-topo",
    group: "curriculo",
    text: "Currículo de uma ou duas páginas com a função no topo, escrita como no anúncio (redação, curadoria de assistente, análise de conteúdo, engenharia de prompt), e a sua profissão de origem logo abaixo.",
    why: "O nome muda de empresa para empresa. A profissão de origem explica por que você entende o assunto do texto, o que o assistente não resolve.",
  },
  {
    id: "pc-cv-resultado-com-amostra",
    group: "curriculo",
    text: "Cada resultado com o tamanho da amostra: “em 20 mensagens de teste, a versão nova corrigiu nove e piorou uma”, com os seus números.",
    why: "Porcentagem solta chama a pergunta “de quantos casos?”. Com a amostra na linha, a conversa já começa no trabalho.",
  },
  {
    id: "pc-cv-ferramenta-no-lugar",
    group: "curriculo",
    text: "Assistentes e ferramentas numa linha só, com o que você fez em cada um, sem barra de nível nem fila de logotipos.",
    why: "Produto muda de nome e de dono. O que fica é a tarefa que você sabe fazer e provar.",
  },
  {
    id: "pc-cv-idiomas-e-assunto",
    group: "curriculo",
    text: "Idiomas com o nível que você sustenta numa conversa e os assuntos que você domina, como saúde, direito, educação ou varejo.",
    why: "Vaga de avaliação e de conteúdo costuma filtrar por língua e por assunto antes de olhar técnica.",
  },
  {
    id: "pc-cv-texto-que-voce-revisou",
    group: "curriculo",
    text: "Se usou IA para escrever o currículo, revise frase por frase, confira datas e números e corte o que serviria para qualquer pessoa.",
    why: "É a primeira amostra do seu trabalho. Frase bonita e vazia num currículo desta área conta contra você.",
  },

  // --- LinkedIn ---
  {
    id: "pc-in-titulo-com-tarefa",
    group: "linkedin",
    text: "Título com a tarefa e o assunto, como “Curadoria de respostas de atendimento em saúde, com teste e revisão”, em vez de “especialista em IA”.",
    why: "A tarefa aparece na busca de quem contrata. “Especialista” é o papel que esta área ensina a não levar a sério sem prova.",
  },
  {
    id: "pc-in-sobre-em-linguagem-simples",
    group: "linkedin",
    text: "Seção Sobre em até seis linhas, em português claro, com o que você faz, para quem, um caso que prova e o que procura. Leia em voz alta para alguém de fora.",
    why: "Se o leitor tropeça no seu próprio resumo, fica difícil vender clareza.",
  },
  {
    id: "pc-in-caso-em-destaque",
    group: "linkedin",
    text: "Um caso fixado em destaque, com link que abre no celular e sem pedir conta: o problema, a falha, a mudança e o limite.",
    why: "Quem olha tem dois minutos. Conversa compartilhada de um produto pode exigir login ou sumir; página sua, não.",
  },
  {
    id: "pc-in-publicacao-com-metodo",
    group: "linkedin",
    text: "Três publicações curtas sobre um teste seu, com modelo, data, quantos casos e o que não deu certo. Nenhuma lista de “prompts mágicos”.",
    why: "Mostra que você mede antes de recomendar e separa você de quem repassa dica sem origem.",
  },

  // --- Portfólio e repositório ---
  {
    id: "pc-gh-caso-em-uma-pagina",
    group: "github",
    text: "Dois ou três casos de uma página cada, numa pasta pública, num site simples ou num repositório. Quem não usa Git pode publicar em PDF.",
    why: "Dois casos com prova valem mais que uma coleção de cinquenta prompts que ninguém testou.",
  },
  {
    id: "pc-gh-antes-e-depois",
    group: "github",
    text: "Em cada caso, a primeira versão do prompt, a resposta que falhou e a versão que ficou, com a linha que mudou marcada.",
    why: "O raciocínio está na mudança. Só a versão final parece sorte ou cópia.",
  },
  {
    id: "pc-gh-casos-e-ficha",
    group: "github",
    text: "Os casos de teste, a ficha de nota e a planilha de respostas junto do prompt, para que outra pessoa repita a rodada.",
    why: "Resultado que não se repete é opinião. A planilha também mostra como você organiza trabalho de equipe.",
  },
  {
    id: "pc-gh-sem-dado-de-ninguem",
    group: "github",
    text: "Nenhum nome, print com conta, trecho de cliente ou segredo de empresa, nem em versão antiga do arquivo. Use dado inventado e diga que é inventado.",
    why: "Um vazamento no portfólio responde à pergunta sobre cuidado com dados antes de ela ser feita.",
  },
  {
    id: "pc-gh-o-que-nao-deu-certo",
    group: "github",
    text: "Uma seção “limites” em cada caso: o que não foi testado, em que modelo e em que data, e um caso que continua falhando.",
    why: "Quem entrevista vai procurar o limite. Se ele já está escrito, a conversa vira de colega para colega.",
  },
  {
    id: "pc-gh-parte-da-ia",
    group: "github",
    text: "Uma linha que diz o que a IA fez e o que foi decisão sua, com as fontes e licenças do material usado.",
    why: "Transparência aqui faz parte do ofício. Também evita que descubram sozinhos.",
  },

  // --- Candidatura ---
  {
    id: "pc-ap-ler-as-tarefas",
    group: "candidatura",
    text: "Ler as tarefas do anúncio antes do título e marcar o que você já fez, o que consegue mostrar e o que falta. Sem código na lista, a fase de Python pode esperar.",
    why: "O mesmo trabalho aparece com nomes diferentes, e o mesmo nome esconde trabalhos diferentes.",
  },
  {
    id: "pc-ap-amostra-do-negocio",
    group: "candidatura",
    text: "Uma amostra pequena feita para aquela empresa, só com texto público dela: três respostas revisadas ou um comunicado reescrito, com o motivo de cada mudança.",
    why: "Mostra que você leu o que eles publicam. Mantenha em uma página e avise que é exercício.",
  },
  {
    id: "pc-ap-exercicio-ao-vivo",
    group: "candidatura",
    text: "Ensaiar o exercício ao vivo com um relógio: cinco minutos de perguntas, cinco para escrever, dez para testar e consertar uma coisa só.",
    why: "A falha comum é escrever um prompt comprido e não rodar nenhuma vez antes de o tempo acabar.",
  },
  {
    id: "pc-ap-historia-de-erro",
    group: "candidatura",
    text: "Ter pronta uma história de erro seu, com o que saiu, quem avisou, o que você fez no dia e que conferência passou a existir.",
    why: "É uma pergunta provável, e “a IA errou” não responde: quem assinou foi uma pessoa.",
  },
  {
    id: "pc-ap-teste-nao-pago",
    group: "candidatura",
    text: "Em teste de seleção, perguntar quanto tempo leva, como será avaliado e se o material será usado pela empresa. Recusar o que for trabalho de verdade sem pagamento.",
    why: "Trabalho por projeto e avaliação de respostas atraem oferta ruim. Pergunta educada já separa as sérias.",
  },
  {
    id: "pc-ap-regra-da-area",
    group: "candidatura",
    text: "Se a vaga for em saúde, educação, direito ou setor público, abrir a norma sobre IA daquela área na véspera e anotar o artigo que mais afeta a função.",
    why: "Norma nova muda rápido. Citar a data em que você consultou mostra o hábito, mesmo quando a resposta é “vou confirmar”.",
  },
];
