import type { Lesson } from "@/domain/lesson";

// Conferido em: Tektronix P2220 (faixa e capacitância em 1× e 10×) e nota sobre medida flutuante,
// sigrok-cli 0.7.2 e decodificador UART executados sobre capturas em VCD, libsigrok (taxas do
// fx2lafw), Modbus over Serial Line V1.02 (paridade), datasheet do ATmega328P (cálculo do baud).
export const lesson: Lesson = {
  topicId: "instrumentacao-e-diagnostico",
  opening:
    "A placa não liga. Você encosta a ponta do osciloscópio no cristal para ver o clock e ela começa a funcionar. Tira a ponta, ela para. Encosta de novo, funciona. Não é mau contato nem sorte: a ponta acabou de consertar o circuito, e esse detalhe já diz qual é o defeito.",
  goal: "No fim você põe em ordem a primeira ligação de uma placa nova, reconhece o defeito pelo visor da fonte, sabe onde prender a garra do osciloscópio, separa a borda do sinal da borda do aparelho, configura um analisador lógico e descobre pela onda que o clock do chip está errado.",
  chapters: [
    {
      id: "tres-jeitos-de-ligar-o-multimetro",
      title: "Três jeitos de ligar o multímetro",
      covers: ["instrumentacao-e-diagnostico--multimetro"],
      blocks: [
        {
          k: "aviso",
          tone: "cuidado",
          title: "Nada aqui se mede na tomada",
          text: "Rede elétrica mata, e um multímetro inadequado pode explodir na mão. A categoria impressa nele (CAT II, CAT III) diz quanta energia de surto ele aguenta, e vale só com pontas da mesma categoria. Sem treinamento e instrumento adequado, não meça. Esta aula fica em circuitos de até 24 V, alimentados por fonte com limite de corrente.",
        },
        {
          k: "texto",
          text: "Tensão se mede em paralelo, com o circuito ligado, uma ponta em cada nó. Resistência e continuidade, com o circuito desligado e os capacitores descarregados: o aparelho injeta uma corrente dele, e qualquer tensão presente falsifica a leitura. Corrente se mede em série, abrindo o fio e fazendo o multímetro virar um pedaço dele.",
        },
        {
          k: "texto",
          text: "Em série, a ponta vermelha muda de furo. Entre o borne de corrente e o comum há quase um fio. Esqueça a ponta ali, vá medir a tensão de uma bateria, e você terá feito um curto. No borne de `mA` costuma haver um fusível interno para esse dia, mas confira no manual, porque há aparelho barato sem ele. No de 10 A, muito multímetro barato não tem nenhum, e avisa só com um `UNFUSED` impresso ao lado: ali o curto pode derreter a ponta na sua mão. Crie o hábito: terminou de medir corrente, a ponta volta para o borne `V`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "corrente-sempre-zero",
            title: "Zero miliampères em qualquer circuito",
            level: "aquecimento",
            prompt:
              "O multímetro da bancada mede tensão e continuidade sem problema. Em corrente, no borne `mA`, marca 0,00 em qualquer circuito, e a placa em série com ele nem acende. O que você verifica primeiro?",
            options: [
              {
                text: "O fusível interno da escala de `mA`",
                correct: true,
                feedback:
                  "Com ele aberto, o caminho da corrente está cortado: por isso a leitura é zero e a placa não liga. Alguém mediu tensão com a ponta no furo errado.",
              },
              {
                text: "A bateria do multímetro",
                correct: false,
                feedback:
                  "Bateria fraca erra a leitura e avisa no visor, mas não impede a corrente de passar por ele. A placa acenderia.",
              },
              {
                text: "A fonte, porque a placa não acende",
                correct: false,
                feedback:
                  "Meça a tensão nos bornes da fonte: ela está lá. O circuito só para quando o multímetro entra em série, e isso aponta para ele.",
              },
              {
                text: "Nada: basta usar sempre o borne de 10 A",
                correct: false,
                feedback:
                  "Mede com pouca resolução para miliampères, e em muito aparelho barato esse borne nem tem fusível: o próximo engano passa direto.",
              },
            ],
            hints: [
              "Se o multímetro em série fosse um fio, a placa acenderia. O que ele parece ser agora?",
              "Um caminho aberto que só existe na função de corrente.",
            ],
            explain:
              "Para confirmar sem abrir, ponha outro multímetro em resistência entre os bornes `mA` e `COM`: aberto quer dizer fusível queimado. Troque por um igual, com a mesma corrente e a mesma tensão. Fio no lugar do fusível transforma o próximo engano em acidente.",
          },
        },
      ],
    },
    {
      id: "ligar-sem-queimar",
      title: "Ligar sem queimar",
      covers: [
        "instrumentacao-e-diagnostico--fonte-com-limite-de-corrente",
        "instrumentacao-e-diagnostico--metodo-de-diagnostico",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma fonte de bancada tem dois botões que importam. O de tensão diz quanto ela tenta manter. O de corrente diz quanto ela aceita entregar. Dentro do limite ela trabalha em tensão constante (`CV`). Se a placa pede mais, ela baixa a tensão até a corrente caber e acende `CC`. Ajuste o limite pouco acima do consumo previsto: um erro vira um número no visor em vez de fumaça. Uma piscada de `CC` ao ligar é normal, porque os capacitores estão carregando. Depois que a placa passar no primeiro teste, aumente o limite para caber os picos, como o do rádio.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-visor-ja-diagnostica",
            title: "O visor já diagnostica",
            level: "pratica",
            prompt:
              "A fonte está em 3,30 V com limite de 100 mA, e a placa nova deve gastar uns 40 mA. Ligue cada leitura ao que ela conta.",
            pairs: [
              {
                left: "0,02 V, 100 mA, luz `CC`",
                right: "Ponte de solda entre a alimentação e o GND",
              },
              {
                left: "0,75 V, 100 mA, luz `CC`",
                right: "Um chip ou diodo invertido, conduzindo ao contrário",
              },
              {
                left: "3,30 V, 0 mA, luz `CV`",
                right: "A alimentação não chega à carga: fio, fusível ou solda aberta",
              },
              {
                left: "3,30 V, 42 mA, luz `CV`",
                right: "Consumo previsto: siga para as outras medições",
              },
            ],
            hints: [
              "Em `CC`, a tensão que sobra é a do defeito. Divida pela corrente ou compare com a queda de um diodo.",
              "0,02 V / 0,1 A são 0,2 Ω, resistência de metal. 0,75 V é a queda de uma junção de silício.",
            ],
            explain:
              "O mesmo limite de corrente dá respostas diferentes porque a tensão em `CC` depende do que está do outro lado. Para achar uma ponte de solda, mantenha o limite e meça milivolts ao longo da trilha: a tensão cai conforme você chega perto do curto. Procurar pelo calor não funciona aqui, porque 0,02 V com 0,1 A são 2 mW. Só esquenta com ampères, e aí uma trilha fina pode abrir antes do curto.",
          },
        },
        {
          k: "texto",
          text: "Defeito se acha por eliminação, e a ordem importa. Primeiro o que é barato e não estraga nada, depois o que os passos seguintes supõem. Nenhuma medida de I2C faz sentido se a alimentação está em 2,6 V.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "placa-que-nao-responde",
            title: "A placa nova não responde",
            level: "pratica",
            prompt:
              "Uma placa acabou de chegar da montagem. Ponha os passos na ordem em que cada um só faz sentido depois do anterior, do que não gasta energia ao que depende de tudo funcionando.",
            items: [
              "Procurar com lupa pontes de solda, peças viradas e o pino 1 dos chips",
              "Sem alimentação, medir a resistência entre cada trilho e o GND",
              "Ligar a fonte com limite pouco acima do previsto e olhar a corrente",
              "Medir a tensão de cada trilho, no pino do chip",
              "Conferir se o reset subiu e se o clock oscila",
              "Conectar o depurador e ler a identificação do chip",
              "Olhar a comunicação com o sensor no analisador lógico",
            ],
            hints: [
              "Dois passos se fazem com a placa desligada. Um não usa instrumento nenhum.",
              "O chip só responde ao depurador com alimentação e reset em ordem, e só fala com o sensor depois de rodar um programa.",
            ],
            explain:
              "Com uma placa boa ao lado, faça as mesmas medidas nas duas e procure a primeira diferença. Mude uma coisa por vez e anote hipótese, medida e resultado. O caderno parece perda de tempo até a terceira hora, quando você não lembra mais o que já descartou.",
          },
        },
      ],
    },
    {
      id: "tudo-o-que-encosta-na-placa",
      title: "Tudo o que encosta na placa",
      covers: [
        "instrumentacao-e-diagnostico--pontas-de-prova-e-terra",
        "instrumentacao-e-diagnostico--soldagem-basica-e-esd",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "Uma ponta comum de duas posições, pelo datasheet da Tektronix P2220",
          head: ["Característica", "1×", "10×"],
          rows: [
            ["Resistência", "1 MΩ", "10 MΩ"],
            ["Capacitância", "até 110 pF", "até 17 pF"],
            ["Banda", "6 MHz", "200 MHz"],
          ],
        },
        {
          k: "texto",
          text: "A ponta é um resistor e um capacitor pendurados no seu circuito. Em 10× ela divide o sinal por dez e incomoda bem menos: deixe ali e use 1× só para sinais pequenos e lentos. E a abertura se explica: o cristal precisa de uma certa capacitância para partir, e a ponta trouxe os picofarads que faltavam. O defeito está nos dois capacitores do cristal, ausentes ou com o valor errado.",
        },
        {
          k: "texto",
          text: "Uma ponta 10× tem um parafuso de ajuste. Ligue-a ao sinal de calibração do aparelho, uma onda quadrada, e gire até os cantos ficarem retos. Canto arredondado ou com bico é da ponta, e você passaria a tarde procurando esse defeito no circuito.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A garra é um fio ligado ao terra da tomada",
          text: "No osciloscópio de bancada, a garra jacaré é ligada à carcaça e ao pino terra da tomada, e as garras de todos os canais são o mesmo nó. Presa em um ponto que não seja o GND, ela o curto-circuita pela malha da ponta. Nunca corte o pino terra do aparelho para contornar isso: a carcaça passa a ter a tensão do circuito, e quem encosta nela fecha o caminho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "onde-prender-a-garra",
            title: "Onde prender a garra?",
            level: "pratica",
            prompt:
              "Um resistor shunt fica no positivo de um circuito de 12 V, e a fonte tem o negativo aterrado. Você quer ver a tensão entre os dois lados do shunt em um osciloscópio de bancada. Como liga?",
            options: [
              {
                text: "Garras no GND, uma ponta em cada lado, e subtrai os canais",
                correct: true,
                feedback:
                  "As garras ficam em um ponto que já é terra, e a função de subtração do aparelho mostra a tensão sobre o shunt. Para sinais de milivolts, uma ponta diferencial faz melhor.",
              },
              {
                text: "Garra em um lado do shunt e ponta no outro",
                correct: false,
                feedback:
                  "A garra liga os 12 V ao terra, e o terra é o negativo da fonte. O curto passa pela malha fina da ponta.",
              },
              {
                text: "Só a ponta, sem prender a garra em nada",
                correct: false,
                feedback:
                  "Sem curto, mas também sem referência próxima: o retorno dá a volta pela tomada, e a tela mostra mais ruído que sinal.",
              },
              {
                text: "Garra no shunt, com o osciloscópio em uma tomada sem terra",
                correct: false,
                feedback:
                  "A carcaça de metal vai para 12 V. Hoje são 12, e o hábito mata no dia em que o circuito for ligado à rede.",
              },
            ],
            hints: [
              "Siga o caminho da garra até a tomada, e da tomada até o negativo da fonte.",
              "Que ponto do circuito já está no mesmo potencial da garra?",
            ],
            explain:
              "Antes de prender a garra, meça com o multímetro entre ela e o ponto escolhido: tem de dar zero. Em sinal rápido, troque o fio longo da garra pela molinha que vem com a ponta. Dez centímetros de fio são um indutor, e ele desenha oscilações que não existem.",
          },
        },
        {
          k: "texto",
          text: "O ferro e as suas mãos também encostam. Para um reparo rápido, aqueça a ilha e o terminal juntos, encoste a solda na junta e não no ferro, e use fluxo. Malha de cobre com fluxo tira o excesso. Um choque de estática que você nem sente pode danificar um pino de entrada: pulseira aterrada, placa segura pelas bordas, chip fora da embalagem só na hora de usar.",
        },
      ],
    },
    {
      id: "a-forma-do-sinal",
      title: "A forma do sinal",
      covers: ["instrumentacao-e-diagnostico--osciloscopio"],
      blocks: [
        {
          k: "texto",
          text: "O osciloscópio desenha tensão contra tempo, e quase todo sofrimento com ele vem de três ajustes. Escala vertical: o sinal ocupa a maior parte da tela. Base de tempo: dois ou três ciclos visíveis. Trigger: o nível e a borda que mandam o desenho começar. Uma imagem que corre na tela é trigger fora da faixa do sinal. Para um evento único, como a queda na partida, use a captura única (`single`).",
        },
        {
          k: "texto",
          text: "O acoplamento decide se a parte contínua entra. Para ver 20 mV de ondulação sobre 3,3 V, use CA: ele remove os 3,3 V e deixa ampliar. Para saber se o trilho está em 3,3 ou 3,0 V, use CC. Em sinal digital, CC sempre: em CA o desenho desliza conforme a proporção de uns e zeros e mente sobre o nível.",
        },
        {
          k: "texto",
          text: "O aparelho tem a própria velocidade. Banda é a frequência em que ele já mostra 30% a menos, e o tempo de subida mais rápido que ele desenha é `0,35 / banda`. Um de 50 MHz leva 7 ns para subir mesmo diante de um degrau perfeito. O que você vê combina os dois: `visto² = sinal² + aparelho²`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "borda-de-verdade",
            title: "A borda é sua ou do aparelho?",
            level: "pratica",
            prompt:
              "Em um osciloscópio de 50 MHz, a borda de um clock aparece com 9 ns de subida. Qual é o tempo de subida real do sinal, em nanossegundos?",
            answer: 5.7,
            tolerance: 0.1,
            unit: "ns",
            hints: [
              "O aparelho sozinho leva 0,35 / 50 MHz = 7 ns.",
              "Isole o sinal: raiz de 9² - 7².",
            ],
            explain:
              "São 5,7 ns: a tela exagerou mais de 50%. Se o visto fosse 7 ns, você só saberia que o sinal é mais rápido que o aparelho. Regra de compra: banda de pelo menos cinco vezes a frequência do clock, para que a onda quadrada não apareça como senoide.",
          },
        },
        {
          k: "pense",
          question:
            "O trilho de 3,3 V mostra espinhos de 150 mV a cada microssegundo, no ritmo do conversor chaveado. Você acrescenta capacitores e nada muda. O que falta testar antes de mexer mais na placa?",
          answer:
            "A própria medição. Encoste a ponta no mesmo GND em que a garra está presa, com o fio longo: se os espinhos continuam ali, onde deveria haver zero, eles entram pela malha da garra. Troque pela molinha curta e meça direto sobre o capacitor de saída, com a banda do aparelho limitada em 20 MHz. O que sobrar é a ondulação de verdade.",
        },
      ],
    },
    {
      id: "a-conversa-no-fio",
      title: "A conversa no fio",
      covers: [
        "instrumentacao-e-diagnostico--analisador-logico",
        "instrumentacao-e-diagnostico--instrumentos-sem-hardware",
      ],
      blocks: [
        {
          k: "texto",
          text: "Se a forma da onda está boa e a dúvida é o que está sendo dito, o instrumento é o analisador lógico. Ele só registra 0 ou 1, em vários canais por muito tempo, e o programa traduz a captura em bytes. Os modelos baratos com o chip FX2 usam o firmware livre `fx2lafw` e chegam a 24 milhões de amostras por segundo. Ligue o GND dele ao da placa antes dos canais.",
        },
        {
          k: "texto",
          text: "A taxa de amostragem precisa ser várias vezes a do sinal. Com quatro amostras por bit a decodificação já costuma sair, e com dez você mede a duração com 10% de erro. Taxa demais enche a memória e trava o USB. O trigger faz a captura começar na borda que interessa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "capturar-e-traduzir",
            title: "Capture o boot e traduza",
            level: "pratica",
            prompt:
              "Um analisador com firmware `fx2lafw` está no `TX` de uma placa que fala a 115200, no canal `D0`. Você quer pelo menos 10 amostras por bit, e o aparelho oferece 500k, 1m, 2m, 4m e 24m: use a menor que serve. O primeiro comando grava meio segundo, o segundo traduz para texto.",
            lang: "bash",
            template: `sigrok-cli -d {{1}} --config samplerate={{2}} --time 500 -C D0 -o boot.sr
sigrok-cli -i boot.sr -P {{3}}:rx=D0:baudrate={{4}}:format=ascii`,
            blanks: [
              { accept: ["fx2lafw"] },
              { accept: ["2m", "2MHz", "2000000", "2000k", "2000kHz"], ignoreCase: true },
              { accept: ["uart"], ignoreCase: true },
              { accept: ["115200"] },
            ],
            hints: [
              "`-d` pede o driver, que tem o nome do firmware. `-P` pede o decodificador do protocolo.",
              "Dez amostras por bit a 115200 bit/s são 1,152 milhão por segundo. 1m não chega.",
            ],
            explain:
              "Gravar primeiro e decodificar depois permite refazer a leitura com outra configuração sem repetir o defeito. O PulseView faz o mesmo com janelas, e a linha de comando serve para automatizar: um teste de fábrica pode gravar o boot e procurar a mensagem certa.",
          },
        },
        {
          k: "texto",
          text: "Dá para treinar sem comprar nada. O sigrok tem um aparelho de mentira, `-d demo`. O Wokwi oferece um analisador lógico no simulador e, ao parar, baixa a captura em VCD, um formato de texto que o PulseView importa. O Falstad mostra a tensão de qualquer ponto como um osciloscópio. Uma captura em VCD de uma placa que diz `boot ok` sai assim:",
        },
        {
          k: "terminal",
          title: "Decodificando um VCD, com uma amostra a cada 100 ns",
          lines: [
            {
              cmd: "sigrok-cli -i boot.vcd -I vcd:downsample=100 -P uart:rx=D0:baudrate=115200:format=ascii -A uart=rx-data",
            },
            { out: "uart-1: b" },
            { out: "uart-1: o" },
            { out: "uart-1: o" },
            { out: "uart-1: t" },
            { out: "uart-1:  " },
            { out: "uart-1: o" },
            { out: "uart-1: k" },
            { out: "uart-1: [0A]" },
          ],
        },
        {
          k: "texto",
          text: "O VCD é uma lista dos instantes em que cada linha mudou, e isso já basta para medir a velocidade de uma serial desconhecida. Em uma captura longa, o pulso mais estreito dura um bit, e a velocidade é 1 dividido por ele. Compare com as velocidades padrão: se não chegar perto de nenhuma, desconfie do clock de quem transmite.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "que-velocidade-e-essa",
            title: "Que velocidade está no fio?",
            level: "pratica",
            prompt:
              "Escreva `velocidade(bordas)`. `bordas` são os instantes, em microssegundos e em ordem, em que o `TX` mudou de nível.\n- O intervalo mais curto entre duas bordas seguidas vale um bit.\n- Devolva a velocidade da lista `PADRAO` mais próxima da medida.\n- Se a medida diferir dela em mais de 3%, devolva `None`: o receptor começa a errar perto disso.\n- Com menos de duas bordas não há o que medir: devolva `None`.",
            starter: `PADRAO = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200]

def velocidade(bordas):
    bit = bordas[1] - bordas[0]  # E se o primeiro pulso tiver varios bits?
    return round(1_000_000 / bit)


# Duas letras de uma placa, capturadas a 2 MHz
print(velocidade([0, 104, 521, 729, 833.5, 937.5, 1041.5, 1146]))
`,
            solution: `PADRAO = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200]

def velocidade(bordas):
    if len(bordas) < 2:
        return None
    bit = min(b - a for a, b in zip(bordas, bordas[1:]))
    medida = 1_000_000 / bit
    perto = min(PADRAO, key=lambda v: abs(v - medida))
    if abs(perto - medida) > 0.03 * perto:
        return None
    return perto


# Duas letras de uma placa, capturadas a 2 MHz
print(velocidade([0, 104, 521, 729, 833.5, 937.5, 1041.5, 1146]))
`,
            tests: [
              {
                name: "bit de 104 µs é 9600",
                expr: "velocidade([0, 104, 521, 729, 833.5, 937.5, 1041.5, 1146])",
                expect: "9600",
                hint: "A medida dá 9615. Devolva o valor da lista, e não a conta.",
              },
              {
                name: "o primeiro pulso tem três bits, e o mais curto vem depois",
                expr: "velocidade([0, 624, 832, 1040, 1248, 1456, 1664, 1872, 2080, 2496])",
                expect: "4800",
                hint: "Calcule todos os intervalos e use o menor.",
              },
              {
                name: "115200 capturado a 2 MHz: o bit de 8,68 µs aparece como 8,5",
                expr: "velocidade([0, 8.5, 43.5, 61, 69.5, 78, 87, 95.5, 113])",
                expect: "115200",
              },
              {
                name: "rápido demais: 102 µs ainda é 9600, e 100 µs já não é nada",
                expr: "[velocidade([0, 102, 306]), velocidade([0, 100, 300])]",
                expect: "[9600, None]",
                hint: "100 µs são 10000 bit/s, 4% acima de 9600.",
              },
              {
                name: "lento demais: 107 µs ainda é 9600, e 108 µs já não é nada",
                expr: "[velocidade([0, 107, 321]), velocidade([0, 108, 324])]",
                expect: "[9600, None]",
                hint: "A diferença vale para os dois lados: use `abs`.",
              },
              {
                name: "linha parada ou com uma borda só",
                expr: "[velocidade([]), velocidade([40])]",
                expect: "[None, None]",
              },
            ],
            hints: [
              "`zip(bordas, bordas[1:])` emparelha cada borda com a seguinte.",
              "`min(PADRAO, key=lambda v: abs(v - medida))` acha a velocidade mais próxima.",
              "Antes de devolver, compare `abs(perto - medida)` com `0.03 * perto`.",
            ],
            explain:
              "Com os instantes de um VCD de verdade, esta função diz a velocidade de um módulo sem manual. Ela supõe que há um bit isolado na captura: grave bastante texto antes de confiar. E um `None` é informação, porque quase sempre quer dizer que o clock do outro lado não é o que o código dele imagina.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "sinal",
            id: "erro-em-alguns-bytes",
            title: "Erro em alguns bytes, em outros não",
            level: "pratica",
            prompt:
              "Um medidor de energia industrial fala Modbus a 9600 bit/s. O decodificador, em 8N1, aceita o primeiro byte e acusa `Frame error` no segundo, sempre assim. Esta é a captura dos dois. Conte as células entre o start e o stop: há uma a mais que os 8 dados.",
            signal: { bus: "uart", baud: 9600, bytes: [0x01, 0x03], parity: "par" },
            asks: [
              { label: "Valor do bit extra no primeiro byte", accept: ["1"] },
              { label: "Valor do bit extra no segundo byte", accept: ["0"] },
              {
                label: "A paridade é par ou ímpar?",
                accept: ["par", "even", "8E1", "paridade par"],
              },
              { label: "Segundo byte, em hexadecimal", accept: ["0x03"] },
            ],
            hints: [
              "Depois do start vêm oito bits de dados, do menos significativo para o mais. O bit extra é o nono.",
              "O primeiro byte tem um único 1 nos dados, o segundo tem dois. Some o bit extra e veja se o total de uns fica par ou ímpar.",
            ],
            explain:
              "Em 8N1 o decodificador espera o stop, que é 1, no lugar da paridade. Quando a paridade vale 1, ninguém percebe; quando vale 0, erro de quadro. Falha que depende do valor do byte é quase sempre paridade ou número de bits errado. O padrão do Modbus é 8E1, e basta dizer isso ao decodificador e ao firmware.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "sinal",
    id: "clock-errado-na-onda",
    title: "O terminal só mostra lixo",
    level: "desafio",
    prompt:
      "Uma placa com ATmega328P manda dois caracteres a 9600 e o terminal mostra lixo. O código está certo, e o cálculo do divisor supõe clock de 16 MHz. O gravador, porém, ofereceu duas versões da placa: 16 MHz e 8 MHz. Meça a captura com os cursores e conclua. A velocidade da porta serial é o clock dividido por um número fixo, escolhido na compilação.",
    signal: { bus: "uart", baud: 4808, bytes: [0x54, 0x32] },
    asks: [
      {
        label: "Qual destas velocidades está no fio: 2400, 4800, 9600 ou 19200?",
        accept: ["4800", "4800 bit/s", "4800 baud", "4800 bps", "4808"],
      },
      {
        label: "Primeiro byte, em hexadecimal, lido na velocidade certa",
        accept: ["0x54"],
      },
      {
        label: "Clock real do chip, em MHz",
        accept: ["8", "8 MHz", "8,0", "8.0"],
      },
      {
        label: "Nessa placa, quantos segundos dura um `delay(1000)`?",
        accept: ["2", "2 s", "2 segundos", "2,0", "2.0", "dois"],
      },
    ],
    hints: [
      "Meça o pulso mais estreito e calcule 1 dividido por ele. Só depois leia os bits.",
      "O bit dura uns 208 µs, o dobro dos 104 µs de 9600. Quem conta o tempo desse bit é o clock do chip.",
      "O divisor foi calculado para 16 MHz e a velocidade saiu pela metade: o clock é a metade. O `delay` usa o mesmo clock.",
    ],
    explain:
      "O clock real é 8 MHz, e o programa foi compilado para 16. Todo tempo dobra: um segundo dura dois, o PWM cai para metade da frequência e a serial vai a 4808 bit/s. A pista barata, antes do analisador, é um LED piscando devagar demais. A correção é escolher a versão certa da placa e gravar de novo. Mudar o terminal para 4800 faria o `T2` aparecer e deixaria todos os outros tempos errados.",
  },
  recap: [
    "Ponta de volta ao borne `V` depois de medir corrente. Resistência, só com o circuito desligado.",
    "Limite de corrente baixo na primeira ligação, e a tensão em `CC` já aponta o defeito.",
    "Alimentação, reset e clock antes de qualquer protocolo. Uma hipótese e uma medida por vez.",
    "A garra do osciloscópio é o terra da tomada: só prende em GND.",
    "Ponta em 10×, compensada, e atenção ao tempo de subida do próprio aparelho.",
    "Antes de acusar o firmware, meça a duração de um bit e compare com a que ele deveria ter.",
  ],
};
