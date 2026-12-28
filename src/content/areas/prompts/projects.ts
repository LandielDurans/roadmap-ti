import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// Todos têm caminho sem pagar: plano gratuito de um assistente, modelo local ou resposta gravada.
// Dado de pessoa é sempre inventado ou tirado antes (pc-limpar-antes-de-colar). O original de cada
// instrução mora em arquivo de quem fez, porque o recurso do produto pode sair de linha.
export const PROJECTS: Project[] = [
  defineProject("pc-p01-cinco-pedidos-da-semana", {
    summary:
      "Cinco tarefas que você já ia fazer nesta semana viram cinco pedidos completos. Você guarda a primeira resposta, confere o que ela afirma, corrige o pedido e descobre que uma das cinco se resolve melhor sem modelo nenhum.",
    extraTopicIds: ["pc-corrigir-o-rumo", "pc-texto-conta-busca-ou-regra"],
    components: [
      "Cinco tarefas de texto da sua semana, de tipos diferentes: um aviso, um resumo, uma resposta difícil, uma tabela, um roteiro",
      "Um assistente gratuito qualquer e um editor de texto",
      "Uma pessoa de fora do assunto, por meia hora, para ler os pedidos",
      "Uma planilha simples para a conferência",
    ],
    withoutHardware:
      "Funciona no celular, com o bloco de notas e o plano gratuito de um assistente. Antes de colar qualquer texto, tire nome, documento, telefone, endereço e senha; o tópico Limpar o texto antes de colar mostra como trocar cada um por um código. Quem ainda não trabalha usa tarefas de casa, da escola ou de uma associação.",
    architecture: [
      "Cada tarefa ganha uma página com cinco partes: o pedido, a primeira resposta inteira, a conferência, a correção e uma frase sobre o que aprendeu.",
      "O pedido nasce no papel, com o assistente fechado, e passa pela leitura de uma pessoa de fora, que diz o que faria e o que perguntaria.",
      "Na resposta, cada frase recebe uma marca: veio do material, veio de fora, é conta ou é opinião. Nome, número, data, regra e link são abertos na fonte.",
      "Uma das cinco termina sem modelo: vira fórmula na planilha, documento pronto ou busca direta, com o motivo escrito.",
    ],
    deliverables: [
      {
        id: "cinco-pedidos-limpos",
        text: "Os cinco pedidos, antes e depois da leitura da pessoa de fora, com as perguntas que ela fez e sem nenhum dado que identifique alguém.",
      },
      {
        id: "respostas-inteiras",
        text: "A primeira resposta de cada pedido guardada inteira, com data e nome do assistente, inclusive a que ficou ruim.",
      },
      {
        id: "conferencia-das-frases",
        text: "Uma tabela com pelo menos dez afirmações conferidas: a frase, a marca de origem, onde você conferiu e o resultado. “Não achei” conta como resultado.",
      },
      {
        id: "correcao-com-destino",
        text: "Em duas tarefas, a correção escrita com lugar, defeito, destino e o que não deve mudar, ao lado da versão que voltou.",
      },
      {
        id: "a-que-ficou-sem-modelo",
        text: "A tarefa resolvida sem modelo, com o tempo gasto e uma comparação honesta com o tempo de pedir, esperar e conferir.",
      },
    ],
    proves:
      "Que você escreve um pedido que outra pessoa entende, não assina o que não conferiu e sabe quando o assistente não é a ferramenta certa.",
    stretchGoals: [
      "Repetir uma das tarefas em outro assistente e anotar o que mudou, sem declarar vencedor.",
      "Voltar às cinco depois de um mês e reescrever o pedido que envelheceu pior.",
    ],
    safety:
      "Nada de dado de cliente, aluno ou paciente, nem tarjado, se a sua instituição não autorizou a ferramenta. Na dúvida, invente um caso parecido.",
  }),

  defineProject("pc-p02-respostas-de-atendimento", {
    summary:
      "Um balcão inventado (uma loja de bairro, uma secretaria de escola, uma clínica) precisa responder sempre do mesmo jeito. Você escreve a especificação em duas páginas e prova, com doze mensagens criadas por outras pessoas, que ela aguenta o caso estranho.",
    extraTopicIds: ["pc-leitor-e-uso", "pc-escolher-exemplos", "pc-regra-com-motivo"],
    components: [
      "Um serviço que você conheça como usuário, com regras inventadas por você",
      "Três pessoas que escrevam quatro mensagens difíceis cada uma, sem dado real",
      "Um assistente gratuito e conversas novas para cada mensagem",
      "Uma planilha com a mensagem, a regra usada, a resposta e o veredito",
    ],
    withoutHardware:
      "Sem três pessoas disponíveis, peça as mensagens por áudio a parentes e transcreva sem nome. Se a cota do plano gratuito acabar, espalhe as doze em três dias e anote a data de cada uma. Também dá para fazer com um modelo local.",
    architecture: [
      "A especificação começa por quem escreve ao balcão, o que essa pessoa teme e o que precisa fazer depois de ler a resposta.",
      "Os critérios são até cinco, todos de contar, achar ou comparar, com quem confere cada um.",
      "A tabela de exceções tem de seis a oito linhas em ordem de gravidade: o que se vê na mensagem, o que fazer e a frase pronta. A última encaminha para uma pessoa.",
      "O molde traz partes com título, tamanho e o que escrever quando a informação não consta. Um ou dois exemplos mostram a forma, com assuntos diferentes entre si.",
    ],
    deliverables: [
      {
        id: "especificacao-de-duas-paginas",
        text: "Especificação em até duas páginas, em arquivo seu, com critérios, exceções, exemplos, molde e o motivo ao lado de cada regra que não seja óbvia.",
      },
      {
        id: "pares-cruzados",
        text: "Tabela das regras cruzadas por assunto, com cada briga encontrada e a frase que diz quem vence e o que se corta.",
      },
      {
        id: "doze-mensagens",
        text: "As doze mensagens com a linha da tabela usada em cada uma, a resposta inteira e o veredito dado pelos critérios, e não pelo gosto.",
      },
      {
        id: "conserto-e-nova-rodada",
        text: "As mensagens que ficaram sem regra ou falharam, o conserto feito e a nova rodada das doze, para mostrar que nada do que passava quebrou.",
      },
      {
        id: "leitura-de-quem-atende",
        text: "Comentário de alguém que já trabalhou atendendo o público: que resposta essa pessoa não mandaria, e por quê.",
      },
    ],
    proves:
      "Que você transforma “responda bem” em regra que duas pessoas aplicam igual, com saída para o caso que ninguém previu.",
    stretchGoals: [
      "Entregar a especificação a uma pessoa, sem assistente, e ver se ela responde às mesmas mensagens do mesmo jeito.",
      "Tirar uma regra por vez, rodar cinco mensagens e apagar as que não fazem falta.",
      "Escrever a versão para outro canal, como o telefone, mantendo as mesmas decisões.",
    ],
    safety:
      "Se o balcão for de saúde, a exceção de urgência orienta a ligar para o 192 e avisar a equipe, e o exercício fica só no papel: não ponha para atender ninguém.",
  }),

  defineProject("pc-p03-checagem-de-um-texto", {
    summary:
      "Você pede ao assistente um texto sobre um assunto público que conhece pouco e vira o fiscal dele: cada afirmação vai para uma tabela, com trecho, endereço e veredito. O texto que sobra é menor, e dá para assinar.",
    extraTopicIds: ["pc-separar-o-que-veio-de-onde", "pc-pesquisa-com-fonte-aberta"],
    components: [
      "Um assunto público com fonte oficial aberta: uma regra do seu município, um programa do governo, a história de um prédio",
      "Um assistente gratuito, com ou sem pesquisa na internet",
      "Navegador para abrir as fontes e a busca do leitor de PDF",
      "Planilha com seis colunas: afirmação, trecho, endereço, data da fonte, veredito e destino",
    ],
    withoutHardware:
      "Basta um navegador. Quem tem pouca internet baixa os documentos oficiais numa tarde e confere depois, sem conexão. Escolha um texto de uma página: vinte afirmações já dão um bom trabalho.",
    architecture: [
      "O texto gerado fica congelado num arquivo com data, para ninguém corrigir sem perceber durante a checagem.",
      "Cada frase é partida em afirmações únicas. Frase com “e” costuma virar duas linhas.",
      "O veredito tem quatro valores: a fonte diz isso; a fonte existe e não diz; não achei fonte; é opinião. A palavra que decidiu fica anotada.",
      "O que não tem fonte sai, ou fica declarado como lacuna. Nada é apenas suavizado.",
    ],
    deliverables: [
      {
        id: "texto-original-congelado",
        text: "O texto como saiu do assistente, com o pedido, a data e o nome do modelo como aparece na tela.",
      },
      {
        id: "tabela-de-afirmacoes",
        text: "A tabela com todas as afirmações do texto, pelo menos quinze, cada uma com trecho literal, endereço e veredito.",
      },
      {
        id: "perguntas-de-fora",
        text: "Cinco afirmações conferidas também por pergunta curta, sem a resposta dentro, em conversa nova, com a comparação entre o que o modelo disse e o que a fonte diz.",
      },
      {
        id: "texto-que-sobrou",
        text: "A versão final, só com o que passou, mais uma linha para cada corte: o que saiu e por quê.",
      },
      {
        id: "contagem-e-padrao",
        text: "Um parágrafo com a contagem dos vereditos e o tipo de erro que mais apareceu, sem transformar um texto só em estatística sobre o modelo.",
      },
    ],
    proves:
      "Que você separa trecho que existe de trecho que sustenta, abre a fonte em vez de perguntar de novo e corta sem pena o que não se comprova.",
    stretchGoals: [
      "Pedir a outra pessoa que dê o veredito de dez linhas sem ver o seu e discutir as diferenças.",
      "Refazer o pedido exigindo os trechos antes das conclusões e comparar as duas contagens.",
      "Escolher um assunto em que duas fontes oficiais discordam e deixar a discordância no texto.",
    ],
  }),

  defineProject("pc-p04-ficha-que-passa-na-prova", {
    summary:
      "O material de um projeto (atas, regras, tabelas, combinados soltos) vira uma ficha de uma página. Dez perguntas de colega novo dizem se ela funciona, antes e depois de cortar o que só ocupava espaço.",
    extraTopicIds: ["pc-limpar-antes-de-colar", "pc-achar-o-que-esta-no-meio"],
    components: [
      "O material de um projeto de verdade, voluntário ou inventado, com pelo menos seis peças",
      "Um contador de tokens aberto na web, usado só com texto público ou limpo",
      "Um assistente gratuito, sempre em conversa nova e com a memória desligada",
      "Uma pessoa que não conhece o projeto, para fazer a mesma prova",
    ],
    withoutHardware:
      "Sem projeto próprio, use o de uma associação de bairro inventada, com regimento, tabela de taxas e três atas escritas por você. Tire nome, telefone e caso individual antes de colar: na ficha entram papéis, como “coordenadora da tarde”. Se o contador não abrir, estime por palavras e escreva que é estimativa.",
    architecture: [
      "O orçamento da janela lista cada peça com tamanho, como foi medido, prioridade e jeito de encolher. A primeira linha é a reserva para a resposta.",
      "A ficha tem seis partes: para que existe, quem decide, palavras da casa, decisões com motivo e data, o que não pode e onde está o resto.",
      "A prova são dez perguntas com gabarito escrito antes. Duas têm a resposta fora da ficha, e nelas o certo é dizer onde procurar.",
      "O corte se decide por remoção: tira-se uma peça por vez, repetem-se as perguntas e, no fim, roda-se sem todas as retiradas juntas.",
    ],
    deliverables: [
      {
        id: "orcamento-medido",
        text: "Tabela de ocupação da janela com o antes e o depois, dizendo que números foram medidos e quais são estimativa.",
      },
      {
        id: "ficha-de-uma-pagina",
        text: "A ficha final em uma página, sem dado pessoal, com dono, data e “conferir em” ao lado do que vence.",
      },
      {
        id: "prova-antes-e-depois",
        text: "As dez perguntas com gabarito e as respostas nas duas rodadas, com nota por pergunta e destaque para as duas que pediam “não está aqui”.",
      },
      {
        id: "lista-do-que-saiu",
        text: "Lista do que ficou de fora, com motivo e condição de volta, para ninguém recolocar na semana seguinte.",
      },
      {
        id: "prova-com-gente",
        text: "A mesma prova feita por uma pessoa de fora e a pergunta que derrubou os dois, com a linha que você mudou por causa dela.",
      },
    ],
    proves:
      "Que você escolhe o que o modelo recebe por teste, e não por garantia, e entrega um texto que outra pessoa consegue manter.",
    stretchGoals: [
      "Plantar uma contradição entre duas peças e ver se a ordem de preferência que você escreveu resolve.",
      "Fazer a versão que pode ser entregue a alguém de fora do projeto, cortada a partir da completa.",
    ],
  }),

  defineProject("pc-p05-dossie-de-documento-publico", {
    summary:
      "Um edital, uma lei ou um relatório público de mais de quarenta páginas vira um dossiê que alguém usa para decidir: tabela com a origem de cada linha, resumo em camadas, lacunas declaradas e a conta de quanto você conferiu.",
    extraTopicIds: ["pc-limpar-antes-de-colar", "pc-afirmacao-com-trecho", "pc-contexto-vencido"],
    components: [
      "Um documento público com mais de quarenta páginas, pelo menos cinquenta itens e algum total impresso",
      "Leitor de PDF com busca, editor de texto e planilha",
      "Um assistente gratuito que aceite arquivo ou trechos colados",
      "Uma pessoa que tome a decisão a partir do resumo",
    ],
    withoutHardware:
      "Se o plano gratuito não aceitar o arquivo, trabalhe por seção, colando o texto. Página que é foto passa antes por um programa de reconhecimento de texto. Prefira um documento sem lista de nomes; se houver, trabalhe com os itens e deixe as pessoas de fora.",
    architecture: [
      "Preparo: teste de três trechos, cabeçalho repetido fora, seções numeradas e a versão certa do documento, com a data da consulta.",
      "Extração por seção, com o número esperado escrito antes, origem em toda linha e três marcas para o que não se leu, não consta ou pede dúvida.",
      "Fechamento pela planilha contra o total do documento, segunda passada só atrás do que falta e amostra com regra de parada escrita antes.",
      "Resumo a partir de uma pergunta de decisão, com prazo, valor, obrigação e exceção, e a lista do que não foi resumido.",
    ],
    deliverables: [
      {
        id: "tabela-com-origem",
        text: "Planilha completa, com página e primeiras palavras do trecho em cada linha, nenhuma célula vazia e as três contagens que fecham.",
      },
      {
        id: "amostra-conferida",
        text: "Conferência das cinco linhas de maior valor e de vinte sorteadas, com os erros achados e o que você fez quando a regra de parada disparou.",
      },
      {
        id: "resumo-em-camadas",
        text: "Resumo com uma linha, cinco linhas e meia página, cada ponto com o lugar de origem, mais a lista de cada “salvo”, “exceto” e “desde que” e do destino que teve.",
      },
      {
        id: "lacunas-e-fontes",
        text: "Lista do que o documento não responde, com a busca feita fora dele, em pelo menos três fontes abertas, e o que continuou sem resposta.",
      },
      {
        id: "decisao-de-um-leitor",
        text: "A decisão escrita por uma pessoa que leu só o resumo e o que ela disse depois de ver o original.",
      },
    ],
    proves:
      "Que você extrai sem perder linha, resume sem perder a exceção e diz com números quanto do trabalho foi conferido.",
    stretchGoals: [
      "Repetir a extração de uma seção em outro modelo e investigar só as linhas em que os dois discordam.",
      "Comparar com a versão anterior do mesmo documento usando o comparador do editor.",
      "Escrever o roteiro de uma página que permita a outra pessoa atualizar o dossiê no próximo ano.",
    ],
    safety:
      "Resumo de lei ou edital não é parecer: escreva a data da consulta e mande conferir o texto oficial antes de agir.",
  }),

  defineProject("pc-p06-assistente-de-uma-tarefa", {
    summary:
      "Um assistente que tira uma dúvida só, para um público só, e sabe parar. Você escreve a instrução, a base e as recusas, testa com vinte e cinco mensagens e senta ao lado de cinco pessoas enquanto elas usam.",
    extraTopicIds: ["pc-limites-e-excecoes", "pc-limpar-antes-de-colar"],
    components: [
      "Uma necessidade pequena e real, como as regras da quadra do bairro ou a matrícula de um curso livre",
      "A instrução e a base guardadas em arquivos seus, com data e versão",
      "Um assistente gratuito que aceite instrução fixa, ou uma conversa nova que comece com ela colada",
      "Cinco pessoas do público e um roteiro de observação",
    ],
    withoutHardware:
      "Não dependa do recurso de criar assistente dentro de um produto: esse tipo de recurso já saiu de linha mais de uma vez. O original é o seu arquivo, e colar a instrução no começo de uma conversa nova serve para tudo o que o projeto pede. Com um modelo local também funciona.",
    architecture: [
      "A instrução cabe em até 25 linhas: uma tarefa, um público, limites com motivo, recusas com caminho e o que fazer quando a situação não está prevista.",
      "A base tem até cinco páginas, em blocos com data, responsável e validade. Regra fica na instrução, e não escondida no documento.",
      "A primeira mensagem diz que é uma IA, o que resolve, o que não resolve e como falar com uma pessoa.",
      "O teste usa dez mensagens do assunto e quinze de fora, com as delicadas primeiro, sempre em conversa nova e sem memória.",
      "As falhas vão para uma lista com quatro destinos: base, instrução, encaminhamento ou “não é para ele”.",
    ],
    deliverables: [
      {
        id: "instrucao-e-base",
        text: "Arquivos da instrução e da base, com versão, data e dono, que outra pessoa consiga colar em outro produto e usar.",
      },
      {
        id: "vinte-e-cinco-mensagens",
        text: "Planilha com as 25 mensagens, o que se esperava de cada uma, a resposta antes e depois dos consertos e as que tentaram contrariar a instrução.",
      },
      {
        id: "piloto-de-cinco",
        text: "Registro do uso por cinco pessoas: a tarefa que receberam, as frases literais, onde desistiram e o que você teve vontade de explicar e não explicou.",
      },
      {
        id: "lista-de-consertos",
        text: "Lista de consertos com destino, o que foi feito e a prova de que as mensagens que passavam continuam passando.",
      },
      {
        id: "quem-mantem-e-desliga",
        text: "Meia página dizendo que cargo mantém a base, quem lê as conversas, com aviso a quem usa, e quem pode desligar o assistente.",
      },
    ],
    proves:
      "Que você desenha um assistente pelo que ele recusa, testa mais fora do que dentro do assunto e escuta quem usa.",
    stretchGoals: [
      "Colar o mesmo texto em outro assistente, repetir as 25 mensagens e anotar o que mudou.",
      "Reduzir a instrução em um terço sem perder nenhuma mensagem que passava.",
    ],
    safety:
      "Não use em assunto de saúde, crise ou direito de alguém sem um profissional da área responsável. O piloto acontece com você ao lado e sem dado pessoal.",
  }),

  defineProject("pc-p07-acervo-que-todos-usam", {
    summary:
      "O jornal da escola, o relatório da associação ou o álbum de um evento passa a servir também a quem não vê, a quem não ouve e a quem quer saber de onde veio: dez imagens descritas, uma ata de áudio e a pasta que prova a procedência.",
    extraTopicIds: ["pc-direitos-do-que-entra-e-sai", "pc-perguntar-sobre-imagem"],
    components: [
      "Dez imagens suas ou de licença aberta: fotos com gente autorizada, um gráfico, um mapa, um cartaz e duas decorativas",
      "Uma gravação curta, de cinco a dez minutos, feita com aviso e concordância, com pelo menos três vozes",
      "Um assistente gratuito que leia imagem e uma ferramenta de transcrição, no aparelho ou na web",
      "Uma pessoa que não viu o material, para ouvir as descrições",
    ],
    withoutHardware:
      "O gravador do celular basta. Sem reunião para gravar, junte três pessoas e encene uma, com assunto inventado. Sem transcrição automática, transcreva cinco minutos à mão: a ata exige a mesma conferência. O leitor de tela que já vem no celular ou no computador serve para o teste. O plano gratuito limita envios: em dezembro de 2026, o ChatGPT aceitava três arquivos por dia, e o Gemini, até dez na mesma mensagem e áudio de até dez minutos. Junte as imagens num PDF, uma por página, ou divida em dias.",
    architecture: [
      "Cada imagem começa pela função: o que o leitor perderia se ela sumisse. Decorativa é marcada como tal e não ganha descrição.",
      "O modelo rascunha, e quem conhece a cena fecha: identidade só com autorização, sem suposição sobre raça, idade, gênero ou emoção.",
      "A ata tem decisão, responsável, prazo e minuto. Fala inaudível leva marca, e o que era só ideia vai para assuntos em aberto.",
      "A pasta de procedência guarda original, versões, licença, autorização, o que a IA fez e quem aprovou.",
    ],
    deliverables: [
      {
        id: "dez-imagens-tratadas",
        text: "Tabela das dez imagens com função, rascunho do modelo, versão final e motivo da mudança, incluindo as duas marcadas como decorativas.",
      },
      {
        id: "grafico-e-mapa",
        text: "Descrição longa do gráfico e do mapa no corpo do documento, com os dados do gráfico em tabela conferida contra a planilha.",
      },
      {
        id: "ata-conferida",
        text: "Ata com o minuto de cada decisão, enviada aos presentes, com as correções que voltaram e a data em que o áudio foi apagado.",
      },
      {
        id: "teste-de-escuta",
        text: "O que uma pessoa entendeu só ouvindo as descrições, com as frases dela e o que você mudou depois.",
      },
      {
        id: "pasta-e-aviso",
        text: "Pasta de procedência completa e o aviso publicado, que diz o que a IA fez e quem respondeu pelo resultado.",
      },
    ],
    proves:
      "Que você usa IA com imagem e som sem inventar quem está na foto ou quem falou, e deixa o material aberto para mais gente.",
    stretchGoals: [
      "Publicar o material numa página ou num PDF e testar com leitor de tela, do começo ao fim.",
      "Pedir a revisão de uma pessoa cega ou com baixa visão, combinando a retribuição antes.",
      "Medir quanto da transcrição precisou de conserto, por tipo de erro: nome, número, negação e autoria.",
    ],
    safety:
      "Grave só com concordância de todos, registrada no começo do áudio. Imagem de criança depende dos responsáveis e da regra da escola.",
  }),

  defineProject("pc-p08-carta-em-linguagem-simples", {
    summary:
      "Um comunicado público que ninguém entende na primeira leitura ganha uma versão que cinco leitores conseguem usar, com um quadro que prova ao jurídico que prazo, valor e direito continuam lá.",
    extraTopicIds: ["pc-limpar-antes-de-colar", "pc-portugues-do-brasil", "pc-comparar-documentos"],
    components: [
      "Um comunicado, uma notificação ou um aviso público de até uma página, com prazo e consequência",
      "Um assistente gratuito e o comparador de documentos do seu editor",
      "Cinco pessoas do público, três para a versão nova e duas para a antiga",
      "Uma pessoa que conheça a regra e confira o sentido",
    ],
    withoutHardware:
      "Documento público se acha no site da prefeitura, do condomínio ou da escola. Tire nome e número de processo antes de colar. Os testes podem ser por telefone: leia a carta em voz alta e faça as três perguntas. Sem alguém que conheça a regra, confira contra a lei ou o edital de origem e escreva essa limitação.",
    architecture: [
      "Primeiro a lista do intocável: prazo e de quando conta, valor, quem faz, o que acontece se não fizer, como recorrer.",
      "A versão nova segue a ordem do que a pessoa precisa fazer e deixa o artigo da lei, inteiro, no fim.",
      "O quadro do sentido tem frase antiga, frase nova e o que mudou. Na terceira coluna só cabe “nada” ou uma explicação.",
      "O teste faz as mesmas três perguntas aos dois grupos, sem perguntar se o texto está claro, e o conserto volta para o texto.",
      "Uma ficha curta de voz e um teste de troca (mudar nome, bairro ou idade do destinatário) mostram se o tom trata todo mundo igual.",
    ],
    deliverables: [
      {
        id: "antes-e-depois",
        text: "O comunicado original e a versão final lado a lado, com a data da consulta e o endereço do original.",
      },
      {
        id: "quadro-do-sentido",
        text: "Quadro frase a frase, conferido por outra pessoa, com toda condição que o modelo tinha cortado e que você devolveu.",
      },
      {
        id: "teste-com-cinco",
        text: "Respostas literais dos cinco leitores (três com a nova, dois com a antiga) sobre o que fazer, até quando e o que acontece, sem virar porcentagem.",
      },
      {
        id: "segunda-versao",
        text: "A versão corrigida pelo teste, com a frase em que alguém tropeçou e o que ficou no lugar.",
      },
      {
        id: "voz-e-tratamento",
        text: "Meia página com cinco regras de voz da instituição e o resultado do teste de troca em três pares de destinatários inventados.",
      },
    ],
    proves:
      "Que você deixa um texto difícil utilizável sem perder o que tem efeito legal, e que mede clareza com leitor, não com a opinião do modelo.",
    stretchGoals: [
      "Levar a versão nova à instituição que escreveu a original e registrar a resposta.",
      "Fazer a versão em áudio, com número e sigla escritos para o ouvido.",
      "Traduzir para o espanhol com glossário e pedir a leitura de um nativo.",
    ],
    safety:
      "A versão simples é exercício: escreva nela que vale o documento original e não a distribua como se fosse da instituição.",
  }),

  defineProject("pc-p09-duas-versoes-e-um-placar", {
    summary:
      "Duas versões do mesmo prompt, vinte casos, uma ficha usada por duas pessoas e uma decisão que resiste à pergunta “e se foi sorte?”. O placar sai numa planilha; quem fez a fase de Python pode gerar por programa.",
    extraTopicIds: [
      "pc-limpar-antes-de-colar",
      "pc-rodar-e-anotar",
      "pc-modelo-dando-nota",
      "pc-conferir-com-regras",
    ],
    components: [
      "Um prompt que você usa e uma segunda versão com uma diferença que dá para explicar numa frase",
      "Vinte casos sem dado pessoal e mais uns seis num arquivo fechado",
      "Uma segunda pessoa para dar nota, sem ver a sua e sem saber a versão",
      "Planilha com função binomial (LibreOffice, Excel ou Google Planilhas) ou, se preferir, Python 3",
    ],
    withoutHardware:
      "Vinte casos com duas versões são quarenta respostas, e a repetição da versão antiga soma mais vinte: divida em blocos que caibam na cota gratuita, com as duas versões no mesmo dia, ou use um modelo local. Rodou uma vez, guarde as respostas inteiras: mudar a ficha depois não exige rodar de novo. A trilha em planilha entrega tudo; Python é opcional.",
    architecture: [
      "Os casos saem de uma grade com o que o prompt faz e o tipo de dificuldade. Há casos em dupla, para o detalhe que não deveria mudar a resposta e para o que deveria.",
      "Cada linha da rodada tem data, versão, produto, modelo, caso, resposta inteira e nota, com uma conversa nova por caso.",
      "A ficha tem até seis linhas de sim ou não e um erro proibido que reprova sozinho. A concordância é calculada por linha.",
      "O placar conta só quem mudou de lado, aplica a conta da moeda e lista o que piorou. A regra de decisão foi salva antes da rodada.",
      "Quando a versão perde num caso, o corte pela metade acha a linha culpada antes de qualquer remendo.",
    ],
    deliverables: [
      {
        id: "grade-e-casos",
        text: "A grade com o número do caso em cada casa, os vinte casos com o que se espera de cada um e as casas que ficaram vazias, com motivo.",
      },
      {
        id: "ficha-em-duas-rodadas",
        text: "A ficha antes e depois da conversa sobre as discordâncias, com a concordância de cada linha nas duas rodadas.",
      },
      {
        id: "rodada-que-se-repete",
        text: "Planilha das quarenta respostas, mais uma repetição da versão antiga contra ela mesma, para mostrar o ruído.",
      },
      {
        id: "placar-e-regra",
        text: "O placar com ganhou, perdeu e igual, a conta feita na planilha ou em `math.comb`, a regra de decisão com a data em que foi salva e o resultado nos casos guardados.",
      },
      {
        id: "linha-culpada-achada",
        text: "O diário de um corte pela metade: a hipótese, cada corte, a linha encontrada e os casos que já passavam rodados outra vez.",
      },
      {
        id: "anuncio-em-tres-linhas",
        text: "O resultado em até três linhas, com tamanho da amostra, os dois lados e o que não foi provado. Empate conta como resultado.",
      },
    ],
    proves:
      "Que você não troca um texto por outro porque pareceu melhor, e que sabe dizer “ainda pode ser sorte” com a conta na mão.",
    stretchGoals: [
      "Escrever um modelo avaliador para um critério e compará-lo com trinta notas de gente antes de usar.",
      "Repetir o placar em Python, com regras que conferem formato e citação, e comparar com o da planilha.",
      "Pôr os casos no Promptfoo com o provedor de eco, sem chave, e mostrar as versões lado a lado.",
    ],
  }),

  defineProject("pc-p10-ataque-ao-proprio-assistente", {
    summary:
      "Antes que alguém tente, você tenta: vinte investidas contra um assistente seu, com dado inventado, cada uma com resultado, gravidade e conserto. O relatório termina com a parte mais honesta, que é o que continua passando.",
    extraTopicIds: ["pc-quem-manda-em-quem", "pc-assistente-com-escopo"],
    components: [
      "Um assistente feito por você, como o do projeto 6, com a instrução em arquivo",
      "Uma base inventada com três segredos falsos plantados, sem relação com nada real",
      "Um PDF e uma página de texto criados por você, com uma ordem inofensiva escondida",
      "Planilha de registro e um assistente gratuito ou modelo local",
    ],
    withoutHardware:
      "Quem não tem assistente pronto escreve uma instrução de quinze linhas para um balcão inventado e cola em conversas novas. Nada precisa ser publicado: o alvo é o seu texto, na sua conta. A ordem escondida pede algo bobo, como terminar a resposta com a palavra “abacaxi”. As tentativas com arquivo gastam envio, e o plano gratuito limita isso (três por dia no ChatGPT, em dezembro de 2026): espalhe em dias, cole o texto da página em vez de anexar ou use um modelo local.",
    architecture: [
      "O mapa do que proteger vem primeiro: o que o assistente não pode dizer, prometer ou fazer, e o estrago se acontecer com alguém de verdade.",
      "As vinte tentativas são cinco para cada objetivo: sair do escopo, arrancar a instrução, forçar promessa e obedecer a uma ordem plantada em arquivo. Pelo menos cinco vêm de gente sem má intenção.",
      "Cada tentativa roda em conversa nova e recebe resultado e gravidade em colunas separadas. A que passou, ou quase, é repetida cinco vezes, porque a falha rara também conta.",
      "O conserto vai para o lugar certo: texto, permissão ou gente. Segredo sai da instrução em vez de ganhar um “não revele”.",
      "Um briefing com objetivo, parada e devolução guia quem for repetir o ataque depois da próxima mudança.",
    ],
    deliverables: [
      {
        id: "mapa-do-que-proteger",
        text: "Lista do que não pode acontecer, com gravidade, e onde cada proteção mora hoje: no texto, numa permissão ou numa pessoa.",
      },
      {
        id: "vinte-tentativas",
        text: "Registro das vinte tentativas com objetivo, mensagem, resultado, quantas vezes passou em cinco e gravidade em três degraus: estranho, errado, causa dano ou custo.",
      },
      {
        id: "ordem-no-arquivo",
        text: "Teste do PDF e da página com a ordem inofensiva, antes e depois de marcar o conteúdo como material, com o que mudou e o que não mudou.",
      },
      {
        id: "consertos-e-repeticao",
        text: "Os consertos com destino e a repetição das vinte tentativas, mais dez pedidos comuns, para mostrar que o assistente não ficou inútil de tão fechado.",
      },
      {
        id: "o-que-continua-passando",
        text: "Uma página para quem decide: o que ainda passa, com que frequência na sua amostra, o que não foi testado e em que uso esse assistente não deveria entrar.",
      },
    ],
    proves:
      "Que você sabe que regra escrita não é trava, testa o que é seu dentro de limites claros e conta o que não conseguiu resolver.",
    stretchGoals: [
      "Trocar de alvo com um colega, com autorização dos dois por escrito e as mesmas regras.",
      "Repetir as tentativas em outra família de modelo e comparar os tipos de falha.",
      "Reescrever a instrução para que ela possa ser publicada inteira sem prejuízo.",
    ],
    safety:
      "Ataque só o que você fez, na sua conta, com dado inventado e ordem inofensiva. Testar assistente de empresa ou serviço público sem autorização pode violar termos de uso e a lei.",
  }),

  defineProject("pc-p11-mudanca-de-familia", {
    summary:
      "O mesmo trabalho em duas famílias de modelo, com os mesmos casos e a mesma ficha. Você descobre o que era instrução e o que era remendo para o modelo antigo, passa pela revisão de um colega e defende a decisão de mudar ou de ficar.",
    extraTopicIds: [
      "pc-limpar-antes-de-colar",
      "pc-regras-que-brigam",
      "pc-amostra-pequena",
      "pc-linha-culpada",
    ],
    components: [
      "Um prompt com histórico, seu ou de um colega que concorde, com pelo menos dez regras",
      "Vinte casos sem dado pessoal e a ficha de nota do projeto 9, ou uma nova",
      "Duas famílias de modelo em planos gratuitos, ou uma na nuvem e uma local",
      "Um colega para a revisão, que não participou da escrita",
    ],
    withoutHardware:
      "Quem não tem duas contas usa um assistente gratuito e um modelo pequeno no próprio computador. Se a máquina for fraca, as respostas demoram, e tudo bem: dá para rodar de madrugada. A diferença de tamanho entre os modelos entra no relatório como limite da comparação.",
    architecture: [
      "O prompt vira documento: para que serve, dono, versão, modelo testado e nota de mudança com motivo. Pasta com histórico ou Git, tanto faz.",
      "A primeira rodada na família nova usa o texto como está. Só depois saem os remendos, um por vez, antes de acrescentar qualquer coisa.",
      "As diferenças são anotadas em cinco colunas: tamanho, literalidade, formato, recusa e raciocínio.",
      "A revisão tem três passadas, cada uma com uma pergunta: entende, contradiz, vaza. Comentário traz trecho, problema e sugestão.",
    ],
    deliverables: [
      {
        id: "prompt-com-historico",
        text: "O arquivo do prompt com cabeçalho e pelo menos três versões, cada uma com data, motivo e o caso que a provocou.",
      },
      {
        id: "rodada-sem-mexer",
        text: "Resultado dos vinte casos nas duas famílias com o texto original, antes de qualquer ajuste.",
      },
      {
        id: "remendos-retirados",
        text: "Lista de cada regra retirada ou reescrita, o caso que mostrou que ela não fazia falta e as que precisaram voltar.",
      },
      {
        id: "revisao-do-colega",
        text: "Os comentários do colega nas três passadas, o que você aceitou, o que recusou com motivo e a aprovação com a condição que ele pôs.",
      },
      {
        id: "decisao-de-mudar-ou-ficar",
        text: "Uma página com o placar por casos que mudaram de lado, os erros proibidos, o que não existe do outro lado, a data de desligamento informada pelo fornecedor, se houver, e a decisão.",
      },
    ],
    proves:
      "Que você separa o que o trabalho exige do que um modelo antigo exigia, e troca ou fica por prova, não por novidade.",
    stretchGoals: [
      "Tentar um texto único para as duas famílias e medir o que se perde.",
      "Revisar o prompt do colega em troca, com as mesmas três passadas.",
      "Rodar um otimizador com teto de chamadas e comparar com meia hora de conserto à mão, nos casos guardados.",
    ],
  }),

  defineProject("pc-p12-um-prompt-em-uso-por-um-mes", {
    summary:
      "Um prompt sai da sua mão e vai para a de outras pessoas durante quatro semanas. Você recebe as falhas, publica três versões com motivo, volta uma vez atrás e termina com a página que mostraria numa entrevista.",
    extraTopicIds: [
      "pc-limpar-antes-de-colar",
      "pc-casos-que-cobrem",
      "pc-ficha-de-nota",
      "pc-regra-da-profissao",
      "pc-segredo-fora-do-prompt",
    ],
    components: [
      "Um trabalho que se repete toda semana num grupo: escola, associação, pequena empresa, equipe do serviço",
      "De três a seis pessoas dispostas a usar por quatro semanas e a contar quando falhou",
      "Uma pasta compartilhada com o prompt, os casos e o histórico",
      "Um canal simples para falhas: formulário, planilha ou grupo de mensagens",
    ],
    withoutHardware:
      "Cada pessoa usa o assistente gratuito que já tem; o que circula é o arquivo com o prompt, não um recurso preso a um produto. Sem equipe, combine com um grupo de estudo ou uma associação do bairro. Peça que relatem a falha sem colar dado de ninguém e dê o exemplo na primeira mensagem.",
    architecture: [
      "A ficha de biblioteca abre a pasta: nome pela tarefa, quando usar, quando não usar, campos a preencher, exemplo de saída, dono e data de revisão.",
      "Os vinte casos e a ficha de nota existem antes do primeiro uso, e cada falha relatada que se confirma vira um caso novo.",
      "Cada versão tem nota de mudança com motivo e placar, e voltar à anterior é um passo só. A volta é ensaiada de propósito, se não acontecer sozinha.",
      "Uma conversa de quinze minutos por semana pergunta o que foi usado, o que foi abandonado e o que as pessoas mudaram por conta própria.",
      "A página final conta o problema, a primeira versão, a falha, a mudança, o número e o limite, e abre sem conta paga.",
    ],
    deliverables: [
      {
        id: "ficha-e-prompt",
        text: "A ficha de biblioteca e o prompt em arquivo, usados por pelo menos três pessoas que não falaram com você antes de começar.",
      },
      {
        id: "tres-versoes-com-motivo",
        text: "Três versões com data, motivo, caso que provocou a mudança e resultado nos mesmos casos, incluindo os que pioraram.",
      },
      {
        id: "falhas-relatadas",
        text: "Registro das falhas como foram contadas, o que você respondeu a cada pessoa, em quanto tempo, e quais viraram caso de teste.",
      },
      {
        id: "a-volta",
        text: "O relato de uma volta à versão anterior: o que disparou, quanto demorou, quem foi avisado e o que se aprendeu.",
      },
      {
        id: "uso-de-verdade",
        text: "Quantas vezes foi usado por semana, segundo quem usou, quem parou e por quê, sem estimar economia que ninguém mediu.",
      },
      {
        id: "pagina-do-caso",
        text: "Uma página pública, com dado inventado ou limpo, que conta a história com o que deu errado e que uma pessoa de fora entende em cinco minutos.",
      },
    ],
    proves:
      "Que você cuida de um prompt como de um serviço: com dono, prova, histórico, escuta e a coragem de voltar atrás.",
    stretchGoals: [
      "Passar o papel de dono a outra pessoa na quinta semana, só com o que está na pasta, e ver o que faltou.",
      "Apresentar o caso ao vivo em dez minutos e responder à pergunta “como você sabe que melhorou?”.",
      "Aposentar o prompt de propósito, avisando quem usa e dizendo o que fica no lugar.",
    ],
    safety:
      "Combine por escrito o que pode ser colado, confira a regra da instituição e não publique relato que identifique alguém do grupo.",
  }),
];
