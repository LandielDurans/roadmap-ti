import type { Lesson } from "@/domain/lesson";

// Conferido em: Modbus over Serial Line V1.02 e Modbus Application Protocol V1.1b3 (modbus.org), TI SLLA272D
// (RS-485), CAN Specification 2.0 na edição da Freescale/NXP, TI SLOA101B, CAN in Automation (CAN FD, CAN XL e
// CANopen) e documentação do kernel Linux (SocketCAN e J1939).
export const lesson: Lesson = {
  topicId: "barramentos-industriais-e-automotivos",
  opening:
    "Doze medidores de energia num galpão, um cabo de 200 m, e um deles às vezes não responde. O técnico faz o que todo mundo faria: baixa a velocidade de 38400 para 9600, para dar folga ao cabo. Agora nenhum responde. Que defeito piora quando se anda mais devagar?",
  goal: "No fim você monta e confere um quadro Modbus com CRC, calcula se a linha parada tem um nível definido, prevê quem vence uma disputa no CAN e lê na captura por que um equipamento recusou o seu pedido.",
  chapters: [
    {
      id: "devolver-a-linha",
      title: "A hora de devolver a linha",
      covers: ["barramentos-industriais-e-automotivos--rs485-camada-fisica"],
      blocks: [
        {
          k: "texto",
          text: "O RS-485 leva um bit na diferença entre dois fios trançados. O receptor entende diferenças a partir de 200 mV e tolera que as duas pontas tenham GND diferente, com os fios entre -7 e +12 V. No arranjo mais comum, de dois fios, todos dividem o mesmo par e só um fala por vez: é half-duplex. Com quatro fios há um par para cada sentido.",
        },
        {
          k: "texto",
          text: "Cada transceptor tem dois pinos de controle. `DE` liga o transmissor, `/RE` liga o receptor, e quase sempre os dois são ligados juntos em um GPIO. Suba antes de falar, desça quando terminar. O problema mora na palavra terminar.",
        },
        {
          k: "texto",
          text: "A UART tem duas gavetas: o registrador em que você escreve e o deslocador que põe os bits no fio. `TXE` avisa que a primeira esvaziou. `TC` avisa que o último stop bit saiu. O firmware do galpão escrevia o último byte, esperava 1 ms fixo e soltava a linha. Em 38400, os dois últimos caracteres levam 0,57 ms, e cabia. Em 9600 levam 2,3 ms. O fim de cada pergunta era cortado, e medidor nenhum responde a pergunta cortada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "falar-e-calar",
            title: "Falar, calar e ouvir",
            level: "pratica",
            prompt:
              "Ordene o que o firmware faz para mandar uma pergunta em um RS-485 de dois fios e receber a resposta, em qualquer velocidade.",
            items: [
              "Esperar a linha ficar em silêncio",
              "Pôr `DE` e `/RE` em 1",
              "Escrever os bytes, um a cada vez que `TXE` sobe",
              "Esperar `TC` subir",
              "Pôr `DE` e `/RE` em 0",
              "Guardar os bytes da resposta até um novo silêncio",
            ],
            hints: [
              "O transmissor precisa estar ligado antes do primeiro start bit e até depois do último stop bit.",
              "Qual das duas flags fala do fio, e não do registrador?",
            ],
            explain:
              "Com `TC` a espera se ajusta sozinha à velocidade. Muitas UARTs fazem isso em hardware, com um pino que acompanha a transmissão. Soltar tarde também dá defeito: o medidor começa a responder com o seu transmissor ainda ligado, e os dois disputam o fio.",
          },
        },
        {
          k: "texto",
          text: "O cabo é uma linha só, que passa de equipamento em equipamento, com ramais bem curtos. Em estrela, cada ponta devolve um eco. E a norma conta carga: um transmissor aguenta 32 cargas unitárias. Transceptores de 1/8 de carga levam isso a 256 aparelhos.",
        },
      ],
    },
    {
      id: "linha-que-ninguem-dirige",
      title: "A linha que ninguém dirige",
      covers: ["barramentos-industriais-e-automotivos--terminacao-e-polarizacao"],
      blocks: [
        {
          k: "texto",
          text: "No fim do cabo o sinal reflete, como onda em parede de piscina. Um resistor de 120 Ω, igual à impedância do par, absorve. São dois, um em cada extremidade, e nenhum no meio.",
        },
        {
          k: "texto",
          text: "A terminação traz um efeito colateral. Quando todos soltam a linha, ela puxa os dois fios para a mesma tensão, e diferença zero não é 0 nem 1. O receptor pode ver um start bit que ninguém mandou. A polarização resolve: um resistor puxa um fio para a alimentação e outro puxa o par para o GND, em um lugar só do barramento. O guia do Modbus serial pede de 450 a 650 Ω para 5 V. Vários transceptores atuais já entendem 0 V como repouso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "polarizacao-fraca",
            title: "A polarização que não polariza",
            level: "pratica",
            prompt:
              "Alguém polarizou o par com um resistor de 1 kΩ para 3,3 V e outro de 1 kΩ para o GND. O cabo tem as duas terminações de 120 Ω. Com todos calados, quantos milivolts sobram entre os fios? Ignore a entrada dos receptores.",
            answer: 96,
            tolerance: 1,
            unit: "mV",
            hints: [
              "As duas terminações estão em paralelo, entre os dois fios.",
              "É um divisor de três resistores em série: 1000, 60 e 1000.",
            ],
            explain:
              "3,3 V × 60 / 2060 dão 96 mV, menos da metade dos 200 mV que o receptor exige. O resistor está lá, a foto da placa fica bonita, e a linha continua indefinida. Com 5 V e dois de 523 Ω, o exemplo da TI, sobram 271 mV.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "A e B trocados",
          text: "O guia do Modbus chama de B o fio que fica mais positivo no repouso. Muitos fabricantes de chip chamam esse mesmo fio de A. Se nada responde e a configuração está certa, inverta os dois fios de um equipamento: é teste de meio minuto. Leve também o fio de referência comum. Entre prédios ou com máquinas grandes, use transceptor isolado.",
        },
      ],
    },
    {
      id: "quadro-modbus",
      title: "Oito bytes e um CRC",
      covers: ["barramentos-industriais-e-automotivos--modbus-rtu"],
      blocks: [
        {
          k: "texto",
          text: "No Modbus um cliente pergunta e um servidor responde. Ninguém mais fala. No formato RTU não há byte de começo nem de fim: o que separa os quadros é um silêncio de 3,5 caracteres. A 9600, com 11 bits por caractere, são 4 ms. Acima de 19200, o guia recomenda 1,75 ms fixos.",
        },
        {
          k: "texto",
          text: "Os 11 bits também são regra: start, 8 de dados, paridade par e stop. Sem paridade, o guia pede dois stop bits, para manter a conta. Muito equipamento ignora isso e usa `8N1`. Se um medidor novo não responde nunca, confira esses três itens antes de abrir o osciloscópio: velocidade, paridade e endereço repetido.",
        },
        {
          k: "tabela",
          caption: "Ler 10 registradores, a partir do 0, do equipamento 1",
          head: ["Bytes", "Campo", "Ordem"],
          rows: [
            ["`01`", "Endereço do servidor, de 1 a 247", "Um byte só"],
            ["`03`", "Função: ler registradores de retenção", "Um byte só"],
            ["`00 00`", "Primeiro registrador", "Byte alto primeiro"],
            ["`00 0A`", "Quantidade, até 125", "Byte alto primeiro"],
            ["`C5 CD`", "CRC de tudo que veio antes", "Byte baixo primeiro"],
          ],
        },
        {
          k: "texto",
          text: "A função `0x04` lê registradores de entrada, só de leitura. A `0x06` grava um registrador e a `0x10`, vários. Se o servidor recusa, ele devolve a função com o bit 7 ligado, `0x83` no lugar de `0x03`, e um byte com o motivo: 1, função que ele não tem; 2, registrador que não existe; 3, valor inválido no pedido; 4, falha interna.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "crc-do-modbus",
            title: "Um quadro que o medidor aceita",
            level: "pratica",
            prompt:
              "Escreva as três funções.\n- `crc16(d, n)`: começa em `0xFFFF`. Para cada byte, faz XOR com o CRC e repete 8 vezes: se o bit 0 é 1, desloca à direita e faz XOR com `0xA001`; senão, só desloca.\n- `pede(q, servidor, primeiro, quantos)`: monta em `q` a pergunta da função `0x03` com os 8 bytes da tabela. Devolve 8. Se `quantos` não estiver entre 1 e 125, devolve 0 e não escreve nada.\n- `quadro_ok(q, n)`: `true` se `n` é 4 ou mais e os dois últimos bytes são o CRC dos anteriores.",
            setup: `#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <string.h>
static uint8_t t_q[8];
`,
            starter: `/* stdbool.h, stddef.h e stdint.h já estão incluídos. */

uint16_t crc16(const uint8_t *d, size_t n) {
    uint16_t soma = 0;
    for (size_t i = 0; i < n; i++) {
        soma += d[i];          // isto é uma soma, e não um CRC
    }
    return soma;
}

size_t pede(uint8_t *q, uint8_t servidor, uint16_t primeiro, uint16_t quantos) {
    q[0] = servidor;
    q[1] = 0x03;
    // Faltam o primeiro registrador, a quantidade e o CRC.
    return 8;
}

bool quadro_ok(const uint8_t *q, size_t n) {
    return true;
}
`,
            solution: `uint16_t crc16(const uint8_t *d, size_t n) {
    uint16_t crc = 0xFFFF;
    for (size_t i = 0; i < n; i++) {
        crc ^= d[i];
        for (int b = 0; b < 8; b++) {
            if (crc & 1) {
                crc = (crc >> 1) ^ 0xA001;
            } else {
                crc >>= 1;
            }
        }
    }
    return crc;
}

size_t pede(uint8_t *q, uint8_t servidor, uint16_t primeiro, uint16_t quantos) {
    if (quantos < 1 || quantos > 125) {
        return 0;
    }
    q[0] = servidor;
    q[1] = 0x03;
    q[2] = (uint8_t)(primeiro >> 8);
    q[3] = (uint8_t)primeiro;
    q[4] = (uint8_t)(quantos >> 8);
    q[5] = (uint8_t)quantos;
    uint16_t crc = crc16(q, 6);
    q[6] = (uint8_t)crc;
    q[7] = (uint8_t)(crc >> 8);
    return 8;
}

bool quadro_ok(const uint8_t *q, size_t n) {
    if (n < 4) {
        return false;
    }
    uint16_t crc = crc16(q, n - 2);
    return q[n - 2] == (uint8_t)crc && q[n - 1] == (uint8_t)(crc >> 8);
}
`,
            tests: [
              {
                name: "CRC de 01 03 00 00 00 0A",
                expr: "crc16((uint8_t[]){1, 3, 0, 0, 0, 10}, 6) == 0xCDC5",
                expect: "1",
                hint: "O XOR do byte vem antes dos 8 deslocamentos, e o teste do bit 0 vem antes de deslocar.",
              },
              {
                name: 'CRC de "123456789", o texto de conferência dos catálogos de CRC',
                expr: 'crc16((const uint8_t *)"123456789", 9) == 0x4B37',
                expect: "1",
              },
              {
                name: "pede 3 registradores a partir do 107, ao servidor 17",
                expr: "pede(t_q, 17, 107, 3) == 8 && memcmp(t_q, (uint8_t[]){0x11, 0x03, 0x00, 0x6B, 0x00, 0x03, 0x76, 0x87}, 8) == 0",
                expect: "1",
                hint: "Registrador e quantidade vão com o byte alto primeiro; o CRC, com o baixo.",
              },
              {
                name: "registrador acima de 255 usa os dois bytes",
                expr: "({ pede(t_q, 1, 0x1234, 125); t_q[2] * 65536 + t_q[3] * 256 + t_q[5]; })",
                expect: "1193085",
                hint: "`0x1234` ocupa `0x12` e depois `0x34`.",
              },
              {
                name: "recusa 0 e 126 registradores sem escrever",
                expr: "({ memset(t_q, 0xEE, 8); size_t n = pede(t_q, 1, 0, 0) + pede(t_q, 1, 0, 126); n == 0 && t_q[0] == 0xEE && t_q[7] == 0xEE; })",
                expect: "1",
              },
              {
                name: "aceita um quadro bom",
                expr: "quadro_ok((uint8_t[]){0x11, 0x83, 0x02, 0xC1, 0x34}, 5) && quadro_ok((uint8_t[]){0x01, 0x03, 0x40, 0x21}, 4)",
                expect: "1",
              },
              {
                name: "recusa um bit trocado, CRC invertido e quadro curto",
                expr: "quadro_ok((uint8_t[]){0x11, 0x83, 0x03, 0xC1, 0x34}, 5) + quadro_ok((uint8_t[]){0x11, 0x83, 0x02, 0x34, 0xC1}, 5) + quadro_ok((uint8_t[]){0x11, 0x83, 0x02, 0xC1, 0x35}, 5) + quadro_ok((uint8_t[]){0xFF, 0xFF}, 2) + quadro_ok((uint8_t[]){0x7E, 0x80, 0x90}, 0)",
                expect: "0",
                hint: "Os dois bytes do CRC precisam bater. E `n - 2` com `n` de 0 vira um número enorme.",
              },
            ],
            hints: [
              "Dois laços: o de fora anda pelos bytes, o de dentro repete 8 vezes.",
              "Para separar um valor de 16 bits: `(uint8_t)(v >> 8)` é o alto e `(uint8_t)v` é o baixo.",
              "Em `quadro_ok`, calcule o CRC de `n - 2` bytes e compare os dois bytes finais, baixo primeiro.",
            ],
            explain:
              "`0xA001` é o polinômio `0x8005` da norma, escrito de trás para a frente, porque os bits saem do menos significativo. A ordem trocada só no CRC é a pegadinha mais comum do Modbus: tudo no quadro é alto primeiro, menos ele. Recalcular o CRC sobre o quadro inteiro, com os dois bytes finais, dá 0, e muita gente confere assim.",
          },
        },
      ],
    },
    {
      id: "mapa-de-registradores",
      title: "O manual do medidor",
      covers: ["barramentos-industriais-e-automotivos--modbus-tcp-e-mapa-de-registradores"],
      blocks: [
        {
          k: "texto",
          text: "O protocolo entrega registradores de 16 bits e não sabe o que eles são. Quem sabe é o mapa, uma tabela no manual do equipamento. Três coisas ali enganam quase todo mundo. A numeração: o registrador que o manual chama de 40101 costuma ir no fio como 100. A escala: 2305 pode ser 230,5 V. E o valor de 32 bits, partido em dois registradores, que cada fabricante manda em uma ordem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "energia-em-dois-registradores",
            title: "Quanta energia passou?",
            level: "pratica",
            prompt:
              "O manual diz: energia ativa em 40101 e 40102, 32 bits sem sinal, palavra baixa primeiro, em centésimos de kWh. A resposta foi `11 03 04 D4 C0 00 01 13 FE`. Quantos kWh o medidor contou?",
            answer: 1200,
            tolerance: 0,
            unit: "kWh",
            hints: [
              "Depois do endereço e da função vem a quantidade de bytes de dados, 4. Os dados são `D4 C0` e `00 01`.",
              "Palavra baixa primeiro: o número é `0x0001D4C0`.",
              "`0x1D4C0` vale 120 000, em centésimos.",
            ],
            explain:
              "Na outra ordem daria mais de 35 milhões de kWh, um absurdo fácil de notar. Perigoso é o valor pequeno, com a palavra alta em zero e a ordem errada passando no teste. Confira o mapa com um número que você lê no visor do equipamento.",
          },
        },
        {
          k: "texto",
          text: "O Modbus TCP leva o mesmo pedido pela rede, na porta 502. Sai o CRC, porque o TCP já confere, e entra um cabeçalho de 7 bytes, o MBAP: número da transação, protocolo, tamanho e unidade. O número da transação casa a resposta com a pergunta. Na forma comum, nem ele nem o RTU pedem senha. Quem alcança a porta comanda o equipamento, então a rede dele fica separada.",
        },
      ],
    },
    {
      id: "quem-fala-primeiro",
      title: "Dois falam juntos e um ganha",
      covers: ["barramentos-industriais-e-automotivos--can-fisico-e-arbitragem"],
      blocks: [
        {
          k: "texto",
          text: "No Modbus o freio esperaria a vez de ser perguntado. No CAN qualquer nó fala quando a linha está livre. Os fios são `CANH` e `CANL`: no bit recessivo, 1, os dois ficam perto de 2,5 V; no dominante, 0, um sobe e o outro desce. Se um nó manda 0 e outro manda 1, a linha mostra 0.",
        },
        {
          k: "texto",
          text: "Cada mensagem começa pelo identificador, do bit mais significativo para o menos. Quem mandou 1 e leu 0 descobre que perdeu, cala e tenta depois. A mensagem do vencedor passa inteira, sem atraso. O menor número ganha sempre, e por isso o identificador é a prioridade. São 11 bits no formato padrão e 29 no estendido. No chip, o controlador cuida disso tudo; o transceptor só traduz níveis, e você precisa dos dois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "disputa-no-can",
            title: "Em que bit cada um desistiu?",
            level: "pratica",
            prompt:
              "Escreva `disputa(ids)`, que simula a arbitragem entre identificadores de 11 bits, todos diferentes, que começaram juntos. Devolva `(vencedor, saidas)`.\n- `vencedor` é o identificador que chegou ao fim.\n- `saidas` é um dicionário: para cada perdedor, em qual bit ele desistiu, contando de 1, o mais significativo, a 11.\n- A cada bit a linha vale 0 se algum nó ainda na disputa manda 0. Quem manda 1 e lê 0 sai na hora e não influencia os bits seguintes.",
            starter: `def disputa(ids):
    # Acerta o vencedor e não conta a história.
    return min(ids), {}
`,
            solution: `def disputa(ids):
    ativos = list(ids)
    saidas = {}
    for posicao in range(1, 12):
        desloca = 11 - posicao
        linha = min((i >> desloca) & 1 for i in ativos)
        for i in list(ativos):
            if (i >> desloca) & 1 != linha:
                saidas[i] = posicao
                ativos.remove(i)
    return ativos[0], saidas
`,
            tests: [
              {
                name: "0x120 contra 0x0F0",
                expr: "(lambda v, s: (v, dict(s)))(*disputa([0x120, 0x0F0]))",
                expect: "(240, {288: 3})",
                hint: "Em binário: 001 0010 0000 e 000 1111 0000. Diferem no terceiro bit.",
              },
              {
                name: "diferença só no último bit",
                expr: "(lambda v, s: (v, dict(s)))(*disputa([0x100, 0x101]))",
                expect: "(256, {257: 11})",
              },
              {
                name: "quem saiu não influencia mais",
                expr: "(lambda v, s: (v, sorted(s.items())))(*disputa([0b10000000000, 0b01110000000, 0b01101111111]))",
                expect: "(895, [(896, 4), (1024, 1)])",
                hint: "O primeiro nó tem zeros em quase tudo e sai no bit 1. Dali em diante os zeros dele não contam.",
              },
              {
                name: "quatro nós, e dois desistem no mesmo bit",
                expr: "(lambda v, s: (v, sorted(s.items())))(*disputa([0x7FF, 0x400, 0x3FF, 0x000]))",
                expect: "(0, [(1023, 2), (1024, 1), (2047, 1)])",
              },
              {
                name: "um nó sozinho",
                expr: "(lambda v, s: (v, dict(s)))(*disputa([0x123]))",
                expect: "(291, {})",
              },
              {
                name: "não altera a lista de quem chamou",
                expr: "(lambda l: (disputa(l), l)[1])([3, 1, 2])",
                expect: "[3, 1, 2]",
                hint: "Trabalhe em uma cópia.",
              },
            ],
            hints: [
              "Um laço de 11 voltas. Em cada uma, junte os bits de quem ainda está na disputa e veja o que a linha mostra.",
              "O bit da posição `p` é `(i >> (11 - p)) & 1`. A linha é o menor dos bits.",
              "Percorra uma cópia da lista enquanto remove quem mandou 1 e leu 0.",
            ],
            explain:
              "Ninguém coordenou nada, e só um sobrou. O preço é o comprimento: o bit precisa ir até a outra ponta e voltar dentro do próprio tempo, e a 1 Mbit/s isso dá cerca de 40 m de cabo. E um identificador baixo que fala sem parar cala todos os outros, então prioridade alta pede mensagem curta e rara.",
          },
        },
      ],
    },
    {
      id: "o-bit-que-ninguem-escreveu",
      title: "O bit que ninguém escreveu",
      covers: ["barramentos-industriais-e-automotivos--can-quadros-e-erros"],
      blocks: [
        {
          k: "tabela",
          caption: "O quadro CAN clássico, na ordem do fio",
          head: ["Campo", "Para que serve"],
          rows: [
            ["SOF", "Um bit dominante: comecei"],
            ["Identificador e controle", "Prioridade, tipo do quadro e DLC, o tamanho dos dados"],
            ["Dados", "De 0 a 8 bytes"],
            ["CRC", "15 bits"],
            ["ACK", "Quem recebeu bem escreve 0 por cima do 1 do transmissor"],
            ["EOF", "Sete bits recessivos"],
          ],
        },
        {
          k: "texto",
          text: "Não há fio de clock: cada nó se acerta pelas bordas. Uma sequência longa de bits iguais ficaria sem borda nenhuma, então o transmissor enfia um bit contrário depois de cinco iguais, e o receptor o joga fora. O bit enfiado também conta para a próxima sequência. Seis iguais seguidos no meio do quadro são erro, e é assim que um nó avisa os outros: quebra a regra de propósito.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "bits-enfiados",
            title: "O que sai no fio",
            level: "pratica",
            prompt:
              "A função aplica o bit stuffing do CAN. Escreva as duas linhas que o programa imprime.",
            lang: "python",
            code: `def recheia(bits):
    saida, anterior, iguais = "", "", 0
    for b in bits:
        iguais = iguais + 1 if b == anterior else 1
        saida += b
        anterior = b
        if iguais == 5:
            anterior = "1" if b == "0" else "0"
            saida += anterior
            iguais = 1
    return saida


print(recheia("110000001"))
print(recheia("000001111"))`,
            accept: ["1100000101\n00000111110"],
            hints: [
              "Conte só até cinco iguais e escreva o contrário. Na primeira linha há seis zeros seguidos.",
              "Na segunda, o 1 enfiado depois dos zeros já é o primeiro de uma nova sequência de uns.",
            ],
            explain:
              "Na segunda linha entraram dois bits, e o segundo só existe por causa do primeiro. Por isso a duração de um quadro CAN depende do conteúdo: ao calcular a ocupação do barramento, use o pior caso.",
          },
        },
        {
          k: "texto",
          text: "Cada nó mantém dois contadores de erro. Um erro ao transmitir soma 8 no `TEC`, e um quadro entregue tira 1. A partir de 128 em qualquer um dos dois, o nó vira error-passive e para de derrubar os quadros dos outros. Com o `TEC` em 256 ele entra em bus-off e sai da conversa. O nó doente se cala, e o barramento continua.",
        },
        {
          k: "pense",
          question:
            "Você liga um nó CAN sozinho na bancada e manda uma mensagem. O controlador repete para sempre, e o contador para em 128. O que há de errado com o firmware?",
          answer:
            "Nada. Sem outro nó, ninguém escreve o ACK, e o transmissor entende como erro. A norma prevê o caso: a falta de ACK leva a error-passive e não a bus-off. Ligue um segundo nó ou use o modo de teste interno do controlador.",
        },
      ],
    },
    {
      id: "vinte-fatias-de-um-bit",
      title: "Vinte fatias de um bit",
      covers: ["barramentos-industriais-e-automotivos--can-fd-e-temporizacao"],
      blocks: [
        {
          k: "texto",
          text: "O controlador divide cada bit em fatias iguais, os time quanta. A primeira, o segmento de sincronismo, é onde a borda deveria cair. Depois vêm dois segmentos, e a leitura acontece entre eles: esse é o ponto de amostragem. Se a borda chega fora da hora, o nó estica ou encolhe o bit em até `SJW` fatias.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "fatias-do-bit",
            title: "500 kbit/s com amostragem em 80%",
            level: "pratica",
            prompt:
              "O controlador recebe clock de 80 MHz, e você escolheu divisor 8. Complete a configuração. O segmento de sincronismo tem sempre 1 fatia, e os três somados formam o bit.",
            lang: "c",
            template: `/* 80 MHz / 8 = 10 MHz: cada fatia dura 100 ns            */
/* bit de 500 kbit/s dura {{1}} ns                        */
const int fatias = {{2}};
const int seg1 = {{3}};   /* depois do sincronismo, até a leitura */
const int seg2 = {{4}};   /* da leitura até o fim do bit          */`,
            blanks: [
              { accept: ["2000", "2 000"] },
              { accept: ["20"] },
              { accept: ["15"] },
              { accept: ["4"] },
            ],
            hints: [
              "Um segundo dividido por 500 mil, em nanossegundos. Depois divida pela duração da fatia.",
              "80% do total de fatias vêm antes da leitura, e uma delas é a de sincronismo.",
            ],
            explain:
              "Todos os nós precisam da mesma velocidade e de um ponto de amostragem parecido. Dois nós a 500 kbit/s, um lendo em 60% e outro em 87%, conversam na bancada e erram no cabo longo, onde a borda chega atrasada. Quando o defeito cresce com a distância, compare essa configuração.",
          },
        },
        {
          k: "texto",
          text: "Depois da arbitragem só um nó fala, e o limite do cabo de ida e volta deixa de valer. O CAN FD aproveita: o bit `BRS` troca para uma velocidade maior na fase de dados, e o quadro leva até 64 bytes. São duas configurações de tempo para acertar. Um nó clássico no meio não entende o quadro e o derruba com erro. O CAN XL leva a ideia a 2048 bytes.",
        },
      ],
    },
    {
      id: "o-que-o-numero-quer-dizer",
      title: "O que o identificador quer dizer",
      covers: [
        "barramentos-industriais-e-automotivos--j1939-canopen-panorama",
        "barramentos-industriais-e-automotivos--ferramentas-e-diagnostico",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "Três camadas que se apoiam no CAN",
          head: ["Protocolo", "Onde aparece", "Ideia central"],
          rows: [
            [
              "SAE J1939",
              "Caminhões, tratores, geradores",
              "O id de 29 bits traz prioridade, PGN e origem. O PGN diz qual grupo de dados é; o SPN, qual sinal dentro dele",
            ],
            [
              "CANopen",
              "Máquinas, robôs, elevadores",
              "Um dicionário de objetos. SDO lê e configura, PDO leva dados em tempo real, NMT liga e desliga nós, e o heartbeat diz quem está vivo",
            ],
            [
              "ISO-TP e UDS",
              "Diagnóstico de veículos",
              "O ISO-TP parte mensagens longas em quadros. O UDS define os serviços, como ler falhas",
            ],
          ],
        },
        {
          k: "texto",
          text: "No Linux, o CAN é uma interface de rede, o SocketCAN. A interface `vcan` é virtual: dá para testar dois programas sem nenhum hardware e abrir o tráfego no Wireshark.",
        },
        {
          k: "terminal",
          title: "Um barramento sem fios",
          lines: [
            { cmd: "sudo ip link add dev vcan0 type vcan" },
            { cmd: "sudo ip link set up vcan0" },
            { cmd: "candump vcan0 &" },
            { cmd: "cansend vcan0 120#DEADBEEF" },
            { cmd: "sudo ip link set can0 type can bitrate 500000 sample-point 0.8" },
          ],
        },
        {
          k: "texto",
          text: "A última linha já é para uma interface de verdade. Mas antes do software, o multímetro: com o barramento desligado, meça entre `CANH` e `CANL`. Duas terminações de 120 Ω em paralelo dão 60 Ω.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quarenta-ohms",
            title: "O multímetro marca 40 Ω",
            level: "aquecimento",
            prompt:
              "Depois da instalação de um módulo novo, uma máquina com CAN passou a dar erros. Com tudo desligado, você mede 40 Ω entre `CANH` e `CANL`. Qual é a causa mais provável?",
            options: [
              {
                text: "O módulo novo trouxe um terceiro resistor de terminação",
                correct: true,
                feedback:
                  "Três de 120 Ω em paralelo dão 40. Muitos módulos vêm com a terminação ligada por um jumper: tire o dele.",
              },
              {
                text: "O módulo novo ficou sem a terminação de 120 Ω na ponta",
                correct: false,
                feedback:
                  "Faltando uma, sobraria só a outra, e a medida subiria para 120 Ω. Aqui ela caiu.",
              },
              {
                text: "Os fios `CANH` e `CANL` encostaram dentro do conector",
                correct: false,
                feedback: "Um curto mostraria quase 0 Ω, e a comunicação pararia de vez.",
              },
              {
                text: "O cabo se partiu entre o módulo novo e o resto da máquina",
                correct: false,
                feedback:
                  "Partido, cada pedaço ficaria com uma terminação, e você leria 120 Ω dos dois lados.",
              },
            ],
            hints: [
              "Resistores em paralelo: quanto dão um, dois e três de 120 Ω?",
              "A medida ficou abaixo dos 60 Ω esperados.",
            ],
            explain:
              "Terminação demais carrega os transmissores e diminui a diferença entre os fios, e o erro aparece primeiro no nó mais distante. Uma regra que vale para tudo aqui: escute à vontade, mas não envie quadros em veículo ou máquina de verdade sem autorização e sem saber o que eles movem.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "sinal",
    id: "o-medidor-que-recusa",
    title: "O medidor que recusa",
    level: "desafio",
    prompt:
      "A espera por `TC` foi consertada, e onze medidores voltaram. O de endereço 17 responde, mas o painel mostra erro. O painel pergunta `11 03 00 6B 00 03 76 87`, e esta é a captura da resposta, com paridade par. Meça a velocidade, decodifique os cinco bytes e explique a recusa. Na última pergunta, escreva uma destas palavras: `cabo`, `função`, `registrador` ou `quantidade`.",
    signal: { bus: "uart", baud: 19200, parity: "par", bytes: [0x11, 0x83, 0x02, 0xc1, 0x34] },
    asks: [
      {
        label: "Velocidade, em bit/s",
        accept: [
          "19200",
          "19200 bit/s",
          "19200 bps",
          "19200 baud",
          "19,2 kbit/s",
          "19,2 kbps",
          "19,2 k",
        ],
      },
      { label: "Segundo byte, em hexadecimal", accept: ["0x83"] },
      { label: "Código de função pedido, sem a marca de exceção", accept: ["0x03", "3", "03"] },
      { label: "Código do motivo da recusa", accept: ["0x02", "2", "02"] },
      {
        label: "CRC recebido, como um número de 16 bits em hexadecimal",
        accept: ["0x34C1", "34C1"],
      },
      {
        label: "O que o painel precisa corrigir?",
        accept: ["registrador", "o registrador", "registradores", "os registradores"],
      },
    ],
    hints: [
      "O pulso mais curto é um bit. Ligue a grade na velocidade medida: cada caractere tem 11 bits, com a paridade entre o bit 7 e o stop.",
      "Os bytes são endereço, função, motivo e dois de CRC. Na função, o bit 7 marca a recusa.",
      "No CRC o byte baixo chega primeiro. O motivo 2 está na lista do capítulo do quadro Modbus.",
    ],
    explain:
      "Os bytes são `11 83 02 C1 34`, e o CRC confere, então o cabo está bom: a pergunta chegou inteira e foi entendida. O medidor diz que algum registrador entre 107 e 109 não existe nele. A causa costuma ser um modelo novo com outro mapa, ou a numeração do manual com um a mais. Uma resposta de exceção é boa notícia para quem diagnostica: ela elimina a parte elétrica, a velocidade, a paridade e o endereço de uma vez.",
  },
  recap: [
    "Solte a linha do RS-485 quando `TC` subir. Espera fixa quebra ao mudar a velocidade.",
    "Terminação só nas duas pontas, polarização em um lugar só, com mais de 200 mV sobrando na linha parada.",
    "No Modbus RTU tudo vai com o byte alto primeiro, menos o CRC. Bit 7 ligado na função é recusa.",
    "Confira o mapa de registradores com um valor que você lê no visor: numeração, escala e ordem das palavras.",
    "No CAN o menor identificador vence sem estragar nada, e um nó doente se cala sozinho.",
    "Comece pelo multímetro: 60 Ω entre `CANH` e `CANL`, com tudo desligado.",
  ],
};
