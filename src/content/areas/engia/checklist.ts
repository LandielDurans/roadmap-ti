import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "ae-cv-papel-na-primeira-linha",
    group: "curriculo",
    text: "A primeira linha diz qual parte do sistema é sua: integração, avaliação, agentes, busca, operação ou inferência. “Engenharia de IA” sozinho cobre trabalhos muito diferentes.",
    why: "Quem recebe o currículo tenta encaixar você numa equipe. Se a linha não ajuda, a pessoa chuta.",
  },
  {
    id: "ae-cv-verbos-de-operacao",
    group: "curriculo",
    text: "Os verbos contam o ciclo inteiro: mediu, publicou, conteve, voltou atrás, corrigiu. Se só aparece “desenvolveu”, falta a metade que esta área procura.",
    why: "Muita gente já fez uma demonstração. Poucos mostram o que aconteceu na semana seguinte.",
  },
  {
    id: "ae-cv-numero-com-tamanho",
    group: "curriculo",
    text: "Toda taxa vem com a quantidade de casos e com o que havia antes. Exemplo de formato, com números inventados: “de 71 para 84 acertos em 100 mensagens, regra simples contra modelo”.",
    why: "Porcentagem sem tamanho é a primeira coisa que um entrevistador da área derruba.",
  },
  {
    id: "ae-cv-simulado-dito-como-simulado",
    group: "curriculo",
    text: "Usuário simulado, modelo simulado e dado inventado estão escritos assim, com todas as letras.",
    why: "Projeto simulado e bem medido vale. Projeto simulado descrito como produção acaba com a conversa.",
  },
  {
    id: "ae-cv-python-e-sql-com-prova",
    group: "curriculo",
    text: "Python e SQL aparecem ligados a algo que roda: um serviço, uma bancada, uma consulta que achou um problema. Framework vem depois, e só o que você usou de verdade.",
    why: "Framework muda rápido. Quem contrata quer saber se você se vira quando ele sair de moda.",
  },

  // --- LinkedIn ---
  {
    id: "ae-in-titulo-que-separa",
    group: "linkedin",
    text: "O título separa você de quem treina modelo e de quem só usa ferramenta pronta: “Coloco modelo em produção: avaliação, custo e operação”, nas suas palavras.",
    why: "As três funções dividem o mesmo rótulo nas buscas, e a mensagem do recrutador vem errada quando o título não distingue.",
  },
  {
    id: "ae-in-relato-de-falha",
    group: "linkedin",
    text: "Um relato público de falha sua: o que quebrou, como você viu, quanto demorou para conter e o que passou a impedir a repetição.",
    why: "É raro, é interessante de ler e mostra operação sem você precisar usar a palavra.",
  },
  {
    id: "ae-in-grafico-com-legenda",
    group: "linkedin",
    text: "Um gráfico do seu painel em destaque, com uma frase dizendo que decisão ele provocou. Sem dado real de cliente, nem borrado.",
    why: "Imagem borrada ainda conta de quem é o sistema. Refaça com dado inventado e diga que é inventado.",
  },
  {
    id: "ae-in-conversa-com-quem-opera",
    group: "linkedin",
    text: "Três conversas com quem mantém sistema com modelo no ar, com uma pergunta concreta: qual foi o último erro que o monitoramento não pegou?",
    why: "A resposta mostra como é o trabalho naquela empresa e costuma dar ideia melhor de projeto que qualquer lista.",
  },

  // --- GitHub ---
  {
    id: "ae-gh-roda-sem-chave",
    group: "github",
    text: "Cada projeto roda num computador limpo, com um comando e sem chave de API, usando o modelo simulado. A chamada real é uma opção, com teto de gasto.",
    why: "O avaliador não vai pôr a chave dele no seu código. Se depender disso, o projeto não será visto.",
  },
  {
    id: "ae-gh-ficha-antes-do-codigo",
    group: "github",
    text: "O README abre com a ficha do sistema: para que serve, para que não serve, o que foi medido, onde erra mais e quem procurar.",
    why: "Em dois minutos a pessoa sabe se quer ler o código. E você mostra que conhece o limite do que fez.",
  },
  {
    id: "ae-gh-quadro-do-que-mudou",
    group: "github",
    text: "Há um pull request de verdade em que a bancada mostra quais casos melhoraram e quais pioraram, inclusive um que foi barrado.",
    why: "Portão que nunca barrou nada pode estar quebrado. O pedido recusado é a prova de que ele funciona.",
  },
  {
    id: "ae-gh-historico-sem-segredo",
    group: "github",
    text: "Nenhum segredo e nenhum texto de pessoa real em código, caso de teste, rastro exportado, saída de caderno ou arquivo SQLite, em todo o histórico.",
    why: "Aqui o vazamento costuma estar no dado de avaliação e no log, não no arquivo de configuração.",
  },
  {
    id: "ae-gh-decisao-escrita",
    group: "github",
    text: "Pelo menos uma decisão escrita com as opções, a conta, a escolha e a data em que você volta a olhar para ela, como hospedar ou usar API.",
    why: "Decisão mostra critério. Código sozinho não diz o que você deixou de fazer, nem por quê.",
  },

  // --- Candidatura e entrevista ---
  {
    id: "ae-ap-vaga-pelos-verbos",
    group: "candidatura",
    text: "Dez anúncios marcados pelos verbos: integrar, avaliar, treinar, operar, pesquisar. Você só reescreve o currículo depois de saber qual deles aparece mais.",
    why: "O nome da vaga engana. Uma “engenharia de IA” que só cita treino é outra profissão.",
  },
  {
    id: "ae-ap-exercicio-com-dado-torto",
    group: "candidatura",
    text: "Seis exercícios de Python com tempo marcado e dado sujo: linha inválida, campo faltando, número como texto, registro repetido. Sem ajuda de IA em pelo menos três.",
    why: "Dado limpo é exercício de lógica. Dado torto é exercício de trabalho, e muda onde você gasta o tempo.",
  },
  {
    id: "ae-ap-quadro-cronometrado",
    group: "candidatura",
    text: "Quatro desenhos de sistema em 45 minutos, falados e gravados: atendimento, extração em massa, busca com permissão e agente que faz ação. Em todos, uma parte sobre como saber que está certo.",
    why: "Desenhar caixas é a parte fácil. A avaliação costuma ficar para o fim e o tempo acaba.",
  },
  {
    id: "ae-ap-historia-com-numero",
    group: "candidatura",
    text: "Três histórias de dois minutos com contexto, ação sua e número: uma falha que você consertou, uma entrega que você segurou e uma primeira hipótese sua que estava errada.",
    why: "História sem número vira opinião. História sem falha soa decorada.",
  },
  {
    id: "ae-ap-regra-de-ia-no-teste",
    group: "candidatura",
    text: "Antes do teste para casa, você pergunta se pode usar assistente de código, quanto tempo esperam que leve e com que dado pode trabalhar.",
    why: "Mandar dado da empresa para um serviço de fora sem perguntar já é resposta errada numa vaga desta área.",
  },
  {
    id: "ae-ap-perguntas-para-a-empresa",
    group: "candidatura",
    text: "Seis perguntas prontas: quem decide que uma resposta é boa, como uma versão volta atrás, quem atende de madrugada, que dado pode sair para o fornecedor, quem lê as conversas toda semana e o que já foi desligado por não valer a pena.",
    why: "As respostas dizem se existe engenharia ali ou só uma demonstração com prazo.",
  },
];
