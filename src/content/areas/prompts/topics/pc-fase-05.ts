import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_05: Topic[] = [
  defineTopic("pc-preparar-o-documento", {
    summary:
      "Descobrir o que o arquivo entrega de verdade e consertar antes de usar: página que é foto, coluna lida fora de ordem, cabeçalho repetido, tabela partida. Vinte minutos aqui evitam respostas erradas pela semana inteira.",
    why: "O contrato chegou por e-mail, abriu bonito e o assistente respondeu sem reclamar. Só que metade das páginas era fotografia, a tabela de multas quebrou no meio e o rodapé entrou no texto como se fosse cláusula. Nada disso aparece para você, porque o olho humano conserta sozinho. O modelo recebe o que o arquivo tem por dentro. Quem confere essa camada antes descobre a página muda em um minuto; quem não confere descobre na reunião, quando alguém pergunta de onde saiu aquele número.",
    subtopics: [
      {
        id: "pc-preparar-o-documento--texto-ou-foto",
        text: "PDF com texto ou PDF que é foto: tente selecionar uma frase e use a busca do leitor por uma palavra que você está vendo. Se nada é encontrado, a página é imagem. Faça o teste em três páginas espalhadas, porque um arquivo juntado de várias origens mistura os dois tipos",
      },
      {
        id: "pc-preparar-o-documento--reconhecer-e-reler",
        text: "Página que é foto passa pelo reconhecimento de texto, conhecido pela sigla OCR, que muitos leitores de PDF, aparelhos de digitalizar e celulares oferecem. Alguns assistentes leem a imagem direto. Nos dois casos, digitalização torta ou borrada estraga o resultado: Google e Anthropic pedem página na posição certa e legível",
      },
      {
        id: "pc-preparar-o-documento--ordem-de-leitura",
        text: "Duas colunas podem virar frases costuradas da esquerda para a direita. Copie a página para um editor simples e leia: se a linha 1 da coluna A emenda na linha 1 da coluna B, a ordem está quebrada. Copie coluna por coluna, ou exporte de novo do arquivo original",
      },
      {
        id: "pc-preparar-o-documento--cabecalho-repetido",
        text: "Cabeçalho, rodapé e número de página entram no meio do parágrafo e se repetem sessenta vezes. Além de ocupar espaço, partem a frase que atravessa duas páginas. Use localizar e substituir para tirar a linha repetida e junte de novo os parágrafos cortados",
      },
      {
        id: "pc-preparar-o-documento--tabela-partida",
        text: 'Tabela que continua na página seguinte perde o título das colunas, e "12" fica sem dizer se é mês, quantidade ou artigo. Repita o cabeçalho em cada pedaço ou junte tudo numa planilha. Célula mesclada vira buraco: preencha a informação em todas as linhas a que ela se refere',
      },
      {
        id: "pc-preparar-o-documento--numerar-secoes",
        text: 'Numere o que não tem número. Com "[S4] Multas" antes de cada parte, você pode pedir "responda e diga em qual S está" e conferir em segundos. Em texto que já tem artigo e inciso, mantenha a numeração original e não invente outra por cima',
      },
      {
        id: "pc-preparar-o-documento--nota-e-anexo",
        text: 'Nota de rodapé e anexo costumam guardar a exceção que muda o caso. Leve a nota para junto da frase a que pertence, entre colchetes, e confira se o anexo citado veio no mesmo arquivo. "Conforme Anexo II" sem o Anexo II é uma pergunta que o modelo não tem como responder',
      },
      {
        id: "pc-preparar-o-documento--tres-trechos",
        text: "Prova final com três trechos: um do começo, um do meio e um dentro de tabela. Peça a cópia exata de cada um e compare com o original, letra por letra nos números. Se um falhar, o conserto volta para o arquivo, e não para o pedido",
      },
    ],
    tools: [
      "Leitor de PDF com busca, para o teste de selecionar e encontrar",
      "Editor de texto simples, onde a ordem errada aparece",
      "LibreOffice ou outro editor, para remontar tabela e exportar de novo",
      "Cópia de trabalho do arquivo, com o original intocado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: o que acontece com cada página de um PDF",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/pdf-support",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Gemini: leitura de documentos, limites e boas práticas",
        url: "https://aistudio.google.com/docs/document-processing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: imagem girada, borrada ou pequena",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/vision",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Mande uma página problemática por vez e pergunte o que ele recebeu, antes de pedir qualquer análise. A comparação com o original é sua: ele pode descrever uma tabela que não viu inteira. Em arquivo com dado de gente, conserte e tire nomes na sua máquina primeiro.",
      prompt:
        'Vou enviar um documento que ainda não revisei. Nesta conversa você só faz o exame do arquivo; nenhuma pergunta sobre o conteúdo será respondida agora.\n\nOrigem do arquivo: [digitalizado, exportado do editor, baixado de um site, juntado de vários]\nO que já conferi: [seleciona texto? busca funciona? em quais páginas testei]\n\nDevolva um laudo curto:\n1. Páginas em que você não recebeu texto, ou recebeu só imagem. Use o número da página no arquivo.\n2. Lugares em que a frase parece emendada fora de ordem. Copie a emenda.\n3. Linhas que se repetem em muitas páginas e poderiam ser removidas.\n4. Tabelas: em que página começam, em que página terminam, e se o cabeçalho aparece em todas.\n5. Anexos, figuras e notas citados que não estão no arquivo.\n6. Copie, sem corrigir nada, as três primeiras linhas da página [n], a linha [descrição] da tabela da página [n] e a última frase do documento.\n\nOnde não tiver certeza, escreva "não sei dizer". Não conserte o texto por conta própria nem complete palavra cortada.',
    },
    challenge:
      "Procure um documento público com defeito de verdade: um diário oficial antigo, uma ata digitalizada, um folheto em duas colunas. Faça o exame dos oito pontos, conserte uma cópia e aplique a prova dos três trechos antes e depois. Entregue a lista de defeitos com a página, as duas versões, os três trechos comparados com o original e uma pergunta que o assistente respondia errado e passou a responder certo por causa do conserto.",
    mastery: [
      "Descobre em menos de cinco minutos se um arquivo tem texto, imagem ou os dois.",
      "Reconhece frase emendada por coluna e refaz a ordem de leitura.",
      "Entrega uma tabela partida como uma tabela só, com cabeçalho e sem célula vazia ambígua.",
      "Separa o defeito que se conserta no arquivo do que se resolve com um pedido melhor.",
    ],
    selfCheck: [
      {
        question: "A busca do leitor acha as palavras. Então o arquivo está bom?",
        answer:
          'Está bom nesse ponto. A busca prova que existe texto, e não que ele está na ordem certa nem que a tabela manteve as colunas. Copie um pedaço para um editor simples e leia. Também existe o caso do documento digitalizado com texto reconhecido por baixo, em que a busca funciona e troca "l" por "1" justamente nos valores.',
      },
      {
        question:
          "O assistente disse que o anexo prevê multa de 2%. O anexo não estava no arquivo. O que houve?",
        answer:
          'Ele completou com algo plausível. O texto principal fala em "multa prevista no Anexo II", e o pedido não avisava que o anexo faltava. Resolva na origem: junte o anexo ou escreva no topo "Anexo II não incluído; se a resposta depender dele, diga isso". Depois refaça a pergunta e veja se ele assume a falta.',
      },
      {
        question: "Vale a pena converter tudo para texto puro com marcação simples?",
        answer:
          "Vale para o que você vai usar muitas vezes, porque fica leve, na ordem certa e legível em qualquer ferramenta. Para uma consulta única, consertar duas páginas costuma bastar. Cuidado com o que se perde: gráfico, carimbo, assinatura e destaque em cor somem na conversão. Se algum deles importa, descreva-o em uma linha ou envie a página como imagem.",
      },
    ],
  }),
  defineTopic("pc-extrair-sem-pular-linha", {
    summary:
      "Tirar uma tabela de um documento longo com prova de que nada ficou para trás: contar primeiro, extrair por partes, anotar de onde veio cada linha, fechar o total e voltar só ao que faltou.",
    why: 'Pedir "liste todos os equipamentos do inventário" devolve uma tabela limpa, com 47 itens. O documento tem 52. Nada na resposta avisa que faltam cinco, e a tabela bem formatada dá confiança. Quem usa essa lista para comprar, pagar ou prestar contas carrega o buraco adiante. A saída é tratar a extração como um inventário de verdade, com contagem antes, recibo por linha e conferência no fim. Demora um pouco mais e termina num número que você consegue defender.',
    subtopics: [
      {
        id: "pc-extrair-sem-pular-linha--contar-antes",
        text: 'Conte antes de extrair, por um caminho que não dependa da extração: a busca do leitor por "item", a numeração do próprio documento, a contagem por página feita à mão. Escreva o número esperado. Se nem você sabe quantos são, a primeira tarefa é descobrir',
      },
      {
        id: "pc-extrair-sem-pular-linha--por-secao",
        text: 'Trabalhe por seção, uma resposta para cada, em vez de pedir o documento inteiro. Lista longa cansa a saída: o modelo pode resumir o fim, escrever "e demais itens" ou parar. Com pedaços de vinte linhas, o erro fica pequeno e tem endereço',
      },
      {
        id: "pc-extrair-sem-pular-linha--coluna-de-origem",
        text: "Toda linha leva a coluna de origem: página, seção e as primeiras palavras do trecho. É ela que permite conferir em segundos e descobrir linha inventada, porque o trecho não aparece quando você procura. Uma linha sem origem não entra na tabela",
      },
      {
        id: "pc-extrair-sem-pular-linha--vazio-e-ilegivel",
        text: "Combine três marcas diferentes: `NÃO CONSTA` quando o documento não traz o dado, `ILEGÍVEL` quando traz e não dá para ler, `CONFERIR` quando há dúvida. Célula vazia deveria ser proibida, porque ninguém sabe se ela é ausência ou esquecimento",
      },
      {
        id: "pc-extrair-sem-pular-linha--total-que-fecha",
        text: "Feche com um total que já existe no documento: valor do contrato, número de vagas, soma do rodapé. A planilha soma, e não o modelo. Quando não há total, use a contagem do começo. Diferença de um centavo ou de uma linha tem causa, e vale procurá-la",
      },
      {
        id: "pc-extrair-sem-pular-linha--segunda-passada",
        text: "A segunda passada procura só o que faltou. Mostre a lista de origens já encontradas e pergunte que trechos da seção 4 não aparecem nela. Refazer tudo do zero traz outra tabela, com outros buracos, e agora são duas listas para comparar",
      },
      {
        id: "pc-extrair-sem-pular-linha--item-repetido",
        text: 'Item repetido pode ser erro ou pode ser verdade: duas cadeiras iguais em salas diferentes são duas linhas. Não mande "remover duplicados". Marque os suspeitos, olhe a origem de cada um e decida. Continuação de tabela em outra página é a causa típica da repetição falsa',
      },
      {
        id: "pc-extrair-sem-pular-linha--amostra-e-parada",
        text: "Confira à mão as linhas de maior valor e mais vinte sorteadas, com regra de parada escrita antes: se aparecer um erro, confira todas as linhas daquela seção. Nenhum erro em vinte é um bom sinal, e ainda é compatível com até 13,9% de linhas erradas",
      },
    ],
    tools: [
      "Planilha com contagem esperada, contagem obtida e soma por seção",
      "Busca do leitor de PDF, para contar e para achar cada origem",
      "Função de sorteio da planilha, para escolher as linhas da amostra",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: reduzir invenção com citação literal",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Gemini: documentos, páginas e o que cada camada entrega",
        url: "https://aistudio.google.com/docs/document-processing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: boas práticas, com citar antes de concluir",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        'Dê ao assistente o trabalho braçal, por pedaços, e fique com as três contagens: a esperada, a obtida e a soma. Não pergunte "tem certeza de que pegou tudo?", porque a resposta será sim ou um pedido de desculpas. Pergunte por um trecho específico que deveria estar na tabela.',
      prompt:
        'Extração da seção [n] de [documento]. Contei [quantos] itens nela por este caminho: [busca, numeração, contagem à mão]. Só esta seção está abaixo.\n\n[cole a seção]\n\nColunas, nesta ordem: ordem | [campo 1] | [campo 2] | [campo 3] | página | primeiras seis palavras do trecho.\n\nCombinados:\n- copie valores como estão escritos, com a vírgula e a unidade do original;\n- dado ausente recebe NÃO CONSTA; dado que não dá para ler, ILEGÍVEL; dúvida entre duas leituras, CONFERIR e as duas leituras;\n- itens parecidos ficam em linhas separadas, com a palavra "igual?" na última coluna;\n- frase que cita o item sem ser o registro dele não vira linha; relacione essas frases depois da tabela;\n- não some, não ordene por valor e não agrupe.\n\nDepois da tabela, escreva quantas linhas saíram. Se for diferente da minha contagem, não ajuste para bater: diga quais trechos da seção parecem itens e ficaram fora, ou quais linhas talvez não devessem estar aí.',
    },
    challenge:
      "Escolha um documento público com pelo menos cinquenta itens e um total impresso, como a relação de bens de uma licitação ou o quadro de vagas de um edital. Conte, extraia por seção, feche o total e faça a segunda passada. Confira os cinco maiores valores e vinte linhas sorteadas. Entregue a planilha com a origem de cada linha, as três contagens, a lista do que só apareceu na segunda passada, os erros da amostra e a regra de parada que você escreveu antes de começar.",
    mastery: [
      "Obtém a contagem esperada por um caminho independente da extração.",
      "Localiza no documento qualquer linha da tabela em menos de meio minuto, pela coluna de origem.",
      "Explica a diferença entre dado ausente, ilegível e duvidoso e usa a marca certa.",
      "Fecha o total pela planilha e encontra a causa de cada diferença.",
      "Aplica a regra de parada mesmo quando ela dá mais trabalho.",
    ],
    selfCheck: [
      {
        question: "A soma da minha tabela bateu com o total do documento. Posso pular a amostra?",
        answer:
          "Não por completo. A soma fecha mesmo com nome trocado, data errada ou dois valores invertidos entre linhas, porque nada disso altera o total. Ela também fecha quando um erro para mais compensa um para menos, o que é raro e acontece. Confira pelo menos as colunas que não entram na soma, nas vinte linhas sorteadas.",
      },
      {
        question: "Pedi de novo, do zero, e vieram 50 linhas em vez de 47. Fico com a maior?",
        answer:
          "Fique com as duas até entender a diferença. A lista maior pode ter achado três itens verdadeiros, pode ter partido três em dois ou pode ter transformado menções em registros. Compare pela coluna de origem: o trecho que só existe numa delas é o que precisa ser aberto no documento. Depois junte numa tabela só, com a contagem explicada.",
      },
      {
        question: "Por que não pedir direto o arquivo de planilha pronto?",
        answer:
          "Pode pedir, desde que a conferência seja a mesma. O arquivo pronto esconde melhor o buraco, porque chega com cabeçalho e cor. Alguns assistentes leem o documento com um programa que eles mesmos escrevem e outros leem como texto, e isso muda o tipo de erro. A contagem de antes, a origem por linha e o total valem para os dois casos.",
      },
    ],
  }),
  defineTopic("pc-resumo-para-decidir", {
    summary:
      "Resumir a partir da decisão que alguém vai tomar, guardando prazo, valor, obrigação e exceção com o lugar de cada um. A prova é prática: uma pessoa decide só com o resumo e depois confere no original.",
    why: '"Resuma este relatório" devolve um texto correto que conta do que o relatório trata. Quem precisa decidir se renova o contrato até sexta continua sem saber o prazo de aviso, e a frase "salvo se houver débito" sumiu no caminho. Resumo é sempre escolha do que perder. Quando ninguém diz qual é a decisão, o modelo escolhe pelo que ocupa mais espaço no texto, e o que muda a vida das pessoas costuma caber em meia linha. Com a pergunta na frente, o mesmo documento rende um resumo diferente, e melhor.',
    subtopics: [
      {
        id: "pc-resumo-para-decidir--pergunta-que-decide",
        text: 'Comece pela pergunta e por quem vai responder a ela: "a diretora decide na quinta se prorroga ou abre nova licitação". O mesmo relatório rende um resumo para a diretora, outro para o fiscal e outro para o fornecedor. Sem a pergunta, peça um índice, e não um resumo',
      },
      {
        id: "pc-resumo-para-decidir--quatro-que-nao-somem",
        text: 'Quatro coisas não podem sumir: prazo, valor, obrigação e exceção. Peça que apareçam mesmo quando ocupam uma linha no original, com o número copiado e nunca arredondado. "Cerca de um mês" no lugar de "20 dias úteis" já é outra decisão',
      },
      {
        id: "pc-resumo-para-decidir--salvo-se",
        text: 'Caça ao "salvo se": procure no original "exceto", "salvo", "desde que", "a menos que", "ressalvado", "a partir de". Cada um precisa ter destino no resumo ou uma justificativa para ter saído. É uma perda cara, porque a frase resumida continua verdadeira na aparência',
      },
      {
        id: "pc-resumo-para-decidir--lugar-de-cada-ponto",
        text: "Todo ponto leva o lugar de onde veio, entre parênteses: página, cláusula, minuto. Isso muda o comportamento de quem lê, porque a dúvida se resolve em meio minuto em vez de virar outra reunião. Ponto sem lugar é interpretação do modelo, e deve estar marcado assim",
      },
      {
        id: "pc-resumo-para-decidir--camadas-de-leitura",
        text: "Escreva em camadas: uma linha com a resposta, cinco com o que sustenta, meia página com condições e números. É a pirâmide invertida do jornalismo, em que cortar pelo fim não estraga o começo. Quem só ler a primeira linha precisa sair com a coisa certa",
      },
      {
        id: "pc-resumo-para-decidir--o-que-ficou-de-fora",
        text: 'Peça a lista do que ficou de fora, em títulos: "não resumi: histórico da empresa, metodologia, anexos 3 a 5". Quem decide vê o tamanho do que não leu e pode abrir. Resumo que não confessa o corte parece completo',
      },
      {
        id: "pc-resumo-para-decidir--opiniao-no-lugar-de-fato",
        text: 'Separe o que o documento afirma do que ele recomenda e do que o modelo concluiu. "O relatório sugere renovar" é diferente de "convém renovar". Três rótulos no começo da linha bastam: `diz`, `recomenda`, `minha leitura`',
      },
      {
        id: "pc-resumo-para-decidir--prova-da-decisao",
        text: "Prova da decisão: entregue o resumo a uma pessoa, peça que decida e escreva por quê; depois ela lê o original. Se a decisão mudar, o que faltava era essencial. Guarde esses casos, porque eles mostram que tipo de coisa o seu pedido deixa cair",
      },
    ],
    tools: [
      "Busca do editor por palavras de exceção, no original e no resumo",
      "Marca-texto em quatro cores: prazo, valor, obrigação, exceção",
      "Uma pessoa que não leu o documento, para a prova da decisão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Nielsen Norman Group: pirâmide invertida",
        url: "https://www.nngroup.com/articles/inverted-pyramid/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: citar o trecho e admitir o que não consta",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: boas práticas para documento longo",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Marque você mesmo, antes, os prazos e as exceções do original; em documento de dez páginas são quinze minutos. Depois peça o resumo e procure cada marca nele. Se pular essa etapa, você vai avaliar o texto pela fluência, e fluência não mostra o que sumiu.",
      prompt:
        'Alguém vai decidir isto lendo só o seu texto: [decisão, com as opções possíveis e a data limite].\nQuem decide: [cargo], que já sabe [o quê] e tende a perguntar [dúvida típica].\n\nDocumento, sem dado pessoal:\n[cole ou anexe]\n\nEscreva nesta ordem:\nRESPOSTA CURTA: uma frase que diz o que o documento permite concluir sobre a decisão. Se ele não permite, diga o que falta.\nCONDIÇÕES: cada prazo, valor, obrigação e exceção que pesa na decisão, um por linha, com o número copiado e o lugar no documento.\nCONTRA: o trecho mais forte a favor da opção que você não destacou.\nFORA DO RESUMO: títulos do que você deixou de lado, com uma palavra de motivo.\n\nComece cada linha com `diz`, `recomenda` ou `minha leitura`, conforme a origem. Não arredonde, não troque "deve" por "pode" nem junte duas condições numa frase só. Ao terminar, procure no documento as palavras "salvo", "exceto", "desde que" e "a partir de" e informe quantas vezes cada uma apareceu e quantas entraram no resumo.',
    },
    challenge:
      "Escolha um documento público que sustente uma decisão, como as regras de um financiamento estudantil ou o edital de uma bolsa. Escreva a pergunta, marque as quatro coisas que não podem sumir e produza o resumo em camadas. Dê o resumo a uma pessoa e peça a decisão por escrito; em seguida, ela lê o original e diz se manteria. Entregue o original marcado, o resumo, as duas respostas da pessoa e a lista das exceções com o destino de cada uma.",
    mastery: [
      "Formula a decisão, quem decide e até quando antes de pedir qualquer resumo.",
      "Encontra no original todas as palavras de exceção e mostra o destino de cada uma.",
      "Escreve uma primeira linha que não engana quem parar nela.",
      "Distingue o que o documento diz, o que recomenda e o que foi concluído depois.",
    ],
    selfCheck: [
      {
        question: "O resumo está ótimo, mas a pessoa decidiu errado. De quem é a falha?",
        answer:
          'Olhe o que faltou para a decisão certa. Se a condição estava no original e não chegou ao resumo, o pedido precisa mudar. Se estava no resumo, na quinta linha da terceira camada, o problema é a ordem. Se nem o original trazia, a decisão dependia de outra fonte, e a frase "o documento não permite concluir" deveria estar no topo.',
      },
      {
        question: "Posso pedir um resumo de uma página para um documento de duzentas?",
        answer:
          "Pode, se a pergunta for uma só. Uma página comporta uma decisão com suas condições; não comporta um retrato fiel de duzentas páginas. Quando a pessoa quer conhecer o documento, entregue um índice comentado, com uma linha por capítulo, e ofereça o resumo de decisão para as partes que ela escolher.",
      },
      {
        question:
          'O texto dizia "deverá apresentar, sempre que solicitado", e o resumo ficou "deverá apresentar". Isso importa?',
        answer:
          'Importa, porque a obrigação passou de eventual para permanente. A frase nova parece mais limpa e cria um trabalho que o contrato não pede. Esse tipo de perda não aparece numa leitura rápida. Por isso o pedido manda copiar condições e o fim do processo compara as palavras de exceção, em vez de confiar na impressão de que "está tudo aí".',
      },
    ],
  }),
  defineTopic("pc-comparar-documentos", {
    summary:
      "Achar todas as diferenças entre duas versões com o comparador do editor e só depois usar o modelo, para explicar o efeito de cada mudança e procurar o que sumiu sem que ninguém notasse.",
    why: 'A outra parte devolveu a minuta com o recado "só ajustei umas vírgulas". Entre as vírgulas, "deverá" virou "poderá" e o prazo caiu de 30 para 20 dias. Ler as duas versões em paralelo cansa, e o olho completa o que espera encontrar. Pedir a comparação ao assistente também falha: ele pode deixar passar uma diferença ou apontar outra que não existe. O editor de texto faz a parte mecânica sem se distrair. Sobra para você, com ajuda do modelo, a parte que exige julgamento.',
    subtopics: [
      {
        id: "pc-comparar-documentos--comparador-primeiro",
        text: "O comparador vem primeiro, porque confere caractere por caractere e não cansa. No LibreOffice, abra a versão mais nova e use Arquivo, Comparar documentos; no Word, guia Revisão, Comparar. O resultado sai com marcas de inclusão e exclusão, numa cópia que você pode percorrer",
      },
      {
        id: "pc-comparar-documentos--ajuda-do-preparo",
        text: "Prepare as duas versões do mesmo jeito: mesma origem, mesma conversão, sem cabeçalho repetido. Se uma veio de PDF e a outra do editor, quebra de linha e aspas geram centenas de diferenças falsas, e a que importa some no meio. Confira também se está comparando os arquivos certos, pela data",
      },
      {
        id: "pc-comparar-documentos--quatro-tipos",
        text: "Classifique em quatro tipos: incluído, retirado, alterado e mudado de lugar. O último engana o comparador, que mostra uma exclusão aqui e uma inclusão ali. Antes de dar um trecho por retirado, busque uma frase dele no documento novo",
      },
      {
        id: "pc-comparar-documentos--deve-pode",
        text: 'Procure troca de verbo e de alcance: "deve" por "pode", "e" por "ou", "todos" por "os", "imediatamente" por "oportunamente", "dias úteis" por "dias". São poucas letras, e o comparador as marca do mesmo tamanho que uma vírgula. Faça uma busca separada por elas',
      },
      {
        id: "pc-comparar-documentos--numero-e-prazo",
        text: "Números, prazos, percentuais e nomes ganham uma tabela própria: valor antigo, valor novo, cláusula, quem ganha. Confira também o que depende deles, porque um prazo menor na cláusula 5 pode deixar impossível o aviso previsto na cláusula 9, que ninguém tocou",
      },
      {
        id: "pc-comparar-documentos--efeito-por-parte",
        text: "Aqui o modelo ajuda: para cada diferença que você já tem, pergunte o que muda na prática para cada lado e que situação concreta a revelaria. Dê a ele a lista de mudanças, com os dois textos de cada uma. Assim ele explica, e não caça",
      },
      {
        id: "pc-comparar-documentos--ausencia-que-ninguem-nota",
        text: "Ausência é o mais difícil de ver. Liste as cláusulas esperadas nesse tipo de documento ou as da versão anterior, e confirme uma por uma no texto novo. Feche com o registro: arquivos comparados, data, ferramenta, quem conferiu e o que ficou para decidir",
      },
    ],
    tools: [
      "Comparador do LibreOffice Writer ou do Word",
      "Tabela de mudanças com cláusula, antes, depois, tipo, efeito e situação",
      "Busca do editor pelas palavras curtas que mudam obrigação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "LibreOffice: comparar versões de um documento",
        url: "https://help.libreoffice.org/latest/pt-BR/text/shared/guide/redlining_doccompare.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Word: comparar e mesclar duas versões",
        url: "https://support.microsoft.com/pt-br/word/compare-and-merge-two-versions-of-a-document",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Git: como uma ferramenta de texto puro mostra diferenças",
        url: "https://git-scm.com/docs/git-diff",
        free: true,
        lang: "en",
        note: "Para curiosos: a opção de comparar palavra a palavra mostra por que texto puro facilita a conferência.",
      },
    ],
    ai: {
      strategy:
        'Entregue ao assistente a tabela que saiu do comparador, nunca os dois arquivos com a pergunta "o que mudou?". Ele explica consequência e levanta hipótese de conflito entre cláusulas. Em contrato e norma, essa explicação é pauta para quem entende do assunto, e não conclusão.',
      prompt:
        'Comparei duas versões de um [contrato, regulamento, plano] com o comparador do editor. Todas as diferenças que ele encontrou estão na tabela; não procure outras.\n\nPartes envolvidas: [A, papel] e [B, papel]. Eu represento [qual].\nContexto que não muda: [objeto, valor em jogo, prazo geral]\n\nnº | cláusula | texto antigo | texto novo\n1 | [..] | [..] | [..]\n2 | [..] | [..] | [..]\n\nPara cada número:\n- o que passa a ser obrigatório, permitido ou proibido, e para quem;\n- uma cena concreta em que a mudança faria diferença, com data e fato;\n- outras cláusulas da tabela que ficam incompatíveis com ela;\n- peso: só redação, afeta o dia a dia, afeta direito ou dinheiro.\n\nDepois, escreva três perguntas que eu deveria fazer à outra parte, começando pela diferença que o recado dela não mencionou. Não diga se devo aceitar. Quando a consequência depender de lei ou de fato que não está aqui, escreva "depende de" e o quê.',
    },
    challenge:
      "Pegue um texto público com duas versões, como o estatuto de uma associação antes e depois da reforma. Rode o comparador, classifique cada diferença nos quatro tipos e faça a busca por verbo e alcance. Peça ao assistente, sem usar o comparador, a lista do que mudou nos mesmos arquivos. Entregue a tabela completa, a lista do assistente com o que ele deixou passar e o que inventou, e um parágrafo com as três mudanças de maior efeito.",
    mastery: [
      "Produz a lista completa de diferenças com o comparador, em arquivos preparados do mesmo jeito.",
      "Reconhece trecho que mudou de lugar e não o registra como retirado.",
      "Encontra troca de verbo, de conectivo e de unidade que altera obrigação.",
      "Mostra o que o assistente perdeu ou inventou quando comparou sozinho.",
    ],
    selfCheck: [
      {
        question: "O comparador marcou 300 diferenças, e a maioria é espaço e aspas. Desisto dele?",
        answer:
          "Conserte a entrada. Esse volume aparece quando os arquivos vieram de caminhos diferentes. Converta os dois do mesmo jeito, padronize aspas e quebras de linha com localizar e substituir, tire cabeçalhos e rode de novo. Se ainda houver muito ruído, filtre as mudanças pequenas numa segunda leitura, mas só depois de procurar nelas os verbos e os números.",
      },
      {
        question:
          "O assistente encontrou uma diferença que o comparador não mostrou. Quem está certo?",
        answer:
          "Abra os dois textos no lugar indicado. Se as frases são idênticas, ele inventou. Se são diferentes, talvez você tenha comparado o arquivo errado, ou a mudança esteja em caixa de texto, nota ou imagem, que nem todo comparador alcança. Vale descobrir qual foi o caso, porque isso diz onde o seu método tem um ponto cego.",
      },
      {
        question:
          "A versão nova não tem nada marcado sobre rescisão. Isso quer dizer que está igual?",
        answer:
          "Quer dizer que o comparador não viu mudança ali, ou que a cláusula já faltava na versão anterior. Compare com a lista do que esse tipo de documento costuma ter. Ausência que existe nas duas versões nunca aparece em vermelho, e é justamente por isso que a conferência por lista entra depois do comparador.",
      },
    ],
  }),
  defineTopic("pc-duvida-em-consulta", {
    summary:
      "Transformar uma dúvida em poucas palavras que o buscador ou o acervo reconhece: o nome oficial, o sinônimo, a sigla, o lugar e o período. Vale para a internet, para a intranet e para a busca que o assistente faz por você.",
    why: '"O estagiário pode faltar para fazer prova?" é uma boa dúvida e uma consulta ruim, porque o documento que responde fala em "redução de jornada em período de avaliação". Quem procura com as próprias palavras acha blog; quem procura com as palavras do documento acha a regra. O mesmo vale quando o assistente pesquisa: ele escreve a consulta a partir do que você disse, e herda a palavra errada. Aprender a trocar de vocabulário economiza a tarde inteira e mostra quando a informação não está mesmo em lugar nenhum.',
    subtopics: [
      {
        id: "pc-duvida-em-consulta--palavra-do-documento",
        text: 'Palavra de quem pergunta e palavra de quem escreveu: "conta de luz" é "fatura de energia elétrica", "mandar embora" é "rescisão". Faça duas colunas antes de buscar. Se não conhece a palavra técnica, a primeira consulta serve só para descobri-la numa página confiável',
      },
      {
        id: "pc-duvida-em-consulta--sigla-e-nome-oficial",
        text: "Sigla, nome por extenso e apelido são três consultas. Lei tem número, nome e apelido; órgão muda de nome com o governo. Busque o nome antigo quando procurar documento antigo, porque ninguém voltou para corrigir o texto de dez anos atrás",
      },
      {
        id: "pc-duvida-em-consulta--uma-consulta-por-assunto",
        text: 'Uma consulta por assunto. "Bolsa de estudo prazo documentos renda recurso" devolve página genérica que cita tudo. Separe em quatro buscas curtas e anote o resultado de cada uma. Dúvida composta também se quebra: primeiro qual é a regra, depois a quem ela se aplica',
      },
      {
        id: "pc-duvida-em-consulta--aspas-site-periodo",
        text: "Quatro sinais mudam o resultado no Google: aspas para a expressão exata, `site:` para um domínio, `filetype:pdf` para o tipo de arquivo, `after:` e `before:` para o período. Sem espaço depois dos dois-pontos. Buscador interno costuma ter outros sinais, então leia a ajuda dele",
      },
      {
        id: "pc-duvida-em-consulta--largo-depois-estreito",
        text: "Comece largo, com duas ou três palavras, olhe o vocabulário dos primeiros resultados e estreite com as palavras que encontrou ali. Começar com nove termos entre aspas esconde o documento que diz a mesma coisa de outro jeito",
      },
      {
        id: "pc-duvida-em-consulta--variacoes-julgadas",
        text: "Peça variações ao modelo e julgue cada uma. Ele é bom em sinônimo, termo antigo, termo de outra região e nome em inglês. Também inventa nome oficial com cara de verdadeiro: se o termo não aparece em nenhum resultado, ele pode não existir",
      },
      {
        id: "pc-duvida-em-consulta--busca-vazia-informa",
        text: 'Busca sem resultado informa, desde que você saiba o que ela procurou. Anote consulta, lugar e data. Antes de escrever "não existe", tente três vocabulários e dois lugares. "Não encontrei em X, com Y, em tal dia" é uma frase honesta; "não existe" promete mais do que a busca mostrou',
      },
      {
        id: "pc-duvida-em-consulta--a-consulta-do-assistente",
        text: "Quando o assistente pesquisa, olhe que palavras ele usou e que páginas abriu, se o produto mostrar. Você pode mandar as consultas prontas e pedir que ele não troque os termos. Resultado ruim com consulta boa é falta de fonte; com consulta ruim, é só vocabulário",
      },
    ],
    tools: [
      "Tabela de vocabulário: palavra minha, palavra do documento, sigla, nome antigo",
      "Diário de busca com consulta, lugar, data e o que veio",
      "Buscador comum e a busca do próprio site oficial",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: refinar pesquisas com aspas, site e período",
        url: "https://support.google.com/websearch/answer/2466433?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "LexML: busca em leis, projetos e decisões do país",
        url: "https://www.lexml.gov.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Gemini: como o modelo usa resultados de busca e mostra as fontes",
        url: "https://aistudio.google.com/docs/google-search",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente como dicionário de vocabulário, antes de usá-lo como buscador. Peça os nomes que aquele assunto recebe em lei, em manual e na fala comum e teste você mesmo dois ou três. A pesquisa automática fica melhor depois que você entrega as palavras certas.",
      prompt:
        'Minha dúvida, do jeito que eu falaria: "[dúvida]".\nOnde acho que a resposta está: [lei, regulamento interno, manual do fabricante, artigo, não sei]\nJá tentei buscar: [consultas] e veio [o que veio].\n\nAinda não responda à dúvida. Me ajude a procurar.\n\n1. Diga o que alguém precisaria saber para responder a ela, em até três perguntas menores.\n2. Para cada pergunta menor, escreva o vocabulário: como a lei ou o manual chamaria isso, sigla, nome antigo, expressão popular, nome em inglês se fizer sentido. Ponha "?" no termo de que você não tem certeza.\n3. Monte seis consultas curtas, da mais larga para a mais estreita, e diga em que lugar eu devo usar cada uma e o que espero ver se ela funcionar.\n4. Aponte uma palavra da minha dúvida que tem outro sentido nesse assunto e pode trazer resultado errado.\n5. Diga que tipo de página eu devo ignorar nesse tema e por quê.\n\nCada consulta com no máximo cinco palavras, fora os sinais de busca.',
    },
    challenge:
      "Escolha três dúvidas reais de atendimento, do tipo que chega por mensagem. Para cada uma, registre a primeira consulta que você faria, a tabela de vocabulário e a consulta que achou a regra. Inclua uma dúvida cuja resposta você não encontrou. Entregue o diário com pelo menos quinze consultas, lugar e data de cada uma, o endereço da página oficial que respondeu e a frase honesta que você escreveria para o caso sem resposta.",
    mastery: [
      "Traduz uma dúvida falada para os termos que o documento usa.",
      "Combina aspas, `site:` e período para sair de resultado genérico.",
      "Descarta sugestão de termo que não aparece em nenhuma fonte.",
      "Registra uma busca sem resultado de modo que outra pessoa não precise repeti-la.",
    ],
    selfCheck: [
      {
        question: "Busquei a frase exata da dúvida entre aspas e veio zero. A regra não existe?",
        answer:
          "Só dá para dizer que ninguém escreveu com aquelas palavras. Aspas pedem a expressão idêntica, e a chance de o documento repetir a sua frase é pequena. Tire as aspas, use duas palavras do assunto e olhe como as páginas oficiais falam. Depois volte com a expressão delas entre aspas, que é quando esse sinal ajuda.",
      },
      {
        question:
          "O assistente respondeu com base em cinco páginas, todas de propaganda. Como melhorar?",
        answer:
          'Dê as consultas e os lugares: "procure em `site:gov.br` por estes termos, e só depois fora dali". Diga também que tipo de página não serve. Se mesmo assim só vier propaganda, talvez a regra tenha outro nome, ou o assunto não seja regulado por aquele órgão. O próximo passo é descobrir quem publica sobre o tema.',
      },
      {
        question: "Por que anotar consulta que não deu em nada?",
        answer:
          'Porque daqui a um mês você, ou a colega, vai fazer a mesma busca. O registro com termo, lugar e data mostra o que já foi tentado e dá uma pista: três vocabulários vazios no site do órgão sugerem ligar para lá. Também protege a resposta, já que "não localizei em tal acervo até tal dia" é algo que se pode provar.',
      },
    ],
  }),
  defineTopic("pc-trecho-buscado-no-pedido", {
    summary:
      "Montar à mão o pacote que um bom buscador entregaria: poucos trechos, cada um com título, data, lugar e o contexto que faltava, mais a permissão de responder que a informação não está ali.",
    why: 'Você achou a regra em três páginas e colou os três parágrafos no pedido. Um diz "o prazo será contado em dobro neste caso", e nenhum diz qual caso. Outro é de 2019. O assistente junta tudo numa resposta segura e ninguém percebe a costura. Quem monta um pacote bom aprende também a exigir isso de um sistema: quando a empresa contratar uma busca com IA, você vai saber pedir trecho identificado, data visível e a frase "não encontrei" no lugar de um palpite.',
    subtopics: [
      {
        id: "pc-trecho-buscado-no-pedido--inteiro-ou-trecho",
        text: "Documento inteiro ou só o trecho? Se o documento é um e cabe com folga, mande inteiro, porque o contexto vem junto. A Anthropic sugere pôr a base toda no pedido quando ela tem menos de 200 mil tokens, algo como 500 páginas; é conta para quem monta sistema, e no plano gratuito a janela é bem menor. Trecho é para acervo maior, conta apertada ou resposta que precisa ser conferida rápido",
      },
      {
        id: "pc-trecho-buscado-no-pedido--poucos-e-identificados",
        text: "Poucos trechos e todos com etiqueta: título, órgão ou autor, data, página ou artigo. Cinco trechos escolhidos se conferem em dez minutos; trinta ninguém confere. Se você não consegue preencher a etiqueta, ainda não sabe de onde o texto veio",
      },
      {
        id: "pc-trecho-buscado-no-pedido--isto-sem-dono",
        text: 'Trecho perde o dono do "isto". "O valor será reduzido à metade nesse caso" precisa de uma linha antes: "trata-se de cancelamento feito pela escola". Escreva esse contexto entre colchetes, como nota sua, para não misturar a sua frase com a do documento',
      },
      {
        id: "pc-trecho-buscado-no-pedido--palavra-definida-longe",
        text: 'Palavra definida longe dali muda o sentido: "beneficiário", num regulamento, pode excluir dependente. Leve a definição junto, como um trecho a mais. O mesmo vale para a exceção que fica dois artigos depois, fácil de perder num corte por assunto',
      },
      {
        id: "pc-trecho-buscado-no-pedido--ordem-dos-trechos",
        text: "Ordem dos trechos: o que decide primeiro, o que completa depois, a pergunta no fim. Em texto longo o lugar pesa no acerto, e ninguém garante qual posição é a melhor no seu modelo. Se a resposta depende de um trecho só, teste com ele no começo e no meio",
      },
      {
        id: "pc-trecho-buscado-no-pedido--trechos-que-discordam",
        text: "Trechos que discordam ficam os dois, com as datas, e uma instrução: apontar o conflito e seguir a ordem de preferência que você escreveu. Tirar um deles por conta própria esconde de quem vai ler que existe disputa",
      },
      {
        id: "pc-trecho-buscado-no-pedido--so-com-o-que-veio",
        text: 'Peça resposta só com o que veio e com a etiqueta ao lado de cada afirmação. Combine a frase exata para a falta: "não está nos trechos enviados". Ele ainda pode misturar conhecimento próprio, então a etiqueta serve para você abrir e ler',
      },
      {
        id: "pc-trecho-buscado-no-pedido--pergunta-sem-resposta",
        text: "Inclua sempre uma pergunta de controle cuja resposta não está no pacote. Se ela vier respondida com segurança, o resto da resposta perde crédito. Troque de pergunta a cada pacote, porque o interesse é ver se o combinado é cumprido hoje",
      },
    ],
    tools: [
      "Modelo de etiqueta: título, origem, data, lugar, nota de contexto",
      "Planilha de perguntas, com a de controle marcada",
      "Os documentos originais abertos ao lado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: por que um trecho perde o contexto",
        url: "https://www.anthropic.com/research/contextual-retrieval",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: resultados de busca com título e origem",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/search-results",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Gemini: contexto longo e onde pôr a pergunta",
        url: "https://aistudio.google.com/docs/long-context",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Antes da pergunta, passe os trechos por um leitor que não conhece o assunto: o assistente aponta cada "isso", "neste caso" e palavra definida em outro lugar. Você completa com o original na mão. A etiqueta quem escreve é você, porque data e origem inventadas são piores que nenhuma.',
      prompt:
        'Revise este pacote de trechos antes de eu usá-lo para responder a perguntas. Você ainda não vai responder a nada.\n\nAssunto: [assunto]\nOrdem de preferência se houver conflito: [ex.: norma, depois manual, depois aviso]\n\n[T1] título: [..] | origem: [..] | data: [..] | lugar: [..]\n"[trecho copiado]"\n[T2] título: [..] | origem: [..] | data: [..] | lugar: [..]\n"[trecho copiado]"\n[...]\n\nPara cada T, responda:\n- que palavras apontam para algo que não está no trecho (isso, tal hipótese, o referido prazo) e o que preciso buscar no original;\n- que termo parece ter definição própria em outro ponto do documento;\n- se a data permite saber que ele ainda vale.\n\nPara o conjunto:\n- pares que se contradizem, com o trecho dos dois lados;\n- pares que dizem o mesmo, para eu tirar um;\n- três perguntas que este pacote consegue responder por inteiro e duas que ele parece responder, mas não responde.\n\nSe eu esqueci a origem ou a data de algum, pare nele e me diga; não deduza.',
    },
    challenge:
      "Escolha um regulamento longo e uma pergunta que dependa de pelo menos três pontos dele. Monte dois pacotes: um só com os parágrafos copiados e outro com etiqueta, nota de contexto e definição. Faça aos dois as mesmas cinco perguntas, uma delas sem resposta no material. Entregue os pacotes, as dez respostas marcadas como certa, errada ou sem apoio, o que cada nota de contexto consertou e uma lista de cinco exigências para um sistema de busca que a sua equipe fosse contratar.",
    mastery: [
      "Decide entre documento inteiro e trechos pela quantidade de texto e pela facilidade de conferir.",
      "Completa um trecho órfão com a linha de contexto, sem misturá-la à citação.",
      "Mantém no pacote dois trechos em conflito e escreve como o conflito deve aparecer na resposta.",
      "Usa uma pergunta de controle para decidir se confia no restante.",
    ],
    selfCheck: [
      {
        question: "Por que não colar logo vinte trechos, para garantir?",
        answer:
          "Porque você deixa de conferir. Além disso, trechos parecidos trazem exceções e datas diferentes, e o modelo pode costurar a regra de um com o prazo de outro. Escolha os que decidem, some as definições de que eles precisam e guarde os outros numa lista. Se a resposta ficar incompleta, você sabe qual acrescentar.",
      },
      {
        question:
          "A resposta veio com a etiqueta certa e uma informação que não está no trecho. Como isso acontece?",
        answer:
          "A etiqueta também é texto gerado: o modelo aprendeu que afirmações vêm com `[T2]` do lado e pode colocá-la numa frase que saiu do conhecimento dele. A etiqueta indica onde conferir; ela não prova. Abra o T2 e procure a informação. Se não estiver lá, a frase sai ou ganha outra fonte.",
      },
      {
        question: "O que esse trabalho manual tem a ver com o sistema de busca da empresa?",
        answer:
          'O sistema faz a mesma coisa em escala: corta documentos, escolhe trechos e os entrega ao modelo. Se ele entrega pedaço sem título, sem data e sem a linha que dizia "neste caso", a resposta sofre como sofreu no seu pacote. Quem já consertou isso à mão sabe que perguntas fazer ao fornecedor e que demonstração exigir.',
      },
    ],
  }),
  defineTopic("pc-pesquisa-com-fonte-aberta", {
    summary:
      "Conduzir uma pesquisa com ajuda do modelo em que cada afirmação termina numa fonte que você abriu. O produto é a tabela de fontes, com a situação de cada uma, e a lista do que não foi possível saber.",
    why: "O relatório trouxe doze referências impecáveis, com autor, revista e ano. Três não existem, duas existem e dizem outra coisa. Advogados já entregaram à Justiça decisões inventadas por um assistente, caso citado na lista de riscos da OWASP, uma organização de segurança. A pesquisa ficou mais rápida na parte que já era rápida, achar textos, e continua lenta na parte que protege você, abrir e ler. Organizar o trabalho em torno da situação de cada fonte deixa claro, a qualquer hora, quanto do texto está em pé.",
    subtopics: [
      {
        id: "pc-pesquisa-com-fonte-aberta--escopo-e-fontes-aceitas",
        text: 'Antes de começar, escreva a pergunta, o período, o lugar e que tipo de fonte vale. "Regras para food truck em capitais do Nordeste, em vigor hoje; só lei municipal e site de prefeitura." Sem essa linha, o assistente mistura país, ano e opinião com a mesma confiança',
      },
      {
        id: "pc-pesquisa-com-fonte-aberta--tabela-com-situacao",
        text: "A tabela de fontes tem afirmação, endereço, quem publicou, data, trecho e situação. Quatro situações bastam: abri e diz isso; abri e não diz; não abre; ainda não abri. O texto final só usa a primeira. As outras três ficam registradas, porque explicam buracos",
      },
      {
        id: "pc-pesquisa-com-fonte-aberta--original-e-repeticao",
        text: "Dez sites com o mesmo número podem ser uma fonte só, copiada nove vezes. Siga a citação até quem mediu: instituto, tribunal, fabricante, artigo. Se o caminho termina num texto sem link, o número não tem origem, por mais repetido que seja",
      },
      {
        id: "pc-pesquisa-com-fonte-aberta--referencia-inventada",
        text: "Referência inventada se descobre no catálogo. Artigo científico costuma ter DOI, um código que começa com `10.`: cole o código em doi.org ou procure o título na busca do Crossref. Lei e decisão, no LexML ou no site do tribunal. Título que não aparece em lugar nenhum é suspeito; código que leva a outro artigo é erro certo",
      },
      {
        id: "pc-pesquisa-com-fonte-aberta--data-do-fato",
        text: 'Data do fato e data da página são coisas diferentes. Uma notícia de ontem pode repetir um dado de 2017, e o rodapé "atualizado em" pode ter mudado por causa de uma vírgula. Anote o ano em que o número foi medido, e não o dia em que você leu',
      },
      {
        id: "pc-pesquisa-com-fonte-aberta--fontes-independentes",
        text: "Para o ponto que sustenta a conclusão, procure duas fontes que não se copiaram e que ganhariam coisas diferentes. Prefeitura e associação de comerciantes, fabricante e órgão de defesa do consumidor. Se concordam, o ponto está firme. Se discordam, a discordância é um achado e vai para o texto",
      },
      {
        id: "pc-pesquisa-com-fonte-aberta--lacuna-declarada",
        text: 'Lacuna declarada: "não encontrei norma específica em três das nove capitais, com estas consultas, até tal data". Isso vale mais que um parágrafo genérico sobre a importância do tema. Quem lê sabe onde a pesquisa parou e pode continuar dali',
      },
      {
        id: "pc-pesquisa-com-fonte-aberta--hora-de-parar",
        text: "Hora de parar: decida antes quantas fontes por ponto e quanto tempo. Pare quando as novas só repetirem as antigas, ou quando o prazo acabar, e escreva qual dos dois foi. O modelo sempre tem mais uma sugestão, e nenhuma delas é um motivo",
      },
    ],
    tools: [
      "Planilha da tabela de fontes, com lista fixa na coluna de situação",
      "Busca do Crossref e o endereço doi.org, para referência científica",
      "LexML e o site do órgão que publicou, para lei e decisão",
      "Cópia salva da página usada, com data",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Crossref: procurar um artigo pelo título, autor ou DOI",
        url: "https://search.crossref.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Crossref: o que o catálogo guarda e quem o alimenta",
        url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "LexML: legislação, projetos e jurisprudência",
        url: "https://www.lexml.gov.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "OWASP: desinformação gerada por modelo, risco LLM09 da lista de 2025",
        url: "https://genai.owasp.org/llmrisk/llm092025-misinformation/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Divida os papéis. O assistente propõe caminhos, resume página que você já abriu e aponta o que falta; você abre, lê o trecho e escreve a situação. Uma conversa separada pode tentar derrubar a conclusão com a mesma tabela. Nunca deixe a coluna de situação ser preenchida por ele.",
      prompt:
        'Vou pesquisar: [pergunta]. Período: [de, até]. Lugar: [onde]. Fontes que valem: [tipos]. Não valem: [tipos]. Tenho [tempo] para isso.\n\nSua função é montar o plano e a tabela vazia. Eu abro as páginas.\n\nPrimeiro, quebre a pergunta em pontos que podem ser respondidos separadamente. Para cada ponto:\n- quem, no mundo, mede ou decide isso (nome do tipo de instituição; nome próprio só se tiver certeza);\n- duas consultas curtas que eu possa usar;\n- o que contaria como resposta e o que seria só opinião;\n- quantas fontes bastam para este ponto, conforme o estrago de errar.\n\nDepois, entregue a tabela com estas colunas e as linhas em branco: ponto | afirmação | endereço | quem publicou | ano do dado | trecho | situação.\n\nSe quiser citar um estudo, uma lei ou um livro que conhece, ponha numa lista à parte chamada "lembranças para conferir", sem endereço e sem número de artigo. Não escreva nenhuma conclusão. Para terminar, diga em que situação eu deveria parar antes do tempo.',
    },
    challenge:
      "Faça uma pesquisa pequena sobre uma regra do seu município, com cinco pontos e pelo menos dez fontes tentadas. Preencha a tabela com a situação de cada uma e abra as que o assistente sugeriu de memória. Escreva meia página usando só linhas com situação confirmada. Entregue a tabela inteira, inclusive o que não abriu e o que não dizia aquilo, uma referência inventada ou trocada que você pegou, se houver, as lacunas declaradas e o motivo de ter parado.",
    mastery: [
      "Delimita pergunta, período, lugar e tipo de fonte antes da primeira busca.",
      "Segue um número repetido até quem o mediu e descarta o que não tem origem.",
      "Confere uma referência científica e uma legal no catálogo certo.",
      "Escreve a conclusão apenas com fontes lidas e declara o que não achou.",
    ],
    selfCheck: [
      {
        question: "O artigo não aparece no Crossref. Foi inventado?",
        answer:
          "Pode ter sido, e ainda não está provado. O Crossref guarda o que as editoras registram ali; livro antigo, tese, relatório de governo e revista pequena podem ficar de fora, e outras agências também emitem DOI. Procure o título entre aspas num buscador, a página da revista e o nome do autor. Se nada confirmar, trate a referência como inexistente e tire do texto.",
      },
      {
        question:
          "O assistente tem modo de pesquisa e já entrega o relatório com links. Ainda preciso da tabela?",
        answer:
          "Precisa, só que ela começa mais cheia. Copie as afirmações que importam, abra cada link e preencha a situação. O link pode estar certo e a frase, exagerada: o estudo falava de um grupo pequeno, e o relatório falou de todo mundo. A tabela mostra em minutos quanto do relatório resiste.",
      },
      {
        question: "Duas fontes oficiais dão números diferentes para a mesma coisa. Qual uso?",
        answer:
          "Antes de escolher, veja se medem a mesma coisa: ano, região, idade, definição. Muitas vezes os dois números estão certos e respondem a perguntas vizinhas. Escreva qual definição serve ao seu texto e cite a outra em uma linha. Se a diferença continuar sem explicação, mostre as duas, porque quem lê merece saber que o dado é disputado.",
      },
    ],
  }),
];
