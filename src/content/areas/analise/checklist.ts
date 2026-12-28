import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "an-cv-cargo-da-vaga",
    group: "curriculo",
    text: "O cargo pretendido no topo, com as palavras da vaga: dados, BI, produto, operações ou pesquisa.",
    why: "O mesmo título cobre trabalhos diferentes, e quem lê procura o da própria vaga.",
  },
  {
    id: "an-cv-pergunta-e-decisao",
    group: "curriculo",
    text: "Cada projeto em uma linha com a pergunta, a ferramenta e o que se decidiu ou se poderia decidir.",
    why: "Uma lista de programas não mostra que você responde a alguém.",
  },
  {
    id: "an-cv-nivel-honesto",
    group: "curriculo",
    text: "Planilha, SQL, Python e painel marcados pelo que você fez: usou em projeto, praticou ou só leu.",
    why: "A primeira pergunta técnica separa as três coisas.",
  },
  {
    id: "an-cv-numero-com-origem",
    group: "curriculo",
    text: "Todo número do currículo com base e origem que você saiba explicar; dado inventado ou simulado dito como tal.",
    why: "Um percentual sem base é o primeiro que um analista questiona.",
  },
  {
    id: "an-cv-certificacao-datada",
    group: "curriculo",
    text: "Curso ou certificação com o nome oficial, o ano e o projeto em que aquilo apareceu.",
    why: "Certificados mudam e vencem; o projeto mostra que o assunto ficou.",
  },
  // --- LinkedIn ---
  {
    id: "an-li-titulo",
    group: "linkedin",
    text: "Título do perfil com o que você faz e com o quê, sem se chamar de especialista no que começou agora.",
    why: "Quem busca usa palavras de tarefa e de ferramenta.",
  },
  {
    id: "an-li-um-caso",
    group: "linkedin",
    text: "Um caso publicado em texto curto: pergunta, resposta, um gráfico e o limite, com texto alternativo na imagem.",
    why: "Mostra como você escreve para quem não é da área.",
  },
  {
    id: "an-li-sem-dado-alheio",
    group: "linkedin",
    text: "Nenhuma tela, número ou gráfico de emprego, escola ou associação sem permissão escrita, nem borrado.",
    why: "Publicar dado de outra pessoa encerra a conversa antes de ela começar.",
  },
  {
    id: "an-li-conversar",
    group: "linkedin",
    text: "Três conversas com quem trabalha na função desejada, perguntando o que faz numa semana comum.",
    why: "O cargo real aparece na rotina, não no anúncio.",
  },
  // --- GitHub ou portfólio ---
  {
    id: "an-gh-tres-casos",
    group: "github",
    text: "Três casos de tipos diferentes: descrever um serviço, comparar períodos e avaliar uma mudança.",
    why: "Três vezes o mesmo painel contam uma história só.",
  },
  {
    id: "an-gh-leia-me",
    group: "github",
    text: "Cada repositório abre com a pergunta, a resposta, a ordem para rodar e a origem de cada arquivo.",
    why: "Quem avalia costuma ler a primeira tela antes de decidir se baixa.",
  },
  {
    id: "an-gh-licenca-e-fonte",
    group: "github",
    text: "Fonte, data do download e licença de cada dado; o que a licença pede aparece no arquivo e no gráfico.",
    why: "Usar dado aberto do jeito certo faz parte do ofício.",
  },
  {
    id: "an-gh-sem-pessoa",
    group: "github",
    text: "Nenhum dado de pessoa, segredo ou saída de caderno com nomes, conferido também no histórico.",
    why: "Apagar no último commit não apaga o que já foi enviado.",
  },
  {
    id: "an-gh-outra-maquina",
    group: "github",
    text: "Um dos casos refeito por outra pessoa ou em pasta limpa, com as versões anotadas.",
    why: "Caminho fixo e pacote esquecido só aparecem fora da sua máquina.",
  },
  {
    id: "an-gh-pagina-no-celular",
    group: "github",
    text: "Uma página por caso, aberta no celular e numa janela anônima antes de mandar o link.",
    why: "Link que pede login ou gráfico ilegível não é visto.",
  },
  // --- Candidatura ---
  {
    id: "an-ca-ler-a-vaga",
    group: "candidatura",
    text: "Para cada vaga, três tarefas pedidas e o que você tem a mostrar sobre cada uma, inclusive o que falta.",
    why: "Ajuda a escolher onde tentar e o que estudar antes.",
  },
  {
    id: "an-ca-sql-em-voz-alta",
    group: "candidatura",
    text: "Um exercício de SQL resolvido falando: saída esperada, partes, contagem de linhas e um caso conferido à mão.",
    why: "Quem avalia quer acompanhar o raciocínio, e o silêncio o esconde.",
  },
  {
    id: "an-ca-caso-de-queda",
    group: "candidatura",
    text: "O caso “o número caiu” ensaiado na ordem: dado, definição, calendário, variação normal, partes e causas.",
    why: "A ordem evita escolher a causa antes de olhar.",
  },
  {
    id: "an-ca-teste-com-limite",
    group: "candidatura",
    text: "Teste para casa com limite de horas combinado, lista do que ficou de fora e nada de trabalho sem fim para a empresa.",
    why: "O recorte declarado também é avaliado, e protege o seu tempo.",
  },
  {
    id: "an-ca-registro",
    group: "candidatura",
    text: "Registro das candidaturas com vaga, data, o que perguntaram e o que você vai estudar.",
    why: "A pergunta que derrubou hoje é o estudo da semana.",
  },
];
