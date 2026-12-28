import type { Lesson } from "@/domain/lesson";

// Conferido em: USB 2.0 Specification (pacote de 2024-09-27 do usb.org), ST AN5225 (USB-C), TinyUSB (usbd.h,
// tusb_types.h e exemplo cdc_msc) e kernel Linux (drivers/usb/core/config.c, hub.c e usbmon.rst).
export const lesson: Lesson = {
  topicId: "usb-essencial",
  opening:
    "O registrador de temperatura já aparecia no PC como porta serial. Você somou uma interface HID, copiou o exemplo, gravou, e nada mudou: a serial funciona e o HID não existe. Seu código manda 100 bytes de descrição, e o Linux leu 75. Ninguém perdeu os outros 25. Quem mandou o PC parar antes?",
  goal: "No fim você lê um descritor USB byte a byte, monta um que não mente sobre o próprio tamanho, escolhe o tipo de transferência certo e descobre, pela mensagem do kernel, em que passo a conexão parou.",
  chapters: [
    {
      id: "quem-fala-e-o-host",
      title: "Quem fala é o host",
      covers: ["usb-essencial--topologia-e-velocidades"],
      blocks: [
        {
          k: "texto",
          text: "O USB é uma árvore com um só dono. O host, em geral o PC, fica na raiz; hubs abrem galhos; os dispositivos são as folhas. Nenhum dispositivo começa uma conversa. Quando você aperta uma tecla, o teclado guarda a notícia e espera o host perguntar.",
        },
        {
          k: "texto",
          text: "Isso muda o jeito de escrever o firmware. Não existe mandar: existe deixar um pacote pronto e saber que ele sai quando alguém pedir. Se o programa do PC está fechado, ninguém pede, o buffer enche e uma escrita que espera trava o seu laço. Alguns microcontroladores também sabem fazer o papel de host, para ler um pendrive, por exemplo. É outro modo, com outro código.",
        },
        {
          k: "tabela",
          caption: "Velocidades do USB 2.0",
          head: ["Nome", "Taxa no fio", "Onde aparece"],
          rows: [
            ["Low-speed", "1,5 Mbit/s", "Teclados e mouses simples"],
            ["Full-speed", "12 Mbit/s", "O USB interno da maioria dos microcontroladores"],
            ["High-speed", "480 Mbit/s", "Pendrives, câmeras e MCUs maiores"],
          ],
        },
        {
          k: "texto",
          text: "O USB 3.x acrescenta outros pares de fios, com taxas a partir de 5 Gbit/s, ao lado do par antigo. Uma porta 3.x continua atendendo o seu dispositivo Full-speed pelos fios de sempre.",
        },
        {
          k: "texto",
          text: "A taxa do fio não é a taxa dos seus dados. Em Full-speed o tempo é dividido em quadros de 1 ms, e cada pacote carrega cabeçalho e confirmação. No melhor caso, com o barramento só para você, cabem 19 pacotes de 64 bytes em cada quadro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "baixar-o-historico",
            title: "Quanto demora baixar o histórico?",
            level: "aquecimento",
            prompt:
              "O registrador guarda 4 864 000 bytes de medidas e os manda por USB Full-speed, em pacotes de 64 bytes. No melhor caso, quantos segundos leva?",
            answer: 4,
            tolerance: 0.02,
            unit: "s",
            hints: [
              "Bytes por quadro: 19 pacotes vezes 64. Há 1000 quadros por segundo.",
              "São 1 216 000 bytes por segundo.",
            ],
            explain:
              "São 4 s, com 1,2 MB/s úteis dos 1,5 MB/s que o fio leva. Na prática sai menos: outros aparelhos dividem o tempo, e o firmware precisa ter o próximo pacote pronto quando o host pede. Se deu 3,2 s, você usou os 12 Mbit/s inteiros.",
          },
        },
      ],
    },
    {
      id: "a-apresentacao",
      title: "A apresentação",
      covers: ["usb-essencial--enumeracao-e-descritores"],
      blocks: [
        {
          k: "texto",
          text: "Todo dispositivo nasce no endereço 0, com um único canal aberto, o endpoint 0. Por ele o host pergunta quem está ali. Isso é a enumeração, e as respostas são os descritores: blocos de bytes que sempre começam com o próprio tamanho e o próprio tipo.",
        },
        {
          k: "diagrama",
          caption: "Os descritores do registrador. Um endpoint é um canal de mão única.",
          diagram: {
            type: "arvore",
            root: {
              label: "Dispositivo",
              hint: "18 bytes: VID, PID, classe",
              children: [
                {
                  label: "Configuração 1",
                  hint: "o tamanho de tudo que vem abaixo",
                  accent: true,
                  children: [
                    {
                      label: "Interface 0: CDC, controle",
                      children: [{ label: "0x81, avisos" }],
                    },
                    {
                      label: "Interface 1: CDC, dados",
                      children: [{ label: "0x02, do PC" }, { label: "0x82, para o PC" }],
                    },
                    { label: "Interface 2: HID", children: [{ label: "0x83, para o PC" }] },
                  ],
                },
                { label: "Textos", hint: "fabricante, produto, número de série" },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "A direção é sempre do ponto de vista do host: IN entra no PC, OUT sai dele. O número de série parece enfeite e tem função: com ele, o sistema reconhece o mesmo aparelho em outra porta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "enumeracao-na-captura",
            title: "A captura fora de ordem",
            level: "pratica",
            prompt:
              "Estas são as etapas da enumeração de um dispositivo, tiradas de uma captura. O host conheceu primeiro o dispositivo e só depois a configuração. Ponha em ordem.",
            items: [
              "O host vê o pull-up em `D+` e faz um reset",
              "`GET_DESCRIPTOR` no endereço 0: descobre o tamanho de pacote do endpoint 0",
              "`SET_ADDRESS`: o dispositivo ganha o endereço 7",
              "`GET_DESCRIPTOR` no endereço 7: os 18 bytes do dispositivo, com VID e PID",
              "`GET_DESCRIPTOR` da configuração: só os 9 primeiros bytes",
              "`GET_DESCRIPTOR` da configuração: agora com o tamanho lido em `wTotalLength`",
              "`SET_CONFIGURATION`: as interfaces passam a valer",
            ],
            hints: [
              "Antes de receber um endereço, todo mundo responde no 0.",
              "Para pedir a configuração inteira, o host precisa antes saber o tamanho dela.",
            ],
            explain:
              "A penúltima etapa responde à abertura. O host pede exatamente os bytes que `wTotalLength` anuncia. O firmware tinha 100 para entregar e anunciava 75, então o HID ficou fora do pedido. Os sistemas variam nos detalhes, por exemplo pedindo o descritor do dispositivo mais vezes, e a lógica é esta.",
          },
        },
        {
          k: "tabela",
          caption: "Os descritores que vêm grudados no pedido da configuração",
          head: ["Tipo", "Tamanho", "Campos por posição do byte"],
          rows: [
            [
              "Configuração, `0x02`",
              "9",
              "2 e 3: `wTotalLength`, o byte baixo primeiro. 4: número de interfaces. 7: atributos. 8: corrente, em unidades de 2 mA",
            ],
            [
              "Interface, `0x04`",
              "9",
              "2: número da interface. 3: variante. 4: quantos endpoints. 5: classe",
            ],
            [
              "Endpoint, `0x05`",
              "7",
              "2: endereço, com o bit 7 em 1 se for IN. 3: tipo, nos 2 bits de baixo. 4 e 5: tamanho máximo de pacote",
            ],
            [
              "Outros",
              "Varia",
              "Próprios da classe. Quem não conhece pula, usando o tamanho do byte 0",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ler-a-configuracao",
            title: "O que ele disse e o que ele tem",
            level: "pratica",
            prompt:
              "Escreva `confere(b)`, que recebe os bytes da configuração inteira, do jeito que estão no firmware, e devolve um dicionário:\n- `declarado`: o `wTotalLength`; `real`: quantos bytes `b` tem;\n- `interfaces`: o número declarado; `achadas`: a lista, em ordem crescente e sem repetir, dos números de interface encontrados;\n- `endpoints`: uma lista de `(endereço, tipo, pacote)`, na ordem em que aparecem.\nAnde de descritor em descritor pelo tamanho que está no primeiro byte. Se um tamanho for menor que 2 ou passar do fim, levante `ValueError`.",
            starter: `def confere(b):
    return {
        "declarado": b[2],          # e o byte 3?
        "real": len(b),
        "interfaces": b[4],
        "achadas": [],
        "endpoints": [],
    }
`,
            solution: `def confere(b):
    achadas = set()
    endpoints = []
    i = 0
    while i < len(b):
        tamanho = b[i]
        if tamanho < 2 or i + tamanho > len(b):
            raise ValueError(f"descritor ruim na posição {i}")
        d = b[i:i + tamanho]
        if d[1] == 0x04:
            achadas.add(d[2])
        elif d[1] == 0x05:
            endpoints.append((d[2], d[3] & 3, d[4] | d[5] << 8))
        i += tamanho
    return {
        "declarado": b[2] | b[3] << 8,
        "real": len(b),
        "interfaces": b[4],
        "achadas": sorted(achadas),
        "endpoints": endpoints,
    }
`,
            tests: [
              {
                name: "uma interface com um endpoint",
                expr: "sorted(confere(bytes.fromhex('090219000101008032' '0904000001ff000000' '07058102400000')).items())",
                expect:
                  "[('achadas', [0]), ('declarado', 25), ('endpoints', [(129, 2, 64)]), ('interfaces', 1), ('real', 25)]",
                hint: "O endpoint `0x81` é 129 em decimal.",
              },
              {
                name: "o registrador da abertura: 75 declarados, 100 de verdade",
                expr: "(lambda r: (r['declarado'], r['real'], r['interfaces'], r['achadas'], len(r['endpoints'])))(confere(bytes.fromhex('09024b0003010080' '96' '080b000202020000' '0904000001020200' '00' '0524002001' '0524010001' '04240206' '0524060001' '07058103080010' '09040100020a000000' '07050202400000' '07058202400000' '090402000103000000' '092111010001221b00' '0705830308000a')))",
                expect: "(75, 100, 3, [0, 1, 2], 4)",
                hint: "Os descritores próprios da CDC e do HID também entram na caminhada, e são pulados pelo tamanho deles.",
              },
              {
                name: "tamanhos acima de 255 usam os dois bytes",
                expr: "(lambda r: (r['declarado'], r['endpoints']))(confere(bytes.fromhex('0902190101010080fa' '0904000001ff000000' '07050102000200')))",
                expect: "(281, [(1, 2, 512)])",
                hint: "Byte baixo primeiro: `b[2] | b[3] << 8`.",
              },
              {
                name: "variantes da mesma interface contam uma vez, em ordem",
                expr: "confere(bytes.fromhex('09023f000201008032' '0904010000ff000000' '0904000000ff000000' '0904000101ff000000' '0705010d000100' '0904010100ff000000' '09040102' '00ff000000'))['achadas']",
                expect: "[0, 1]",
              },
              {
                name: "o tipo são só os 2 bits de baixo",
                expr: "confere(bytes.fromhex('090219000101008032' '0904000001ff000000' '0705010dff0301'))['endpoints']",
                expect: "[(1, 1, 1023)]",
                hint: "Endpoint isócrono usa os outros bits do byte 3 para detalhes de sincronismo.",
              },
              {
                name: "tamanho 0, tamanho 1 e tamanho que passa do fim",
                expr: "[_erro(h) for h in ('09020b000001008032' '0004', '09020a000001008032' '01', '090219000101008032' '0904000001ff000000' '0905810240')]",
                expect: "['ValueError', 'ValueError', 'ValueError']",
                hint: "Um tamanho 0 faria o laço nunca andar.",
              },
            ],
            setup: `def _erro(h):
    try:
        confere(bytes.fromhex(h))
    except ValueError:
        return "ValueError"
    except Exception as e:
        return type(e).__name__
    return "aceitou"
`,
            hints: [
              "Um índice `i` começa em 0 e, a cada volta, soma `b[i]`, o tamanho do descritor atual.",
              "Dentro do descritor, `d[1]` é o tipo. Trate `0x04` e `0x05` e deixe os outros passarem.",
              "Confira o tamanho antes de usar o descritor, senão o laço trava ou lê além do fim.",
            ],
            explain:
              "O Linux faz essa mesma caminhada. Com 75 bytes na mão, ele acha as interfaces 0 e 1 e avisa no log que há 2 interfaces, e o descritor dizia 3. Um teste no PC com esta função pega o erro antes de gravar a placa.",
          },
        },
      ],
    },
    {
      id: "quatro-tipos-de-entrega",
      title: "Quatro tipos de entrega",
      covers: ["usb-essencial--tipos-de-transferencia"],
      blocks: [
        {
          k: "tabela",
          caption: "O que cada tipo garante. Pacotes em Full-speed e High-speed",
          head: ["Tipo", "Número", "Garante", "Pacote máximo"],
          rows: [
            ["Controle", "0", "Entrega e ordem. É o do endpoint 0", "64 e 64"],
            [
              "Isócrona",
              "1",
              "Banda e ritmo. Dado com erro se perde, sem repetição",
              "1023 e 1024",
            ],
            ["Bulk", "2", "Entrega com repetição, na banda que sobrar", "64 e 512"],
            [
              "Interrupção",
              "3",
              "O host pergunta em intervalo combinado, e repete se der erro",
              "64 e 1024",
            ],
          ],
        },
        {
          k: "texto",
          text: "O nome interrupção engana: ninguém interrompe o host. Ele consulta o endpoint a cada `bInterval`, que em Full-speed conta milissegundos, de 1 a 255. E bulk não promete quando. Em um barramento ocupado, o arquivo chega inteiro e mais tarde.",
        },
        {
          k: "pense",
          question:
            "Um sensor HID em Full-speed manda pacotes de 64 bytes com `bInterval` de 1. Qual é o teto de dados por segundo? E se você precisar de dez vezes mais?",
          answer:
            "Uma consulta por milissegundo, 64 bytes cada: 64 000 bytes por segundo. Para dez vezes mais, troque a classe, e não o intervalo. Uma interface com bulk chega a 1,2 MB/s no mesmo fio.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "entrega-certa",
            title: "O que não pode faltar",
            level: "aquecimento",
            prompt:
              "Ligue cada tráfego ao tipo de transferência. Pense no que estraga primeiro: atraso, falha ou perda.",
            pairs: [
              { left: "Um arquivo de 20 MB que precisa chegar idêntico", right: "Bulk" },
              {
                left: "Microfone ao vivo: amostra atrasada não serve mais",
                right: "Isócrona",
              },
              {
                left: "Um botão de emergência, com 2 bytes de estado a cada 10 ms",
                right: "Interrupção",
              },
              {
                left: "O pedido do host para mudar a velocidade da porta serial",
                right: "Controle",
              },
            ],
            hints: [
              "Só um dos tipos prefere perder a atrasar.",
              "Pedidos de configuração, padrão ou da classe, vão pelo endpoint 0.",
            ],
            explain:
              "Uma porta serial virtual usa três dos quatro: controle para a velocidade, bulk para os dados e interrupção para avisos de linha. E um aviso: o botão de emergência que para uma máquina de verdade não passa por USB. Ele corta a energia.",
          },
        },
      ],
    },
    {
      id: "classes-e-pilhas",
      title: "Escolha uma classe e o driver vem junto",
      covers: ["usb-essencial--classes"],
      blocks: [
        {
          k: "tabela",
          caption: "Classes mais usadas em firmware",
          head: ["Classe", "O PC enxerga", "Escolha quando"],
          rows: [
            ["CDC-ACM", "Uma porta serial", "Console, log, protocolo próprio em texto"],
            ["HID", "Teclado, controle ou dados genéricos", "Poucos bytes, sem instalar driver"],
            ["MSC", "Um disco", "O usuário arrasta arquivos"],
            ["DFU", "Um alvo de atualização", "Trocar o firmware com `dfu-util`"],
            ["Áudio", "Placa de som", "Som em tempo real"],
            [
              "Do fabricante",
              "Nada, até um programa abrir",
              "Bulk rápido com `libusb`, ou WinUSB no Windows",
            ],
          ],
        },
        {
          k: "texto",
          text: "Um dispositivo com mais de uma função é composto. A CDC sozinha já ocupa duas interfaces, uma de controle e uma de dados, e um descritor de associação, o IAD, diz ao host que elas andam juntas. Quem usa IAD precisa declarar no descritor do dispositivo a classe `0xEF`, subclasse 2 e protocolo 1. Com classe 0, o Windows pode tratar as duas metades como coisas separadas.",
        },
        {
          k: "texto",
          text: "O HID tem uma peça a mais, o descritor de relatório. Ele conta quantos campos há em cada pacote, de quantos bits e com que limites. É por isso que o sistema entende um controle que nunca viu.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Como escolher entre CDC e HID",
          text: "Na dúvida, comece pela CDC: no Linux ela vira `/dev/ttyACM0`, e qualquer terminal conversa com o aparelho. A velocidade que o usuário escolhe ali costuma não mudar nada, porque não há UART no caminho; ela só importa se o seu firmware repassa os bytes a uma serial de verdade. Vá para o HID quando o aparelho precisa funcionar sem ninguém escolher porta, e para bulk do fabricante quando a CDC ficar lenta ou o protocolo for binário e pesado.",
        },
      ],
    },
    {
      id: "a-pilha-faz-o-resto",
      title: "A pilha faz o resto",
      covers: ["usb-essencial--pilhas-de-software"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém precisa escrever isso do zero. A pilha TinyUSB roda no Pico SDK e no ESP-IDF, o Zephyr tem a dele, e a ST oferece a sua. Com qualquer uma você entrega os descritores em tabelas, chama uma função no laço e responde a callbacks:",
        },
        {
          k: "codigo",
          lang: "c",
          title: "O esqueleto com TinyUSB",
          code: `while (1) {
    tud_task();                       /* a pilha anda aqui */
    if (tud_cdc_connected() && tem_medida()) {
        tud_cdc_write_str(medida_texto());
        tud_cdc_write_flush();
    }
}

void tud_umount_cb(void)              { para_de_enviar(); }
void tud_suspend_cb(bool pode_acordar) { reduz_consumo(); }`,
          notes: [
            {
              from: 2,
              text: "Um `delay` longo no laço para a pilha. O host desiste de esperar, e o aparelho some da lista.",
            },
            {
              from: 5,
              text: "Sem isso, um texto curto espera o pacote encher.",
            },
            {
              from: 9,
              to: 10,
              text: "Teste a volta: tirar e pôr o cabo dez vezes, suspender o notebook, trocar de porta.",
            },
          ],
        },
        {
          k: "texto",
          text: "Para os descritores, o TinyUSB traz uma macro por classe e uma constante com o tamanho dela. `TUD_CDC_DESCRIPTOR` ocupa `TUD_CDC_DESC_LEN` bytes, 66. O cabeçalho ocupa `TUD_CONFIG_DESC_LEN`, 9. O resto segue o mesmo padrão de nomes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "somar-o-hid",
            title: "Somar o HID sem perder nada",
            level: "pratica",
            prompt:
              "Complete a tabela do registrador, agora com o HID. A serial usa os endpoints `0x81`, `0x02` e o IN de mesmo número que o `0x02`. O HID fica com o próximo endereço IN livre. A placa é Full-speed, e os pacotes de bulk vão no tamanho máximo.",
            lang: "c",
            template: `enum { ITF_CDC, ITF_CDC_DADOS, ITF_HID, ITF_TOTAL };

#define TAMANHO (TUD_CONFIG_DESC_LEN + TUD_CDC_DESC_LEN + {{1}})

const uint8_t configuracao[] = {
    /* número, interfaces, texto, total, atributos, mA */
    TUD_CONFIG_DESCRIPTOR(1, {{2}}, 0, {{3}}, 0, 300),
    /* interface, texto, avisos, tamanho, OUT, IN, tamanho */
    TUD_CDC_DESCRIPTOR(ITF_CDC, 4, 0x81, 8, 0x02, {{4}}, {{5}}),
    /* interface, texto, protocolo, relatório, IN, tamanho, intervalo */
    TUD_HID_DESCRIPTOR(ITF_HID, 5, HID_ITF_PROTOCOL_NONE, sizeof relatorio, {{6}}, 8, 10),
};`,
            blanks: [
              { accept: ["TUD_HID_DESC_LEN", "25"] },
              { accept: ["ITF_TOTAL", "3"] },
              { accept: ["TAMANHO", "100"] },
              { accept: ["0x82", "0X82", "130"] },
              { accept: ["64", "0x40"] },
              { accept: ["0x83", "0X83", "131"] },
            ],
            hints: [
              "A primeira lacuna é o tamanho da macro da última linha.",
              "O último nome do `enum` vale justamente a quantidade de interfaces.",
              "IN é o número do endpoint com o bit 7 ligado: `0x02` vira `0x82`.",
            ],
            explain:
              "Esta soma sem a terceira parcela é a história da abertura: 9 + 66 dão os 75 bytes que o Linux leu. O programa compilava, a serial funcionava e nada acusava o erro. Desconfie de toda constante de tamanho que alguém precisa lembrar de atualizar.",
          },
        },
      ],
    },
    {
      id: "conector-e-resistores",
      title: "Dois resistores que decidem tudo",
      covers: ["usb-essencial--hardware-e-usb-c"],
      blocks: [
        {
          k: "texto",
          text: "`D+` e `D-` são um par diferencial de 90 Ω: juntos, do mesmo comprimento e sem ramais, com um protetor ESD de baixa capacitância perto do conector. Um pull-up de 1,5 kΩ em `D+` anuncia que há um dispositivo Full-speed ali; em `D-`, seria Low-speed. Em muitos chips ele é interno, e o firmware o liga quando está pronto.",
        },
        {
          k: "texto",
          text: "No USB-C há um passo antes. A fonte só liga os 5 V de `VBUS` quando percebe alguém nos pinos CC. O dispositivo se mostra com um resistor `Rd` de 5,1 kΩ para o GND em cada um deles, `CC1` e `CC2`, separados. Sem eles o aparelho funciona com cabo de A para C, que já alimenta sempre, e não liga com cabo de C para C. Com um resistor só, juntando os dois pinos, alguns cabos confundem a fonte, e o defeito volta de vez em quando.",
        },
        {
          k: "tabela",
          caption: "O resistor da fonte no pino CC diz quanta corrente ela oferece (para 5 V)",
          head: ["`Rp` da fonte", "Oferece"],
          rows: [
            ["56 kΩ", "O padrão do USB: 500 mA em portas USB 2.0"],
            ["22 kΩ", "1,5 A"],
            ["10 kΩ", "3 A"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "tensao-no-cc",
            title: "O que o ADC vê no CC",
            level: "pratica",
            prompt:
              "Seu aparelho mede o pino CC com o ADC para saber quanto pode puxar. A fonte oferece 1,5 A, com `Rp` de 22 kΩ para 5 V, e você tem o `Rd` de 5,1 kΩ. Quantos volts aparecem no CC? Use duas casas.",
            answer: 0.94,
            tolerance: 0.011,
            unit: "V",
            hints: ["`Rp` e `Rd` formam um divisor entre 5 V e o GND.", "5 × 5,1 / (22 + 5,1)."],
            explain:
              "Com a fonte padrão seriam 0,42 V, e com a de 3 A, 1,69 V. Três faixas bem separadas, que qualquer ADC distingue. Para mais que 5 V entra o Power Delivery, em que fonte e aparelho negociam por mensagens no próprio CC. Use um chip pronto para isso: um erro ali põe 20 V no seu circuito.",
          },
        },
      ],
    },
    {
      id: "quanto-pode-puxar",
      title: "Quanto pode puxar",
      covers: ["usb-essencial--energia-e-suspensao"],
      blocks: [
        {
          k: "texto",
          text: "No USB 2.0, até 100 mA antes de `SET_CONFIGURATION` e, depois, o que você declarou, até 500 mA. O campo `bMaxPower` conta de 2 em 2 mA. Nos atributos, o bit 7 é sempre 1, o bit 6 diz que há fonte própria e o bit 5, que o aparelho sabe acordar o PC.",
        },
        {
          k: "texto",
          text: "Quando o PC dorme, o barramento fica quieto. Depois de 3 ms sem atividade o dispositivo tem de entrar em suspensão e baixar o consumo para no máximo 2,5 mA. Só o hub tem um limite maior. Textos antigos falam em 500 µA, mas uma emenda da norma subiu o valor. Um LED de 5 mA já estoura a conta.",
        },
        {
          k: "texto",
          text: "Aparelho com fonte própria tem mais um cuidado. O pull-up de `D+` só pode aparecer quando há `VBUS`, senão ele alimenta de volta um PC desligado. Leve o `VBUS`, por um divisor, a um pino do chip, e ligue o USB quando ele subir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "cabecalho-que-nao-mente",
            title: "O cabeçalho que se conta sozinho",
            level: "pratica",
            prompt:
              "Escreva `monta`, que põe o descritor de configuração na frente de `corpo` (as interfaces, endpoints e o resto, já prontos) e devolve o total de bytes. Ninguém mais digita `wTotalLength`.\n- Os 9 bytes: 9, 2, total (baixo, alto), interfaces, 1, 0, `0x80`, corrente.\n- `interfaces`: conte no `corpo` os descritores do tipo `0x04` com variante 0 (byte 3), andando pelo tamanho de cada um.\n- `corrente`: `ma` em unidades de 2 mA, arredondando para cima.\n- Se o total não cabe em `cabe`, ou se `ma` passa de 500, devolva 0 sem escrever nada.",
            setup: `#include <stddef.h>
#include <stdint.h>
#include <string.h>
static uint8_t t_s[600];
static const uint8_t T_CDC_HID[91] = {
    8, 0x0B, 0, 2, 2, 2, 0, 0, 9, 4, 0, 0, 1, 2, 2, 0, 0, 5, 0x24, 0, 0x20, 1, 5, 0x24, 1, 0, 1,
    4, 0x24, 2, 6, 5, 0x24, 6, 0, 1, 7, 5, 0x81, 3, 8, 0, 16, 9, 4, 1, 0, 2, 10, 0, 0, 0,
    7, 5, 2, 2, 64, 0, 0, 7, 5, 0x82, 2, 64, 0, 0, 9, 4, 2, 0, 1, 3, 0, 0, 0,
    9, 0x21, 0x11, 1, 0, 1, 0x22, 27, 0, 7, 5, 0x83, 3, 8, 0, 10};
static const uint8_t T_ALT[27] = {9, 4, 0, 0, 0, 255, 0, 0, 0, 9, 4, 0, 1, 0, 255, 0, 0, 0, 9, 4, 1, 0, 0, 255, 0, 0, 0};
static const uint8_t T_ISCA[10] = {10, 0x24, 9, 4, 0, 0, 0, 255, 0, 0};
static uint8_t t_longo[504];
`,
            starter: `/* stddef.h, stdint.h e string.h já estão incluídos. */

size_t monta(uint8_t *s, size_t cabe, const uint8_t *corpo, size_t n, unsigned ma) {
    const uint8_t cabecalho[9] = {9, 0x02, 75, 0, 2, 1, 0, 0x80, 50};
    memcpy(s, cabecalho, 9);
    memcpy(s + 9, corpo, n);
    return 9 + n;
}
`,
            solution: `size_t monta(uint8_t *s, size_t cabe, const uint8_t *corpo, size_t n, unsigned ma) {
    size_t total = 9 + n;
    if (total > cabe || ma > 500) {
        return 0;
    }
    uint8_t interfaces = 0;
    for (size_t i = 0; i < n; i += corpo[i]) {
        if (corpo[i + 1] == 0x04 && corpo[i + 3] == 0) {
            interfaces++;
        }
    }
    const uint8_t cabecalho[9] = {
        9, 0x02, (uint8_t)total, (uint8_t)(total >> 8), interfaces, 1, 0, 0x80, (uint8_t)((ma + 1) / 2),
    };
    memcpy(s, cabecalho, 9);
    memcpy(s + 9, corpo, n);
    return total;
}
`,
            tests: [
              {
                name: "CDC mais HID: 100 bytes e 3 interfaces",
                expr: "({ size_t t = monta(t_s, sizeof t_s, T_CDC_HID, 91, 300); t == 100 && t_s[0] == 9 && t_s[1] == 2 && t_s[2] == 100 && t_s[3] == 0 && t_s[4] == 3 && t_s[5] == 1 && t_s[6] == 0 && t_s[7] == 0x80 && t_s[8] == 150; })",
                expect: "1",
                hint: "Conte o cabeçalho junto: 9 + 91. A corrente vai pela metade.",
              },
              {
                name: "o corpo vai inteiro atrás",
                expr: "({ monta(t_s, sizeof t_s, T_CDC_HID, 91, 100); memcmp(t_s + 9, T_CDC_HID, 91); })",
                expect: "0",
              },
              {
                name: "variantes da mesma interface não contam de novo",
                expr: "({ monta(t_s, sizeof t_s, T_ALT, 27, 100); t_s[4]; })",
                expect: "2",
              },
              {
                name: "um byte 4 no meio de outro descritor não é interface",
                expr: "({ monta(t_s, sizeof t_s, T_ISCA, 10, 100); t_s[4]; })",
                expect: "0",
                hint: "Ande de descritor em descritor. Procurar o valor 4 byte a byte acha coisa demais.",
              },
              {
                name: "total acima de 255 usa os dois bytes",
                expr: "({ for (int i = 0; i < 504; i += 9) { t_longo[i] = 9; t_longo[i + 1] = 0x24; } monta(t_s, sizeof t_s, t_longo, 504, 100); t_s[2] * 1000 + t_s[3]; })",
                expect: "1002",
                hint: "513 é `0x0201`: byte baixo 1, byte alto 2.",
              },
              {
                name: "corrente ímpar arredonda para cima, e 500 mA valem",
                expr: "({ monta(t_s, sizeof t_s, T_ALT, 27, 99); int a = t_s[8]; monta(t_s, sizeof t_s, T_ALT, 27, 500); a * 1000 + t_s[8]; })",
                expect: "50250",
              },
              {
                name: "não cabe, ou pede demais: devolve 0 e não escreve",
                expr: "({ memset(t_s, 0xEE, sizeof t_s); size_t r = monta(t_s, 35, T_ALT, 27, 100) + monta(t_s, sizeof t_s, T_ALT, 27, 501); r == 0 && t_s[0] == 0xEE && t_s[9] == 0xEE; })",
                expect: "1",
              },
              {
                name: "caber exatamente é caber",
                expr: "monta(t_s, 36, T_ALT, 27, 100)",
                expect: "36",
              },
            ],
            hints: [
              "Comece pelo total e pelas recusas. Só depois escreva em `s`.",
              "Para contar: `for (size_t i = 0; i < n; i += corpo[i])`, olhando `corpo[i + 1]` e `corpo[i + 3]`.",
              "Arredondar para cima com inteiros: `(ma + 1) / 2`.",
            ],
            explain:
              "O defeito da abertura deixa de ser possível: somar uma interface corrige o tamanho sozinho. As macros do TinyUSB chegam ao mesmo lugar somando constantes, e o erro clássico é esquecer de uma parcela. Um número que o programa sabe calcular não deveria ser digitado.",
          },
        },
      ],
    },
    {
      id: "onde-a-conversa-parou",
      title: "Onde a conversa parou",
      covers: ["usb-essencial--vid-pid-e-diagnostico"],
      blocks: [
        {
          k: "texto",
          text: "VID e PID são o par que identifica o produto e escolhe o driver. O VID é atribuído pelo USB-IF, a entidade que mantém a norma. Raspberry Pi e Espressif cedem PIDs sob o próprio VID para produtos com os chips delas, com condições; leia antes de vender. Pegar o par de outro fabricante faz o PC carregar o driver dele.",
        },
        {
          k: "terminal",
          title: "As três perguntas, no Linux",
          lines: [
            { cmd: "sudo dmesg -w" },
            { cmd: "lsusb -v -d 2e8a:" },
            { cmd: "sudo modprobe usbmon" },
          ],
        },
        {
          k: "texto",
          text: "A primeira mostra até onde a enumeração foi. A segunda, os descritores como o sistema os entendeu, para comparar com o que você escreveu. A terceira libera a captura no Wireshark, que grava cada pedido e cada resposta.",
        },
        {
          k: "tabela",
          caption: "O que o log diz e até onde a conversa foi",
          head: ["No log", "Já funcionou", "Procure em"],
          rows: [
            ["Nada", "Nem o contato", "Alimentação, `Rd`, cabo só de carga, pull-up desligado"],
            [
              "`config 1 has 2 interfaces, different from the descriptor's value: 3`",
              "Sinal, endereço e primeiro descritor",
              "Tamanhos e contagens da configuração",
            ],
            [
              "Nenhum erro, e nenhum dado",
              "A enumeração inteira",
              "Endpoint, permissão ou o programa do PC",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "erro-menos-71",
            title: "Achou, perguntou e não entendeu",
            level: "pratica",
            prompt:
              "Uma placa nova, ao ser ligada, faz o `dmesg` mostrar `new full-speed USB device number 7` e, em seguida, várias vezes, `device descriptor read/64, error -71`, que é erro de protocolo no fio. O mesmo firmware funciona na placa antiga. Onde você procura primeiro?",
            options: [
              {
                text: "No clock do USB e no caminho de `D+` e `D-` da placa nova",
                correct: true,
                feedback:
                  "O pull-up foi visto, então há contato. A troca de pacotes falha já no primeiro pedido: clock fora da tolerância, trilha, ESD ou solda.",
              },
              {
                text: "No `wTotalLength` do descritor de configuração, que está errado",
                correct: false,
                feedback:
                  "O host ainda está no descritor do dispositivo. A configuração vem depois, e o firmware é o mesmo que funciona na outra placa.",
              },
              {
                text: "Nos resistores `Rd` dos pinos CC do conector USB-C da placa",
                correct: false,
                feedback:
                  "Sem eles a fonte nem ligaria os 5 V com cabo de C para C, e nada apareceria no log.",
              },
              {
                text: "No driver do sistema, que não reconhece o PID desta placa",
                correct: false,
                feedback:
                  "O driver é escolhido depois que o host lê VID e PID. A leitura nem terminou.",
              },
            ],
            hints: [
              "Compare com a ordem da enumeração: em qual etapa parou?",
              "O que muda entre as duas placas, se o firmware é igual?",
            ],
            explain:
              "Cada etapa que deu certo elimina uma parte do problema. Aqui o contato existe e nenhum byte chegou inteiro, então o defeito está entre o chip e o fio. Confira o cristal e a solda, e depois veja `D+` e `D-` no osciloscópio. Trocar o cabo é o primeiro teste: custa dez segundos.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revisao-dos-descritores",
    title: "Cinco mentiras em uma tabela",
    level: "desafio",
    prompt:
      "Estes são os descritores do registrador depois de uma noite de tentativas. Ele é Full-speed, composto de CDC e HID, e puxa até 300 mA da porta. O IAD, os descritores próprios das classes e a corrente estão corretos. Marque as cinco linhas erradas. Confira:\n- a classe que um dispositivo com IAD declara;\n- o total de bytes;\n- a numeração das interfaces;\n- o tamanho de pacote para a velocidade;\n- os endereços dos endpoints, que não se repetem.",
    lang: "c",
    code: `const tusb_desc_device_t dispositivo = {
    .bLength = 18, .bDescriptorType = 0x01, .bcdUSB = 0x0200,
    .bDeviceClass = 0x00, .bDeviceSubClass = 0x02, .bDeviceProtocol = 0x01,
    .bMaxPacketSize0 = 64, .idVendor = MEU_VID, .idProduct = MEU_PID,
    .bNumConfigurations = 1,
};

const uint8_t configuracao[] = {
    /* configuração */ 9, 0x02, 75, 0, 3, 1, 0, 0x80, 150,
    /* IAD da CDC   */ 8, 0x0B, 0, 2, 0x02, 0x02, 0, 0,
    /* interface    */ 9, 0x04, 0, 0, 1, 0x02, 0x02, 0, 0,
    /* da classe    */ 5, 0x24, 0x00, 0x20, 0x01,
    /* da classe    */ 5, 0x24, 0x01, 0, 1,
    /* da classe    */ 4, 0x24, 0x02, 6,
    /* da classe    */ 5, 0x24, 0x06, 0, 1,
    /* avisos, IN   */ 7, 0x05, 0x81, 0x03, 8, 0, 16,
    /* interface    */ 9, 0x04, 1, 0, 2, 0x0A, 0, 0, 0,
    /* dados, OUT   */ 7, 0x05, 0x02, 0x02, 64, 0, 0,
    /* dados, IN    */ 7, 0x05, 0x82, 0x02, 0, 2, 0,
    /* interface    */ 9, 0x04, 3, 0, 1, 0x03, 0, 0, 0,
    /* da classe    */ 9, 0x21, 0x11, 0x01, 0, 1, 0x22, 27, 0,
    /* HID, IN      */ 7, 0x05, 0x82, 0x03, 8, 0, 10,
};`,
    lines: [3, 9, 19, 20, 22],
    hints: [
      "Some os tamanhos do começo de cada linha da configuração e compare com os bytes 2 e 3 da primeira.",
      "Pacotes têm dois bytes, o baixo primeiro: `0, 2` quer dizer 512. Volte à tabela dos tipos de transferência.",
      "As interfaces vão de 0 em diante, sem pular. O bit 7 do endereço é a direção, então `0x02` e `0x82` são dois endpoints diferentes.",
    ],
    explain:
      "Linha 3: com IAD, a classe é `0xEF`. Linha 9: a soma dá 100. Linha 19: bulk em Full-speed vai até 64 bytes, e 512 é de High-speed. Linha 20: depois da 1 vem a 2, e o cabeçalho anuncia 3 interfaces, de 0 a 2. Linha 22: `0x82` já é o IN da serial, e o HID precisa de `0x83`. O kernel até conserta parte disso sozinho e registra no log, então um aparelho pode funcionar no seu Linux e falhar em outro sistema.",
  },
  recap: [
    "O dispositivo só responde. Quem começa toda conversa é o host.",
    "O host acredita nos tamanhos e contagens que você declara. Calcule os dois por programa.",
    "Bulk entrega tudo sem prometer hora; interrupção promete a consulta; isócrona promete ritmo e perde dado.",
    "USB-C de dispositivo: um `Rd` de 5,1 kΩ em cada CC, separados.",
    "Até 100 mA antes de configurado, e quase nada em suspensão.",
    "A última etapa da enumeração que deu certo diz onde procurar.",
  ],
};
