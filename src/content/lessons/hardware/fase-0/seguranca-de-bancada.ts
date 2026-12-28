import type { Lesson } from "@/domain/lesson";

// Conferido em: EPA 530-F-26-004 (balde plástico com areia, terminais com fita) e relatório da EPA ao
// Congresso, 2026 (guardar do lado de fora), U.S. Fire Administration (sinais de dano, 0 a 40 °C),
// bombeiros do Oregon (ligar antes para a coleta), ERG 2024, guia 147 (gases e reignição), ESD
// Association, Fundamentals 1 e 3 (tensões por faixa de umidade, falha latente, 1 MΩ, limite de
// 250 V), NIOSH 98-131 (corrente de 60 Hz pelo tórax e resistência da pele), NR-10 (desenergização,
// adornos, faixas de baixa e extrabaixa tensão), OSHA 1910.333 (capacitores e metal no corpo) e
// 1910.1025 (higiene com chumbo), Tektronix 51W-10640 (medida flutuante), HSE INDG249 (fumaça de
// fluxo), manuais de extintores de corpos de bombeiros estaduais, Cemig (fio partido) e a cartilha
// federal "Prevenção aos acidentes domésticos e guia rápido de primeiros socorros" (2022).
export const lesson: Lesson = {
  topicId: "seguranca-de-bancada",
  opening:
    "Você abre a gaveta atrás de um cabo e acha a bateria do drone velho. Ela era chata como um biscoito e agora parece um travesseiro. Está fria, quieta, sem cheiro. O que você faz nos próximos cinco minutos? E o que não pode fazer de jeito nenhum?",
  goal: "No fim você decide o que fazer com uma bateria estufada sem piorar o caso, projeta um circuito que esvazia o próprio capacitor e avisa, põe em ordem o socorro de um choque e revisa um procedimento de bancada achando as linhas que machucam alguém.",
  chapters: [
    {
      id: "o-travesseiro-na-gaveta",
      title: "O travesseiro na gaveta",
      covers: ["seguranca-de-bancada--baterias-de-litio"],
      blocks: [
        {
          k: "texto",
          text: "Célula de lítio guarda muita energia em pouco espaço, com líquido inflamável dentro. O inchaço é gás: algo lá dentro já se estragou. A agência ambiental americana, a EPA, trata bateria inchada como danificada e com risco de incêndio, mesmo fria e quieta. O mesmo vale para a que esquenta sozinha, vaza, muda de cor, cheira ou faz ruído.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "cinco-minutos-com-o-travesseiro",
            title: "Cinco minutos com o travesseiro",
            level: "aquecimento",
            prompt:
              "A bateria estufada está na sua frente, desligada de tudo. Qual destes planos você segue?",
            options: [
              {
                text: "Um furo pequeno, ao ar livre, para o gás sair, e depois o lixo comum bem embrulhado",
                correct: false,
                feedback:
                  "Furar junta as camadas internas, e é assim que o incêndio começa. No lixo comum ela é esmagada pelo caminhão.",
              },
              {
                text: "Uma carga lenta, com você olhando, para saber se ela ainda serve antes de jogar fora",
                correct: false,
                feedback:
                  "Carregar põe energia numa célula que já falhou. Olhar não ajuda: quando pega fogo, não dá tempo.",
              },
              {
                text: "Fita isolante nos terminais, balde plástico com areia longe do que queima, e coleta em seguida",
                correct: true,
                feedback:
                  "Sem curto e sem nada que queime por perto, ela espera com muito menos risco. O fim dela é a coleta de pilhas e baterias.",
              },
              {
                text: "De volta à gaveta, com um aviso escrito, até aparecer um dia para passar no ponto de coleta",
                correct: false,
                feedback:
                  "O aviso não segura fogo. Numa gaveta de madeira, com papel e cabo em volta, ela tem tudo o que precisa.",
              },
            ],
            hints: [
              "Elimine os planos que mexem dentro da célula ou põem mais energia nela.",
              "Dos que sobram, qual pensa no que acontece se ela pegar fogo hoje à noite?",
            ],
            explain:
              "Isolar, afastar, entregar. Pegue nela de luva. Se em qualquer momento ela esquentar, chiar ou soltar fumaça, o plano muda: largue, saia e ligue 193. A EPA sugere areia ou areia de gato num balde de plástico, e não de metal. Se você tem área externa, ele fica lá, seco e fora do sol, longe da casa e do carro. Sem área externa, escolha um lugar ventilado, de piso que não queima, fora do caminho da saída. E ligue antes para o ponto de coleta: nem todos aceitam bateria estufada.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Lítio que ainda está bom também tem regra",
          text: "Só carregue com o carregador feito para aquela célula e com circuito de proteção. Fique por perto, longe do que queima, sobre uma superfície que não pega fogo. Não carregue abaixo de 0 °C nem acima de 40 °C. Nunca perfure, amasse ou encoste um terminal no outro.",
        },
      ],
    },
    {
      id: "o-estalo-que-ninguem-ouve",
      title: "O estalo que ninguém ouve",
      covers: ["seguranca-de-bancada--esd"],
      blocks: [
        {
          k: "texto",
          text: "Aqui quem corre perigo é a peça. Com a umidade do ar entre 10 e 25%, uma pessoa trabalhando na bancada pode chegar a 6.000 V; entre 65 e 90%, a uns 100 V. São valores da ESD Association. Muito componente se estraga com menos de 100 V. Uma descarga de 100 V você nem sente, e a peça já levou o raio.",
        },
        {
          k: "texto",
          text: "O pior caso não é a placa que morre. É a que fica ferida: passa no teste, vai para a caixa e pode falhar antes da hora. Por isso se previne sempre, e não só quando dá azar. Pegue a placa pelas bordas, guarde em embalagem antiestática e trabalhe numa manta dissipativa. Saco plástico comum fica longe: ele gera carga.",
        },
        {
          k: "texto",
          text: "A pulseira liga você ao terra, para a carga escorrer aos poucos. Ela tem um resistor, em geral de 1 MΩ, e ele existe por sua causa. Sem ele, você estaria amarrado ao terra por um fio, o melhor caminho possível para uma corrente que entrasse pela outra mão.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "um-milhao-de-ohms-no-pulso",
            title: "Um milhão de ohms no pulso",
            level: "pratica",
            prompt:
              "Alguém de pulseira encosta por acidente num fio de 127 V. A pele está úmida, e o corpo vale só 1.000 Ω. A pulseira tem 1 MΩ em série até o terra. Quantos miliampères passam por esse caminho? Duas casas decimais.",
            answer: 0.127,
            tolerance: 0.004,
            unit: "mA",
            hints: [
              "Some as duas resistências. Qual delas manda?",
              "127 V divididos por 1.001.000 Ω. Depois passe de ampère para miliampère.",
            ],
            explain:
              "0,13 mA, abaixo do que se percebe. Com um fio comum no lugar do resistor seriam 127 mA, a faixa em que o coração para de bombear. Mas isso só vale para o caminho da pulseira: um pé descalço no chão é outro, sem resistor nenhum. Ela protege a peça e não é licença para mexer em rede. A regra da ESD Association é não usar pulseira perto de circuitos de 250 V ou mais. Abaixo disso também não está liberado: em casa, não se mexe em nada aberto e ligado na tomada, com pulseira ou sem.",
          },
        },
      ],
    },
    {
      id: "desligado-nao-e-vazio",
      title: "Desligado não é vazio",
      covers: [
        "seguranca-de-bancada--tensao-de-rede",
        "seguranca-de-bancada--capacitores-carregados",
      ],
      blocks: [
        {
          k: "aviso",
          tone: "cuidado",
          title: "A tomada mata, em 127 e em 220 V",
          text: "Nos seus projetos, a rede termina na fonte pronta e certificada. Você trabalha só depois dela, na tensão pequena que ela entrega, com as mãos e a bancada secas. Não abra fonte, carregador, micro-ondas nem TV de tubo, nem fora da tomada.",
        },
        {
          k: "texto",
          text: "Quem trabalha com rede segue a NR-10, e nela desligar é só o primeiro passo. Impede-se que alguém religue, e depois se mede para provar que não há tensão. É serviço de profissional autorizado, mas a ideia serve para tudo na sua bancada: não acredite no botão, meça.",
        },
        {
          k: "texto",
          text: "O motivo mais traiçoeiro é o capacitor. Ele continua cheio depois que o fio sai da tomada, e o de uma fonte ligada em 220 V se carrega com o pico, 311 V. Encostar uma chave de fenda nos terminais solta tudo num instante, com faísca e metal derretido. Capacitor se esvazia com resistor, devagar, e se mede no fim.",
        },
        {
          k: "texto",
          text: "O melhor projeto não depende de ninguém lembrar. Ponha um resistor fixo em paralelo com o capacitor, chamado de sangria: desligou, ele vai esvaziando. A sangria pode ser feita com dois resistores em série, e o meio deles avisa que ainda há tensão. Quem recebe o aviso é o microcontrolador, o pequeno computador num chip que comanda a placa.",
        },
        {
          k: "texto",
          text: "O exercício usa 48 V de uma fonte pronta, das que alimentam motores de passo. A NR-10 chama isso de extrabaixa tensão, que em corrente contínua vai até 120 V. Para a norma, a tomada é que é baixa tensão: o nome engana. E extrabaixa não é um convite: com a pele molhada ou ferida, de uns 1.000 Ω, 48 V empurram 48 mA pelo corpo. Não toque com o circuito ligado, e lembre que o capacitor cheio continua dando faísca.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "sangria-que-avisa",
            title: "Sangria que avisa",
            level: "pratica",
            prompt:
              "O capacitor de um motor de 48 V precisa se esvaziar sozinho. R1 vai do positivo ao pino do microcontrolador, e R2 do pino ao GND.\n- O pino recebe de 2,5 a 3,3 V enquanto houver 48 V. Acima disso ele queima.\n- Passam pelo menos 2 mA, para esvaziar rápido.\n- R1 solta no máximo 0,125 W, metade do que um resistor de 1/4 W aguenta, porque fica ligado o tempo todo.",
            circuit: { model: "divisor", vin: 48 },
            goals: [
              { name: "Aviso no pino", measure: "vout", min: 2.5, max: 3.3, unit: "V" },
              { name: "Esvazia rápido", measure: "current", min: 2, unit: "mA" },
              { name: "R1 não cozinha", measure: "pr1", max: 125, unit: "mW" },
            ],
            solution: { r1: 18000, r2: 1200 },
            hints: [
              "Quase toda a tensão fica em R1. Com 45 V nele, que resistência limita o calor a 0,125 W?",
              "R1 precisa passar de uns 16 kΩ. E a soma não pode passar de 24 kΩ, ou a corrente fica abaixo de 2 mA.",
              "Fixe R1 em 18 ou 20 kΩ e procure o R2 que deixa 3 V no pino.",
            ],
            explain:
              "Rapidez e calor puxam para lados opostos, e a faixa que serve a ambos é estreita. Com 18 kΩ e 1,2 kΩ o pino vê 3,0 V. Repare no que acontece se R2 se soltar: os 48 V chegam ao pino. Projeto de verdade acrescenta uma proteção ali.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-etiqueta-de-espera",
            title: "A etiqueta de espera",
            level: "pratica",
            prompt:
              'A sangria ficou com 18 kΩ e 1,2 kΩ em série, e o capacitor é de 1.000 µF. Para escrever na tampa "desligue e aguarde", use a regra de cinco constantes de tempo, `5 × R × C`, em que sobra menos de 1% da tensão. Quantos segundos?',
            answer: 96,
            tolerance: 1,
            unit: "s",
            hints: [
              "Que resistência o capacitor enxerga? A corrente dele passa pelos dois resistores.",
              "19.200 Ω × 0,001 F = 19,2 s. Cinco vezes isso.",
            ],
            explain:
              'São 96 segundos: escreva "aguarde 2 minutos e meça". O "meça" não é enfeite. Um resistor de sangria com solda trincada não esvazia nada e não dá sinal disso. A etiqueta diz quando medir, e só o multímetro diz quando tocar.',
          },
        },
      ],
    },
    {
      id: "o-terra-que-nao-se-corta",
      title: "O terra que não se corta",
      covers: ["seguranca-de-bancada--osciloscopio-e-isolamento"],
      blocks: [
        {
          k: "texto",
          text: "Na ponta do osciloscópio há uma garra jacaré. Num modelo de mesa comum ela é ligada à carcaça e, pelo cabo de força, ao terra da sua casa. Num circuito de pilha isso não incomoda. Numa placa ligada ao USB do computador, cujo GND costuma chegar ao mesmo terra, a garra só pode ir no GND.",
        },
        {
          k: "texto",
          text: "Num circuito ligado direto à rede, quase todo ponto está a uma tensão perigosa do terra. Ali a garra vira um curto, com faísca e metal quente a um palmo da sua mão. O terra não é o vilão. Ele existe para que uma falha derrube o disjuntor, em vez de deixar o metal que você toca com a tensão da tomada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-video-do-pino-cortado",
            title: "O vídeo do pino cortado",
            level: "pratica",
            prompt:
              "Um vídeo ensina a medir dentro de uma fonte aberta: corte o pino de terra do cabo do osciloscópio, e a garra deixa de dar curto. O curto some mesmo. O que o vídeo não contou?",
            options: [
              {
                text: "Que a medida perde precisão, porque o terra também serve de referência para a tela",
                correct: false,
                feedback:
                  "A medida até sai. O problema não está na tela, está no metal em que você põe a mão para girar o botão.",
              },
              {
                text: "Que a carcaça do aparelho passa a ter a tensão do ponto em que a garra encostou",
                correct: true,
                feedback:
                  "Conectores, parafusos e carcaça ficam vivos, e nada desarma. O terra existia para que isso fosse impossível.",
              },
              {
                text: "Que o disjuntor da casa vai desarmar assim que a garra tocar no circuito ligado",
                correct: false,
                feedback:
                  "É o contrário: com o terra ele podia desarmar. Sem o terra, a falha fica escondida, à espera de alguém.",
              },
              {
                text: "Que o certo é deixar o pino e ligar o osciloscópio num transformador isolador",
                correct: false,
                feedback:
                  "Isolar o osciloscópio também deixa a carcaça flutuando. A Tektronix condena os dois truques no mesmo aviso.",
              },
            ],
            hints: [
              "A garra e a carcaça são o mesmo metal. Se uma está a 180 V, e a outra?",
              "Para onde ia a corrente da falha quando o pino de terra existia?",
            ],
            explain:
              "Quem precisa medir ali usa ponta diferencial de alta tensão, que não liga garra nenhuma ao circuito, ou alimenta o circuito sob teste, e nunca o osciloscópio, por um transformador isolador. Isso é trabalho para quem já tem treino em rede. Você, por enquanto, estuda essa fonte no Falstad.",
          },
        },
      ],
    },
    {
      id: "ferro-fumaca-e-dedos",
      title: "Ferro, fumaça e dedos",
      covers: [
        "seguranca-de-bancada--ferro-de-solda-e-fumaca",
        "seguranca-de-bancada--organizacao-e-epi",
      ],
      blocks: [
        {
          k: "texto",
          text: "A fumaça da solda vem do fluxo, e não do metal. O fluxo com breu, também chamado de colofônia, é uma causa conhecida de asma em quem solda todo dia, segundo a agência britânica HSE. Também irrita a pele. A saída é puxar o ar para longe do rosto antes que ele chegue lá. Ferro quente demais piora: de 250 a 400 °C, a fumaça pode triplicar.",
        },
        {
          k: "texto",
          text: "O resto é hábito. Ferro só no suporte, e nunca largado na mesa. Se ele cair, deixe cair. Bancada seca e iluminada, sem comida nem copo de café: se a liga tem chumbo, ele fica nos dedos. Lave as mãos antes de comer, beber ou fumar. Um procedimento escrito, para abrir e para fechar: na saída, ferro desligado, bateria fora do carregador, fonte sem energia.",
        },
        {
          k: "texto",
          text: "Óculos entram antes do ferro e do alicate, porque respingo e ponta de fio não avisam. Anel, relógio e pulseira de metal saem antes de qualquer bateria grande. E com sono não se solda: quase tudo aqui depende de você notar o que está fazendo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "cada-perigo-tem-um-freio",
            title: "Cada perigo tem um freio",
            level: "aquecimento",
            prompt: "Ligue o que pode acontecer ao que impede antes.",
            pairs: [
              {
                left: "Terminal cortado salta na direção do rosto",
                right: "Óculos, postos antes de pegar o alicate",
              },
              {
                left: "Anel fecha um curto entre os polos e esquenta no dedo",
                right: "Mãos e pulsos sem metal",
              },
              {
                left: "Vapor de fluxo sobe até o nariz",
                right: "Exaustão puxando o ar ao lado da junta",
              },
              {
                left: "Resto de solda com chumbo vai parar no sanduíche",
                right: "Pia e sabão ao sair, e comida longe dali",
              },
              {
                left: "Manga encosta no bico quente esquecido",
                right: "Suporte com mola, e botão de desligar na lista de saída",
              },
            ],
            hints: [
              "Procure o freio que age na origem, e não o que trata a queimadura depois.",
              "Dois perigos acontecem depois que a solda acabou: um na mesa e outro na comida.",
            ],
            explain:
              "Reparou na ordem? Primeiro se tira o perigo de perto, depois se protege o corpo. Máscara de pano não substitui exaustão, e luva perto de motor girando pode ser puxada junto com a mão. A NR-10 proíbe adornos em serviço com eletricidade. Perto da rede, metal no dedo ou no pulso pode encostar numa parte viva e levar o choque até você; nos seus projetos, o risco maior é a bateria: um anel em curto entre os polos esquenta na hora e queima o dedo.",
          },
        },
      ],
    },
    {
      id: "a-primeira-vez-que-liga",
      title: "A primeira vez que liga",
      covers: [
        "seguranca-de-bancada--primeira-energizacao",
        "seguranca-de-bancada--alta-corrente-e-cargas-indutivas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Placa nova é suspeita até provar o contrário. Sem energia, confira a polaridade e meça a resistência entre o positivo e o GND, atrás de um curto. Ajuste o limite de corrente da fonte para pouco acima do esperado. Ligue olhando a corrente, com a mão no botão. Número alto, cheiro ou calor: desligue primeiro, pense depois. Religar para ver se era mesmo só gasta a segunda chance da peça.",
        },
        {
          k: "texto",
          text: "Em 7 ou 12 V o perigo não é o choque, é o fogo. Quem manda aí é a corrente, e bateria entrega a que o circuito pedir. Uma fonte de bancada tem limite; uma bateria só tem a resistência interna dela, que é minúscula.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-curto-de-uma-bateria-pequena",
            title: "O curto de uma bateria pequena",
            level: "pratica",
            prompt:
              "Uma bateria de carrinho, de 7,4 V, tem 30 mΩ de resistência interna. O fio até a placa tem 20 mΩ. A isolação se rasga perto da placa e os dois fios se encostam. Quantos ampères passam no primeiro instante?",
            answer: 148,
            tolerance: 1,
            unit: "A",
            hints: [
              "Tudo o que limita a corrente são as duas resistências somadas.",
              "7,4 V divididos por 0,050 Ω.",
            ],
            explain:
              "São 148 A num fio feito para uns poucos, e ele esquenta até derreter a capa. O fusível precisa estar junto da bateria: tudo o que vem antes dele fica sem proteção. Escolha um pouco acima da corrente normal e abaixo do que o fio aguenta. Conector também tem limite, e está no datasheet.",
          },
        },
        {
          k: "texto",
          text: "Motor, relé e solenoide somam dois perigos. Ao desligar, a bobina devolve um pico, e o diodo de roda-livre o absorve. E coisa que gira puxa manga, cabelo e cabo: prenda o motor antes de testar, sem hélice, e lembre que ele pode partir sozinho quando o programa reinicia.",
        },
      ],
    },
    {
      id: "quando-ja-deu-errado",
      title: "Quando já deu errado",
      covers: ["seguranca-de-bancada--incendio-e-emergencia"],
      blocks: [
        {
          k: "texto",
          text: "Ensaie antes, porque na hora ninguém raciocina. Fogo pequeno em equipamento: corte a energia, se der para fazer isso sem chegar perto, e use extintor para classe C, de CO2 ou pó químico. Água em equipamento ligado, nunca. Muito calor, muita fumaça ou fogo se espalhando: não tente, saia e ligue 193.",
        },
        {
          k: "texto",
          text: "Bateria de lítio em chamas é outro caso. Ela solta gases tóxicos, entre eles fluoreto de hidrogênio, e pode reacender depois de apagada, até semanas mais tarde. O guia de emergência usado por equipes de resgate nem recomenda pó ou CO2 para ela. O seu papel é sair, tirar os outros e ligar 193.",
        },
        {
          k: "pense",
          question:
            "Olhe agora para o lugar onde você trabalha. Se o fogo começar em cima da mesa, você passa por ele para chegar à porta? E o disjuntor, sabe qual é?",
          answer:
            "Se a resposta foi ruim, mude a mesa, e não o plano. A saída fica às suas costas, livre. O extintor fica no caminho da porta, e não atrás do fogo. O disjuntor tem etiqueta, e quem divide o espaço com você sabe onde ele está. Faça um desenho simples disso no caderno: ele faz parte do desafio deste tópico.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-colega-caido",
            title: "O colega caído",
            level: "pratica",
            prompt:
              "Você entra no laboratório e vê um colega no chão, com a mão num fio ligado na tomada. Não há mais ninguém na sala. Ponha as ações na ordem certa.",
            items: [
              "Parar onde está: não encostar nele nem no fio",
              "Cortar a energia da sala no disjuntor",
              "Ligar 193 ou 192 no viva-voz, já ao lado dele, e ver se respira",
              "Se não respira, fazer compressões no peito até o socorro chegar",
              "Mesmo que ele acorde se sentindo bem, fazer com que vá ao hospital",
            ],
            hints: [
              "Quantas vítimas haverá se você fizer o que dá vontade de fazer?",
              "Só dá para chegar ao lado dele depois de uma das ações.",
            ],
            explain:
              "O impulso é puxar, e a corrente passa para quem puxa. Sem como cortar a energia, chame os bombeiros. Se for preciso separar a pessoa do fio antes disso, a cartilha federal de prevenção de acidentes domésticos indica um cabo de vassoura ou outro material isolante, com calçado de sola de borracha. Isso é para a tomada: de fio caído na rua ninguém chega perto, e quem resolve é a distribuidora. O hospital entra porque a corrente pode queimar por dentro quase sem marcar a pele. Esta aula não substitui um curso de primeiros socorros: faça um.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "o-procedimento-do-colega",
    title: "O procedimento do colega",
    level: "desafio",
    prompt:
      "Um colega escreveu o procedimento para testar um carrinho com motor de 12 V e bateria LiPo, e pediu a sua assinatura. Cinco linhas podem machucar alguém ou começar um incêndio. Marque as cinco antes de assinar.",
    lang: "texto",
    code: `Antes: bancada seca, aliança e relógio guardados
Antes: exaustor ligado, depois o ferro
Antes: medir a resistência entre + e GND, sem energia
Ligar: fonte de 12 V com o limite de corrente no máximo
Ligar: motor preso à mesa, sem as rodas
Montagem: fusível na entrada da placa, no fim do cabo da bateria
Desligar: esperar 2 minutos e medir o capacitor
Desligar: se sobrou tensão, juntar os terminais com a chave
Bateria: carregar no piso de cerâmica, com alguém por perto
Bateria: pouco estufada, usar até acabar e levar à coleta
Emergência: extintor de CO2 ao lado da porta de saída
Emergência: se alguém tomar choque, puxar a pessoa e desligar`,
    lines: [4, 6, 8, 10, 12],
    hints: [
      "Leia cada linha perguntando o que ela faz com a energia: limita, afasta ou solta?",
      "Três linhas têm a ideia certa no lugar ou na ordem errada: uma do cabo, uma da bateria e uma da emergência.",
      "Reveja o fusível: que trecho do fio fica sem proteção se ele está no fim do cabo?",
    ],
    explain:
      'Limite no máximo é o mesmo que fonte sem limite. Fusível no fim do cabo deixa o cabo inteiro desprotegido. Chave de fenda descarrega o capacitor numa faísca: use um resistor e meça de novo. Bateria estufada não tem "pouco". E quem puxa a vítima com o circuito ligado vira a segunda. Agora escreva o seu, com estas correções, e deixe na parede: na hora do susto você vai ler, e não lembrar.',
  },
  recap: [
    "Bateria estufada sai de uso agora: isole os terminais, afaste do que queima e leve à coleta.",
    "Dano por estática pode não aparecer no dia. Pulseira, manta e placa pelas bordas, sempre.",
    "Rede é assunto de profissional. Os seus projetos começam depois de uma fonte pronta e certificada.",
    "Desligado não é vazio: espere, esvazie com resistor e meça antes de tocar.",
    "Não se corta nem se isola o terra do osciloscópio.",
    "Num choque, corte a energia antes de encostar na pessoa. Lítio em chamas: saia e ligue 193.",
  ],
};
