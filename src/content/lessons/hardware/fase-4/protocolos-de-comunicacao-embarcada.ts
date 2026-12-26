import type { Lesson } from "@/domain/lesson";

// Conferido em: NXP UM10204 rev. 7 (I2C), Bosch BME280 (registradores, SPI e endereço), ST RM0383
// (SPI_CR1 e USART), Microchip ATmega328P (UBRR e tolerância), HAL do STM32F4 (endereço deslocado)
// e o guia "Modbus over Serial Line".
export const lesson: Lesson = {
  topicId: "protocolos-de-comunicacao-embarcada",
  opening:
    "Você liga um sensor BME280 no STM32, chama a função de leitura e recebe erro. O código compila, os fios estão onde o esquema mandou, e trocar de biblioteca não mudou nada. O que falta é ouvir a conversa: com um analisador lógico nos fios dá para ver o que o microcontrolador perguntou e o que o sensor respondeu, bit por bit.",
  goal: "No fim você decodifica UART, I2C e SPI direto da onda, escolhe o pull-up de um barramento, configura o SPI de um STM32 e descobre por que um sensor não responde.",
  chapters: [
    {
      id: "uart-no-fio",
      title: "UART: um byte por um fio só",
      covers: ["protocolos-de-comunicacao-embarcada--uart"],
      blocks: [
        {
          k: "texto",
          text: "A UART manda dados por um fio, sem fio de clock. O `TX` de um lado vai no `RX` do outro, os GNDs se encontram, e os dois lados combinam antes quanto tempo dura cada bit. Essa combinação é o baud rate: a 9600 bit/s cada bit dura 104 µs; a 115200, 8,68 µs.",
        },
        {
          k: "texto",
          text: "Parada, a linha fica em 1. Para avisar que vem um byte, quem transmite derruba a linha por um bit: é o start. O receptor vê essa queda, espera um bit e meio para cair no meio do primeiro dado e passa a ler de bit em bit. Depois dos 8 dados vem o stop, sempre em 1, que devolve a linha ao repouso. Oito dados, nenhuma paridade e um stop é o formato `8N1`.",
        },
        {
          k: "diagrama",
          caption:
            "O byte 0x41 (letra A) em 8N1. O bit 0 sai primeiro, então a onda mostra o número de trás para a frente: 1000 0010 no fio, 0100 0001 no papel.",
          diagram: {
            type: "onda",
            signals: [{ name: "TX", bits: "1101000001011" }],
            ticks: ["1", "1", "start", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "stop", "1"],
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Ler na ordem em que aparece",
          text: "A UART envia o bit menos significativo primeiro. Quem copia os bits da esquerda para a direita lê `0x82` onde havia `0x41`. I2C e SPI, na configuração usual, mandam o mais significativo primeiro, então a mesma leitura direta funciona neles.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "sinal",
            id: "uart-modulo-sem-manual",
            title: "Módulo sem etiqueta",
            level: "pratica",
            prompt:
              "Um módulo GPS chegou sem manual e solta estes dois bytes ao ligar, em 8N1. Meça a duração de um bit com os cursores, descubra a velocidade e decodifique os bytes.",
            signal: { bus: "uart", baud: 57600, bytes: [0x4f, 0x4b] },
            asks: [
              {
                label: "Velocidade, em bit/s",
                accept: [
                  "57600",
                  "57600 bit/s",
                  "57600 bps",
                  "57600 baud",
                  "57600 Hz",
                  "57,6 kbit/s",
                  "57,6 kbps",
                  "57,6 kHz",
                  "57,6 k",
                ],
              },
              { label: "Primeiro byte, em hexadecimal", accept: ["0x4F"] },
              { label: "Segundo byte, em hexadecimal", accept: ["0x4B"] },
            ],
            hints: [
              "Um bit é o pulso mais curto da onda. Ponha A e B nas duas bordas dele e leia 1/Δt.",
              "Ligue a grade de bits na velocidade que você mediu: ela marca S (start), 0 a 7 e F (stop).",
              "No primeiro byte os bits 0 a 7 são 1, 1, 1, 1, 0, 0, 1, 0. Escreva do bit 7 para o bit 0: 0100 1111.",
            ],
            explain:
              "O pulso mais curto dura 17,36 µs, e 1 dividido por isso dá 57600 bit/s. Os bytes `0x4F` e `0x4B` são as letras O e K em ASCII. Medir o menor pulso é o jeito de achar a velocidade de um equipamento sem documentação, desde que apareça um bit isolado na captura.",
          },
        },
        {
          k: "texto",
          text: "No microcontrolador, o byte pronto fica em um registrador até você ler. A 115200 em `8N1` cada byte ocupa 10 bits, ou 86,8 µs. Se o laço principal estiver ocupado escrevendo em um display por 5 ms, chegam uns 57 bytes e só sobra lugar para um. Por isso a recepção vai para uma interrupção, que guarda cada byte em um buffer circular.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Recepção por interrupção no STM32F4",
          code: `#define TAM 64u /* potência de 2 */
static volatile uint8_t fila[TAM];
static volatile uint32_t escreve, le;
volatile uint32_t perdidos;

void USART2_IRQHandler(void) {
    if (USART2->SR & USART_SR_RXNE) {
        uint8_t b = (uint8_t)USART2->DR;
        if (escreve - le < TAM) fila[escreve++ % TAM] = b;
        else perdidos++;
    }
}`,
          notes: [
            {
              from: 3,
              text: "`escreve` só muda na interrupção e `le` só muda no laço principal. Com um dono para cada índice, ninguém precisa desligar interrupção.",
            },
            { from: 8, text: "Ler `DR` baixa a flag `RXNE` e libera lugar para o próximo byte." },
            {
              from: 10,
              text: "Fila cheia vira um número que aparece no log. Sem ele, o sintoma é uma mensagem truncada de vez em quando.",
            },
          ],
        },
        {
          k: "texto",
          text: "Em rajadas longas, até uma interrupção por byte pesa. O DMA copia cada byte para a memória sem acordar a CPU, e a interrupção de linha ociosa (`IDLE`) avisa quando o fio ficou parado por um quadro inteiro: a mensagem acabou, pode processar.",
        },
      ],
    },
    {
      id: "relogios-diferentes",
      title: "Dois relógios que nunca se acertam",
      covers: ["protocolos-de-comunicacao-embarcada--controle-de-fluxo-e-tolerancia"],
      blocks: [
        {
          k: "texto",
          text: "Cada lado mede o tempo com o próprio relógio, e nenhum dos dois está certo. O receptor se alinha na queda do start e depois anda sozinho até o stop. O erro acumula: com 2% de diferença, no meio do stop (9,5 bits depois) a leitura já está 0,19 bit fora do lugar. Passou de meio bit, ela cai no vizinho.",
        },
        {
          k: "texto",
          text: "Para achar o meio do bit, a UART amostra a linha 16 vezes por bit e decide por maioria nas três amostras centrais. Isso é a sobreamostragem, e ela come parte da folga. O manual do ATmega328P aceita um erro total de cerca de 4,5% com 8 bits de dados e recomenda ficar em 2% de cada lado, porque os dois erros se somam.",
        },
        {
          k: "texto",
          text: "Parte do erro nasce na divisão. O baud rate sai do clock dividido por um número inteiro, e a conta raramente fecha. No ATmega328P a fórmula é `baud = f / (16 × (UBRR + 1))`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "erro-de-baud",
            title: "O erro que o cristal não causa",
            level: "pratica",
            prompt:
              "Um ATmega328P com cristal de 16 MHz precisa falar a 115200 bit/s. Escolha o `UBRR` inteiro que chega mais perto e calcule o erro em relação a 115200, em porcentagem. Responda o tamanho do erro, sem sinal, com uma casa decimal.",
            answer: 3.55,
            tolerance: 0.1,
            unit: "%",
            hints: [
              "Isole o `UBRR`: 16000000 / (16 × 115200) - 1. O resultado não é inteiro.",
              "Dá 7,68. Compare 7 e 8: um gera 125000 bit/s e o outro, 111111.",
              "Com `UBRR = 8`, o erro é (111111 - 115200) / 115200.",
            ],
            explain:
              "O melhor inteiro é 8, que entrega 111111 bit/s: erro de 3,5%. Sozinho já consome quase toda a folga, e o outro lado também erra. Ligar a velocidade dobrada (`U2X`), que troca o 16 da fórmula por 8, permite `UBRR = 16` e baixa o erro para 2,1%. Por isso 115200 falha em algumas placas de 16 MHz e 57600 funciona.",
          },
        },
        {
          k: "tabela",
          caption: "O que cada flag de erro da UART conta",
          head: ["Erro", "O que o receptor viu", "Onde procurar"],
          rows: [
            ["Framing", "O stop deveria ser 1 e veio 0", "Baud rate errado ou fio solto"],
            [
              "Overrun",
              "Chegou byte novo antes de você ler o anterior",
              "Interrupção lenta ou desligada",
            ],
            ["Paridade", "A contagem de bits em 1 não bate", "Ruído, ou só um lado usa paridade"],
          ],
        },
        {
          k: "texto",
          text: "Quando o receptor não dá conta do volume, o controle de fluxo resolve em dois fios: `RTS` de um lado vai no `CTS` do outro e diz se há espaço para receber. Sem ele, o transmissor continua falando e o overrun aparece do lado de lá.",
        },
        {
          k: "texto",
          text: "A UART entrega bytes, não mensagens. Para saber onde uma começa, use um quadro: delimitador, tamanho, dados e CRC. Se o CRC não fecha, descarte e espere o próximo delimitador. É assim que o receptor se recupera depois de um pico de ruído ou de ser ligado no meio de uma transmissão.",
        },
      ],
    },
    {
      id: "i2c-dois-fios",
      title: "I2C: dois fios que todos podem puxar",
      covers: ["protocolos-de-comunicacao-embarcada--i2c"],
      blocks: [
        {
          k: "texto",
          text: "O I2C liga muitos dispositivos nos mesmos dois fios: `SCL` leva o clock e `SDA`, os dados. As saídas são open-drain, ou seja, cada chip só sabe puxar o fio para 0. Quem leva a linha de volta a 1 é um resistor de pull-up ligado à alimentação. Dois chips falando ao mesmo tempo não entram em curto: o 0 ganha.",
        },
        {
          k: "texto",
          text: "O controlador (antes chamado de mestre) gera o clock e escolhe com quem falar. Ele abre com o START, que é `SDA` caindo enquanto `SCL` está em 1, e manda um byte: 7 bits de endereço e 1 bit que diz a direção, 0 para escrever e 1 para ler. No nono pulso ele solta a linha. Se o alvo existe, puxa `SDA` para 0: é o ACK. Se ninguém puxa, a linha fica em 1 e isso é um NACK.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Como não confundir dado com comando",
          text: "Durante os dados, `SDA` só muda com `SCL` em 0. Por isso START (`SDA` desce) e STOP (`SDA` sobe) são inconfundíveis: são as únicas mudanças com `SCL` em 1.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "sinal",
            id: "i2c-leitura-do-id",
            title: "A primeira conversa que deu certo",
            level: "aquecimento",
            prompt:
              "Esta captura mostra um controlador lendo um byte de um sensor. Leia `SDA` a cada subida de `SCL` e responda.",
            signal: { bus: "i2c", address: 0x76, read: true, bytes: [0x60] },
            asks: [
              { label: "Endereço de 7 bits, em hexadecimal", accept: ["0x76"] },
              {
                label: "O oitavo bit pede leitura ou escrita?",
                accept: ["leitura", "ler", "lê", "read", "r", "1", "leitura (1)"],
              },
              { label: "Byte que o sensor devolveu, em hexadecimal", accept: ["0x60"] },
            ],
            hints: [
              "Marque a leitura na subida do SCL: aparece um ponto por bit em `SDA`.",
              "Os sete primeiros pontos são o endereço, o oitavo é a direção e o nono é o ACK. Depois recomeça a contagem.",
              "O endereço é 111 0110 e o byte seguinte é 0110 0000.",
            ],
            explain:
              "O `0x60` é a identificação de fábrica do BME280. O NACK no fim é normal: em uma leitura, quem recebe é o controlador, e ele recusa o último byte para avisar que terminou. O NACK que pede investigação é o que vem logo depois do endereço ou no meio de uma escrita.",
          },
        },
        {
          k: "texto",
          text: "Sensores guardam os dados em registradores numerados, então ler exige duas etapas: dizer qual registrador você quer e depois ler. As duas ficam na mesma transação graças ao START repetido, um START novo sem STOP antes. Se houvesse STOP, outro controlador poderia tomar o barramento no meio da pergunta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ler-um-registrador",
            title: "Pergunta e resposta na mesma transação",
            level: "pratica",
            prompt:
              "Ordene o que acontece no barramento quando o controlador lê o registrador `0xD0` do sensor no endereço `0x76`.",
            items: [
              "START",
              "Controlador envia `0xEC`: endereço `0x76` com o bit de escrita",
              "Sensor dá ACK, o controlador envia `0xD0`, o número do registrador, e o sensor dá outro ACK",
              "START repetido",
              "Controlador envia `0xED`: endereço `0x76` com o bit de leitura",
              "Sensor dá ACK e envia `0x60`",
              "Controlador responde NACK: não quer mais bytes",
              "STOP",
            ],
            hints: [
              "O sensor só sabe o que mandar depois que alguém diz o número do registrador.",
              "Escrever o número do registrador usa o endereço com bit 0; ler o conteúdo usa o mesmo endereço com bit 1.",
            ],
            explain:
              "Primeiro uma escrita curta aponta o registrador, depois o START repetido inverte a direção. O endereço `0x76` vira `0xEC` ou `0xED` no fio porque ocupa os 7 bits de cima do byte. Guarde essa conta: ela volta no desafio final.",
          },
        },
        {
          k: "texto",
          text: "Um alvo lento pode segurar `SCL` em 0 até ficar pronto, o que se chama clock stretching. O controlador precisa soltar o clock e conferir se ele subiu de verdade. Se o seu periférico não faz isso, os bits seguintes saem errados com alguns sensores e certos com outros.",
        },
      ],
    },
    {
      id: "pull-up-e-niveis",
      title: "O resistor que decide a velocidade",
      covers: [
        "protocolos-de-comunicacao-embarcada--modos-de-velocidade-i2c",
        "protocolos-de-comunicacao-embarcada--eletrica-dos-barramentos",
      ],
      blocks: [
        {
          k: "texto",
          text: "O analisador lógico desenha bordas retas, mas o fio não sobe assim. Cada pino e cada centímetro de cabo tem capacitância, e o pull-up precisa carregar tudo isso para a linha chegar a 1. Resistor alto, subida lenta. Se ela não termina antes da próxima leitura, um 1 vira 0.",
        },
        {
          k: "tabela",
          caption: "Modos do I2C e o tempo máximo de subida (NXP UM10204)",
          head: ["Modo", "Até", "Subida máxima", "Observação"],
          rows: [
            ["Standard", "100 kHz", "1000 ns", "O que qualquer dispositivo aceita"],
            ["Fast", "400 kHz", "300 ns", "O mais usado em sensores"],
            ["Fast-mode Plus", "1 MHz", "120 ns", "Pede pinos que puxam 20 mA"],
            [
              "High-speed",
              "3,4 MHz",
              "Varia com a carga",
              "Fonte de corrente no lugar do resistor em SCL",
            ],
            ["Ultra Fast", "5 MHz", "Não usa pull-up", "Só escreve e não tem ACK"],
          ],
        },
        {
          k: "texto",
          text: "Dois limites cercam o resistor. O máximo vem da subida: `R = tr / (0,8473 × Cb)`, em que `Cb` é a capacitância do barramento. O mínimo vem de quem puxa a linha para 0: a norma garante 3 mA com 0,4 V na linha, então `R = (VDD - 0,4 V) / 3 mA`. Em 3,3 V, com 100 pF e Fast-mode, a faixa vai de 967 Ω a 3,5 kΩ, e 2,2 kΩ cabe com folga dos dois lados.",
        },
        {
          k: "pense",
          question:
            "Você aumenta a velocidade de um barramento que funcionava a 100 kHz com pull-up de 10 kΩ e 100 pF. Ele ainda funciona a 400 kHz?",
          answer:
            "Não dentro da norma. A subida leva 0,8473 × 10 kΩ × 100 pF, ou 847 ns. Cabe nos 1000 ns do Standard-mode e estoura os 300 ns do Fast-mode. Na bancada pode até funcionar, e falhar quando alguém ligar mais um sensor.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "pull-up-do-cabo",
            title: "O cabo ficou mais comprido",
            level: "pratica",
            prompt:
              "O barramento de 3,3 V ganhou um cabo e três sensores: agora são 200 pF. Escolha um pull-up que suba a tempo para 400 kHz e que ainda deixe qualquer dispositivo da norma puxar a linha para 0.",
            circuit: { model: "pull-up", vdd: 3.3, busPf: 200 },
            goals: [
              { name: "Subida no Fast-mode", measure: "riseTime", max: 300, unit: "ns" },
              { name: "Corrente ao puxar para 0", measure: "sink", max: 3, unit: "mA" },
            ],
            solution: { r: 1500 },
            hints: [
              "Uma meta empurra o resistor para baixo e a outra, para cima. Ache as duas pontas da faixa.",
              "Máximo: 300 ns / (0,8473 × 200 pF). Mínimo: (3,3 V - 0,4 V) / 3 mA.",
              "A faixa vai de 967 Ω a 1,77 kΩ. Procure um valor da série E12 no meio dela.",
            ],
            explain:
              "Dobrar a capacitância cortou o teto do resistor pela metade: sobraram poucos valores comerciais, como 1,2 kΩ e 1,5 kΩ. Com cabo maior, a faixa fecha de vez, e aí as saídas são baixar a velocidade, dividir o barramento ou usar um buffer. Conte também os pull-ups que já vêm soldados nos módulos: eles ficam em paralelo e somam corrente.",
          },
        },
        {
          k: "lista",
          items: [
            "GND comum, sempre. Tensão é diferença: sem o GND ligado, o 0 de uma placa pode ser 1 na outra, e a leitura muda quando alguém encosta no fio.",
            "3,3 V com 5 V: confira no datasheet se o pino aceita 5 V. Se não aceita, um divisor resolve um `TX` de 5 V chegando em um `RX` de 3,3 V. No I2C a linha anda nos dois sentidos e pede um tradutor próprio, feito com MOSFET.",
            "RS-232 não é UART de microcontrolador. O quadro é igual, mas os níveis são invertidos e vão de alguns volts negativos a positivos. Ligar direto queima o pino: use um transceptor, como os da família MAX3232.",
            "Conversor USB-UART: confira se a chave de tensão está em 3,3 V antes de ligar, e cruze os fios, `TX` com `RX`.",
          ],
        },
      ],
    },
    {
      id: "spi-quatro-fios",
      title: "SPI: rápido, e cheio de combinações",
      covers: ["protocolos-de-comunicacao-embarcada--spi"],
      blocks: [
        {
          k: "texto",
          text: "O SPI troca fios por velocidade. O controlador gera `SCLK`, manda por `MOSI` e recebe por `MISO` ao mesmo tempo: a cada pulso sai um bit e entra outro. Datasheets novos usam `SDO` e `SDI`, do ponto de vista de cada chip, e aí o `SDO` do sensor vai no `SDI` do microcontrolador. Um fio `CS` por dispositivo, ativo em 0, diz quem está sendo chamado.",
        },
        {
          k: "texto",
          text: "Não há endereço nem ACK. Se o sensor estiver desligado, o SPI devolve `0xFF` ou `0x00` sem reclamar. Ler um registrador de identificação conhecido é a primeira coisa que o seu driver precisa fazer.",
        },
        {
          k: "tabela",
          caption: "Os quatro modos: onde o clock descansa e em que borda o dado é lido",
          head: ["Modo", "CPOL", "CPHA", "Clock parado", "Lê na"],
          rows: [
            ["0", "0", "0", "Em 0", "Subida (primeira borda)"],
            ["1", "0", "1", "Em 0", "Descida (segunda borda)"],
            ["2", "1", "0", "Em 1", "Descida (primeira borda)"],
            ["3", "1", "1", "Em 1", "Subida (segunda borda)"],
          ],
        },
        {
          k: "texto",
          text: "Na onda, descubra o modo em dois passos. Veja o nível de `SCLK` antes da primeira borda: é o `CPOL`. Depois veja em que borda os dados mudam. A leitura acontece na outra. Modo errado raramente dá erro: ele devolve bytes deslocados de um bit, que parecem um sensor com defeito.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "sinal",
            id: "spi-escrita-no-sensor",
            title: "O que o firmware gravou?",
            level: "pratica",
            prompt:
              "O firmware antigo configura o BME280 com esta transação, e o código se perdeu. No SPI, o sensor usa o bit 7 do primeiro byte como direção: 0 escreve, 1 lê. Os registradores dele têm endereço de `0x80` para cima, então, ao anotar o registrador, devolva o bit 7 para 1.",
            signal: { bus: "spi", mode: 3, mosi: [0x74, 0x27], miso: [0xff, 0xff] },
            asks: [
              { label: "Modo SPI (0 a 3)", accept: ["3", "modo 3"] },
              { label: "Primeiro byte em MOSI, em hexadecimal", accept: ["0x74"] },
              { label: "Registrador gravado, como no datasheet", accept: ["0xF4"] },
              { label: "Valor gravado, em hexadecimal", accept: ["0x27"] },
            ],
            hints: [
              "Olhe `SCLK` antes da primeira borda e veja em qual borda `MOSI` muda.",
              "O clock descansa em 1 e `MOSI` muda na descida, então a leitura é na subida.",
              "O primeiro byte é 0111 0100. Com o bit 7 em 1 ele vira 1111 0100.",
            ],
            explain:
              "`0xF4` é o registrador `ctrl_meas`, e `0x27` liga temperatura e pressão em medição contínua. `MISO` fica em 1 nos dois bytes porque o sensor não tem nada a responder em uma escrita. O mesmo registrador aparece como `0x74` ou `0xF4` no fio conforme a direção, e esquecer esse bit faz o driver ler quando queria gravar.",
          },
        },
        {
          k: "texto",
          text: "Do lado do microcontrolador, isso tudo vira bits de um registrador. No STM32F4 o `SPI_CR1` guarda modo, divisor de clock, papel e tamanho do quadro. Um detalhe derruba muita configuração certa: com o `CS` controlado por um GPIO comum, é preciso ligar `SSM` e `SSI`. Sem isso o periférico entende que outro controlador assumiu o barramento e sai do modo controlador sozinho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "spi-cr1-do-bme280",
            title: "SPI1 pronto para o sensor",
            level: "pratica",
            prompt:
              "Configure o `SPI1->CR1` para falar com o BME280: controlador, modo 3, 8 bits, bit mais significativo primeiro, `CS` por GPIO (`SSM` e `SSI` em 1) e periférico ligado. O SPI1 recebe 84 MHz e o sensor aceita até 10 MHz: use o clock mais rápido permitido.",
            register: {
              name: "SPI1->CR1",
              bits: 16,
              initial: 0,
              fields: [
                {
                  name: "DFF",
                  high: 11,
                  low: 11,
                  values: { "0": "quadro de 8 bits", "1": "quadro de 16 bits" },
                  text: "Tamanho de cada quadro.",
                },
                {
                  name: "SSM",
                  high: 9,
                  low: 9,
                  values: { "0": "pino NSS decide", "1": "bit SSI decide" },
                  text: "Quem diz se este chip está selecionado.",
                },
                {
                  name: "SSI",
                  high: 8,
                  low: 8,
                  values: {
                    "0": "NSS em 0: sai do modo controlador",
                    "1": "NSS em 1: segue controlador",
                  },
                  text: "Nível interno do NSS. Só vale com SSM em 1.",
                },
                {
                  name: "LSBFIRST",
                  high: 7,
                  low: 7,
                  values: {
                    "0": "mais significativo primeiro",
                    "1": "menos significativo primeiro",
                  },
                  text: "Ordem dos bits no fio.",
                },
                {
                  name: "SPE",
                  high: 6,
                  low: 6,
                  values: { "0": "desligado", "1": "ligado" },
                  text: "Liga o periférico.",
                },
                {
                  name: "BR",
                  high: 5,
                  low: 3,
                  values: {
                    "0b000": "dividido por 2",
                    "0b001": "dividido por 4",
                    "0b010": "dividido por 8",
                    "0b011": "dividido por 16",
                    "0b100": "dividido por 32",
                    "0b101": "dividido por 64",
                    "0b110": "dividido por 128",
                    "0b111": "dividido por 256",
                  },
                  text: "Divisor do clock que o SPI1 recebe.",
                },
                {
                  name: "MSTR",
                  high: 2,
                  low: 2,
                  values: { "0": "alvo", "1": "controlador" },
                  text: "Quem gera o clock.",
                },
                {
                  name: "CPOL",
                  high: 1,
                  low: 1,
                  values: { "0": "parado em 0", "1": "parado em 1" },
                  text: "Nível do clock em repouso.",
                },
                {
                  name: "CPHA",
                  high: 0,
                  low: 0,
                  values: { "0": "lê na primeira borda", "1": "lê na segunda borda" },
                  text: "Em qual borda o dado é lido.",
                },
              ],
            },
            target: 0x035f,
            hints: [
              "Modo 3 é `CPOL` 1 e `CPHA` 1. Depois escolha o divisor: 84 MHz dividido por quanto fica em até 10 MHz?",
              "Dividido por 8 dá 10,5 MHz, acima do limite. O próximo divisor serve.",
              "Bits em 1: 0, 1, 2, 3, 4, 6, 8 e 9.",
            ],
            explain:
              "Dividido por 16 o clock fica em 5,25 MHz. Dividido por 8 daria 10,5 MHz, só 5% acima do limite: pode funcionar na sua mesa e falhar em outra peça ou em outra temperatura. No chip real, grave a configuração primeiro e ligue `SPE` por último, porque alguns campos só aceitam mudança com o periférico desligado.",
          },
        },
      ],
    },
    {
      id: "quando-nada-responde",
      title: "Quando nada responde",
      covers: [
        "protocolos-de-comunicacao-embarcada--debug-de-barramento",
        "protocolos-de-comunicacao-embarcada--robustez-do-driver",
      ],
      blocks: [
        {
          k: "texto",
          text: "Ligue o analisador antes de mudar o código. O analisador só guarda o nível em instantes fixos: amostre a pelo menos 4 vezes a taxa de bits, de preferência 10. Para I2C a 400 kHz isso é 4 milhões de amostras por segundo. Com menos, pulsos somem e a captura mostra um defeito que não existe. Depois compare o que você vê com esta tabela.",
        },
        {
          k: "tabela",
          caption: "Sintoma na captura e primeira suspeita",
          head: ["O que aparece", "Suspeite de", "Como confirmar"],
          rows: [
            [
              "NACK logo após o endereço",
              "Endereço errado ou sensor sem alimentação",
              "Compare os 7 bits do fio com o datasheet",
            ],
            [
              "SDA presa em 0 sem ninguém falar",
              "Alvo travado no meio de um byte",
              "Dê até 9 pulsos em SCL e veja se solta",
            ],
            [
              "SPI devolve só 0xFF ou só 0x00",
              "CS, alimentação ou MISO solto",
              "Leia o registrador de identificação",
            ],
            [
              "Bytes do SPI deslocados de um bit",
              "CPHA trocado",
              "Veja em que borda os dados mudam",
            ],
            ["UART com lixo constante", "Baud rate errado", "Meça o pulso mais curto"],
          ],
        },
        {
          k: "comparacao",
          left: {
            title: "Endereço como está no datasheet",
            verdict: "evite",
            text: "A HAL do STM32 espera o byte já deslocado. Passar os 7 bits puros põe outro endereço no fio, e o sensor certo fica calado.",
            code: {
              lang: "c",
              code: "HAL_I2C_IsDeviceReady(&hi2c1, 0x76, 3, 10);",
            },
          },
          right: {
            title: "Endereço deslocado uma casa",
            verdict: "prefira",
            text: "O bit 0 fica livre para a direção. Outras bibliotecas, como a Wire do Arduino, pedem os 7 bits sem deslocar: leia a documentação da função.",
            code: {
              lang: "c",
              code: "HAL_I2C_IsDeviceReady(&hi2c1, 0x76 << 1, 3, 10);",
            },
          },
        },
        {
          k: "texto",
          text: "Achar o defeito na bancada resolve hoje. Em campo, o cabo vai soltar com o equipamento ligado, e o driver precisa continuar de pé. Isso começa por nunca esperar para sempre.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Espera com prazo e contador de erro",
          code: `volatile uint32_t erros_i2c;

/* 1 se a flag subiu; 0 se veio NACK ou passaram 5 ms. */
static int espera(uint32_t flag) {
    uint32_t inicio = millis();
    while (!(I2C1->SR1 & flag)) {
        if (I2C1->SR1 & I2C_SR1_AF) return 0;
        if (millis() - inicio > 5u) return 0;
    }
    return 1;
}

static int desiste(void) {
    I2C1->SR1 &= ~I2C_SR1_AF;
    I2C1->CR1 |= I2C_CR1_STOP;
    erros_i2c++;
    return -1;
}`,
          notes: [
            { from: 7, text: "`AF` é o NACK. Sair aqui evita gastar o prazo inteiro." },
            {
              from: 8,
              text: "Subtrair os instantes continua certo quando o contador de milissegundos dá a volta.",
            },
            { from: 15, text: "Sem o STOP, o barramento fica ocupado para a próxima tentativa." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "espera-sem-prazo",
            title: "O firmware que congela com o cabo solto",
            level: "pratica",
            prompt:
              "Esta função grava um registrador do BME280 usando `espera` e `desiste`. Se o sensor for desconectado, o equipamento inteiro pode congelar. Marque todas as linhas em que a CPU pode ficar presa para sempre.",
            lang: "c",
            code: `int bme_grava(uint8_t reg, uint8_t valor) {
    I2C1->CR1 |= I2C_CR1_START;
    if (!espera(I2C_SR1_SB)) return desiste();
    I2C1->DR = 0x76 << 1;
    while (!(I2C1->SR1 & I2C_SR1_ADDR)) { }
    (void)I2C1->SR2;
    I2C1->DR = reg;
    if (!espera(I2C_SR1_TXE)) return desiste();
    I2C1->DR = valor;
    while (!(I2C1->SR1 & I2C_SR1_BTF)) { }
    I2C1->CR1 |= I2C_CR1_STOP;
    return 0;
}`,
            lines: [5, 10],
            hints: [
              "Procure laços cuja única saída é o sensor responder.",
              "`espera` tem prazo. Quais esperas não passam por ela?",
            ],
            explain:
              "Sem sensor, `ADDR` nunca sobe e a linha 5 gira para sempre. A linha 10 trava se o cabo soltar no meio do byte, defeito mais raro e mais difícil de reproduzir. As duas viram `if (!espera(...)) return desiste();`. Um watchdog reiniciaria o equipamento, mas ele congelaria de novo na próxima leitura.",
          },
        },
        {
          k: "lista",
          items: [
            "No boot, leia a identificação (`0x60` no BME280) e registre no log se vier outra coisa. Isso separa fio solto de conta errada.",
            "Barramento travado com `SDA` em 0: um reset no meio de uma leitura deixa o alvo esperando clock. Passe os pinos para GPIO, dê até 9 pulsos em `SCL`, gere um STOP e reinicie o periférico.",
            "Quando o sensor oferece CRC, confira. O I2C confirma que alguém recebeu o byte, sem garantir que ele chegou certo.",
            "Exponha os contadores de erro. Um conector que começa a falhar uma vez por hora está avisando que vai parar de vez.",
          ],
        },
      ],
    },
    {
      id: "cabo-longo",
      title: "Quando o fio sai da placa",
      covers: ["protocolos-de-comunicacao-embarcada--rs485-modbus-e-can"],
      blocks: [
        {
          k: "texto",
          text: "UART, I2C e SPI foram feitos para centímetros. Em um cabo longo, o GND de uma ponta não está na mesma tensão da outra, e motores somam ruído. A saída é a transmissão diferencial: dois fios trançados levam sinais opostos, e o receptor olha só a diferença. O ruído entra igual nos dois e some na subtração.",
        },
        {
          k: "texto",
          text: "O RS-485 é só essa parte elétrica: um par, vários dispositivos, um transmitindo por vez, com resistor de terminação nas duas pontas. Os bytes continuam vindo de uma UART. O que eles significam é outra camada, e na indústria costuma ser o Modbus RTU: endereço de 1 a 247, código de função, dados e CRC de 16 bits. O fim da mensagem é um silêncio de 3,5 caracteres.",
        },
        {
          k: "texto",
          text: "O CAN nasceu no carro e resolve a disputa pelo fio no próprio protocolo. Cada mensagem começa com um identificador, e quem transmite escuta a linha enquanto fala. O 0 vence o 1, como no I2C: quem mandou 1 e leu 0 perdeu, cala e tenta depois, sem estragar a mensagem do outro. O CAN FD usa a mesma disputa, leva até 64 bytes por quadro em vez de 8 e acelera a parte dos dados.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "sensor-a-300-metros",
            title: "Sensor do outro lado da fábrica",
            level: "aquecimento",
            prompt:
              "Um medidor de vazão fica a 300 m do painel, e o cabo passa ao lado da alimentação de motores. Uma leitura por segundo basta. Qual ligação você propõe?",
            options: [
              {
                text: "RS-485 com Modbus RTU a 9600 bit/s",
                correct: true,
                feedback:
                  "O par diferencial cancela o ruído dos motores, 300 m cabem com folga nessa velocidade, e o CRC pega o que escapar. Use par trançado e terminação nas duas pontas.",
              },
              {
                text: "I2C a 100 kHz com pull-up mais forte",
                correct: false,
                feedback:
                  "O cabo soma dezenas de pF por metro, e a norma permite 400 pF no barramento inteiro. Em 300 m você passa disso muitas vezes, e resistor nenhum resolve.",
              },
              {
                text: "UART de 3,3 V direto do microcontrolador, a 9600 bit/s",
                correct: false,
                feedback:
                  "A velocidade baixa ajuda no tempo de bit, mas a leitura depende do GND das duas pontas estar igual. Ao lado de motores ele não está.",
              },
              {
                text: "CAN a 1 Mbit/s, porque também é diferencial",
                correct: false,
                feedback:
                  "A parte elétrica serve, a velocidade não. Na disputa do CAN o bit precisa ir até a outra ponta e voltar dentro do próprio tempo, o que a 1 Mbit/s limita o cabo a algumas dezenas de metros.",
              },
            ],
            hints: [
              "Compare o que cada opção usa como referência: o GND ou a diferença entre dois fios.",
              "Entre as diferenciais, veja a velocidade e lembre que a distância é de 300 m.",
            ],
            explain:
              "Distância e ruído pedem par diferencial, e uma leitura por segundo não pede velocidade. O tópico de barramentos industriais aprofunda terminação, polarização do par e a montagem do quadro Modbus.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "sinal",
    id: "sensor-que-nao-responde",
    title: "Por que o BME280 não responde?",
    level: "desafio",
    prompt:
      "O sensor está no endereço `0x76`, alimentado e com os pull-ups certos. O firmware chama `HAL_I2C_Mem_Read(&hi2c1, 0x76, 0xD0, I2C_MEMADD_SIZE_8BIT, &id, 1, 10)` em um STM32 e recebe `HAL_ERROR`. Esta é a captura. Leia o que saiu no fio, compare com o que devia ter saído e diga o argumento que conserta a chamada.",
    signal: { bus: "i2c", address: 0x3b, read: false, bytes: [0xd0], nackAt: 0 },
    asks: [
      {
        label: "Frequência do SCL, em kHz",
        accept: ["100", "100 kHz", "100000 Hz", "0,1 MHz"],
      },
      { label: "Endereço de 7 bits que saiu no fio", accept: ["0x3B"] },
      { label: "O nono bit é ACK ou NACK?", accept: ["NACK", "nak"] },
      {
        label: "Segundo argumento correto da função",
        accept: ["0xEC", "0x76 << 1", "(0x76 << 1)", "0x76u << 1", "0xED"],
      },
    ],
    hints: [
      "Meça um período do `SCL` de subida a subida. Depois leia sete bits de `SDA` a partir do START.",
      "O endereço do fio não é o do sensor. Compare os dois em binário: 011 1011 e 111 0110.",
      "O byte inteiro no fio é `0x76`: a função mandou o seu argumento sem deslocar. Desloque `0x76` uma casa para a esquerda.",
    ],
    explain:
      "A função põe o argumento no fio como byte inteiro. Com `0x76`, os sete bits de cima viram `0x3B`, um endereço em que não há ninguém, e o NACK é a resposta honesta. Com `0x76 << 1`, que é `0xEC`, o sensor responde. O bit 0 a HAL ajusta sozinha conforme a direção. Você achou isso em uma captura, sem trocar sensor, biblioteca ou fio.",
  },
  recap: [
    "Na UART o bit 0 sai primeiro, e o pulso mais curto revela a velocidade.",
    "O erro de baud dos dois lados se soma: mire em 2% de cada um.",
    "No I2C o endereço tem 7 bits; no fio ele ocupa a parte de cima do byte, e o bit 0 é a direção.",
    "O pull-up tem teto pelo tempo de subida e piso pela corrente de quem puxa a linha.",
    "No SPI, o nível do clock parado dá o CPOL, e a leitura fica na borda oposta à que muda o dado.",
    "No driver, cada espera tem prazo e cada erro vira contador.",
  ],
};
