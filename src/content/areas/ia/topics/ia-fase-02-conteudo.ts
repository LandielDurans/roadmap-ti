import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_02_CONTEUDO: Topic[] = [
  defineTopic("ia-criacao-de-conteudo-com-ia", {
    summary:
      "Produzir texto, apresentação, roteiro ou post que tenha dono: tese própria, matéria-prima sua, fato conferido, edição humana e aviso honesto de como a IA entrou. O cuidado é com o leitor, não com programas que tentam adivinhar quem escreveu.",
    why: "Texto com cara de IA é texto com cara de ninguém: correto, equilibrado, cheio de tópicos e sem nada que só o autor saberia. O leitor percebe em duas linhas e para de ler, e o estrago é maior quando há um dado inventado no meio. Disfarçar o estilo não resolve, porque o que falta é conteúdo. A IA ajuda muito a extrair, organizar, criticar e cortar. A ideia, o exemplo vivido e a responsabilidade continuam sendo de quem publica.",
    subtopics: [
      {
        id: "ia-criacao-de-conteudo-com-ia--ponto-de-vista",
        text: "Ponto de vista: antes de tudo, escreva a tese em uma frase da qual alguém possa discordar. `A comunicação é importante` não é tese; `reunião diária de status atrapalha time com menos de cinco pessoas` é. Se o modelo escreveria o mesmo sem você, ainda não há o que publicar",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--materia-prima",
        text: "Matéria-prima sua: peça à IA que entreviste você, uma pergunta por vez, e responda por voz. Caso real, número medido, erro cometido, foto, trecho de código: é isso que ela não tem. O rascunho sai das suas respostas, não do tema",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--fonte-conferida",
        text: "Fonte conferida: monte uma tabela com cada afirmação verificável, o endereço que você abriu e a data. Sem fonte, corte ou escreva como opinião. Link sugerido pelo modelo pode não existir ou não dizer aquilo; abra todos. Trecho de outra pessoa leva autor e origem",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--sinais-de-texto-vazio",
        text: "Sinais de texto vazio: abertura que repete o tema, adjetivo sem prova, trinca de palavras parecidas, `não é só X, é Y`, tópicos onde cabia um raciocínio, conclusão que resume e não conclui. Troque cada um por um fato, um exemplo ou nada",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--voz",
        text: "Voz: dê ao modelo três textos seus e peça que descreva o que você faz (tamanho de frase, palavras, humor, como começa e termina). Corrija a descrição, guarde como guia de estilo e use para revisar, mais do que para gerar. Ler em voz alta ainda é o melhor teste",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--edicao-em-passadas",
        text: "Edição em passadas, uma pergunta por vez: a tese se sustenta? os fatos estão conferidos? a ordem ajuda? o que dá para cortar? e só no fim a frase. Pedir `melhore o texto` mistura tudo e apaga a sua voz. Assunto de saúde, direito ou dinheiro passa por alguém da área antes de sair",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--transparencia",
        text: "Transparência: diga como a IA foi usada quando isso muda a leitura, ou quando cliente, veículo, plataforma ou lei exigem. O Google recomenda dar esse contexto, e a lei europeia de IA prevê aviso em certos conteúdos gerados ou manipulados. Imagem ou voz de pessoa real, só com autorização e identificada",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--sem-truque-de-detector",
        text: "Sem truque para detector: ferramentas que apontam autoria de IA erram, e um estudo mostrou que elas acusam injustamente textos de quem não tem o inglês como língua materna. Não escreva para enganá-las nem use uma delas como prova contra alguém. Guarde rascunhos, notas e fontes: é assim que você mostra o processo",
      },
      {
        id: "ia-criacao-de-conteudo-com-ia--reaproveitar-sem-encher",
        text: "Reaproveitar sem encher: uma boa peça vira post, roteiro e apresentação se cada versão for refeita para o leitor daquele lugar. Gerar muitas páginas sem valor para o usuário pode violar a política de spam do Google, com ou sem IA. Publique menos e atualize o que já existe",
      },
    ],
    tools: [
      "Claude com um Projeto que guarda o guia de estilo e textos seus",
      "Ditado por voz ou gravador, para a entrevista",
      "Tabela de afirmações e fontes, em planilha ou documento",
      "Uma pessoa do público, para ler antes de publicar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Como criar conteúdo útil, confiável e que prioriza as pessoas (Google)",
        url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Perguntas de autoavaliação que servem para qualquer texto público.",
      },
      {
        kind: "documentacao",
        title: "Orientações sobre conteúdo de IA generativa no seu site (Google)",
        url: "https://developers.google.com/search/docs/fundamentals/using-gen-ai-content?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Checagem humana, contexto para o leitor e abuso de conteúdo em escala.",
      },
      {
        kind: "norma",
        title: "AI Act, artigo 50: obrigações de transparência",
        url: "https://artificialintelligenceact.eu/article/50/",
        free: true,
        lang: "en",
        note: "Regra europeia. Confira o que vale onde você publica.",
      },
      {
        kind: "especificacao",
        title: "GPT detectors are biased against non-native English writers (artigo original)",
        url: "https://arxiv.org/abs/2304.02819",
        free: true,
        lang: "en",
        note: "Por que o resultado de um detector não serve de prova.",
      },
      {
        kind: "curso",
        title: "Cursos oficiais do Claude (AI Fluency)",
        url: "https://claude.com/resources/courses",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA nas pontas, não no miolo: antes, para entrevistar você e achar o que falta; depois, para criticar, cortar e conferir. Escreva você a tese, os exemplos e a conclusão. Quando ela reescrever algo, compare linha a linha e recuse o que ficou mais bonito e menos verdadeiro.",
      prompt: `Quero produzir [formato: artigo, post, roteiro, apresentação] que só eu poderia ter feito. Você entrevista e edita. As ideias e a responsabilidade são minhas.

<ponto_de_partida>
Leitor: [quem é, o que já sabe, onde vai ler]
Minha tese, em uma frase: [frase da qual alguém possa discordar]
O que eu vivi, medi ou fiz sobre isso: [liste solto]
Textos meus para referência de voz: [cole 2 ou 3 trechos]
</ponto_de_partida>

<etapa_1_entrevista>
Faça de 6 a 10 perguntas, uma por vez, esperando a resposta. Procure caso concreto, número, erro, exceção e a objeção mais forte à minha tese. Se a tese for óbvia ou vaga, diga isso antes da primeira pergunta.
</etapa_1_entrevista>

<etapa_2_estrutura>
Proponha a ordem do texto só com o que eu disse. Marque [FALTA] onde a tese precisa de prova que eu não dei. Pare e espere meu ok.
</etapa_2_estrutura>

<etapa_3_rascunho>
Escreva usando as minhas frases sempre que servirem. Não acrescente fato, número, citação nem exemplo que não esteja nas minhas respostas. Depois do texto, entregue uma tabela com cada afirmação verificável e a origem: "autor", "fonte informada" ou "conferir".
</etapa_3_rascunho>

<etapa_4_critica>
Releia como leitor impaciente. Aponte as 5 frases que qualquer pessoa poderia ter escrito e, para cada uma, a pergunta cuja resposta a tornaria minha. Sugira cortes. Não reescreva sem eu pedir.
</etapa_4_critica>

<regras>
- Preserve o meu jeito de falar, mesmo quando houver forma mais polida.
- Nada de introdução que anuncia o tema nem conclusão que repete o texto.
- Não me ajude a esconder o uso de IA. Se o contexto pedir aviso, sugira uma frase simples dizendo como ela foi usada.
</regras>

Pronto quando: a tese aparece no começo, cada seção traz algo que só eu sabia, nenhuma linha da tabela está em "conferir" e eu consigo defender cada frase sem abrir esta conversa.`,
    },
    challenge:
      "Produza uma peça de verdade, de 600 a 900 palavras ou cinco minutos de roteiro, sobre algo que você fez. Siga as quatro etapas, abra todas as fontes e edite em passadas. Peça a duas pessoas do público que marquem onde perderam o interesse e o que lembram no dia seguinte. Entregue a peça publicada, ou pronta para publicar, a tabela de afirmações, o rascunho antes da edição, os comentários recebidos e uma nota de três linhas sobre como a IA foi usada.",
    mastery: [
      "Escreve uma tese discutível e mostra no texto o que só o autor poderia saber.",
      "Mantém tabela de afirmações com fonte aberta e corta o que não se sustenta.",
      "Reconhece trechos vazios no próprio rascunho e troca por fato, exemplo ou silêncio.",
      "Decide quando avisar sobre o uso de IA e escreve o aviso de forma simples.",
    ],
    selfCheck: [
      {
        question:
          "O texto está correto e bem escrito, mas soa genérico. Qual instrução de estilo resolve?",
        answer:
          "Nenhuma, porque o problema não é de estilo. Falta algo que só você sabe: um caso, um número medido, uma escolha que deu errado, uma posição que alguém contestaria. Volte à entrevista e responda às perguntas que ficaram sem resposta concreta. Com material próprio, até a frase simples deixa de ser genérica. Sem ele, mudar o tom só troca um lugar-comum por outro.",
      },
      {
        question:
          "Um cliente passou meu texto num detector e recebeu 80% de chance de ser IA. E agora?",
        answer:
          "O número não prova autoria: esses programas erram, e há estudo mostrando que erram mais contra certos grupos de escritores. Responda com o processo: notas, rascunhos, entrevista, fontes abertas e o que a IA fez de fato. Se ela ajudou, diga em quê. E combine as regras antes do próximo trabalho: o que pode, o que não pode e quando avisar.",
      },
      {
        question: "Posso publicar trinta artigos por mês com IA para aparecer na busca?",
        answer:
          "Volume não é o problema em si; volume sem valor é. O Google trata a geração de muitas páginas que não ajudam o usuário como possível abuso de conteúdo em escala, seja qual for a ferramenta. Pergunte se cada página traz experiência, dado ou análise que as outras não têm e se alguém a conferiu. Se você não consegue responder sim para as trinta, publique só as que passam.",
      },
    ],
  }),
];
