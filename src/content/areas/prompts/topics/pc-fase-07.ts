import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_07: Topic[] = [
  defineTopic("pc-perguntar-sobre-imagem", {
    summary:
      "Fazer pergunta sobre foto, print ou gráfico sabendo em que a visão do modelo tropeça: contagem, posição, letra pequena, imagem torta. Cada tropeço tem um jeito de contornar e um de conferir.",
    why: 'Você manda a foto da prateleira e pergunta quantas caixas há. Ele responde "14", sem hesitar, e são 17. A resposta sobre imagem engana mais que a de texto porque soa como quem olhou, e ninguém volta à foto para recontar. O modelo se sai bem quando diz o que está acontecendo numa cena e escorrega ao dizer exatamente quantos, onde e de que tamanho. Quem sabe qual das duas perguntas está fazendo aproveita a primeira e confere a segunda.',
    subtopics: [
      {
        id: "pc-perguntar-sobre-imagem--o-que-perguntar",
        text: "Pergunta que ele responde bem: o que é isto, o que mudou entre estas duas, que parte parece danificada, o que diz esta placa grande. Pergunta que pede conferência: quantos, a que distância, qual está mais à esquerda, que horas marca o relógio. Separe as duas antes de confiar",
      },
      {
        id: "pc-perguntar-sobre-imagem--recortar-antes",
        text: "Recorte e aproxime antes de enviar. Imagem grande é reduzida no caminho, e a letra do rodapé some sem aviso. Mande duas: a inteira, para situar, e o recorte, para ler. Não corte o que dá sentido, como a legenda ou a unidade do eixo",
      },
      {
        id: "pc-perguntar-sobre-imagem--uma-regiao-por-vez",
        text: 'Uma região por vez: "olhe só a etiqueta amarela, no canto de baixo". Pergunta geral traz descrição geral. Com várias imagens, dê um nome curto a cada uma e use o nome na pergunta, para que ele não misture a foto de antes com a de depois',
      },
      {
        id: "pc-perguntar-sobre-imagem--contar-e-localizar",
        text: "Contar e localizar são pontos fracos declarados pelos fabricantes, principalmente com muitos objetos pequenos. Contorne dividindo a foto em quadros e contando por quadro. Confira contando você um dos quadros. Se errar nesse, não use a soma",
      },
      {
        id: "pc-perguntar-sobre-imagem--torta-e-miuda",
        text: "Imagem torta, borrada, escura ou menor que uns 200 pixels de lado derruba a leitura. Gire antes, chegue mais perto, acenda a luz. Depois peça que ele escreva o que não conseguiu ler. Se nada for listado numa foto ruim, desconfie da lista",
      },
      {
        id: "pc-perguntar-sobre-imagem--grafico-com-desconfianca",
        text: "Em gráfico, peça primeiro os eixos, a unidade e a legenda, e só então a conclusão. Barra que não começa no zero e linha que só muda no traço enganam gente e modelo. Se você tem a tabela que gerou o gráfico, mande a tabela",
      },
      {
        id: "pc-perguntar-sobre-imagem--print-de-erro",
        text: "Em print de erro, mande a janela inteira e escreva o que você fez logo antes. Copie a mensagem em texto, quando puder, porque um caractere trocado muda a busca. Tape com um retângulo o e-mail, o saldo e o nome dos outros antes de enviar",
      },
      {
        id: "pc-perguntar-sobre-imagem--rosto-e-laudo",
        text: "Foto com rosto, placa ou prontuário é dado de alguém: corte, tape ou não envie. Os modelos do Claude, por regra, não dizem quem é a pessoa. E resposta dele não é laudo: para lesão na pele, trinca na viga ou autenticidade de foto, quem responde é um profissional",
      },
    ],
    tools: [
      "Recorte e rotação do próprio celular",
      "Original aberto ao lado da resposta",
      "Ficha com a contagem feita por você em um pedaço da imagem",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: visão, limites e como enviar",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/vision",
        free: true,
        lang: "pt-BR",
        note: "Leia a parte de limitações antes da de exemplos.",
      },
      {
        kind: "documentacao",
        title: "Gemini: entender imagens",
        url: "https://aistudio.google.com/docs/image-understanding",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: imagens como entrada e limitações",
        url: "https://developers.openai.com/api/docs/guides/images-vision",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça você a primeira contagem ou leitura num pedaço pequeno e guarde sem contar a ninguém. Depois pergunte sobre a imagem inteira, incluindo aquele pedaço. A diferença no pedaço que você conhece é a melhor pista do que está acontecendo no resto.",
      prompt:
        "Imagens anexadas: INTEIRA (a cena toda) e RECORTE (a parte que me interessa: [descreva]).\nSituação: [ex.: conferência de estoque depois de uma entrega]. Preciso saber: [uma pergunta].\n\nTrabalhe em três tempos.\n\nTempo 1, olhar: diga o que dá para ver com segurança, o que está tapado, cortado, desfocado ou no escuro, e se as duas imagens são mesmo da mesma cena.\n\nTempo 2, responder: responda só à minha pergunta. Se envolver quantidade, divida a imagem em faixas da esquerda para a direita e dê o número de cada faixa antes do total. Se envolver leitura, copie os caracteres como aparecem e marque com ? os que ficaram em dúvida.\n\nTempo 3, me ajudar a duvidar: indique a faixa ou o trecho em que você tem mais chance de ter errado e o que eu deveria olhar com os meus olhos.\n\nNão identifique pessoas nem adivinhe idade, origem ou estado de saúde. Se a pergunta não puder ser respondida por esta imagem, diga que foto resolveria.",
    },
    challenge:
      "Escolha seis imagens suas: uma cena simples, uma prateleira cheia, uma foto torta, um rótulo com letra miúda, um gráfico e um print. Escreva a resposta certa de cada uma antes. Pergunte com a imagem como está e depois com recorte, giro e região indicada. Entregue o quadro com acerto e erro nas duas versões, o tipo de pergunta que mais falhou, o cuidado que mais ajudou e uma regra sua sobre quando voltar a olhar o original. O plano gratuito limita envios: em dezembro de 2026, o ChatGPT aceitava três arquivos por dia, e o Gemini, até dez na mesma mensagem. Junte as imagens num PDF, uma por página, ou divida em dias.",
    mastery: [
      "Prevê, antes de perguntar, se a resposta vai precisar de conferência.",
      "Prepara a imagem com recorte, giro e luz, sem cortar o que dá sentido.",
      "Confere contagem por um pedaço que contou com os próprios olhos.",
      "Tapa dado de terceiros antes de enviar.",
    ],
    selfCheck: [
      {
        question: "Ele leu a placa do carro certinho e errou o número de carros. Como pode?",
        answer:
          "São tarefas diferentes para ele. Ler caracteres grandes e nítidos costuma ir bem; contar exige manter o controle de cada objeto, e os próprios fabricantes avisam que a contagem é aproximada. O acerto na placa não garante nada sobre a contagem. Divida em faixas, some e confira uma delas. Se o número decide pagamento ou estoque, conte você.",
      },
      {
        question: "Posso perguntar se uma foto foi feita por IA?",
        answer:
          "Perguntar pode, confiar na resposta não. A documentação do Claude diz que ele não sabe determinar isso. Existem sinais técnicos gravados por alguns geradores, verificados com ferramentas próprias, e a falta deles também não prova nada. O tópico sobre procedência trata disso. Para uma decisão séria, procure a origem da foto: quem fez, quando e onde está o arquivo original.",
      },
      {
        question: "Uma foto do exame pode me adiantar o resultado?",
        answer:
          "Não use assim. A própria documentação do Claude diz que ele não foi feito para interpretar exames como tomografia e ressonância e que a resposta não substitui um profissional. O que ele pode fazer é explicar uma palavra do laudo que o médico já escreveu e ajudar você a montar perguntas para a consulta. Tape o nome e o número do prontuário antes de enviar.",
      },
    ],
  }),
  defineTopic("pc-formulario-em-dados", {
    summary:
      "Transformar recibo, ficha preenchida à mão ou foto de formulário em campos de planilha, com marca de dúvida, duas leituras, soma conferida e uma fila para o olho humano.",
    why: 'Duzentas fichas de inscrição escritas à mão, e a planilha é para sexta. O modelo lê a pilha numa tarde, e em algum lugar dela um 7 virou 1, um "não" ficou de fora e a data de nascimento trocou o dia pelo mês. Digitar também erra, mas quem digita sabe onde hesitou. O método aqui devolve essa hesitação: o modelo mostra onde ficou em dúvida, uma conta simples pega parte do resto, e uma pessoa vê só o que sobrou. Assim a tarde rende sem criar um problema para março.',
    subtopics: [
      {
        id: "pc-formulario-em-dados--foto-que-se-le",
        text: "Foto que se lê: papel numa mesa escura, celular de cima, sem sombra da mão, folha inteira no quadro e em pé. Corte a mesa depois. Uma foto refeita em dez segundos vale mais que qualquer instrução sobre letra difícil",
      },
      {
        id: "pc-formulario-em-dados--campos-antes",
        text: 'Defina os campos antes da primeira foto: nome, tipo, formato e o que fazer se estiver vazio. "Data: dia, mês e ano com quatro dígitos. Vazio: deixe em branco, não escreva zero." Vazio, ilegível e "não se aplica" são três respostas diferentes',
      },
      {
        id: "pc-formulario-em-dados--duvida-marcada",
        text: "Letra de mão pede marca de dúvida: que ele escreva as duas leituras possíveis e deixe a célula amarela, no lugar de escolher. Sem esse pedido, sai uma palavra comum que parece certa, e nome próprio raro é a primeira vítima",
      },
      {
        id: "pc-formulario-em-dados--duas-leituras",
        text: "Duas leituras em conversas separadas, comparadas campo a campo. Onde divergem, alguém olha o papel. Onde concordam, ainda pode haver erro: as duas enxergam a mesma mancha. Por isso confira também uma amostra dos campos em que houve acordo",
      },
      {
        id: "pc-formulario-em-dados--soma-e-total",
        text: "Some os itens e compare com o total impresso. Se não fechar, algum número foi lido errado ou o papel tem erro de origem, e só o papel diz qual. Peça que ele transcreva o total como está, sem consertar a conta",
      },
      {
        id: "pc-formulario-em-dados--numero-que-se-confere",
        text: "Alguns números carregam a própria conferência: os dois últimos dígitos do CPF são calculados a partir dos outros, e uma fórmula na planilha acusa a troca. Data tem limites, idade tem faixa, CEP tem oito dígitos. Escreva essas regras ao lado de cada coluna",
      },
      {
        id: "pc-formulario-em-dados--fila-de-revisao",
        text: "Fila de revisão com prioridade: primeiro o que muda dinheiro ou direito, depois o que tem dúvida, por fim uma amostra sorteada do que parecia certo. Quem revisa vê a foto e o campo lado a lado, e assina. Sem assinatura, ninguém sabe o que já foi olhado",
      },
      {
        id: "pc-formulario-em-dados--descarte-da-foto",
        text: "Combine o destino das fotos antes de começar: onde ficam, quem abre, em que dia são apagadas, inclusive do celular e da conversa. Ficha com nome, documento e saúde só vai para uma ferramenta que a sua instituição aprovou. Se o papel precisa ser guardado por lei, a foto não o substitui",
      },
    ],
    tools: [
      "Planilha com uma coluna de dúvida e outra de quem conferiu",
      "Fórmula de soma e de dígito de conferência",
      "Pasta de fotos com data marcada para apagar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Gemini: ler documentos e formulários",
        url: "https://aistudio.google.com/docs/document-processing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gemini: resolução da imagem e o que se ganha com ela",
        url: "https://aistudio.google.com/docs/media-resolution",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: visão, com cuidados de nitidez e tamanho",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/vision",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Teste com dez fichas de mentira, preenchidas por três pessoas com letras diferentes, antes de tocar nas verdadeiras. Você sabe o que está escrito, então mede. Use esses dez casos para ajustar os campos e as marcas de dúvida, e repita os mesmos dez sempre que trocar de ferramenta.",
      prompt:
        'Vou enviar fotos de fichas fictícias, uma por página ou por mensagem. Monte uma linha de planilha para cada uma, separada por ponto e vírgula, nesta ordem:\n\narquivo ; [campo 1] ; [campo 2] ; [campo 3] ; valor dos itens ; total impresso ; conferir ; observação\n\nConvenções:\n- datas em dd/mm/aaaa; se o ano estiver com dois dígitos, copie como está e avise em observação;\n- dinheiro com vírgula nos centavos e sem símbolo;\n- quadrinho marcado: sim; quadrinho vazio: não marcado; rasura ou marca nos dois: AMBÍGUO;\n- letra incerta: escreva as leituras possíveis entre colchetes, como [Neide|Neida];\n- trecho impossível: ILEGÍVEL. Campo em branco no papel: VAZIO.\n\nEm "conferir", ponha a lista dos campos que uma pessoa deve olhar, do mais grave ao menos grave.\nEm "observação", registre anotações na margem, carimbo, folha cortada e diferença entre soma e total. Não corrija nada: a planilha deve repetir o papel, até quando ele estiver errado.\nSe a foto não for desta ficha, escreva OUTRO DOCUMENTO e não preencha.',
    },
    challenge:
      "Prepare dez fichas inventadas e peça a três pessoas que as preencham à mão, com pelo menos quatro rasuras e dois campos em branco. Fotografe, extraia com o método e compare com o gabarito. Conte erros por campo e veja quantos estavam marcados como dúvida. Entregue a planilha, as regras de cada coluna, a contagem de erros avisados e não avisados, o tempo de revisão e a decisão sobre que campos continuam com digitação humana. Em dezembro de 2026, o ChatGPT gratuito aceitava três arquivos por dia: junte as fotos num PDF, uma por página, ou divida em dias.",
    mastery: [
      "Define campo, formato e regra para vazio antes de extrair.",
      "Consegue que a dúvida apareça, em vez de virar palpite.",
      "Usa soma, faixa e dígito de conferência para pegar erro sem abrir todas as fotos.",
      "Organiza a revisão pelo dano e registra quem conferiu.",
    ],
    selfCheck: [
      {
        question: "As duas leituras deram o mesmo valor. Posso dispensar o papel?",
        answer:
          "Em campo de pouco risco, sim, desde que uma amostra confirme. As leituras não são independentes: a mancha que confunde uma confunde a outra. Sorteie vinte campos em que houve acordo e olhe o papel. Se aparecer erro ali, o acordo não está servindo de prova para aquele tipo de campo. E o que decide direito ou pagamento continua sendo visto por alguém.",
      },
      {
        question: "O total do papel está errado. Corrijo na planilha?",
        answer:
          "Registre os dois: o que está escrito e a soma que você calculou, com uma observação. Corrigir em silêncio apaga a informação de que o documento tem um problema, e pode ser justamente isso que alguém precisa saber. Quem emitiu o papel é que deve consertar. Peça ao modelo a mesma conduta, porque ele tende a entregar tudo arrumado.",
      },
      {
        question: "Dá para fazer isso com a lista de presença da escola, que tem nome de criança?",
        answer:
          "Só se a escola aprovar a ferramenta para esse uso, e mesmo assim com o mínimo. Pergunte se o nome é necessário: muitas vezes basta o número da chamada. Tape a coluna do nome antes de fotografar e junte as duas partes depois, na planilha da escola. Combine também a data de apagar as fotos do celular de quem fotografou.",
      },
    ],
  }),
  defineTopic("pc-descrever-para-quem-nao-ve", {
    summary:
      "Escrever a descrição de uma foto, gráfico ou cartaz para quem usa leitor de tela, partindo da função que a imagem cumpre ali. O modelo faz o rascunho, e quem conhece o contexto fecha.",
    why: 'A foto do convite da formatura ganha a descrição "imagem de pessoas sorrindo em um evento". Está correta e não serve para nada: quem ouve não fica sabendo que é a turma da noite, que há uma homenageada na frente nem que o cartaz ao fundo traz a data. O modelo descreve o que aparece, e o que importa é por que a imagem está ali. Essa parte ele não tem como saber se você não contar. Com duas frases de contexto, o rascunho melhora muito, e a revisão leva um minuto.',
    subtopics: [
      {
        id: "pc-descrever-para-quem-nao-ve--funcao-primeiro",
        text: 'Comece pela função: se a imagem sumisse, o que o leitor perderia? A mesma foto de uma ponte pede "ponte sobre o rio, vista da margem" num folheto de turismo e "trinca vertical no segundo pilar" num relatório de obra. Escreva a função no pedido, antes de anexar',
      },
      {
        id: "pc-descrever-para-quem-nao-ve--decorativa-nao-se-descreve",
        text: "Imagem decorativa não se descreve. Borda, textura e foto genérica de aperto de mão só atrasam quem está ouvindo a página. A árvore de decisão do W3C ajuda a separar: contribui com sentido, repete o texto ao lado ou enfeita? Marque como decorativa e siga",
      },
      {
        id: "pc-descrever-para-quem-nao-ve--grafico-mensagem-e-dado",
        text: 'Gráfico precisa de duas coisas: a mensagem, em uma frase, e os dados, numa tabela ou num texto ao lado. "As matrículas da noite caíram pela metade em três anos" é a mensagem. Confira cada número com a planilha, porque o modelo lê valor de barra por aproximação',
      },
      {
        id: "pc-descrever-para-quem-nao-ve--pessoa-sem-suposicao",
        text: "Pessoa na foto: descreva o que se vê e importa, como gesto, roupa e posição. Não deixe passar suposição de raça, gênero, idade, deficiência ou emoção. Se a identidade é relevante e a pessoa concordou, escreva o nome e o modo como ela se descreve. Pergunte a ela",
      },
      {
        id: "pc-descrever-para-quem-nao-ve--rascunho-e-fecho",
        text: "O modelo rascunha, e quem conhece fecha. Ele não sabe que aquela é a diretora, que o prédio é o antigo hospital nem que a camiseta é a do protesto. Leia o rascunho perguntando o que falta, o que sobra e o que ele inventou para preencher",
      },
      {
        id: "pc-descrever-para-quem-nao-ve--tamanho",
        text: "Tamanho: comece tentando uma frase curta, com o mais importante no começo. Quem ouve não consegue passar os olhos. Se precisou de três frases, talvez a imagem seja complexa e peça uma descrição à parte",
      },
      {
        id: "pc-descrever-para-quem-nao-ve--descricao-longa",
        text: 'Descrição longa vai no corpo da página ou no fim do documento, com aviso na curta: "descrição completa abaixo da figura". Mapa, organograma e infográfico pedem isso. E a versão em texto ajuda todos, inclusive quem lê o PDF no celular',
      },
      {
        id: "pc-descrever-para-quem-nao-ve--vicios",
        text: 'Vícios: "imagem de" no começo, já que o leitor de tela anuncia que é imagem; adjetivo de folheto, como "linda paisagem"; texto do cartaz esquecido; descrição que repete a legenda palavra por palavra; aviso de autoria escondido onde só alguns ouvem',
      },
    ],
    tools: [
      "Lista com imagem, função, descrição curta e onde está a longa",
      "Leitura em voz alta por alguém que não viu a imagem",
      "Leitor de tela que já vem no celular, para ouvir o resultado",
    ],
    resources: [
      {
        kind: "norma",
        title: "W3C: árvore de decisão para descrever imagens",
        url: "https://www.w3.org/WAI/tutorials/images/decision-tree/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "W3C: gráficos, mapas e imagens complexas",
        url: "https://www.w3.org/WAI/tutorials/images/complex/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "W3C: dicas de texto alternativo",
        url: "https://www.w3.org/WAI/tutorials/images/tips/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "WCAG 2.2, critério 1.1.1, conteúdo não textual",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê a função e o texto que cerca a imagem, e peça duas descrições com intenções diferentes. A comparação mostra o que cada escolha deixa de fora. Depois faça o teste ao contrário: leia a descrição para alguém que não viu a foto e pergunte o que essa pessoa entendeu.",
      prompt:
        'Preciso de texto para quem vai ouvir esta imagem por leitor de tela.\n\nOnde ela aparece: [ex.: capa do boletim da associação de moradores]\nO parágrafo que vem antes: [cole]\nO que o leitor precisa tirar dela: [uma frase]\nO que eu sei e a imagem não mostra: [quem é, onde, quando, com permissão]\n\nPrimeiro, decida com uma palavra: INFORMA, REPETE ou ENFEITA. Se repete ou enfeita, explique em uma linha e pare, porque não vou descrevê-la.\n\nSe informa, entregue:\n- uma frase de até 20 palavras, começando pelo que mais importa;\n- uma segunda opção que destaque outro aspecto, e o que se perde ao escolher uma ou outra;\n- o texto escrito dentro da imagem, copiado;\n- se houver dado ou mapa, uma descrição longa com a mensagem e uma tabela, com (aprox.) em todo valor lido no olho.\n\nNo fim, faça a lista "não sei": tudo o que você teria de supor sobre as pessoas ou o lugar. Não escreva suposição na descrição e não use "imagem de" nem elogio.',
    },
    challenge:
      "Reúna dez imagens de um material real, como o jornal da escola ou o relatório anual de uma associação: fotos com gente, um gráfico, um mapa, um cartaz e duas decorativas. Decida a função de cada uma, gere rascunhos e corrija. Leia as descrições para uma pessoa que não viu o material e, se puder, para alguém que usa leitor de tela, pagando ou agradecendo como se faz com qualquer consultor. Entregue a tabela com rascunho, versão final, motivo da mudança e o que o ouvinte entendeu. Se o plano gratuito limitar os envios, junte as imagens num PDF, uma por página.",
    mastery: [
      "Escreve a função da imagem antes de pedir a descrição.",
      "Decide quais imagens não devem ser descritas e defende a escolha.",
      "Encontra no rascunho a suposição sobre pessoa ou lugar e a retira.",
      "Entrega gráfico com mensagem e dados conferidos na origem.",
    ],
    selfCheck: [
      {
        question: "Quanto mais detalhe, mais acessível fica?",
        answer:
          "Não. Quem ouve gasta tempo com cada palavra e não consegue pular para a parte útil. Detalhe que não ajuda a cumprir a função da imagem vira ruído. Pergunte o que a pessoa vai fazer com aquela informação. Se a composição do quadro é o assunto da aula, descreva a composição; se a pintura só ilustra a capa, uma frase resolve.",
      },
      {
        question: "Posso colar a descrição automática e corrigir se alguém reclamar?",
        answer:
          "Quem foi prejudicado é quem tem menos condição de perceber o erro: a pessoa não vê a imagem e não sabe que a descrição falha. Reclamação não serve como controle nesse caso. Revise antes, ao menos nas imagens que informam. Com a função no pedido, a revisão é rápida, e as decorativas saem da lista logo no começo.",
      },
      {
        question: 'O modelo escreveu "mulher idosa triste". Qual é o problema?',
        answer:
          'Três palavras, três suposições. A idade, o gênero e o sentimento foram deduzidos da aparência, e a pessoa pode estar cansada, concentrada ou contra o sol. Descreva o que se vê: "mulher" só se você sabe, cabelo branco, sentada na fila, olhando para baixo. Se o sentimento é o motivo da foto, quem pode confirmar é a pessoa retratada ou quem a fotografou.',
      },
    ],
  }),
  defineTopic("pc-audio-em-ata", {
    summary:
      "Sair da gravação de uma reunião e chegar a uma ata em que cada decisão tem responsável, prazo e o minuto em que foi dita, sem fala atribuída à pessoa errada nem combinado que ninguém fez.",
    why: 'A ata saiu em cinco minutos e diz que "Paulo ficou de enviar o orçamento até sexta". Quem falou isso foi a Paula, e ela disse que tentaria. Ata é documento: alguém vai cobrar com base nela. A transcrição automática erra em nome, em número e em palavra pequena, e a ausência de um "não" basta para virar a decisão ao contrário. O modelo que escreve a ata em cima dessa transcrição não ouviu nada, só leu. Alguém que estava lá confere os poucos trechos que importam, com o minuto ao lado, e a ata passa a valer.',
    subtopics: [
      {
        id: "pc-audio-em-ata--avisar-antes",
        text: "Combine antes de gravar: diga que vai gravar, para quê, quem terá acesso e quando apaga, e pergunte se alguém se opõe. Registre a resposta no começo do áudio. Reunião com paciente, aluno ou conflito de trabalho pede a regra da sua instituição antes do botão",
      },
      {
        id: "pc-audio-em-ata--som-limpo",
        text: "Som limpo rende mais que qualquer ajuste: celular no centro da mesa, longe do ventilador, uma pessoa por vez. Grave trinta segundos, ouça e só então comece. Conferência híbrida sai melhor pelo gravador da própria chamada que por um celular na frente da caixa",
      },
      {
        id: "pc-audio-em-ata--nomes-e-siglas",
        text: "Entregue a lista de nomes, siglas e termos da casa. Várias ferramentas aceitam essa lista para melhorar o reconhecimento. A documentação da OpenAI avisa que são pistas e recomenda verificar se palavras não ditas começam a aparecer; ponha só o que tem chance de ser falado",
      },
      {
        id: "pc-audio-em-ata--quem-falou",
        text: 'Quem falou se confere. A ferramenta separa vozes e chama de "voz 1", "voz 2", com limite de pessoas e de duração que muda por produto. Peça que cada um diga o nome no início, e troque os rótulos você. Fala que decide algo, com dúvida de autoria, se resolve ouvindo',
      },
      {
        id: "pc-audio-em-ata--inaudivel-marcado",
        text: 'Trecho inaudível leva marca, com o minuto: [inaudível 14:32]. Peça que ele não complete pelo sentido. O W3C alerta que a falta de uma palavra como "não" faz a legenda contradizer o áudio. Procure também o contrário: frase perfeita demais num trecho em que todos falavam juntos',
      },
      {
        id: "pc-audio-em-ata--so-na-tela",
        text: 'Em reunião por vídeo, parte da decisão só aparece na tela: o slide mostrado, a planilha editada, a votação no chat. O áudio diz "então fica assim", e a ata fica sem o assim. Guarde as capturas com a hora e junte ao material',
      },
      {
        id: "pc-audio-em-ata--literal-ou-limpa",
        text: "Decida entre literal e limpa. Depoimento, sindicância e pesquisa pedem a fala inteira, com hesitação e repetição. Reunião de rotina pede a fala limpa, sem mudar sentido. Escreva no topo qual das duas é, porque o leitor não adivinha",
      },
      {
        id: "pc-audio-em-ata--ata-com-minuto",
        text: 'Ata tem quatro colunas: decisão, responsável, prazo e minuto. "Vou ver" não é compromisso, e "a gente podia" não é decisão: esses vão para a lista de assuntos em aberto. Confira cada linha no áudio, envie aos presentes e dê prazo para correção',
      },
      {
        id: "pc-audio-em-ata--guarda-e-volta",
        text: "Combine guarda e descarte: a ata aprovada fica, o áudio sai na data marcada. E existe o caminho de volta, do texto à voz: a síntese lê o que está escrito, então escreva para o ouvido, com frase curta, sigla por extenso e número como se fala, e ouça até o fim antes de publicar",
      },
    ],
    tools: [
      "Gravador do celular ou da própria chamada",
      "Transcrição com marcação de tempo: no aplicativo do Gemini, sem plano pago, áudio de até 10 minutos (dezembro de 2026)",
      "Modelo de ata com decisão, responsável, prazo e minuto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAI: transcrever arquivo de áudio",
        url: "https://developers.openai.com/api/docs/guides/speech-to-text",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gemini: transcrição, vozes e vocabulário",
        url: "https://aistudio.google.com/docs/transcribe",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "W3C: como transcrever áudio",
        url: "https://www.w3.org/WAI/media/av/transcribing/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gemini: texto em fala",
        url: "https://aistudio.google.com/docs/speech-generation",
        free: true,
        lang: "en",
        note: "Para o caminho de volta, do texto ao áudio.",
      },
    ],
    ai: {
      strategy:
        'Não peça "a ata". Peça os candidatos a decisão com o minuto e ouça cada um, que costuma ser um punhado. Depois de aprovar a lista, aí sim peça a redação. Assim o texto final só contém o que você ouviu, e a parte cansativa, que é achar os trechos, fica com a máquina.',
      prompt:
        'Transcrição de uma reunião de [grupo], [duração], com marcação de tempo. Os rótulos de voz podem estar errados.\nPresentes: [nome e função de cada um]\nSiglas e termos da casa: [lista]\nAssuntos previstos: [lista]\n\n<transcricao>\n[cole; troque nomes de pessoas atendidas por código]\n</transcricao>\n\nAinda não escreva a ata. Faça o levantamento:\n\nA. DECISÕES DITAS: [minuto] | frase exata | quem parece ter dito | alguém concordou em voz alta?\nB. TAREFAS ASSUMIDAS: [minuto] | frase exata | quem | prazo dito, ou SEM PRAZO\nC. QUASE DECISÕES: sugestão, promessa vaga, "depois a gente vê"\nD. OUÇA DE NOVO: trechos com número, valor, data, nome próprio, negação ou vozes juntas em que a transcrição pode ter falhado\nE. FALTA A TELA: momentos em que alguém se refere a algo mostrado ou escrito no chat\nF. PREVISTO E NÃO TRATADO: assunto da pauta que não apareceu\n\nSe uma tarefa não tem dono na fala, escreva SEM DONO. Não conclua que é de quem falou por último. Vou ouvir A, B e D, devolver a lista corrigida e só então pedir a redação.',
    },
    challenge:
      "Grave, com aviso e concordância, uma reunião curta de grupo, como a de condomínio, de pais ou de estudo, com pelo menos três vozes. Use até dez minutos de gravação. Sem ferramenta que aceite áudio, transcreva cinco minutos à mão, com o minuto ao lado: a conferência é a mesma. Transcreva, faça o levantamento e confira no áudio cada decisão e cada tarefa. Escreva a ata, envie aos presentes e registre as correções. Entregue a ata, o quadro do que a transcrição errou por tipo (nome, número, negação, autoria), quanto da gravação você precisou ouvir e a data em que o áudio foi apagado.",
    mastery: [
      "Obtém concordância antes de gravar e registra finalidade, acesso e descarte.",
      "Separa decisão, tarefa e conversa, cada uma com o minuto.",
      "Confere autoria, número e negação no áudio antes de a ata circular.",
      "Reescreve um texto para ser ouvido e o revisa escutando.",
    ],
    selfCheck: [
      {
        question: "Já que a ferramenta entrega o resumo da reunião, para que conferir?",
        answer:
          "Porque a ata vira cobrança. Um resumo com o responsável trocado cria um conflito que não existia. Você não precisa ouvir a reunião toda: ouça os trechos das decisões, das tarefas e dos números, guiado pelo minuto. Numa hora de conversa isso toma poucos minutos, e é a diferença entre um resumo simpático e um documento.",
      },
      {
        question: 'A transcrição marcou "voz 3" em falas de duas pessoas. O que faço?',
        answer:
          'Não peça ao modelo que adivinhe quem é quem pelo assunto. Ouça as falas que decidem alguma coisa e corrija só essas; o resto pode ficar como "participante". Na próxima, comece com cada um dizendo o nome e peça que não falem juntos. Separação de vozes tem limite de pessoas e de duração, então reunião grande pede um anotador.',
      },
      {
        question: "Posso guardar o áudio para o caso de alguém contestar?",
        answer:
          'Pode, se isso foi dito a todos antes e houver prazo. Guardar para sempre "por garantia" aumenta o risco de vazamento e contraria o que foi combinado. Um caminho comum é manter o áudio até a ata ser aprovada, com as correções dos presentes, e então apagar, registrando a data. Se a sua instituição tem regra de arquivo, vale a dela.',
      },
    ],
  }),
  defineTopic("pc-pedir-imagem", {
    summary:
      "Especificar uma imagem que cumpre uma função: para que serve, onde vai aparecer, quem está nela, de que ângulo, com que luz e com que palavras escritas. E escolher entre as versões por um critério decidido antes.",
    why: '"Uma imagem bonita para a campanha de vacinação" devolve uma família de comercial, num posto que não existe, com um cartaz de letras embaralhadas. O gerador preenche tudo o que você não disse com o que é mais comum, e o mais comum raramente é o seu bairro. O pedido bom parece a encomenda feita a um fotógrafo: diz a finalidade, o espaço livre para o título e o detalhe que torna aquilo daqui. Também resolve antes as perguntas chatas, como de quem é a foto de referência e que rosto pode aparecer.',
    subtopics: [
      {
        id: "pc-pedir-imagem--finalidade-e-lugar",
        text: 'Finalidade e lugar vêm primeiro: "cartaz impresso, folha de papel ofício em pé, lido a dois metros, na recepção do posto". Isso decide proporção, quantidade de detalhe e espaço para o texto. Peça a área livre: "terço de cima limpo, para o título"',
      },
      {
        id: "pc-pedir-imagem--cena-por-partes",
        text: 'Descreva a cena por partes: quem, fazendo o quê, onde, com que enquadramento, que luz e que técnica. "Agente de saúde aplica vacina no braço de um senhor sentado, plano médio, luz da janela, aquarela." Palavras de clima, como "acolhedor", vêm depois do que se vê',
      },
      {
        id: "pc-pedir-imagem--detalhe-daqui",
        text: "Ponha dois ou três detalhes daqui: a cadeira de plástico branca, o ventilador de parede, a fila do lado de fora. Sem eles, vem um cenário de lugar nenhum. Detalhe demais compete entre si; escolha os que provam o lugar",
      },
      {
        id: "pc-pedir-imagem--texto-dentro-da-imagem",
        text: "Texto dentro da imagem vai entre aspas, com posição e tamanho, e a ordem de não escrever mais nada. Confira letra por letra, acento por acento. Se o texto muda ou precisa ser lido por leitor de tela, ponha-o depois, no editor, por cima da imagem limpa",
      },
      {
        id: "pc-pedir-imagem--dizer-o-que-aparece",
        text: 'Diga o que aparece, em vez de empilhar proibições. "Rua vazia de manhã cedo" funciona melhor que "sem carros, sem gente, sem ônibus". Guarde o que não pode ter para o que importa: logotipo, marca-d\'água, seringa apontada para o rosto',
      },
      {
        id: "pc-pedir-imagem--uma-mudanca-por-vez",
        text: "Uma mudança por rodada. Se você altera a luz, o ângulo e a roupa de uma vez, não sabe o que melhorou. Mantenha o pedido escrito e mude uma linha; guarde a imagem junto da linha que a gerou",
      },
      {
        id: "pc-pedir-imagem--referencia-e-pessoas",
        text: "Imagem de referência tem dono: use a sua, a que tem licença para isso ou a que foi autorizada por escrito, e diga o papel de cada uma (cor, pose, roupa). Pessoa real só com permissão. Marca dos outros não. Peça a técnica, como xilogravura ou guache, em vez do nome de um artista vivo",
      },
      {
        id: "pc-pedir-imagem--escolher-entre-quatro",
        text: "Escolha entre as versões com três perguntas escritas antes: cumpre a finalidade a distância? tem erro que alguém vai notar, como mão, placa ou uniforme? representa o público sem caricatura? A mais bonita perde para a que passa nas três",
      },
    ],
    tools: [
      "Ficha de encomenda com finalidade, cena, texto e critério",
      "Editor de imagem comum, para título e ajuste final",
      "Pasta com pedido e imagem lado a lado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAI: escrever pedido de imagem",
        url: "https://developers.openai.com/api/docs/guides/image-prompting",
        free: true,
        lang: "en",
        note: "Leia Define the result e Specify exact text.",
      },
      {
        kind: "documentacao",
        title: "Gemini: gerar imagens, proporção e texto",
        url: "https://aistudio.google.com/docs/image-generation",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "W3C: decidir o que a imagem precisa comunicar",
        url: "https://www.w3.org/WAI/tutorials/images/decision-tree/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a encomenda antes de abrir o gerador e use o assistente de texto como o fotógrafo que faz perguntas. Ele vai perguntar pelo tamanho, pelo lugar e por quem aparece, e você descobre o que não tinha decidido. Só então gere. Peça quatro, elimine duas pelo critério e ajuste uma.",
      prompt:
        'Você vai fazer o papel de quem recebe uma encomenda de imagem e precisa entregar certo de primeira. Não gere nada ainda.\n\nEncomenda: [ex.: ilustração para o convite da festa junina da escola]\nOnde será vista e por quem: [suporte, distância, público]\nO que a pessoa deve fazer ou sentir ao ver: [uma coisa]\nObrigatório aparecer: [lista curta]\nTexto que entra na imagem, exato: [ou "nenhum"]\nReferências e de quem são: [ou "nenhuma"]\n\nRodada 1. Faça no máximo seis perguntas, só as que mudariam a imagem.\n\nRodada 2, depois das minhas respostas. Escreva o pedido final em blocos com título: USO, CENA, PESSOAS, ENQUADRAMENTO, LUZ E TÉCNICA, TEXTO, ÁREA LIVRE, MANTER FORA. Cada linha descreve algo visível. Marque com * o que você escolheu por mim.\n\nRodada 3. Dê três perguntas de sim ou não para eu julgar as imagens geradas, e diga que partes costumam sair erradas neste tipo de cena, para eu olhar primeiro.\n\nSe a encomenda depender de pessoa real, marca de terceiros ou estilo de um artista vivo, avise e proponha uma saída que não dependa.',
    },
    challenge:
      "Faça a encomenda de uma imagem para um uso real e modesto, como o aviso de mudança de horário de uma biblioteca. Escreva o critério, gere quatro versões, elimine pelo critério e ajuste uma, mudando uma linha por vez em até três rodadas. Teste no tamanho e na distância de uso com duas pessoas. Entregue a encomenda, as versões com o motivo de cada corte, o histórico das mudanças e o que as pessoas entenderam ao ver.",
    mastery: [
      "Escreve finalidade, suporte e área livre antes de descrever a cena.",
      "Troca adjetivo de clima por coisa visível.",
      "Confere texto, mãos, símbolos e uniformes antes de aprovar.",
      "Justifica a escolha pelo critério escrito, e não por gosto.",
      "Sabe dizer de quem são as referências e que permissão existe.",
    ],
    selfCheck: [
      {
        question:
          "Copiei um pedido enorme da internet e a imagem saiu ótima, mas não serve. Por quê?",
        answer:
          "Porque o pedido resolve a beleza, e não a função. Ele traz o lugar, a luz e a gente de outra encomenda. Aproveite dele o que descreve a técnica e escreva você o uso, a cena e o texto. Os guias dos fabricantes não pedem fórmula secreta: pedem clareza sobre a finalidade, o assunto, a composição e as restrições.",
      },
      {
        question: 'Posso pedir "no estilo de" uma ilustradora que eu admiro?',
        answer:
          "Além da discussão legal, que segue em aberto, há uma pergunta simples: você contaria a ela? Descreva o que admira, como o traço grosso, a paleta de três cores, a perspectiva achatada, e chegue a algo seu. Se quer mesmo o trabalho dela, contrate ou peça licença. Em material institucional, imitar pessoa viva cria um problema que a imagem não paga.",
      },
      {
        question: "O texto saiu com uma letra errada. Gero de novo até acertar?",
        answer:
          "Você pode tentar uma ou duas vezes, soletrando a palavra. Depois disso, peça a imagem sem texto e escreva por cima num editor. Sai certo, dá para corrigir a data na semana seguinte e a pessoa que ouve a página recebe o texto de verdade. Deixe texto gerado dentro da imagem para placa de cenário ou palavra curta que não muda.",
      },
    ],
  }),
  defineTopic("pc-editar-imagem", {
    summary:
      "Alterar uma imagem dizendo o que muda e, com o mesmo cuidado, o que deve ficar igual. Conferir contra o original e saber em que caso o editor comum, ou nenhuma edição, é a escolha certa.",
    why: "O pedido era tirar a lixeira do canto da foto da loja. A lixeira saiu, e com ela mudou o número da fachada, a cor do toldo e uma letra do nome. Quem pediu olhou só para o canto da lixeira. O gerador não apaga um pedaço como a borracha: ele pode refazer a imagem inteira parecida com a anterior. Por isso a edição pede uma lista do que é intocável e uma conferência dos lugares em que você não mexeu. Em foto que serve de prova, a resposta é não editar.",
    subtopics: [
      {
        id: "pc-editar-imagem--lista-do-que-fica",
        text: 'Escreva o que fica antes do que muda: "mantenha o letreiro, as cores, o enquadramento, a sombra e as pessoas; mude só a lixeira por calçada". O guia da OpenAI recomenda repetir os detalhes a preservar a cada rodada, porque eles escorregam',
      },
      {
        id: "pc-editar-imagem--uma-por-rodada",
        text: 'Uma mudança por rodada, com nome de lugar: "o vaso à direita da porta". Se a ferramenta deixa marcar a área com pincel ou círculo, marque. Pedido geral, como "deixe mais alegre", autoriza mexer em tudo',
      },
      {
        id: "pc-editar-imagem--comparar-com-o-original",
        text: "Guarde o original intocado e compare cada versão com ele, e não com a versão anterior. Pequenos desvios se somam sem que nenhuma rodada pareça errada. Quando a soma aparecer, volte ao original e peça de uma vez as mudanças que já deram certo",
      },
      {
        id: "pc-editar-imagem--lado-a-lado",
        text: "Ponha lado a lado e percorra em ordem: textos, números, rostos, mãos, bordas, sombras. Alternar as duas imagens na mesma posição da tela faz a diferença pular aos olhos. Dê atenção ao que você não pediu para mudar",
      },
      {
        id: "pc-editar-imagem--foto-documental",
        text: "Foto documental não se edita assim: vistoria, acidente, prontuário, prestação de contas, notícia, documento. Mesmo o ajuste inocente recria pontos da imagem. Recorte e brilho no editor comum, com o original guardado, são outra conversa, e ainda assim se avisa",
      },
      {
        id: "pc-editar-imagem--pedido-e-versao",
        text: "Guarde o pedido junto da versão: `fachada-v3`, a frase usada, a data e quem aprovou. Sem isso, ninguém refaz a imagem no próximo tamanho nem explica, seis meses depois, por que o toldo é azul",
      },
      {
        id: "pc-editar-imagem--editor-comum",
        text: "O editor comum ganha quando o resto precisa ficar idêntico: cortar, clarear, girar, trocar um texto, cobrir um número. O próprio guia da OpenAI sugere montar a parte editada sobre o original quando algo não pode mudar em nenhum ponto. Para dado pessoal, use tarja cheia, e não borrão",
      },
    ],
    tools: [
      "Original guardado em pasta só de leitura",
      "Editor de imagem comum, com camadas",
      "Folha de versões com pedido, data e aprovação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAI: editar imagens e preservar o resto",
        url: "https://developers.openai.com/api/docs/guides/image-prompting",
        free: true,
        lang: "en",
        note: "Leia Separate changes from constraints.",
      },
      {
        kind: "documentacao",
        title: "Gemini: editar imagens com texto",
        url: "https://aistudio.google.com/docs/image-generation",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "C2PA: como o histórico de edição pode viajar com o arquivo",
        url: "https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que veja as duas imagens e aponte diferenças, mas depois da sua própria comparação. Ele ajuda a lembrar de lugares que você não olhou e deixa passar mudança pequena, porque posição e detalhe fino são pontos fracos da visão. O que decide é o seu olho, com as imagens alternadas.",
      prompt:
        "Duas imagens: ORIGINAL e EDITADA. A única mudança que eu pedi foi: [descreva].\n\nProcure tudo o que mudou além disso. Percorra na ordem e responda item por item, com IGUAL, MUDOU ou NÃO DÁ PARA VER:\n\n1. palavras e números, copiando o que se lê em cada imagem;\n2. quantidade de pessoas, mãos e objetos principais;\n3. rostos: formato, expressão, direção do olhar, sem dizer quem são;\n4. cores de fachada, roupa, pele e fundo;\n5. bordas da imagem: o que apareceu ou sumiu;\n6. sombras e reflexos em relação à luz;\n7. o entorno imediato da parte editada.\n\nPara cada MUDOU, diga onde está e se alguém que conhece o lugar notaria.\nDepois escreva um pedido novo, a partir do ORIGINAL, com três partes: MUDE, MANTENHA e NÃO ACRESCENTE. Em MANTENHA, inclua os itens que escaparam desta vez.\nSe a imagem parecer registro de fato, como vistoria, acidente ou documento, interrompa e diga por que ela não deveria ser editada desta forma.",
    },
    challenge:
      "Fotografe uma cena sua com pelo menos um letreiro, um número e três objetos. Peça três mudanças, uma por rodada, com a lista do que fica. Compare cada resultado com o original e anote o que mudou sem pedido. Depois faça as mesmas três mudanças no editor comum, quando possível. Entregue as versões, os pedidos, a lista de mudanças não pedidas, o tempo de cada caminho e a regra que você vai usar para escolher entre os dois.",
    mastery: [
      "Escreve a lista do que deve ficar igual, com lugar e característica.",
      "Descobre mudança que não pediu comparando com o original.",
      "Recusa editar por IA uma foto que serve de registro e explica o motivo.",
      "Refaz uma versão a partir do pedido e da data guardados.",
    ],
    selfCheck: [
      {
        question: "Pedi só para clarear. Por que o rosto mudou?",
        answer:
          "Porque a ferramenta pode ter gerado a imagem outra vez, parecida, em vez de alterar o brilho dos pontos que já existiam. Clarear é ajuste de editor comum, que não toca no desenho. Reserve a edição por IA para o que exige inventar pixels, como preencher o lugar de um objeto retirado, e confira rosto e letra sempre que ela for usada.",
      },
      {
        question: "O cliente quer que eu tire a mancha do teto da foto do imóvel. Faço?",
        answer:
          "Pense em quem vai decidir com aquela foto. Um comprador entenderia que o teto está bom, e a imagem passaria a afirmar algo falso. Retirar o carro que passava na rua não muda o imóvel; retirar a mancha muda. Diga isso ao cliente e ofereça uma foto melhor, com luz e enquadramento, ou a imagem de projeto claramente identificada como simulação.",
      },
      {
        question: "Depois de cinco rodadas ficou estranho, e não sei quando estragou. E agora?",
        answer:
          "Abra as versões em ordem ao lado do original e ache a primeira em que algo não pedido mudou. Junte as mudanças que deram certo num pedido só e recomece do original, com a lista do que fica. Costuma sair melhor em uma rodada do que o conserto sobre conserto. Se for impossível separar, passe para o editor comum e trabalhe em camadas.",
      },
    ],
  }),
  defineTopic("pc-procedencia-e-aviso", {
    summary:
      "Dizer com clareza o que a IA fez e o que uma pessoa revisou, entender o que uma marca técnica prova e o que ela não prova, e guardar o caminho do trabalho para quando alguém perguntar.",
    why: '"Isto foi feito por IA?" O cliente perguntou, a professora perguntou, o jornal perguntou. Quem não guardou nada responde com a palavra e torce. Existem marcas técnicas, gravadas no arquivo ou no próprio conteúdo, e elas ajudam menos do que se imagina: a presença diz que uma ferramenta passou por ali, e a ausência não diz nada. O que resolve no dia a dia é mais simples: um aviso que informa de verdade e uma pasta com o pedido, a versão e o original.',
    subtopics: [
      {
        id: "pc-procedencia-e-aviso--aviso-que-informa",
        text: 'Aviso que informa diz o que a IA fez e quem respondeu pelo resultado: "tradução automática, revista por duas professoras de espanhol". "Conteúdo com auxílio de IA" não permite decidir nada. Ponha onde a pessoa lê, no começo ou junto da imagem, e não no rodapé',
      },
      {
        id: "pc-procedencia-e-aviso--credencial-no-arquivo",
        text: "Credencial de conteúdo é uma ficha assinada que acompanha o arquivo, no padrão aberto C2PA. Conta que programa gerou ou alterou aquilo. O próprio consórcio avisa: ela ajuda a estabelecer a origem e, sozinha, não diz se o conteúdo é verdadeiro",
      },
      {
        id: "pc-procedencia-e-aviso--marca-invisivel",
        text: "Marca invisível fica no conteúdo, e não ao lado dele: no desenho da imagem, no som ou no próprio texto. Resiste a cópia e a parte das edições. Quem lê a marca é a ferramenta do fabricante: a da OpenAI procura os sinais da OpenAI, e a de texto do Claude era restrita a organizações aprovadas em dezembro de 2026",
      },
      {
        id: "pc-procedencia-e-aviso--presenca-prova-pouco",
        text: 'Presença não prova autoria: a página de ajuda do Claude avisa que o texto pode levar a marca porque alguém pediu revisão ou tradução de algo próprio. Trate como "passou por esta ferramenta". O quanto cada parte contribuiu só o registro do trabalho mostra',
      },
      {
        id: "pc-procedencia-e-aviso--ausencia-nao-prova",
        text: 'Ausência de marca não prova nada. Salvar em outro formato, tirar print ou publicar numa rede pode remover a ficha; texto curto ou muito editado perde o sinal; modelo antigo não marcava. "Não detectado" e "feito por gente" são frases diferentes',
      },
      {
        id: "pc-procedencia-e-aviso--detector-acusa-errado",
        text: "Detector que julga pelo estilo é outra coisa, e acusa gente inocente. Um estudo de 2023 mostrou erro maior contra quem escreve em inglês sem ter nascido na língua. Não reprove, demita nem denuncie com base nisso. Converse e peça para ver o processo: rascunho, notas, versões",
      },
      {
        id: "pc-procedencia-e-aviso--regra-europeia",
        text: "Na União Europeia, o artigo 50 do regulamento de IA vale desde 2 de agosto de 2026. Pede aviso em imagem, áudio ou vídeo que imite o real e engane, e em texto que informa o público sobre assunto de interesse público, salvo revisão humana com responsável editorial; em obra claramente artística, satírica ou de ficção, o aviso pode ser mais discreto. Fica de fora quem usa em atividade pessoal, sem caráter profissional, e isso não é lei brasileira. Quem publica para a Europa pergunta ao jurídico",
      },
      {
        id: "pc-procedencia-e-aviso--pasta-da-prova",
        text: "Pasta da prova: pedido, versões com data, original, fontes, permissão de quem aparece, nome de quem aprovou. Cinco minutos por trabalho. Ela responde melhor que qualquer marca, porque mostra o que você fez, e serve também para refazer",
      },
    ],
    tools: [
      "Modelo de aviso com três campos: o que a IA fez, quem revisou, quando",
      "Pasta por trabalho, com pedido, versões e permissões",
      "Verificador de credencial de conteúdo do fabricante, quando existir",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: como o conteúdo é marcado e os limites disso",
        url: "https://support.claude.com/pt/articles/16266773-como-claude-marca-conteudo-gerado-por-ia",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "OpenAI: verificar sinais de procedência",
        url: "https://developers.openai.com/api/docs/guides/content-provenance",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "C2PA: o que a credencial de conteúdo diz e o que não diz",
        url: "https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Regulamento europeu de IA, artigo 50, em português de Portugal",
        url: "https://eur-lex.europa.eu/legal-content/PT/TXT/HTML/?uri=OJ:L_202401689",
        free: true,
        lang: "pt-BR",
        note: "Texto de 2024, alterado em julho de 2026; confira a versão consolidada.",
      },
      {
        kind: "especificacao",
        title: "Detectores contra quem não é nativo do inglês, 2023",
        url: "https://arxiv.org/abs/2304.02819",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para transformar o seu histórico em um aviso honesto e curto, e para testar o aviso com o olhar de quem lê desconfiado. Não peça a ele que diga se um texto foi feito por IA: a resposta seria um palpite com cara de laudo, e um palpite desses pode prejudicar alguém.",
      prompt:
        'Preciso dizer ao público como este trabalho foi feito.\n\nPeça: [ex.: cartilha de 12 páginas sobre dengue, com texto e ilustrações]\nOnde sai e quem lê: [canal e público]\nO que a IA fez, etapa por etapa: [ex.: rascunho dos capítulos 2 e 3; quatro ilustrações]\nO que pessoas fizeram: [quem escreveu, conferiu, com que qualificação, em que data]\nO que ninguém conferiu: [seja honesto]\n\n1. Escreva três avisos: um de até 15 palavras para junto da imagem, um de duas frases para a abertura e um parágrafo para a página de créditos. Todos dizem a mesma coisa, sem "auxílio", "suporte" ou "potencializado".\n2. Leia cada aviso como um leitor desconfiado e escreva a pergunta que ainda ficaria sem resposta.\n3. Aponte se algum aviso dá a entender mais revisão do que houve.\n4. Faça a lista do que eu deveria ter guardado para comprovar cada afirmação do parágrafo longo, e marque o que não está na minha descrição.\n\nSe o que eu contei indicar que a parte mais arriscada ficou sem conferência, diga antes de escrever os avisos: nesse caso o conserto é revisar, e não avisar.',
    },
    challenge:
      "Pegue uma peça sua feita com IA. Monte a pasta da prova, escreva o aviso e mostre a três pessoas do público: o que elas entenderam que a máquina fez? Depois verifique o que acontece com a marca: consulte a credencial do arquivo original, salve em outro formato, tire um print e consulte de novo. Entregue o aviso em duas versões, o que as pessoas entenderam, o resultado das consultas e a lista do que faltou guardar desta vez.",
    mastery: [
      "Escreve um aviso que diz o que foi feito e quem respondeu.",
      "Explica o que a presença e a ausência de uma marca permitem concluir.",
      "Recusa usar detector de estilo como prova e propõe olhar o processo.",
      "Reconstrói o caminho de um trabalho antigo a partir da pasta.",
    ],
    selfCheck: [
      {
        question: "Se eu revisei tudo, ainda preciso avisar?",
        answer:
          "Depende de quem lê e de onde sai. Contrato, veículo, escola, profissão e lei podem exigir, então confira esses primeiro. Fora disso, a pergunta útil é se o leitor mudaria a decisão dele ao saber. A regra europeia, por exemplo, dispensa o aviso em texto de interesse público que passou por revisão humana e tem responsável editorial, mas mantém para imagem que imita o real.",
      },
      {
        question:
          "O verificador não achou marca na foto que recebi. Posso publicar como autêntica?",
        answer:
          "Não com base nisso. O verificador procura os sinais que conhece, e eles somem com um print. Procure a origem: quem fez, quando, onde está o arquivo da câmera, se há outras fotos do mesmo momento, o que aparece numa busca pela imagem. Se nada disso existir, publique dizendo que não foi possível confirmar, ou não publique.",
      },
      {
        question: "Um aluno entregou um texto bom demais. O detector deu alto. O que faço?",
        answer:
          "Deixe o número de lado. Esses programas erram e podem errar mais com quem escreve de um jeito que eles não esperam. Peça que o aluno conte como fez, mostre as notas e explique duas escolhas do texto. Se a regra da turma sobre IA não estava escrita, escreva para a próxima atividade. Uma acusação injusta custa mais que uma tarefa refeita.",
      },
    ],
  }),
];
