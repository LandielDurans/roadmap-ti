import type { Lesson } from "@/domain/lesson";

// Conferido em: guia da ESP32-S3-DevKitC-1 (cabos só de carga, portas USB), documentação do Debug
// Probe (Raspberry Pi) e da NUCLEO-F401RE no Zephyr (ST-LINK na placa), Fluke (categorias CAT e
// conjunto limitado pelo item mais fraco), wiki do sigrok (FX2: 8 canais, 24 MHz), folha de dados do
// CY7C68013A, da Infineon (entrada de até 5,25 V, 0 até 0,8 V e 1 a partir de 2,0 V), folha de dados
// do ESP32, tabela 5-3 (1 a partir de 0,75 × VDD), documentação do Wokwi (analisador lógico e importação no PulseView),
// Falstad, manual do ngspice e documentação do Renode.
export const lesson: Lesson = {
  topicId: "kit-de-bancada-e-simuladores",
  opening:
    "A placa nova chegou. Você liga no computador, a luz vermelha acende, e o computador age como se nada tivesse sido ligado. Você troca de porta, reinstala o driver, reinicia, e às onze da noite decide que ela veio com defeito. No dia seguinte alguém empresta outro cabo USB, e tudo funciona. Como descobrir isso em um minuto?",
  goal: "No fim você sabe o que cada instrumento prova, monta um temporizador com peças de gaveta, escolhe o simulador pela pergunta, corta de uma lista de compras o que não serve e lê, bit por bit, a palavra que uma placa mandou.",
  chapters: [
    {
      id: "a-luz-acendeu-e-dai",
      title: "A luz acendeu. E daí?",
      covers: ["kit-de-bancada-e-simuladores--placa-de-desenvolvimento"],
      blocks: [
        {
          k: "texto",
          text: "Uma placa de desenvolvimento é um chip com tudo o que ele precisa para viver: alimentação, relógio, conector e pinos à mostra. O que decide a compra é como o programa entra nela. Algumas trazem o gravador e o depurador soldados, como as Nucleo da ST: dá para parar o programa no meio e olhar as variáveis. Em outras, como a Raspberry Pi Pico, a depuração pede uma segunda pecinha.",
        },
        {
          k: "texto",
          text: "Entre a placa e o computador vai o cabo USB. O mais simples tem quatro fios: dois de energia, 5 V e GND, e dois de dados. E existem cabos feitos só para carregar, sem os fios de dados. Por fora são iguais. O guia de uma placa da Espressif avisa exatamente isso: com esses cabos, não se grava nada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-a-luz-prova",
            title: "O que a luz prova?",
            level: "aquecimento",
            prompt:
              "A luz vermelha da placa nova acendeu, e o computador não mostra nenhum dispositivo novo. O que você já sabe com certeza?",
            options: [
              {
                text: "Que o chip está bom, porque o programa de fábrica conseguiu acender a luz",
                correct: false,
                feedback:
                  "A luz de energia costuma ficar ligada direto na alimentação, com um resistor. Ela acende até com o chip queimado.",
              },
              {
                text: "Que o cabo está bom, porque a energia chegou até a placa sem problema nenhum",
                correct: false,
                feedback:
                  "Os dois fios de energia estão bons. Sobre os dois de dados, a luz não diz nada, e eles podem nem existir.",
              },
              {
                text: "Que o 5 V e o GND chegaram à placa. Dos dados e do chip, ainda nada",
                correct: true,
                feedback:
                  "É só isso que a luz prova. Então o próximo teste é o mais barato que mexe nos dados: outro cabo, de um aparelho que você já viu transferir arquivos.",
              },
              {
                text: "Que falta o driver, porque energia sem dispositivo é sempre problema do sistema",
                correct: false,
                feedback:
                  "Sem driver, o sistema em geral ainda acusa um dispositivo desconhecido. Aqui não apareceu nada, e isso aponta para o fio.",
              },
            ],
            hints: [
              "O que precisa estar funcionando para uma luz acender? Só isso está provado.",
              "Quantos dos quatro fios do cabo participam desse teste?",
            ],
            explain:
              "Cada teste prova uma coisa pequena, e o engano mora no que você completa por conta própria. Marque com fita os cabos que transferem dados. E, antes de culpar a placa, troque o que custa menos tempo.",
          },
        },
      ],
    },
    {
      id: "os-dois-que-vem-primeiro",
      title: "Os dois que vêm primeiro",
      covers: [
        "kit-de-bancada-e-simuladores--multimetro",
        "kit-de-bancada-e-simuladores--fonte-com-limite-de-corrente",
      ],
      blocks: [
        {
          k: "texto",
          text: "O multímetro responde a três perguntas de iniciante: há tensão aqui, este fio está inteiro, este diodo está no sentido certo. Procure tensão contínua e alternada, resistência, continuidade com apito, teste de diodo e corrente com fusível nas duas escalas. Tensão se mede encostando nos dois pontos. Corrente se mede abrindo o circuito e pondo o aparelho no meio. Resistência e continuidade, só com tudo desligado.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Ponta no borne de corrente é quase um fio",
          text: "No modo de corrente, o multímetro tem resistência muito baixa. Encostado nos dois polos de uma fonte ou bateria, ele é um curto: no melhor caso queima o fusível. Depois de medir corrente, volte a ponta para o borne de tensão antes de largar o aparelho.",
        },
        {
          k: "texto",
          text: "Mesmo sem planos de medir a tomada, olhe a categoria impressa junto dos bornes. CAT II serve para o que se liga em tomada; CAT III, para quadros e instalação fixa. Ela diz se o aparelho aguenta os picos que a rede manda. Vale a categoria do item mais fraco: multímetro CAT III com pontas CAT II é um conjunto CAT II.",
        },
        {
          k: "texto",
          text: "Na fonte de bancada, o que importa é o ajuste de corrente, e não os volts a mais. Com ele, uma placa em curto recebe os 100 mA que você permitiu, e não os 3 A que a fonte tem. Quando o limite age, a fonte sai do modo de tensão constante (CV), entra no de corrente constante (CC) e baixa a própria tensão. Sem fonte assim, use a porta USB, e nunca uma bateria solta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "onde-por-o-limite",
            title: "Onde pôr o limite?",
            level: "pratica",
            prompt:
              "Uma placa sua vai ligar pela primeira vez. O chip gasta até 120 mA, e há oito LEDs de 15 mA que podem acender juntos. Você decide deixar 25% de folga sobre o pior caso. Em quantos miliampères ajusta o limite da fonte?",
            answer: 300,
            tolerance: 3,
            unit: "mA",
            hints: [
              "Qual é o pior caso? Chip no máximo e todos os LEDs acesos.",
              "120 + 8 × 15 = 240 mA. Agora a folga.",
            ],
            explain:
              "Com 300 mA a placa boa funciona, e a que tem curto não recebe mais do que isso. Limite no pior caso exato derruba a tensão no pico e faz a placa reiniciar, um defeito que você mesmo criou. Limite alto demais não protege nada. Se a placa parada já puxar perto dos 300, desligue: algo está errado.",
          },
        },
      ],
    },
    {
      id: "a-gaveta",
      title: "A gaveta",
      covers: ["kit-de-bancada-e-simuladores--protoboard-e-componentes"],
      blocks: [
        {
          k: "texto",
          text: "Resistor não vem em qualquer valor. A série E12 tem doze por década: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68 e 82, e depois tudo de novo vezes dez. Cada um é uns 20% maior que o anterior, de modo que nunca se fica longe do que a conta pediu. A série E24 põe mais um valor entre cada par. Projetar é achar uma conta que aceite o que existe.",
        },
        {
          k: "texto",
          text: "Complete com capacitores cerâmicos de 100 nF, alguns eletrolíticos, LEDs, botões, diodos e transistores. Na protoboard, cada fileira curta de cinco furos é um só ponto, e as trilhas compridas da borda levam energia. Ela serve para aprender e para sinais lentos. Mau contato é rotina, os contatos vizinhos formam capacitores pequenos, e corrente de motor não passa por ali.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "dez-segundos-de-gaveta",
            title: "Dez segundos de gaveta",
            level: "pratica",
            prompt:
              "Você quer um circuito lento o bastante para conferir no relógio, e montar o mesmo no Falstad, no ngspice e na protoboard. Um resistor carrega um capacitor com 3,3 V.\n- Ele chega a 99% em 8 a 12 segundos. Isso leva 4,6 × R × C.\n- R fica em até 47 kΩ, para que o multímetro e a fuga do capacitor não atrapalhem a medida.\nEscolha R e C.",
            circuit: { model: "rc-passa-baixa", vin: 3.3, probeHz: 60 },
            goals: [
              { name: "Dá para cronometrar", measure: "settle", min: 8, max: 12, unit: "s" },
              { name: "A medida não atrapalha", measure: "rout", max: 47000, unit: "Ω" },
            ],
            solution: { r: 22000, c: 0.0001 },
            hints: [
              "Divida os 10 segundos por 4,6. Quanto precisa dar `R × C`?",
              "Perto de 2,2 segundos. Com R de até 47 kΩ, C precisa ser de dezenas de microfarads.",
              "Com o maior capacitor da lista, 100 µF, R fica em 2,2 / 0,0001 Ω.",
            ],
            explain:
              "Com 22 kΩ e 100 µF são 10,1 segundos no papel. Na protoboard pode dar 9 ou 12: eletrolítico comum varia uns 20%, e o resistor mais um pouco. Quando papel, simulador e bancada discordam, a pergunta é se a diferença cabe na tolerância. Só depois se procura erro.",
          },
        },
      ],
    },
    {
      id: "ver-o-que-passou-no-fio",
      title: "Ver o que passou no fio",
      covers: ["kit-de-bancada-e-simuladores--wokwi", "kit-de-bancada-e-simuladores--osciloscopio"],
      blocks: [
        {
          k: "texto",
          text: "Placa que não responde quase sempre levanta a mesma dúvida: o dado saiu? O analisador lógico responde. Ele olha oito fios ao mesmo tempo e anota, milhões de vezes por segundo, se cada um está em 0 ou em 1. O modelo mais comum entre estudantes usa o chip FX2: oito canais, até 24 milhões de amostras por segundo e entrada de no máximo 5,25 V. Um sinal de 12 V pode queimá-lo.",
        },
        {
          k: "texto",
          text: "Dá para treinar sem comprar nada. O Wokwi simula no navegador placas ESP32, Pico, Arduino e algumas STM32, com sensores e telas. Entre as peças há um analisador lógico virtual: ligue os canais, rode, pare, e o navegador baixa um arquivo VCD, que é a lista de todas as mudanças. O PulseView, programa livre do projeto sigrok, abre esse arquivo e traduz os bits em bytes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "amostras-de-sobra",
            title: "Amostras de sobra",
            level: "pratica",
            prompt:
              "O analisador do Wokwi grava 1 bilhão de amostras por segundo, e o arquivo fica enorme. Ao importar no PulseView, o campo `Downsampling factor` em 50 guarda uma amostra a cada 50. A placa fala a 115.200 bits por segundo. Quantas amostras sobram para cada bit? Arredonde para inteiro.",
            answer: 173.6,
            tolerance: 1,
            unit: "amostras",
            hints: [
              "Primeiro ache quantas amostras por segundo sobram depois de dividir por 50.",
              "20 milhões de amostras por segundo, divididas por 115.200 bits por segundo.",
            ],
            explain:
              "Perto de 174 por bit, e umas dez já desenhariam a onda bem. Você cortou o arquivo em 50 vezes e não perdeu nada que importe. Faça essa divisão antes de qualquer captura: se der menos que quatro ou cinco por bit, o analisador passa a chutar.",
          },
        },
        {
          k: "texto",
          text: "O osciloscópio entra quando 0 e 1 não bastam. Ele desenha a tensão de verdade em poucos canais: a borda que sobe devagar, o ruído, a alimentação que afunda. Duas especificações mandam. A largura de banda diz qual é o sinal mais rápido que ele mostra sem achatar, e a taxa de amostragem, quantos pontos ele tira por segundo. No começo, dá para adiar a compra.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "bytes-certos-sensor-mudo",
            title: "Bytes certos, sensor mudo",
            level: "pratica",
            prompt:
              "Um sensor responde nove vezes em cada dez. Nas falhas, o analisador lógico mostra os mesmos bytes que você queria mandar, sem erro nenhum. O que você usa agora?",
            options: [
              {
                text: "O osciloscópio no mesmo fio, para ver a tensão entre o 0 e o 1",
                correct: true,
                feedback:
                  "O analisador decide com um limiar dele. O sensor tem outro. Uma subida lenta vira 1 para um e ainda é 0 para o outro.",
              },
              {
                text: "Um analisador mais rápido, para achar os bits que este perdeu",
                correct: false,
                feedback:
                  "Se faltassem bits, os bytes sairiam errados. Mais amostras do mesmo sim ou não respondem à mesma pergunta.",
              },
              {
                text: "O multímetro em tensão contínua, para medir o fio enquanto falha",
                correct: false,
                feedback:
                  "Ele mostra uma média de milhares de bits por segundo. O defeito dura microssegundos e some na conta.",
              },
              {
                text: "O Wokwi com o mesmo programa, para ver se lá também falha",
                correct: false,
                feedback:
                  "Lá as bordas são perfeitas, e vai funcionar sempre. Isso inocenta o código, mas os bytes certos já o tinham inocentado.",
              },
            ],
            hints: [
              "O que o analisador joga fora quando transforma tensão em 0 ou 1?",
              "O defeito está nos bytes ou na forma como eles chegam?",
            ],
            explain:
              "O analisador diz o que foi dito, e o osciloscópio diz se foi dito com clareza. O FX2, por exemplo, garante 1 acima de 2,0 V, enquanto um ESP32 alimentado em 3,3 V só garante acima de uns 2,5. Entre os dois limites mora o defeito de um em cada dez.",
          },
        },
      ],
    },
    {
      id: "errar-sem-queimar",
      title: "Errar sem queimar",
      covers: [
        "kit-de-bancada-e-simuladores--falstad-e-ngspice",
        "kit-de-bancada-e-simuladores--renode-e-qemu",
      ],
      blocks: [
        {
          k: "texto",
          text: "Simulador não é um só, porque cada um finge uma coisa diferente. O Falstad finge o circuito e o anima: pontos amarelos correm onde há corrente, e você muda um valor com tudo ligado. É o melhor para ganhar intuição. O ngspice faz a mesma física com números de projeto. Você descreve o circuito em texto, usa o modelo que o fabricante da peça publica e pede a análise.",
        },
        {
          k: "tabela",
          caption: "Três pedidos ao ngspice",
          head: ["Análise", "Pergunta que ela responde"],
          rows: [
            ["`.op`", "Parado, com tudo assentado, quanto há em cada ponto?"],
            ["`.tran`", "Como a tensão muda ao longo do tempo?"],
            ["`.ac`", "Quanto passa de cada frequência?"],
          ],
        },
        {
          k: "texto",
          text: "O Wokwi finge a placa inteira, com botões e telas, e serve para o programa. Renode e QEMU também fingem o chip, mas sem desenho: executam o mesmo arquivo que iria para a placa, por linha de comando. Por isso cabem num servidor que testa cada mudança do código. O QEMU ainda roda um Linux completo de outra arquitetura.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quem-responde",
            title: "Quem responde?",
            level: "pratica",
            prompt: "Ligue cada dúvida a quem dá a resposta com menos trabalho.",
            pairs: [
              {
                left: "Meu programa mostra a temperatura certa no display?",
                right: "Wokwi",
              },
              {
                left: "Por onde a corrente segue quando eu abro esta chave?",
                right: "Falstad",
              },
              {
                left: "Com o transistor deste fabricante, quanto oscila a saída?",
                right: "ngspice",
              },
              {
                left: "Cada mudança no firmware continua passando nos testes, de madrugada?",
                right: "Renode, num servidor sem ninguém olhando",
              },
              {
                left: "Este cabo de dois metros ao lado do motor pega ruído?",
                right: "Bancada, com as peças reais",
              },
            ],
            hints: [
              "Dois são sobre programa. Num deles há alguém olhando a tela, e no outro não.",
              "Uma das dúvidas é sobre um objeto que nenhum simulador conhece.",
            ],
            explain:
              "Simulador só contém o que alguém pôs nele. Ninguém desenhou o mau contato, o cabo comprido nem o motor do vizinho, e é por isso que tudo funciona lá. Simule para errar depressa e de graça. Depois meça, para descobrir o que faltou no modelo.",
          },
        },
      ],
    },
    {
      id: "o-que-entra-na-sacola",
      title: "O que entra na sacola",
      covers: ["kit-de-bancada-e-simuladores--ferramentas-de-mao"],
      blocks: [
        {
          k: "texto",
          text: "Dá para começar com o navegador e nada mais. Quando for comprar, vá na ordem das perguntas: a placa com um cabo que transfere dados; o multímetro, na primeira vez que algo não acender; protoboard, fios e a gaveta de componentes; o analisador lógico, quando dois chips precisarem conversar; a fonte, quando a placa for sua. O osciloscópio fica por último, e um laboratório de escola resolve até lá.",
        },
        {
          k: "texto",
          text: "Das ferramentas de mão, quatro bastam: alicate de corte rente, desencapador, pinça e chaves de precisão. O ferro de solda espera até você ter o que soldar. Quando vier, com controle de temperatura e com exaustão, porque a fumaça do fluxo faz mal.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-lista-antes-de-pagar",
            title: "A lista antes de pagar",
            level: "pratica",
            prompt:
              "Um amigo montou esta lista, com o uso que vai dar a cada item. Em quatro linhas, a especificação não serve para o uso. Marque as quatro.",
            lang: "texto",
            code: `Multímetro: V, ohm, continuidade, diodo; CAT III 600 V, pontas iguais
Fonte: para placas novas; 0 a 30 V, sem ajuste de corrente
Protoboard: para LED, sensor e botão
Outra protoboard: para o motor de 5 A do carrinho
Resistores: os 12 valores da E12, de 10 ohms a 1 megaohm
Placa: para depurar passo a passo; gravador e depurador na placa
Cabo USB: para gravar a placa; "somente carga" na embalagem
Analisador lógico: para um sinal de 12 V; 8 canais, entrada até 5,25 V
Alicate de corte rente: para aparar terminais; óculos junto`,
            lines: [2, 4, 7, 8],
            hints: [
              "Leia o uso primeiro. Depois procure, na especificação, o número ou a palavra que precisa combinar com ele.",
              "Duas linhas falham por corrente: uma por não limitar, a outra por não aguentar.",
            ],
            explain:
              "Fonte sem limite entrega tudo a um curto. Contato de protoboard não é feito para corrente de motor. Cabo de carga não leva dados. E 12 V na entrada de um FX2 passa do máximo mais de duas vezes. Nenhum dos quatro é ruim: cada um é errado para aquele uso. Peça critério a quem indica, e não marca.",
          },
        },
      ],
    },
    {
      id: "o-alfabeto-do-fio",
      title: "O alfabeto do fio",
      covers: ["kit-de-bancada-e-simuladores--analisador-logico"],
      blocks: [
        {
          k: "texto",
          text: "O programa decodifica por você, mas faça uma vez à mão, para saber quando ele está errado. Na UART, o fio parado fica em 1. Cada byte começa com um bit em 0, o start. Vêm oito bits de dados, e um bit em 1 fecha, o stop. O truque: o primeiro dos oito é o que vale menos. Anote na ordem em que chegam e depois leia de trás para a frente.",
        },
        {
          k: "texto",
          text: "Oito bits formam dois grupos de quatro, e cada grupo vira um algarismo hexadecimal, de 0 a 9 e depois de A a F, que valem 10 a 15. `0101 0011` é 5 e 3, ou `0x53`. Para virar letra, usa-se a tabela ASCII. Não decore: guarde os começos, porque o alfabeto segue em ordem.",
        },
        {
          k: "tabela",
          caption: "Os marcos da tabela ASCII",
          head: ["Caractere", "Hexadecimal", "Decimal"],
          rows: [
            ["Fim de linha", "`0x0A`", "10"],
            ["`0`", "`0x30`", "48"],
            ["`A`", "`0x41`", "65"],
            ["`a`", "`0x61`", "97"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "de-tras-para-a-frente",
            title: "De trás para a frente",
            level: "pratica",
            prompt:
              "Alguém anotou os oito bits de dados de um byte na ordem em que passaram pelo fio. No programa, `[::-1]` devolve o texto ao contrário, `int(ordem, 2)` lê esse texto como número binário, e `chr` troca o número pelo caractere da tabela. O que ele escreve? São três coisas na mesma linha, separadas por espaço.",
            lang: "python",
            code: `fio = "11001010"
ordem = fio[::-1]
numero = int(ordem, 2)
print(ordem, numero, chr(numero))`,
            accept: ["01010011 83 S"],
            hints: [
              "Escreva os oito bits ao contrário. O primeiro que passou vai para a direita.",
              "Os lugares valem 128, 64, 32, 16, 8, 4, 2 e 1. Some os que têm 1: 64 + 16 + 2 + 1.",
              "83 fica 18 depois do 65, que é o `A`. Conte 18 letras.",
            ],
            explain:
              "É um S. Quem lê na ordem do fio acha `0xCA`, um byte que nem letra é. Esse erro tem assinatura: o texto vira lixo, mas sempre o mesmo lixo para a mesma letra.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "sinal",
    id: "a-placa-falou",
    title: "A placa falou",
    level: "desafio",
    prompt:
      "Com o cabo certo, a placa da abertura foi gravada, mas a janela do terminal continua vazia. Antes de culpar o programa, você põe o analisador no pino de transmissão. A UART está em 9600 bits por segundo, com 8 bits de dados, sem paridade e 1 stop. Esta é a captura de uma mensagem. Leia os bytes com os cursores e a tabela do capítulo anterior.",
    signal: { bus: "uart", baud: 9600, bytes: [0x6f, 0x6b, 0x0a] },
    asks: [
      { label: "Quantos bytes passaram?", accept: ["3", "três", "tres", "3 bytes"] },
      { label: "Primeiro byte, em hexadecimal", accept: ["0x6F"] },
      { label: "As letras da mensagem, juntas", accept: ["ok", "OK"] },
      { label: "Último byte, em hexadecimal", accept: ["0x0A"] },
      {
        label:
          "Do começo do primeiro start ao fim do último stop, quantos milissegundos? Uma casa decimal",
        accept: ["3,1 ms", "3,125 ms", "3,13 ms", "3,12 ms"],
      },
    ],
    hints: [
      "Um bit dura 1/9600 s, ou 104 µs. Cada byte ocupa dez bits: start, oito de dados e stop. O último stop termina sem borda, porque o fio parado também é 1: conte 30 bits.",
      "Pule o start, anote oito bits e inverta. O primeiro byte fica `0110 1111`.",
      "`0x6F` está 14 lugares depois do `a`. E o último byte é o primeiro marco da tabela.",
    ],
    explain:
      "A placa mandou `ok` e um fim de linha: três bytes, trinta bits, 3,1 ms. O programa funciona, e o defeito está depois do pino: a porta ou a velocidade escolhida no terminal. Foi uma medida só, e ela cortou metade dos suspeitos. É para isso que serve um kit. Refaça no Wokwi: um ESP32 que imprime `ok`, o analisador virtual, e o PulseView para conferir a sua leitura.",
  },
  recap: [
    "Luz acesa prova energia, e só. Antes de culpar a placa, troque o cabo por um que transfere dados.",
    "Multímetro e fonte com limite de corrente vêm primeiro. Corrente se mede em série, e o conjunto vale a categoria da peça mais fraca.",
    "Projete com valores que existem, e compare a diferença com a tolerância antes de procurar erro.",
    "Analisador lógico diz quais bytes passaram; osciloscópio diz se a tensão era clara.",
    "Falstad para intuição, ngspice para número, Wokwi para o programa, Renode e QEMU para testar sozinho.",
    "Na UART, o bit que vale menos passa primeiro.",
  ],
};
