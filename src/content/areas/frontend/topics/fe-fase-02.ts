import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_02: Topic[] = [
  defineTopic("fe-hierarquia-e-composicao", {
    summary:
      "Decidir o que se vê primeiro e fazer a tela obedecer: contraste de tamanho e peso, espaço que agrupa, alinhamento firme, ritmo e densidade escolhidos para a tarefa.",
    why: "Quando tudo grita, a pessoa lê tudo ou não lê nada. A hierarquia economiza essa busca: o olho cai no que importa e o resto espera a vez. É também o que separa a tela dirigida da tela genérica, em que cada bloco ganhou um cartão, um ícone e o mesmo peso porque ninguém escolheu. Compor é tirar importância da maioria das coisas para dar importância a uma.",
    subtopics: [
      {
        id: "fe-hierarquia-e-composicao--uma-prioridade",
        text: "Uma prioridade por tela: escreva em ordem o que a pessoa precisa ver em 1º, 2º e 3º lugar antes de abrir qualquer ferramenta; se três itens empatam em primeiro, falta decisão de conteúdo",
      },
      {
        id: "fe-hierarquia-e-composicao--pistas-de-peso",
        text: "Pistas de peso: tamanho, espessura, cor, espaço em volta e posição; mude uma ou duas com um salto claro, porque diferença tímida (16 para 18 px) parece erro e não hierarquia",
      },
      {
        id: "fe-hierarquia-e-composicao--rebaixar-o-resto",
        text: "Rebaixar costuma funcionar melhor que destacar: antes de aumentar o preço, clareie o rótulo, tire a borda e junte os detalhes; o destaque aparece por contraste",
      },
      {
        id: "fe-hierarquia-e-composicao--espaco-que-agrupa",
        text: "Espaço que agrupa: a distância dentro do grupo é sempre menor que a distância entre grupos; com 8 px entre rótulo e campo e 32 px entre campos, dá para dispensar caixa e linha",
      },
      {
        id: "fe-hierarquia-e-composicao--escala-de-espacos",
        text: "Escala curta de espaços (4, 8, 12, 16, 24, 32, 48, 64): poucos valores criam parentesco entre telas e acabam com a discussão entre 18 e 20",
      },
      {
        id: "fe-hierarquia-e-composicao--poucos-alinhamentos",
        text: "Poucos alinhamentos fortes: conte as linhas verticais onde algo começa; de sete para três a tela se acalma sem mudar nenhuma cor; ícone e letra grande pedem ajuste óptico, a olho",
      },
      {
        id: "fe-hierarquia-e-composicao--ritmo-e-quebra",
        text: "Ritmo e quebra: repetir a mesma estrutura cria expectativa, e uma quebra bem colocada cria acento; repetição sem quebra vira papel de parede, e quebra sem repetição vira ruído",
      },
      {
        id: "fe-hierarquia-e-composicao--densidade-pela-tarefa",
        text: "Densidade pela tarefa: painel usado o dia inteiro pede linhas compactas e comparação lado a lado; página de decisão rara pede ar e um passo por vez",
      },
      {
        id: "fe-hierarquia-e-composicao--vazio-ativo",
        text: "Assimetria e vazio ativo: um bloco largo de texto equilibrado por uma área vazia tem tensão e direção; centralizar tudo é seguro e quase sempre estático",
      },
      {
        id: "fe-hierarquia-e-composicao--testes-do-olho",
        text: "Testes rápidos: aperte os olhos ou borre a captura e veja o que sobra; mostre a tela por cinco segundos e pergunte do que ela trata; imprima em cinza para saber se a cor carregava tudo",
      },
      {
        id: "fe-hierarquia-e-composicao--sair-do-cartao",
        text: "Sair do tudo em cartão: cartão serve para item independente que se move, abre ou se compara; texto corrido pede seção, dado pede tabela, passos pedem lista e grupos pedem espaço",
      },
    ],
    tools: [
      "Caixas cinza com o texto verdadeiro, antes de qualquer cor",
      "Borrão e escala de cinza sobre uma captura",
      "DevTools para medir espaços e contar alinhamentos",
      "Lista de prioridades escrita antes do desenho",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Cinco princípios de design visual aplicados a interface",
        url: "https://www.nngroup.com/articles/principles-visual-design/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hierarquia visual: definição e exemplos",
        url: "https://www.nngroup.com/articles/visual-hierarchy-ux-definition/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Proximidade: o princípio que agrupa",
        url: "https://www.nngroup.com/articles/gestalt-proximity/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Diretrizes da Apple: layout",
        url: "https://developer.apple.com/design/human-interface-guidelines/layout",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve à IA a sua ordem de prioridade e uma captura, e pergunte em que ordem ela percebe os elementos. A diferença entre as duas listas é o defeito. Não aceite sugestão de enfeite como conserto de hierarquia: se o problema é ordem, a resposta mexe em tamanho, espaço, posição ou corte.",
      prompt:
        "Analise a hierarquia desta tela: [captura].\nPessoa e momento: [quem, onde, com que pressa]. Tarefa: [o que veio fazer].\nOrdem que eu quero que ela perceba: 1º [item], 2º [item], 3º [item].\n\nFaça nesta ordem:\n1. Sem olhar a minha lista, escreva a ordem que você percebe e a pista que causa cada posição.\n2. Compare com a minha. Para cada troca de lugar, diga qual elemento rouba atenção e por quê.\n3. Conte: tamanhos de texto, alinhamentos verticais, tipos de caixa e distâncias diferentes. Marque como estimativa.\n4. Proponha 3 consertos que só diminuem ou tiram algo.\n5. Proponha 1 reorganização em caixas cinza, descrita em texto, que mude a estrutura.\n\nRegras: não sugira ícone, degradê, sombra, ilustração nem cor nova. Se algo merece virar lista, tabela ou texto corrido em vez de cartão, diga. Cada sugestão traz o que se perde com ela.\nPronto quando: eu puder testar os 3 consertos em 10 minutos no DevTools e repetir o teste do borrão.",
    },
    challenge:
      "Escolha uma tela carregada (extrato, loja, portal público) e escreva a ordem de prioridade para uma tarefa. Redesenhe em caixas cinza com o texto real, sem cor nem imagem, em duas densidades: uso diário e uso raro. Regras: no máximo três alinhamentos verticais, quatro tamanhos de texto, espaços da escala e nenhum cartão. Faça o teste de cinco segundos com três pessoas, na original e na sua. Entregue as três telas, a contagem de antes e depois e as respostas literais das pessoas.",
    mastery: [
      "Escreve a ordem de prioridade de uma tela e mostra qual pista visual sustenta cada posição.",
      "Conserta uma hierarquia só diminuindo, tirando ou afastando elementos.",
      "Agrupa conteúdo com espaço e prova que a caixa não fazia falta.",
      "Escolhe a densidade pela frequência de uso e explica a troca.",
    ],
    selfCheck: [
      {
        question:
          'Pediram para "destacar mais" o botão principal, e já existem outros quatro destaques. O que fazer?',
        answer:
          "Tirar destaque dos outros. O botão compete com quatro vizinhos do mesmo peso, e aumentar o tamanho dele só eleva o barulho geral. Transforme as ações secundárias em botões discretos ou links, afaste o principal dos demais e veja se ele ainda precisa crescer. Depois faça o teste do borrão: se restar uma única mancha forte, e for a certa, o pedido foi atendido.",
      },
      {
        question: "Quando um cartão é a escolha certa?",
        answer:
          'Quando o conteúdo é uma unidade independente: pode ser aberto, movido, comparado ou repetido em outro lugar. Um resultado de busca com foto e ação é um bom caso. Três vantagens de um produto não são: ficam melhores como texto ou lista, porque dependem umas das outras. A pergunta útil é "o que muda se eu tirar a caixa?". Se nada muda, a caixa era enfeite.',
      },
      {
        question: "Por que montar a tela em cinza antes de escolher cores?",
        answer:
          "Porque a cor conserta por cima o que a estrutura não resolveu e esconde o defeito. Em cinza restam tamanho, peso, espaço e posição, e a ordem de leitura precisa se sustentar com isso. Também é uma verificação para quem não distingue certas cores ou lê sob sol forte. Quando a cor entra, ela reforça uma hierarquia que já existe e pode ser usada em poucos lugares.",
      },
    ],
  }),

  defineTopic("fe-tipografia", {
    summary:
      "Escolher, combinar, medir e carregar fontes na web, do desenho da letra ao arquivo que chega pela rede, sem quebrar a leitura nem o layout.",
    why: "A maior parte de uma interface é texto, então a tipografia decide se ela parece cuidada e se cansa. Fonte escolhida por costume deixa tudo com a mesma cara. Fonte escolhida só pela beleza do título falha na tabela, no acento ou no peso do arquivo. E há o lado técnico: letra que troca no meio da leitura empurra o conteúdo e faz a pessoa perder a linha.",
    subtopics: [
      {
        id: "fe-tipografia--funcao-antes-da-fonte",
        text: "Função antes da fonte: texto longo, interface, título e dado têm exigências diferentes; escreva as exigências e só então procure candidatas",
      },
      {
        id: "fe-tipografia--como-avaliar-uma-fonte",
        text: "Como avaliar: teste `ã õ ç é Ü`, `Il1 O0`, números em coluna, dois pesos que você vai mesmo usar, itálico de verdade e licença para web; olhe com o texto do projeto, não com a frase de amostra",
      },
      {
        id: "fe-tipografia--combinar",
        text: "Combinar pelo contraste de papel: uma família bem usada resolve muita coisa; se forem duas, que sejam claramente diferentes, porque duas parecidas dão impressão de engano",
      },
      {
        id: "fe-tipografia--voz-pela-forma",
        text: 'Voz pela forma: descreva o que a letra faz (terminal cortado, curva aberta, contraste entre traço grosso e fino) e ligue isso ao assunto; "moderna" não descreve nada',
      },
      {
        id: "fe-tipografia--escala-curta",
        text: "Escala curta: de quatro a seis tamanhos com saltos visíveis; o peso e o espaço fazem o resto, e um tamanho novo precisa de motivo",
      },
      {
        id: "fe-tipografia--medida-e-entrelinha",
        text: "Medida e entrelinha: de 45 a 75 caracteres por linha em texto corrido; `ch` é a largura do zero, maior que a letra média, então comece em `max-inline-size: 60ch` (perto de 70 caracteres) e conte uma linha; entrelinha sem unidade perto de 1,5 no corpo e mais justa em título grande; linha longa pede mais ar",
      },
      {
        id: "fe-tipografia--acabamento",
        text: "Acabamento: aspas curvas, travessão, `text-wrap: balance` em título, `font-variant-numeric: tabular-nums` em coluna de valores, `hyphens: auto` com `lang` correto e nada de justificado sem hifenização",
      },
      {
        id: "fe-tipografia--carregar-leve",
        text: "Carregar leve: WOFF2, só os pesos e caracteres usados, arquivo variável quando substitui vários; a fonte só é baixada quando algum texto da página a usa",
      },
      {
        id: "fe-tipografia--troca-sem-salto",
        text: "Troca sem salto: `font-display` decide entre esperar e trocar; `size-adjust` e as métricas de reserva aproximam a fonte do sistema da definitiva para o texto não pular",
      },
      {
        id: "fe-tipografia--espacamento-da-pessoa",
        text: "Espaçamento da pessoa (critério 1.4.12): com entrelinha 1,5, parágrafo 2, letra 0,12 e palavra 0,16 vezes o corpo, nada pode cortar nem sobrepor; altura fixa é a culpada de sempre",
      },
    ],
    tools: [
      "Fonts Knowledge, do Google Fonts, para vocabulário e critérios",
      "Aba Network filtrada por fontes",
      "DevTools para trocar a família e comparar com o texto real",
      "Folha de prova: uma página com título, parágrafo, tabela, botão e erro",
    ],
    resources: [
      {
        kind: "curso",
        title: "web.dev: tipografia em design responsivo",
        url: "https://web.dev/learn/design/typography",
        free: true,
        lang: "en",
        note: "Aqui a página pede menos entrelinha em linha longa; o guia de entrelinha do Fonts Knowledge recomenda o contrário. Teste os dois lados com o seu texto.",
      },
      {
        kind: "documentacao",
        title: "Fonts Knowledge: combinar famílias",
        url: "https://fonts.google.com/knowledge/choosing_type/pairing_typefaces",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: boas práticas de fontes",
        url: "https://web.dev/articles/font-best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: size-adjust para evitar salto",
        url: "https://web.dev/articles/css-size-adjust",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C: entender o critério de espaçamento de texto",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA perguntas e critérios, e faça a escolha com os olhos na folha de prova. Ela sugere sempre as mesmas famílias da moda: proíba as que você já viu demais e exija o motivo pela forma da letra. Confira licença, acentos e pesos na página da própria fonte, porque o modelo erra esses detalhes.",
      prompt:
        'Ajude a escolher a tipografia de: [projeto], para [quem], lido em [situação e aparelho].\nConteúdo real: [cole um título, um parágrafo, uma linha de tabela e uma mensagem de erro]\nSensação que quero e a que não quero: [ex.: precisa e calma; não quero corporativa nem infantil]\nLimite: no máximo [2] arquivos de fonte.\n\n1. Escreva 6 exigências tiradas do conteúdo (acentos, números, tamanho mínimo, quantidade de texto, tom).\n2. Proponha 4 caminhos diferentes entre si, um deles só com fontes do sistema. Para cada um: papel de cada família, traço da forma que justifica a escolha, risco.\n3. Não use estas, que já são o padrão automático: [ex.: Inter, Roboto, Poppins, Space Grotesk].\n4. Monte uma folha de prova em HTML com o meu conteúdo, os tamanhos em `rem`, `max-inline-size` em `ch` e entrelinha sem unidade.\n\nRegras: marque "conferir na página da fonte" para licença, pesos e idiomas. Não afirme que uma fonte é mais legível sem dizer em que condição. Não escolha por mim.\nPronto quando: eu puder comparar os 4 caminhos lado a lado, com o mesmo texto, em 360 px e em 1280 px.',
    },
    challenge:
      'Faça a folha de prova de um projeto seu com quatro pares de fontes e o mesmo conteúdo real: título, três parágrafos, tabela de valores, botão, erro. Teste acentos, `Il1 O0`, zoom de 200% e os quatro espaçamentos do critério 1.4.12. Escolha um par e justifique em cinco linhas sem usar "moderno", "limpo" nem "elegante". Depois meça na aba Network o peso das fontes, corte pesos e caracteres e ajuste a fonte de reserva até a troca quase não mover o texto. Entregue a folha, a justificativa e o peso antes e depois.',
    mastery: [
      "Escolhe uma fonte a partir de exigências escritas e testes com o texto real.",
      "Define escala, medida e entrelinha de um texto e explica a relação entre as três.",
      "Reduz o peso das fontes e mostra a diferença medida.",
      "Aplica o espaçamento do critério 1.4.12 sem perder texto nem função.",
    ],
    selfCheck: [
      {
        question:
          "O título ficou ótimo com uma fonte de alto contraste. Por que não usar a mesma no corpo e na tabela?",
        answer:
          "Porque o traço fino que dá elegância em 64 px some em 15 px, sobretudo em tela comum e com pouco contraste de cor. O corpo pede forma aberta, traço mais uniforme e boa distinção entre letras parecidas, e a tabela pede algarismos de largura igual. Procure uma parceira para esses papéis ou uma família com versões ópticas para tamanhos diferentes. A folha de prova decide, porque a amostra do catálogo só mostra o melhor caso.",
      },
      {
        question: "A página pisca e o texto pula quando a fonte chega. Quais são as saídas?",
        answer:
          "Primeiro faça a fonte chegar antes e menor: WOFF2, menos pesos, menos caracteres, declaração cedo na página. Depois diminua o tamanho do pulo: ajuste a fonte de reserva com `size-adjust` e métricas próximas, para que as quebras de linha fiquem onde estavam. Por fim, escolha `font-display` pelo papel: `swap` mostra o texto logo, e `optional` desiste da troca se a rede estiver lenta.",
      },
      {
        question: "Que problema existe em uma linha de 130 caracteres?",
        answer:
          "Ao terminar a linha, o olho precisa voltar e achar o começo da próxima. Quanto mais longa, mais fácil é repetir ou pular uma linha. Limite o bloco com `max-inline-size` em `ch` e use o espaço que sobra para margem, nota ou imagem. Se a linha precisa ser longa, aumente a entrelinha. Em tabela e código a regra é outra, porque ali não se lê em sequência.",
      },
    ],
  }),

  defineTopic("fe-cor-e-contraste", {
    summary:
      "Construir uma paleta por papéis, com luminosidade previsível em OKLCH, tema claro e escuro de verdade e contraste medido em cada par que aparece na tela.",
    why: "Cor é onde o gosto mais manda e onde o erro mais exclui. Cinza claro sobre branco parece sofisticado no monitor de quem desenhou e some no celular sob o sol. Paleta escolhida por matiz bonito quebra quando pede estado de foco, aviso, texto desativado e tema escuro. Pensar em papéis e em luminosidade faz a paleta crescer sem improviso e tira a tela do roxo automático que a IA escolhe quando ninguém diz nada.",
    subtopics: [
      {
        id: "fe-cor-e-contraste--papeis-antes-de-matizes",
        text: "Papéis antes de matizes: fundo, superfície, texto principal, texto de apoio, borda, ação, foco, sucesso, aviso e erro; só depois cada papel ganha uma cor",
      },
      {
        id: "fe-cor-e-contraste--oklch",
        text: "OKLCH descreve a cor por luminosidade, croma e matiz: `oklch(0.72 0.11 178)`; a luminosidade acompanha a percepção, ao contrário do HSL, em que amarelo e azul com o mesmo L parecem muito diferentes",
      },
      {
        id: "fe-cor-e-contraste--rampa-de-tons",
        text: "Rampa de tons: fixe o matiz, desça a luminosidade em passos regulares e reduza o croma perto do branco e do preto; dê aos neutros um pouco da cor da marca",
      },
      {
        id: "fe-cor-e-contraste--contraste-de-texto",
        text: "Contraste de texto (critério 1.4.3): 4,5:1 no texto comum e 3:1 no grande, a partir de 24 px ou de cerca de 18,5 px em negrito; vale para `placeholder`, e 4,49 não se arredonda",
      },
      {
        id: "fe-cor-e-contraste--contraste-sem-texto",
        text: "Contraste do que não é texto (critério 1.4.11): 3:1 para a borda que identifica um campo, para o indicador de foco e para as partes de um gráfico que carregam informação",
      },
      {
        id: "fe-cor-e-contraste--cor-nunca-sozinha",
        text: "Cor nunca sozinha (critério 1.4.1): erro tem texto, status tem rótulo ou forma, e link no meio do parágrafo tem sublinhado; simule deficiências de visão de cores no DevTools",
      },
      {
        id: "fe-cor-e-contraste--tema-escuro",
        text: "Tema escuro é outra paleta: fundo escuro sem preto absoluto quando houver camadas, elevação por superfície mais clara, menos croma nas cores vivas e cada par medido de novo",
      },
      {
        id: "fe-cor-e-contraste--tema-no-css",
        text: "Tema no CSS: `color-scheme: light dark` avisa o navegador (campos e barra de rolagem inclusos) e `light-dark()` escolhe o valor; ofereça a escolha manual e lembre dela",
      },
      {
        id: "fe-cor-e-contraste--significado-e-conflito",
        text: 'Significado e conflito: se a marca é vermelha, defina como se distingue "comprar" de "excluir"; cor de status fica reservada para status, e o sentido muda entre culturas',
      },
      {
        id: "fe-cor-e-contraste--paleta-com-origem",
        text: "Paleta com origem: tire cores de uma foto do lugar, de um material ou de um impresso ligado ao assunto; anote de onde veio cada uma e em que proporção aparece",
      },
      {
        id: "fe-cor-e-contraste--fundo-variavel",
        text: "Fundo que varia: texto sobre foto precisa de uma camada que garanta o pior caso; cor transparente muda de contraste com o que estiver atrás; `color-mix()` gera estados a partir da cor base",
      },
    ],
    tools: [
      "Seletor de cor do DevTools, que mostra a razão de contraste",
      "Simulação de deficiência de visão de cores no painel de renderização",
      "Verificador de contraste da WebAIM",
      "Captura em escala de cinza",
      "Amostras tiradas de fotos e impressos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "W3C: entender o contraste mínimo",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C: entender o contraste sem texto",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: oklch()",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: light-dark()",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DevTools: simular deficiências de visão",
        url: "https://developer.chrome.com/docs/devtools/rendering/apply-effects",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Decida os papéis e a origem da paleta, e use a IA para gerar rampas e listar os pares que precisam ser medidos. Não confie na razão de contraste que ela calcula de cabeça: peça um script pequeno ou meça no DevTools. Se ela propuser roxo com degradê, você ainda não disse nada sobre o assunto.",
      prompt:
        "Vamos montar uma paleta por papéis.\n\nAssunto e público: [projeto, quem usa, onde].\nOrigem das cores: [foto, material, impresso, lugar] e as amostras que tirei: [valores]\nClima desejado e clima proibido: [duas frases]\nTemas: claro e escuro.\n\n1. Defina os papéis: fundo, superfície, texto, texto de apoio, borda, ação, texto sobre ação, foco, sucesso, aviso, erro.\n2. Dê um valor em `oklch()` para cada papel nos dois temas e diga de qual amostra ele veio.\n3. Liste todos os pares que aparecem juntos na tela, com o mínimo exigido: 4,5:1 texto comum, 3:1 texto grande e partes de controle.\n4. Escreva um script curto que calcule a razão de contraste de cada par pela fórmula da WCAG e aponte os reprovados. Não informe razões que você não calculou com ele.\n5. Mostre a proporção: quanto da tela cada papel ocupa.\n\nRegras: uma única cor de destaque. Nada de roxo nem degradê se as amostras não pedirem. O tema escuro não é inversão do claro. Status sempre com texto junto.\nPronto quando: nenhum par reprovar nos dois temas e a tela continuar legível em escala de cinza.",
    },
    challenge:
      "Tire uma foto de um lugar ou objeto ligado a um tema (feira, oficina, praia, sala de aula) e extraia cinco amostras. Monte os papéis nos dois temas em `oklch()`, com uma única cor de destaque. Aplique a uma tela com texto, campo, botão, erro, aviso e link no parágrafo. Meça todos os pares, simule duas deficiências de visão de cores e veja em cinza. Entregue a foto com as amostras, a tabela de pares com razão e mínimo, as capturas dos dois temas e a lista do que precisou mudar por contraste.",
    mastery: [
      "Atribui papel a cada cor e explica de onde ela veio.",
      "Monta uma rampa em OKLCH e descreve o que muda e o que fica fixo.",
      "Mede todos os pares de uma tela nos dois temas e corrige os reprovados.",
      "Comunica erro e status de um jeito que sobrevive à escala de cinza.",
    ],
    selfCheck: [
      {
        question:
          "O texto de apoio está em 4,3:1 e a marca não quer escurecer. Quais são as opções honestas?",
        answer:
          "O critério pede 4,5:1 e não aceita arredondamento, então 4,3 reprova. Dá para escurecer pouco o tom só no uso como texto e manter o original em áreas grandes, aumentar o texto até a faixa que exige 3:1 ou clarear o fundo. Peso maior ajuda a leitura, mas só muda a exigência a partir de cerca de 18,5 px em negrito. Mostre a diferença em luminosidade: costuma ser quase imperceptível lado a lado.",
      },
      {
        question: "Por que inverter as cores não gera um bom tema escuro?",
        answer:
          "A inversão muda a relação entre as camadas. No claro, a sombra indica elevação, e no escuro ela quase não aparece, então a superfície elevada precisa ser mais clara. Cor viva sobre fundo escuro parece vibrar e pede menos croma. Texto branco puro em fundo preto incomoda parte das pessoas em leitura longa. Fotos e gráficos também precisam de ajuste. Trate o tema como outra paleta para os mesmos papéis e meça tudo de novo.",
      },
      {
        question:
          'O gráfico usa verde e vermelho para "dentro" e "fora" da meta. Trocar as cores resolve?',
        answer:
          "Trocar ajuda um pouco, mas a informação continua só na cor, e o critério 1.4.1 pede outra pista. Escreva o rótulo junto da barra, use forma, posição ou padrão diferente e garanta 3:1 entre as partes que precisam ser distinguidas. Azul e laranja são um par mais fácil para muitas pessoas com deficiência de visão de cores. O teste é direto: em escala de cinza, ainda dá para responder à pergunta do gráfico?",
      },
    ],
  }),

  defineTopic("fe-ux-e-fluxos", {
    summary:
      "UX (experiência de uso) como trabalho concreto: entender a tarefa, desenhar o fluxo com todos os estados, avaliar com heurísticas e observar pessoas usando.",
    why: "Uma tela linda no estado perfeito pode falhar no primeiro uso, na lista vazia, na internet que caiu e na pessoa sem permissão. Quase tudo que a IA gera mostra só o estado perfeito. O defeito caro também não está no pixel, e sim no passo que ninguém devia dar ou na pergunta que ninguém sabe responder. Meia hora vendo alguém tentar usar costuma ensinar mais que uma semana de discussão interna.",
    subtopics: [
      {
        id: "fe-ux-e-fluxos--tarefa-em-uma-frase",
        text: 'A tarefa em uma frase: "quando [situação], quero [ação], para [resultado]"; liste as três tarefas mais frequentes e as três mais arriscadas, porque raramente são as mesmas',
      },
      {
        id: "fe-ux-e-fluxos--pergunta-sobre-o-passado",
        text: 'Entrevista sobre o passado: "me conte a última vez que você marcou uma consulta" traz fatos; "você usaria?" traz gentileza',
      },
      {
        id: "fe-ux-e-fluxos--fluxo-com-desvios",
        text: "Fluxo com desvios: entrada, decisões, ação e confirmação, mais o que acontece quando falta documento, o prazo venceu ou a pessoa volta amanhã; conte decisões, não cliques",
      },
      {
        id: "fe-ux-e-fluxos--mapa-de-estados",
        text: "Mapa de estados de cada tela: primeiro uso, carregando, vazio, parcial, cheio demais, erro, sem permissão, sem conexão e sucesso; cada um com o que mostra e a próxima ação",
      },
      {
        id: "fe-ux-e-fluxos--limites-de-tempo",
        text: "Limites de tempo de resposta: até 0,1 s parece instantâneo, até 1 s o pensamento não se perde, perto de 10 s a atenção vai embora; acima disso, mostre progresso e deixe a pessoa fazer outra coisa",
      },
      {
        id: "fe-ux-e-fluxos--organizar-e-nomear",
        text: "Organizar e nomear: agrupe pelo jeito de pensar de quem usa, mesmo que contrarie o organograma; peça a cinco pessoas que separem fichas em grupos e deem nome a cada um",
      },
      {
        id: "fe-ux-e-fluxos--avaliacao-heuristica",
        text: "Avaliação heurística: percorra uma tarefa com as dez heurísticas, sozinho primeiro, e dê severidade de 0 a 4 pela frequência, pelo impacto e pela persistência; ela aponta problemas prováveis, que o teste com pessoas confirma ou derruba",
      },
      {
        id: "fe-ux-e-fluxos--teste-moderado",
        text: "Teste moderado: tarefa com objetivo e sem dica de caminho, pedido para pensar em voz alta e você calado; rodadas pequenas, de umas cinco pessoas, com conserto no meio, bastam para achar problemas e são pouco para medir porcentagem",
      },
      {
        id: "fe-ux-e-fluxos--cuidado-com-quem-participa",
        text: "Cuidado com quem participa: avise que o teste é da tela e não da pessoa, peça permissão para gravar, guarde o mínimo e apague no prazo combinado (LGPD)",
      },
      {
        id: "fe-ux-e-fluxos--da-observacao-a-decisao",
        text: "Da observação à decisão: separe o que a pessoa fez do que ela disse, junte por problema, aplique a severidade e escreva o que muda, o que fica e o que ainda não se sabe",
      },
      {
        id: "fe-ux-e-fluxos--padroes-enganosos",
        text: "Padrões enganosos que se recusa: cancelamento escondido, custo que surge no fim, caixa já marcada, botão que envergonha quem diz não; o ganho imediato vira desconfiança",
      },
    ],
    tools: [
      "Papel ou quadro digital para o fluxo e o mapa de estados",
      "Roteiro de teste de uma página",
      "Gravador de tela, com autorização",
      "Planilha de achados com severidade",
      "Protótipo clicável ou HTML simples",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: teste de usabilidade moderado",
        url: "https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing",
        free: true,
        lang: "en",
        note: "Roteiro completo, do convite à síntese.",
      },
      {
        kind: "documentacao",
        title: "Por que testar com cinco pessoas por rodada",
        url: "https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/",
        free: true,
        lang: "en",
        note: "Leia também a parte sobre quando testar com mais gente.",
      },
      {
        kind: "documentacao",
        title: "Escala de severidade de problemas de uso",
        url: "https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Tempos de resposta: os três limites",
        url: "https://www.nngroup.com/articles/response-times-3-important-limits/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: estruturar formulários e fluxos",
        url: "https://www.gov.uk/service-manual/design/form-structure",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda antes e depois do teste: revisa roteiro, lista estados esquecidos, agrupa anotações. Ela não serve de participante, porque responde como alguém que lê tudo, não tem pressa e não erra o toque. Se simular uma pessoa, use só para ensaiar o roteiro e nunca registre a resposta como achado.",
      prompt:
        "Revise o fluxo abaixo antes de eu desenhar telas.\n\nTarefa: quando [situação], a pessoa quer [ação], para [resultado].\nQuem é e em que condição usa: [ex.: pelo celular, em pé, com o documento na mão]\nFluxo atual, passo a passo: [lista]\nO que sei por observação e o que é suposição: [separe]\n\nEntregue:\n1. Por passo: que decisão a pessoa toma, o que precisa saber naquele momento e se o passo pode sumir.\n2. Mapa de estados por tela: primeiro uso, carregando, vazio, parcial, cheio demais, erro, sem permissão, sem conexão, sucesso. Para cada estado, o que mostrar e a próxima ação. Marque os que o meu fluxo ignora.\n3. Os 5 pontos com maior chance de falha, com a heurística relacionada e severidade de 0 a 4, tratada como hipótese.\n4. Um roteiro de teste de 30 minutos: abertura, 3 tarefas com objetivo e sem dica, perguntas abertas de acompanhamento.\n\nRegras: não invente comportamento de usuário nem estatística. Não simule respostas. Se uma tarefa do roteiro entregar o caminho, reescreva.\nPronto quando: eu puder testar com um esboço em papel nesta semana.",
    },
    challenge:
      "Escolha uma tarefa real (renovar um documento, dividir uma conta, trocar um produto). Desenhe o fluxo com os desvios e o mapa de nove estados da tela principal. Faça um protótipo simples, em papel ou HTML cinza, e teste com três a cinco pessoas usando um roteiro de uma página. Anote ações e frases separadas. Conserte os problemas de severidade 3 e 4 e teste de novo com mais duas. Entregue fluxo, estados, roteiro, tabela de achados e um parágrafo sobre a suposição sua que caiu.",
    mastery: [
      "Descreve uma tarefa com situação, ação e resultado e lista os desvios do fluxo.",
      "Preenche os nove estados de uma tela com conteúdo e próxima ação.",
      "Conduz um teste sem dar pista e separa o que foi feito do que foi dito.",
      "Prioriza achados por severidade e registra o que mudou depois da rodada.",
      "Reconhece um padrão enganoso e propõe a alternativa honesta.",
    ],
    selfCheck: [
      {
        question:
          "Na entrevista, oito de dez pessoas disseram que usariam o recurso. Você constrói?",
        answer:
          "Ainda não. Dizer que usaria não custa nada e agrada a quem pergunta. Procure comportamento: a última vez que tiveram o problema, o que fizeram, quanto tempo perderam, se já pagam ou improvisam alguma solução. Depois ofereça algo que exija um pequeno esforço, como testar um protótipo com um caso próprio ou deixar o contato para a lista. O que a pessoa faz pesa mais do que o que ela promete.",
      },
      {
        question:
          'Uma pessoa travou no teste e perguntou "é aqui que eu clico?". O que você responde?',
        answer:
          'Devolva a pergunta com calma: "o que você esperaria que acontecesse?". Se responder "sim", você perde a informação mais valiosa da sessão. Anote a hesitação, o lugar e as palavras exatas dela. Só ajude se ela ficar mesmo presa, e registre que a partir dali houve ajuda. No fim, volte ao ponto e pergunte o que tornou aquilo difícil.',
      },
      {
        question: 'Com cinco pessoas dá para afirmar que "80% conseguem concluir"?',
        answer:
          "Não. Rodada pequena serve para descobrir problemas e entender a causa deles, e é ótima nisso. Quatro de cinco é uma contagem, com margem de erro enorme se virar porcentagem do público. Relate como contagem e descreva o que aconteceu. Para medir taxa de conclusão ou comparar versões com número, é preciso mais gente, tarefa padronizada e um plano de medição definido antes.",
      },
    ],
  }),

  defineTopic("fe-texto-de-interface", {
    summary:
      "Escrever o texto que faz a tela funcionar: rótulo, botão, erro, vazio, confirmação e espera, em linguagem simples e com uma voz reconhecível.",
    why: 'Muita gente trata o texto como preenchimento e o escreve por último. Só que é ele que diz o que o botão faz, por que o cartão foi recusado e se dá para voltar atrás. Um erro que diz "algo deu errado" transfere o problema para a pessoa. E o texto genérico da IA ("eleve sua experiência") ocupa o lugar da informação que faltava. Escrever primeiro também revela telas que não precisavam existir.',
    subtopics: [
      {
        id: "fe-texto-de-interface--texto-antes-do-layout",
        text: "Texto antes do layout: escreva a tela como uma conversa entre o sistema e a pessoa; o que ela não perguntaria sai, e o que ela perguntaria e ninguém respondeu entra",
      },
      {
        id: "fe-texto-de-interface--botao-que-diz-o-que-faz",
        text: "Botão com verbo e objeto: `Salvar rascunho`, `Enviar pedido`; use a mesma palavra no botão, no título da próxima tela e no aviso de sucesso",
      },
      {
        id: "fe-texto-de-interface--link-fora-de-contexto",
        text: 'Link que faz sentido fora da frase: "ver regras de cancelamento" em vez de "clique aqui"; o critério 2.4.4 (nível A) aceita que a frase em volta explique, e o 2.4.9 (AAA) pede que o link baste sozinho, que é o melhor alvo; não aponte pela cor nem pela posição',
      },
      {
        id: "fe-texto-de-interface--erro-que-conserta",
        text: 'Erro em duas partes, o que houve e como corrigir: "Digite o CEP com 8 números, como 01310100"; sem "inválido", sem culpa, sem código sozinho; se a falha é do sistema, assuma',
      },
      {
        id: "fe-texto-de-interface--vazio-com-saida",
        text: "Vazio com saída: primeiro uso explica o que vai aparecer ali e como começar; busca sem resultado mostra o termo e sugere outro caminho; tarefa concluída avisa que acabou",
      },
      {
        id: "fe-texto-de-interface--confirmacao-especifica",
        text: 'Confirmação específica: "Excluir 3 fotos? Elas somem também dos álbuns", com botões `Excluir 3 fotos` e `Manter`; reserve para o que não tem volta e, quando der, ofereça desfazer',
      },
      {
        id: "fe-texto-de-interface--espera-e-sucesso",
        text: 'Espera e sucesso: diga o que está acontecendo ("Conferindo o pagamento"), quanto costuma demorar se você souber e o que a pessoa pode fazer depois; "Pronto!" sozinho não informa',
      },
      {
        id: "fe-texto-de-interface--linguagem-simples",
        text: "Linguagem simples: ordem direta, frase curta, palavra comum, sigla explicada, o mais importante primeiro; a Lei 15.263/2025 exige isso da administração pública, e a lista de técnicas serve a qualquer produto",
      },
      {
        id: "fe-texto-de-interface--voz-e-tom",
        text: "Voz fica, tom muda: a voz é o jeito constante da marca, e o tom acompanha a situação; humor em erro de pagamento fere quem já está nervoso",
      },
      {
        id: "fe-texto-de-interface--texto-que-varia",
        text: "Texto que varia: plural, gênero, nome longo, data, moeda e tradução; não monte frase por pedaços colados, escreva a frase inteira para cada caso e use `Intl` para formatos",
      },
      {
        id: "fe-texto-de-interface--vicios-de-texto-gerado",
        text: 'Vícios de texto gerado: "desbloqueie o potencial", trio de adjetivos, exclamação, promessa sem fato; troque pela coisa concreta que a pessoa recebe',
      },
    ],
    tools: [
      "Planilha de textos com contexto, limite de caracteres e situação",
      "Leitura em voz alta",
      "Guia de voz de uma página, com exemplos de sim e não",
      "`Intl` do JavaScript para data, número e plural",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei 15.263/2025: Política Nacional de Linguagem Simples",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15263.htm",
        free: true,
        lang: "pt-BR",
        note: "O artigo 5º traz a lista de técnicas de escrita.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: escrever para interfaces",
        url: "https://www.gov.uk/service-manual/design/writing-for-user-interfaces",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: componente de mensagem de erro",
        url: "https://design-system.service.gov.uk/components/error-message/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Estados vazios em aplicações",
        url: "https://www.nngroup.com/articles/empty-state-interface-design/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Diálogos de confirmação que previnem erro",
        url: "https://www.nngroup.com/articles/confirmation-dialog/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a primeira versão você, com os fatos: o que houve, o que muda, o que fazer. Depois peça à IA cortes e alternativas, sempre com a situação e o limite de caracteres. Desconfie do que soa bem e não traz fato. Leia em voz alta para alguém: se você não diria aquilo, reescreva.",
      prompt:
        'Revise os textos desta tela. Você é editor, não redator de propaganda.\n\nProduto e pessoa: [quem, em que situação, com que receio]\nVoz da marca em 3 regras com exemplo de sim e não: [regras]\nFatos que não podem se perder: [prazo, valor em jogo, o que não tem volta]\nTextos atuais, com o lugar de cada um e o limite de caracteres:\n[tabela]\n\nPara cada texto, devolva: original | o que a pessoa pergunta nesse momento | versão curta | versão mínima | o que foi cortado.\n\nRegras:\n1. Verbo no botão, com o objeto quando houver dúvida. A mesma ação tem sempre o mesmo nome.\n2. Erro diz o que houve e como corrigir. Não use "inválido", "ops" nem "algo deu errado".\n3. Não invente prazo, garantia nem causa. Falta fato? Escreva [falta: o quê].\n4. Proibido: "desbloqueie", "eleve", "potencialize", "sem esforço", trio de adjetivos e exclamação.\n5. Escreva as variações de zero, um e muitos quando houver número.\n\nNo fim, aponte incoerências de nome entre telas.\nPronto quando: alguém que nunca viu o produto souber o que acontece ao apertar cada botão, lendo só a tabela.',
    },
    challenge:
      'Reescreva todos os textos de um fluxo com pelo menos cinco telas, incluindo dois erros, um vazio, uma confirmação sem volta e uma espera. Comece pela conversa em texto puro. Faça a planilha com original, pergunta da pessoa, versão nova e motivo. Teste com três pessoas mostrando só os botões e perguntando "o que acontece se você apertar?". Entregue a planilha, um guia de voz de uma página com seis exemplos de sim e não e as respostas literais do teste, com o que você mudou por causa delas.',
    mastery: [
      "Escreve erros que dizem o que houve e como corrigir, sem culpar a pessoa.",
      "Cria botões e confirmações cujo efeito se entende sem ler o resto da tela.",
      "Corta um texto pela metade sem perder fato, prazo nem consequência.",
      "Identifica frase genérica e troca por informação que só vale para aquele produto.",
    ],
    selfCheck: [
      {
        question: 'O que há de errado em "Tem certeza? Sim / Não"?',
        answer:
          'A pergunta não diz o que vai acontecer nem com o quê, e os botões só fazem sentido para quem leu o título. Como a resposta quase sempre é sim, vira reflexo, e a proteção desaparece. Diga a ação, a quantidade e a consequência, e repita o verbo no botão: "Excluir a conta de Ana? O histórico de 3 anos será apagado", com `Excluir conta` e `Manter conta`. Melhor ainda é permitir desfazer e dispensar a pergunta.',
      },
      {
        question: 'O sistema caiu e o texto diz "Ops! Algo deu errado". Como melhorar?',
        answer:
          'Assuma, situe e dê saída: "Não conseguimos salvar agora porque nosso sistema está fora do ar. Seu texto está guardado neste aparelho. Tente de novo em alguns minutos." Isso responde às três perguntas da hora: foi culpa minha, perdi o que fiz, o que faço agora. Só escreva o que for verdade. Se o texto não está guardado, guardar é o conserto que vem antes da frase.',
      },
      {
        question: 'Por que não montar a frase juntando pedaços, como `"Você tem " + n + " itens"`?',
        answer:
          'Porque com 1 sai "1 itens", com 0 sai uma frase fria e, em outra língua, a ordem das palavras muda. Escreva a mensagem inteira para cada caso ("Seu carrinho está vazio", "1 item", "12 itens") e deixe o código escolher, com `Intl.PluralRules` ou o recurso da sua biblioteca de tradução. O número também precisa de formato local, que `Intl.NumberFormat` resolve.',
      },
    ],
  }),

  defineTopic("fe-tokens-e-sistema-de-design", {
    summary:
      "Transformar decisões visuais em tokens (valores com nome e função) e em componentes documentados, para que a próxima tela nasça coerente e a mudança aconteça em um lugar só.",
    why: "Sem sistema, cada tela inventa um cinza, um raio e um espaço, e em meses existem trinta cinzas que ninguém tem coragem de mexer. Com IA isso acelera, porque ela gera telas depressa e cada uma com valores novos. Tokens dão à equipe e à ferramenta um vocabulário limitado de propósito. O risco oposto também existe: montar uma biblioteca enorme antes de ter produto. Sistema bom cresce atrás do uso.",
    subtopics: [
      {
        id: "fe-tokens-e-sistema-de-design--decisao-com-nome",
        text: "Token é decisão com nome: `--cor-acao` guarda o motivo, e `#0066cc` guarda só o valor; mude em um lugar e todas as telas acompanham",
      },
      {
        id: "fe-tokens-e-sistema-de-design--tres-camadas",
        text: "Três camadas: primitivo (`--azul-60`), semântico (`--cor-acao`) e de componente (`--botao-fundo`); a tela consome o semântico, e a camada de componente só nasce quando existe exceção real",
      },
      {
        id: "fe-tokens-e-sistema-de-design--nome-por-funcao",
        text: "Nome por função e não por aparência: `--cor-texto-apoio` sobrevive ao tema escuro, `--cinza-claro` mente nele; combine a gramática dos nomes antes de criar o vigésimo",
      },
      {
        id: "fe-tokens-e-sistema-de-design--o-que-vira-token",
        text: "O que vira token: cor, tipografia, espaço, raio, borda, sombra, duração, curva e camada de empilhamento; valor usado uma vez continua sendo só um valor",
      },
      {
        id: "fe-tokens-e-sistema-de-design--formato-de-intercambio",
        text: "Formato de intercâmbio: JSON com `$type` e `$value`; cor é objeto (`colorSpace` e `components`, com `hex` opcional), medida tem `value` e `unit`, e referência vai entre chaves, como `{cor.azul.60}`; vem do grupo comunitário Design Tokens da W3C, cujos relatórios não têm status de padrão oficial da W3C",
      },
      {
        id: "fe-tokens-e-sistema-de-design--tokens-no-codigo",
        text: "Do arquivo ao código: propriedades personalizadas no CSS, `@theme` no Tailwind, ou uma ferramenta como Style Dictionary gerando cada saída; uma única fonte da verdade, e o resto é gerado",
      },
      {
        id: "fe-tokens-e-sistema-de-design--temas",
        text: "Tema troca o semântico e mantém os componentes: claro, escuro, alto contraste ou outra marca em `[data-theme]`; se um componente precisa saber o tema, falta um token",
      },
      {
        id: "fe-tokens-e-sistema-de-design--ficha-de-componente",
        text: 'Ficha de componente: para que serve, quando não usar, anatomia, variantes, estados, texto, teclado e foco, comportamento com conteúdo longo; "quando não usar" é o que mais evita dúvida',
      },
      {
        id: "fe-tokens-e-sistema-de-design--terceira-vez",
        text: "Regra da terceira vez: na primeira resolva, na segunda copie, na terceira extraia; variante nova precisa de dois casos reais, senão o botão acaba com quarenta opções",
      },
      {
        id: "fe-tokens-e-sistema-de-design--documentacao-viva",
        text: "Documentação viva: exemplos que rodam (Storybook ou uma página do próprio projeto), com os estados difíceis à vista; PDF envelhece na semana seguinte",
      },
      {
        id: "fe-tokens-e-sistema-de-design--mudanca-e-descarte",
        text: "Mudança e descarte: versão semântica, lista de mudanças, aviso de obsoleto com substituto e prazo; meça o desvio procurando cor e espaço soltos no código",
      },
      {
        id: "fe-tokens-e-sistema-de-design--sistema-para-a-ia",
        text: "Sistema como instrução para a IA: um arquivo curto com nomes, usos e proibições faz a tela gerada nascer com os seus tokens; o lint que reprova valor solto confere se ela obedeceu",
      },
    ],
    tools: [
      "Propriedades personalizadas do CSS",
      "Storybook ou página de exemplos no próprio projeto",
      "Style Dictionary ou Terrazzo para gerar saídas a partir do JSON",
      "Variáveis do Figma, se a equipe desenha lá",
      "Lint e busca no código por valores soltos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Padrão Digital de Governo: fundamentos e componentes em português",
        url: "https://www.gov.br/ds/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Design Tokens Format Module, versão estável do grupo comunitário",
        url: "https://www.designtokens.org/TR/2025.10/format/",
        free: true,
        lang: "en",
        note: "Confira em designtokens.org se há versão mais nova.",
      },
      {
        kind: "documentacao",
        title: "Material Design: tokens",
        url: "https://m3.material.io/foundations/design-tokens/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Tailwind CSS: variáveis de tema",
        url: "https://tailwindcss.com/docs/theme",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Storybook: escrever documentação",
        url: "https://storybook.js.org/docs/writing-docs",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Decida você os papéis e os nomes, porque eles carregam o raciocínio do produto. Use a IA para o trabalho repetitivo: achar valores soltos, agrupar os quase iguais, gerar o JSON e o CSS e escrever o rascunho das fichas. Revise cada fusão de cor lado a lado, porque valores próximos às vezes são diferentes de propósito.",
      prompt:
        'Ajude a extrair um sistema a partir do que já existe, sem inventar valores.\n\nCódigo atual (CSS ou componentes): [cole ou aponte os arquivos]\nTelas em que isso aparece: [capturas ou lista]\nTemas necessários: [claro, escuro]\n\nEtapa 1, inventário: tabela com cada cor, espaço, raio, tamanho de texto e sombra, quantas vezes aparece e onde.\nEtapa 2, agrupamento: junte os quase iguais e proponha um valor. Para cada fusão, diga o que muda na tela e marque "confirmar com os olhos".\nEtapa 3, nomes: papéis semânticos por função. Aponte dois nomes que confundiriam alguém novo e corrija.\nEtapa 4, saída: JSON no formato 2025.10 do Design Tokens Community Group (cor e medida como objeto, referências entre chaves) e o CSS equivalente com o tema trocando só os semânticos.\nEtapa 5, sobra: valores usados uma única vez, que devem continuar fora do sistema.\n\nRegras: pare depois de cada etapa e espere minha resposta. Não crie token sem uso atual. Não crie componente novo. Se um componente precisar de valor diferente no escuro, explique qual papel está faltando.\nPronto quando: uma busca por cor em hexadecimal fora do arquivo de tokens não encontrar nada.',
    },
    challenge:
      'Pegue três telas suas feitas em momentos diferentes e faça o inventário de cores, espaços, raios e tamanhos. Reduza a no máximo 12 papéis de cor, 8 espaços e 5 tamanhos de texto, em duas camadas (primitivo e semântico), com tema claro e escuro. Reescreva um botão, um campo e um aviso usando só tokens e faça a ficha de cada um, com "quando não usar". Entregue o inventário, o arquivo de tokens, as telas antes e depois e o comando de busca que prova que não sobrou valor solto.',
    mastery: [
      "Explica a diferença entre token primitivo, semântico e de componente com um caso próprio.",
      "Troca de tema mudando só valores semânticos, sem tocar nos componentes.",
      "Escreve a ficha de um componente com estados, teclado e quando não usar.",
      "Mede quantos valores soltos existem no projeto e reduz esse número.",
      "Recusa uma variante sem caso real e registra o motivo.",
    ],
    selfCheck: [
      {
        question: "O time quer um token para cada valor que aparece no código. É um bom plano?",
        answer:
          "Não. Token existe para guardar uma decisão que se repete. Se cada número ganha nome, a lista fica tão longa quanto o CSS e ninguém sabe qual escolher. Comece pelos papéis usados em várias telas e deixe o valor único onde ele está. Um bom sinal é alguém novo achar o token certo pelo nome em segundos. Se ele precisa perguntar, há tokens demais ou nomes de menos.",
      },
      {
        question:
          "No tema escuro o botão ficou errado e alguém criou uma exceção dentro do componente. Qual é o problema?",
        answer:
          "A decisão de tema vazou para o componente, e a próxima tela vai repetir a gambiarra. A exceção mostra que falta um papel: talvez o texto sobre a ação precise de um token próprio, separado do texto comum. Crie o papel, dê valor a ele nos dois temas e remova a condição. Assim um terceiro tema também funciona sem abrir o código do botão.",
      },
      {
        question: "Vale a pena montar um sistema de design completo antes de começar o produto?",
        answer:
          "Quase nunca, para um produto novo. Sem telas reais você adivinha quais variantes existem, e erra. Comece com poucos tokens (cor, texto, espaço) e componentes simples dentro do projeto, e extraia quando algo se repetir pela terceira vez. Se o órgão ou a empresa já adota um sistema público, como o do governo brasileiro, parta dele: componentes e consistência vêm adiantados. Isso não torna a sua tela acessível: teste o fluxo com teclado, leitor de tela e pessoas, e confira à parte o que a WCAG 2.2 acrescentou, porque a página de acessibilidade do sistema brasileiro descreve a 2.1.",
      },
    ],
  }),
];
