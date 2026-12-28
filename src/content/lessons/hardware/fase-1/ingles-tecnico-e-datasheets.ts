import type { Lesson } from "@/domain/lesson";

// Conferido em: RP2350 Datasheet, release 9 (9.11, tabela 790, INTR0; 14.9.1, tabela 1680; 14.9.4,
// tabela 1683; apêndice D.5.1, RP2350-E9); TMP117, SNOSD82D (6.1, 6.3, 6.5, 6.7, figura 6-1, 7.6.2).
// Todo número da aula saiu dessas tabelas ou de uma conta feita com elas.
export const lesson: Lesson = {
  topicId: "ingles-tecnico-e-datasheets",
  opening:
    "Um botão liga o pino do Pico 2 aos 3,3 V. Apertado, o programa lê 1. Solto, deveria ler 0, porque o pull-down interno está ligado. Mas o pino continua em 1. Você troca o botão, o fio e a placa, e nada muda. A resposta está escrita, em inglês, na página 1358 de um PDF. Como se chega lá sem ler as mil e tantas que vêm antes?",
  goal: "No fim você abre o documento certo para cada dúvida, faz uma conta de pior caso com a coluna certa, confere um sinal contra o diagrama de tempo, limpa uma flag sem apagar as vizinhas, aplica o contorno de uma errata e escreve uma issue em inglês que dá para reproduzir.",
  chapters: [
    {
      id: "cinco-documentos-um-chip",
      title: "Cinco documentos, um chip",
      covers: [
        "ingles-tecnico-e-datasheets--familia-de-documentos",
        "ingles-tecnico-e-datasheets--datasheet-x-reference-manual",
      ],
      blocks: [
        {
          k: "texto",
          text: "O datasheet olha o chip por fora: tensões, correntes, pinos, tamanho. O reference manual olha por dentro: cada periférico e cada registrador, em centenas ou milhares de páginas. Para saber se o pino aguenta 5 V, o primeiro. Para saber que bit liga o pull-up, o segundo.",
        },
        {
          k: "tabela",
          caption: "Quem responde o quê",
          head: ["Documento", "Que pergunta ele responde"],
          rows: [
            ["Datasheet", "O chip aguenta? Cabe? Em que pino sai?"],
            ["Reference manual", "Que registrador faz isso?"],
            ["Errata", "É defeito meu ou do chip?"],
            ["Application note", "Como se costuma fazer?"],
            ["Manual do núcleo", "Que instruções e interrupções o processador tem?"],
            ["Hardware design guide", "Que capacitores, que trilhas, que cristal?"],
          ],
        },
        {
          k: "texto",
          text: "Os nomes mudam de casa para casa. A Espressif chama o segundo de technical reference manual. A Raspberry Pi junta tudo num PDF só, e a errata é um apêndice no fim. Seja qual for a divisão, guarde o arquivo com a revisão no nome: o fabricante corrige tabelas, e número da revisão errada também está errado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-documento-abrir",
            title: "Que documento abrir?",
            level: "aquecimento",
            prompt:
              "Num fabricante que separa os documentos, ligue a dúvida ao que você abre primeiro.",
            pairs: [
              { left: "O sensor aguenta ficar a 90 graus?", right: "Datasheet" },
              {
                left: "Que campo escolhe entre UART e SPI num pino?",
                right: "Reference manual",
              },
              {
                left: "O I2C trava só nos chips do lote velho",
                right: "Errata",
              },
              {
                left: "Quero um exemplo completo de medidor de bateria com este ADC",
                right: "Application note",
              },
              {
                left: "Que distância deixar entre o cristal e o chip na placa?",
                right: "Hardware design guide",
              },
            ],
            hints: [
              "Um fala de limites, outro de bits, outro de defeitos, e dois dão receitas prontas.",
              "Entre as duas receitas, uma é de projeto de placa e a outra é de aplicação.",
            ],
            explain:
              'A palavra que decide é "lote": comportamento que depende da revisão do silício é assunto de errata. Fórum e tutorial servem para achar o nome da coisa. O número você confirma no documento do fabricante.',
          },
        },
      ],
    },
    {
      id: "por-onde-entrar",
      title: "Por onde entrar",
      covers: [
        "ingles-tecnico-e-datasheets--anatomia-de-um-datasheet",
        "ingles-tecnico-e-datasheets--ordem-de-leitura",
        "ingles-tecnico-e-datasheets--estrategias-de-leitura",
      ],
      blocks: [
        {
          k: "texto",
          text: "Ninguém lê um datasheet do começo ao fim. Faça duas passadas. A primeira dura dez minutos e só decide se o componente serve. A segunda vai direto às tabelas de que o seu projeto depende.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Features e Description: o que é e o que promete. É a parte escrita para vender.",
            "Block Diagram: que partes existem lá dentro.",
            "Pinout: que pino faz o quê.",
            "Absolute Maximum Ratings: o que mata.",
            "Recommended Operating Conditions: onde ele foi feito para trabalhar.",
            "Electrical Characteristics: quanto, com que garantia.",
            "Typical Application e Layout: o circuito mínimo, com os capacitores.",
            "Package: as medidas para desenhar a placa.",
          ],
        },
        {
          k: "texto",
          text: "Para o resto, use a busca do leitor de PDF, com a palavra em inglês. O botão da abertura se acha com `pull-down`. No PDF do RP2350, a seção dos pinos abre com um quadro, `Caution`, que avisa que o pull-down pode não funcionar e aponta para o apêndice. Dois cliques.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Seu glossário tem umas cem palavras",
          text: "O inglês de datasheet é curto e repetido. Anote em cartões as palavras que travaram a leitura, com a frase em que apareceram: `rising edge` é borda de subida, `floating` é pino solto, `sink` é puxar corrente para dentro, `source` é fornecer. Tradutor automático ajuda num trecho. Confira nele os números e os nomes, que às vezes também são traduzidos.",
        },
      ],
    },
    {
      id: "sobreviver-nao-e-funcionar",
      title: "Sobreviver não é funcionar",
      covers: ["ingles-tecnico-e-datasheets--limites-e-condicoes"],
      blocks: [
        {
          k: "texto",
          text: "Absolute Maximum Ratings são limites de dano. A folha do TMP117, um termômetro da Texas Instruments, chama de `stress ratings only`: só diz até onde ele não estraga, e avisa que ficar muito tempo ali já prejudica. As garantias valem dentro das Recommended Operating Conditions. Projeto mora nelas.",
        },
        {
          k: "tabela",
          caption:
            "Trechos das folhas do TMP117 (6.1, 6.3 e 6.5) e do RP2350 (tabela 1683, em 3,3 V)",
          head: ["Parâmetro", "Condição", "Min", "Typ", "Max"],
          rows: [
            ["TMP117: V+, máximo absoluto", "-", "−0,3 V", "-", "6 V"],
            ["TMP117: V+, recomendado", "−55 a 150 °C", "1,8 V", "3,3 V", "5,5 V"],
            [
              "TMP117: consumo médio",
              "1 leitura por segundo, média de 8, 25 °C",
              "-",
              "16 µA",
              "22 µA",
            ],
            ["TMP117: tempo de conversão", "uma leitura avulsa", "13 ms", "15,5 ms", "17,5 ms"],
            ["RP2350: fuga da entrada, IIN", "-", "-", "-", "1 µA"],
            ["RP2350: pull-down, RPD", "3,3 V", "36 kΩ", "-", "113 kΩ"],
            ["RP2350: lido como 0, VIL", "3,3 V", "−0,3 V", "-", "0,8 V"],
            ["RP2350: saída em 1, VOH", "3,3 V", "2,62 V", "-", "3,3 V"],
          ],
        },
        {
          k: "texto",
          text: "`Typ` é o que se vê numa peça comum, num dia comum. Ninguém garante. `Min` e `Max` são promessa do fabricante para toda peça, na condição escrita ao lado. Na conta de projeto entra o extremo que te atrapalha, e cabe a você descobrir qual dos dois é.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-pull-down-mais-fraco",
            title: "O pull-down mais fraco",
            level: "pratica",
            prompt:
              "Pela tabela, um pino do RP2350 deixa passar até 1 µA de fuga, e o pull-down interno fica entre 36 kΩ e 113 kΩ. Essa corrente atravessa o resistor e levanta a tensão do pino. No pior caso, a quantos milivolts ela chega?",
            answer: 113,
            tolerance: 0.5,
            unit: "mV",
            hints: [
              "V = R × I. Qual dos dois resistores levanta mais a tensão?",
              "1 µA em 1 kΩ dá 1 mV.",
            ],
            explain:
              "São 113 mV, bem abaixo dos 800 mV que ainda contam como 0. Repare que o pior resistor é o maior: um pull-down fraco segura menos. Pela tabela, então, o circuito da abertura está certo. Guarde esta conta para daqui a pouco.",
          },
        },
      ],
    },
    {
      id: "a-letra-miuda",
      title: "A letra miúda",
      covers: ["ingles-tecnico-e-datasheets--graficos-caracteristicos"],
      blocks: [
        {
          k: "texto",
          text: "Acima de cada tabela há uma linha que vale para todas as linhas dela: `unless otherwise noted`, salvo indicação em contrário. No TMP117 ela diz que os valores típicos são a 25 °C e 3,3 V. Ao lado do parâmetro pode vir um número pequeno, `(1)`: é uma nota de rodapé, e é nela que moram os limites que o vendedor não conta.",
        },
        {
          k: "texto",
          text: "Os gráficos se chamam Typical Characteristics, e o nome já avisa: mostram peças comuns. Use-os para ver a forma, e não para tirar o número. O consumo sobe com a temperatura? A partir de onde dispara? Antes de ler a curva, leia os dois eixos, a escala, que pode ser logarítmica, e a condição escrita embaixo. Valor típico sem condição nenhuma merece desconfiança.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-revisao-do-projeto",
            title: "A revisão do projeto",
            level: "pratica",
            prompt:
              "Um colega ligou o TMP117 a um RP2350 e escreveu estas decisões. Confira cada uma com a tabela do capítulo anterior. Marque as três que não se sustentam.",
            lang: "texto",
            code: `O TMP117 e o RP2350 usam a mesma alimentacao, de 3,3 V.
Na proxima versao, V+ vem de uma linha que chega a 5,8 V. Serve, porque o maximo e 6 V.
Conta da bateria: 16 uA para o sensor, a 1 leitura por segundo com media de 8.
Depois de pedir uma leitura avulsa, o firmware espera 20 ms.
Um modulo externo so le 1 acima de 3 V. Serve, porque a saida do RP2350 em 1 e 3,3 V.
Com o botao solto, ate 0,8 V no pino o RP2350 le 0.`,
            lines: [2, 3, 5],
            hints: [
              "Uma confunde o que mata com o que funciona. Outra usa a coluna do meio.",
              "Na linha 5, a saída em 1 tem um mínimo garantido. Quanto é?",
            ],
            explain:
              "5,8 V passa do recomendado, 5,5. Para a bateria vale 22 µA, o máximo. E a saída em 1 só tem garantia de 2,62 V, medida com o pino fornecendo corrente: o módulo pode não enxergar. A linha 4 está certa, com folga sobre os 17,5 ms.",
          },
        },
      ],
    },
    {
      id: "o-desenho-dos-tempos",
      title: "O desenho dos tempos",
      covers: ["ingles-tecnico-e-datasheets--diagramas-de-tempo"],
      blocks: [
        {
          k: "texto",
          text: "O diagrama de tempo mostra os fios um embaixo do outro. Cada seta sai de uma borda e chega em outra, e tem um nome que leva a uma linha da tabela. O desenho nunca está em escala: o número está só na tabela. Dois tempos aparecem em todo barramento. Setup é quanto o dado precisa estar parado antes da borda do clock. Hold é quanto ele ainda precisa ficar depois. Um terceiro, a largura mínima de pulso, diz quanto o fio precisa ficar num nível para o chip notar: um reset mais curto que ela talvez não aconteça.",
        },
        {
          k: "tabela",
          caption: "Tempos do I2C no TMP117 (tabela 6.7)",
          head: ["Símbolo", "O que é", "Min", "Max"],
          rows: [
            ["fSCL", "Frequência do clock", "1 kHz", "400 kHz"],
            ["tLOW", "Clock em 0", "1300 ns", "-"],
            ["tHIGH", "Clock em 1", "600 ns", "-"],
            ["tSU;DAT", "Setup do dado, até SCL subir", "100 ns", "-"],
            ["tHD;DAT", "Hold do dado, desde que SCL desceu", "0 ns", "-"],
          ],
        },
        {
          k: "diagrama",
          caption: "Captura de um I2C feito por software. Cada casa vale 250 ns",
          diagram: {
            type: "onda",
            signals: [
              { name: "SCL", bits: "1100000111110000011" },
              { name: "SDA", bits: "0001111111111000000" },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-clock-que-parecia-certo",
            title: "O clock que parecia certo",
            level: "desafio",
            prompt:
              "O autor da captura acima diz que está tudo dentro, porque a frequência é a máxima permitida. Conte as casas, de 250 ns cada, e compare com a tabela. Complete a ficha.",
            lang: "texto",
            template: `Periodo de SCL, de uma subida a outra ....... 2500 ns
Frequencia de SCL ........................... {{1}} kHz
SCL em 0, medido ............................ {{2}} ns
SCL em 0, minimo da tabela .................. {{3}} ns
Dado parado antes de SCL subir, medido ...... {{4}} ns

Simbolo do tempo que nao cumpre a tabela: {{5}}`,
            blanks: [
              { accept: ["400"] },
              { accept: ["1250", "1.250"] },
              { accept: ["1300", "1.300"] },
              { accept: ["1000", "1.000"] },
              { accept: ["tLOW", "t LOW", "t_LOW", "LOW"], ignoreCase: true },
            ],
            hints: [
              "Frequência é 1 dividido pelo período: 1 / 0,0000025 s.",
              "SCL fica 5 casas em 0 e 5 em 1. Para o setup, conte da mudança de SDA até a próxima subida de SCL.",
              "Um dos dois meios períodos tem um mínimo maior que a metade.",
            ],
            explain:
              "Com o clock meio a meio, 400 kHz dá 1250 ns em cada nível, e o nível baixo pede 1300. Pode funcionar na bancada e falhar no frio, com outra peça. Alongue o tempo em 0 e encurte o tempo em 1, que só pede 600. Frequência dentro do limite não garante os outros tempos.",
          },
        },
      ],
    },
    {
      id: "a-tabela-de-bits",
      title: "A tabela de bits",
      covers: ["ingles-tecnico-e-datasheets--tabelas-de-registradores"],
      blocks: [
        {
          k: "texto",
          text: "Um registrador é um endereço que comanda o hardware. O manual dá a base do periférico numa tabela e o deslocamento, `offset`, em cada registrador: some os dois. No RP2350, o bloco dos pinos começa em `0x40028000`, e o registrador `INTR0`, em `0x230`. O endereço é `0x40028230`.",
        },
        {
          k: "tabela",
          caption: "Como ler cada coluna",
          head: ["Coluna", "O que diz"],
          rows: [
            ["Bits", "Onde o campo está: `5:4` são dois bits"],
            ["Type RW", "Você lê e escreve"],
            ["Type RO", "Só lê. Escrever não faz nada"],
            ["Type WC ou W1C", "Write 1 to clear: escrever 1 apaga, escrever 0 não mexe"],
            ["Reset", "Quanto vale ao ligar"],
            ["Reserved", "Não é seu: mantenha como está"],
          ],
        },
        {
          k: "texto",
          text: "Leia um de verdade. No registrador de controle de cada pino do RP2350, o campo `FUNCSEL`, nos bits `4:0`, do tipo RW, escolhe quem manda no pino: 1 é SPI, 2 é UART, 5 é o seu programa. Isso se chama pin mux. O reset é `0x1f`, e a lista diz que 31 é `null`: ninguém. Por isso um pino recém-ligado não obedece a nada até você escolher a função dele.",
        },
        {
          k: "texto",
          text: "O `WC` parece ao contrário, e tem motivo. A flag é o hardware avisando que algo aconteceu. Se você apagasse escrevendo 0, a leitura e a escrita teriam de acertar todas as outras flags, e uma que subisse no meio se perderia. Do jeito que é, você aponta só a que tratou.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "apagar-uma-so",
            title: "Apagar uma só",
            level: "pratica",
            prompt:
              "Lido agora, o `INTR0` do RP2350 vale `0x00000C08`: há três avisos esperando. O programa já tratou a subida do GPIO2, e só ela. Monte o valor que ele deve escrever no registrador. Todos os campos abaixo são do tipo WC.",
            register: {
              name: "IO_BANK0 INTR0 (valor a escrever)",
              bits: 32,
              initial: 0,
              fields: [
                { name: "GPIO3_EDGE_HIGH", high: 15, low: 15, text: "O GPIO3 subiu." },
                { name: "GPIO3_EDGE_LOW", high: 14, low: 14, text: "O GPIO3 desceu." },
                { name: "GPIO2_EDGE_HIGH", high: 11, low: 11, text: "O GPIO2 subiu." },
                { name: "GPIO2_EDGE_LOW", high: 10, low: 10, text: "O GPIO2 desceu." },
                { name: "GPIO1_EDGE_HIGH", high: 7, low: 7, text: "O GPIO1 subiu." },
                { name: "GPIO1_EDGE_LOW", high: 6, low: 6, text: "O GPIO1 desceu." },
                { name: "GPIO0_EDGE_HIGH", high: 3, low: 3, text: "O GPIO0 subiu." },
                { name: "GPIO0_EDGE_LOW", high: 2, low: 2, text: "O GPIO0 desceu." },
              ],
            },
            target: 0x800,
            hints: [
              "Em campo WC, o que acontece com a flag onde você escreve 0?",
              "Só um bit em 1. Qual deles é o GPIO2 subindo?",
            ],
            explain:
              "É `0x800`. O reflexo de escrever `INTR0 |= 0x800` leria `0xC08` e escreveria `0xC08` de volta: apaga as três, e dois eventos somem sem ninguém tratar. Em registrador WC se usa `=`, com a máscara do que foi tratado.",
          },
        },
      ],
    },
    {
      id: "o-defeito-e-do-chip",
      title: "O defeito é do chip",
      covers: ["ingles-tecnico-e-datasheets--erratas"],
      blocks: [
        {
          k: "texto",
          text: "Errata é a lista de defeitos que o próprio fabricante achou depois de vender. Cada item tem um código, o que acontece, que revisões do silício afeta (`Affects`), como contornar (`Workaround`) e se foi corrigido (`Fixed by`). A revisão vem marcada no encapsulamento, e muitas vezes também num registrador. O botão da abertura é o item RP2350-E9, que afeta a revisão A2 e foi corrigido na A3.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "RP2350 Datasheet, release 9, D.5.1 (trechos)",
          code: `Affects      RP2350 A2
Description  ... typically around 120 uA). This leakage will hold the pad
             at around 2.2 V ...
Workaround   ... enable the input buffer by setting GPIO0.IE immediately
             before reading, and then re-disable immediately afterwards.
             ... Alternatively an external pull-down of 8.2 kOhm or less
             can be used.`,
          notes: [
            {
              from: 2,
              to: 3,
              text: "`leakage` é fuga: em vez de 1 µA, 120. `hold` é segurar: o pino fica preso em 2,2 V.",
            },
            { from: 4, to: 5, text: "Ligue a entrada logo antes de ler e desligue logo depois." },
            { from: 6, to: 7, text: "Ou ponha um resistor de fora, de 8,2 kΩ ou menos." },
          ],
        },
        {
          k: "texto",
          text: "Refaça a conta de antes. Para escoar 120 µA, até o pull-down mais forte da tabela, o de 36 kΩ, precisaria de 4,3 V em cima dele. A placa só tem 3,3. O pull-down perde, e 2,2 V já conta como 1. Nenhum erro no seu programa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "o-contorno-da-errata",
            title: "O contorno da errata",
            level: "pratica",
            prompt:
              "Aplique o contorno por software em `le_botao`. `gpio_set_input_enabled(pino, true)` liga a entrada do pino, e com `false` desliga. `gpio_get(pino)` lê, e neste simulador só funciona com a entrada ligada. A função devolve `true` com o botão apertado e termina sempre com a entrada desligada.",
            setup: `#include <stdbool.h>
static bool ligada_ = true, apertado_ = false, preso_ = false;
static int leituras_ = 0;
static void acomoda_(void) {
    if (apertado_) preso_ = ligada_;
    else if (!ligada_) preso_ = false;
}
void gpio_set_input_enabled(unsigned pino, bool liga) {
    if (pino != 15) return;
    if (liga && !ligada_ && !apertado_) preso_ = false;
    ligada_ = liga;
    acomoda_();
}
bool gpio_get(unsigned pino) {
    if (pino != 15) return false;
    leituras_++;
    return ligada_ && (apertado_ || preso_);
}
static void dedo_(bool aperta) {
    if (aperta) apertado_ = true;
    acomoda_();
    apertado_ = aperta;
    acomoda_();
}
`,
            starter: `#include <stdbool.h>

#define BOTAO 15

bool le_botao(void) {
    return gpio_get(BOTAO);
}
`,
            solution: `#include <stdbool.h>

#define BOTAO 15

bool le_botao(void) {
    gpio_set_input_enabled(BOTAO, true);
    bool apertado = gpio_get(BOTAO);
    gpio_set_input_enabled(BOTAO, false);
    return apertado;
}
`,
            tests: [
              {
                name: "botão apertado: lê 1",
                hint: "A leitura precisa acontecer com a entrada ligada.",
                expr: "({ dedo_(true); le_botao(); le_botao(); })",
                expect: "1",
              },
              {
                name: "botão solto depois de apertado: lê 0",
                hint: "Se a entrada estiver ligada quando o dedo sai, o pino fica preso em 2,2 V.",
                expr: "({ dedo_(false); le_botao(); dedo_(true); le_botao(); dedo_(false); le_botao(); })",
                expect: "0",
              },
              {
                name: "vinte apertos seguidos, todos certos",
                expr: "({ int erros = 0; le_botao(); for (int i = 0; i < 20; i++) { dedo_(true); erros += !le_botao(); dedo_(false); erros += le_botao(); } erros; })",
                expect: "0",
              },
              {
                name: "a entrada termina desligada",
                hint: "O `return` sai da função. Guarde o que leu antes de desligar.",
                expr: "({ dedo_(true); le_botao(); int a = ligada_; dedo_(false); le_botao(); a * 10 + ligada_; })",
                expect: "0",
              },
            ],
            hints: [
              "São três passos, na ordem do texto em inglês: enable, read, re-disable.",
              "Guarde a leitura numa variável `bool`, desligue a entrada e só então devolva.",
            ],
            explain:
              "Com a entrada desligada a fuga não existe, e o pull-down tem tempo de levar o pino a 0. O contorno serve para um botão lido de vez em quando. Para um sinal rápido, ou um pino lido pelo PIO, a própria errata manda usar o resistor externo. Deixe no código um comentário com `RP2350-E9`: quem vier depois acha a página.",
          },
        },
      ],
    },
    {
      id: "escrever-para-quem-nao-viu",
      title: "Escrever para quem não viu",
      covers: [
        "ingles-tecnico-e-datasheets--vocabulario-tecnico-em-ingles",
        "ingles-tecnico-e-datasheets--escrita-tecnica",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um dia o defeito está na biblioteca dos outros, e você precisa contar. Quem vai ler não viu a sua bancada e talvez também não fale inglês em casa. Frases curtas, no presente, uma ideia cada. Verbo de commit e de pull request é uma ordem: `Fix first reading`, `Add offset register`. E cuidado com palavra que parece português.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "palavras-que-enganam",
            title: "Palavras que enganam",
            level: "aquecimento",
            prompt: "Ligue cada frase tirada de manual ou de issue ao que ela quer dizer.",
            pairs: [
              { left: "The pin eventually goes low", right: "O pino acaba indo a 0" },
              { left: "It actually needs a pull-up", right: "Na verdade, precisa de um pull-up" },
              { left: "We assume a 3.3 V supply", right: "Supomos alimentação de 3,3 V" },
              { left: "A sensible default is 100 kHz", right: "Um bom valor inicial é 100 kHz" },
              { left: "The board currently uses 5 V", right: "Hoje a placa usa 5 V" },
              { left: "The pin must be left floating", right: "É obrigatório deixar o pino solto" },
            ],
            hints: [
              "`Eventually` não é de vez em quando, e `actually` não é hoje.",
              "`Must` obriga. Quem só recomenda é `should`.",
            ],
            explain:
              'Para dizer de vez em quando, escreva `sometimes`. A diferença entre `must` e `should` decide projeto: o primeiro é exigência, o segundo é conselho. Quem traduz os dois como "deve" perde essa informação.',
          },
        },
        {
          k: "texto",
          text: "Uma issue responde a cinco perguntas, sempre as mesmas. O que você fez, em passos que outra pessoa consiga repetir? O que esperava? O que apareceu, com o valor exato? Quantas vezes em quantas tentativas? Com que versão e que placa? Deixe de fora o que você acha que é a causa, ou ponha no fim, começando por `I suspect`. Palpite no título manda quem lê procurar no lugar errado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "a-issue-da-primeira-leitura",
            title: "A issue da primeira leitura",
            level: "desafio",
            prompt:
              "Escreva em inglês, em texto simples, a issue para a biblioteca `tmp117`. O que você viu:\n- a versão é a 1.3.0, num Raspberry Pi Pico 2;\n- ao ligar a placa e ler logo em seguida, a primeira leitura às vezes é −256 °C: em 3 de cada 10 partidas;\n- a segunda leitura é normal, perto de 24 °C.\nPonha um título que diga o defeito, os passos numerados, o esperado, o obtido e o ambiente.",
            starter: "Sensor not working\n\nThe sensor don't work. Please help!!!",
            rules: [
              {
                name: "O título diz o defeito",
                must: ["(?<![\\s\\S])[^\\n]*(-|−|minus )\\s?256"],
                fix: "Ponha na primeira linha o valor errado que aparece. É ele que outra pessoa vai buscar.",
              },
              {
                name: "Há passos numerados para reproduzir",
                must: ["^\\s*(step )?1 ?[-.):]\\s*\\S+[\\s\\S]*^\\s*(step )?2 ?[-.):]\\s*\\S+"],
                fix: "Escreva `Steps to reproduce:` e, embaixo, `1.` e `2.`, um por linha.",
              },
              {
                name: "O corpo diz o esperado e o obtido",
                must: [
                  "\\b(expect\\w*|should|must)\\b[^\\w.!?]*\\w|\\b\\d{2}\\b[^\\n.]*\\bexpect",
                  "\\n[\\s\\S]*(-|−|minus )\\s?256",
                ],
                fix: "Escreva `Expected:` com a leitura que deveria aparecer e `Actual:` com o valor errado, com o sinal.",
              },
              {
                name: "Diz com que frequência acontece",
                must: [
                  "\\b(3|three)\\b[^\\n.]{0,20}(\\b(of|in)\\b|/)[^\\n.]{0,12}\\b(10|ten)\\b|\\b(10|ten)\\b[^\\n.]{0,20}\\b(3|three)\\b|\\b(30|thirty) ?(%|per ?cent)|\\bsometimes\\b|\\boccasional|\\bintermittent|(\\bnot|n.t) (happen |occur )?(always|every)\\b",
                ],
                fix: "Dê o número, `3 out of 10`, ou `sometimes`. `Eventually` quer dizer outra coisa.",
              },
              {
                name: "Diz a versão e a placa",
                must: ["1\\.3\\.0", "pico ?2"],
                fix: "Faltou o ambiente: a versão da biblioteca e a placa.",
              },
              {
                name: "Está em inglês",
                mustNot: [
                  "\\b(não|nao|passos|esperado|obtido|leitura|temperatura|placa|versão|versao|quando|ligar|partidas|segunda|perto)\\b",
                ],
                fix: "Sobrou uma palavra em português.",
              },
            ],
            model:
              "First reading after power-up is sometimes -256 C\n\nSteps to reproduce:\n1. Power up the board.\n2. Read the temperature right away.\n\nExpected: a valid temperature, about 24 C.\nActual: the first reading is -256 C in 3 out of 10 power-ups. The second reading is fine.\n\nEnvironment: tmp117 1.3.0, Raspberry Pi Pico 2.",
            hints: [
              "Comece pelo título: que valor aparece, e em que leitura?",
              "O esqueleto é `Steps to reproduce:`, `Expected:`, `Actual:` e `Environment:`.",
              "Frequência com número vale mais que advérbio: `in 3 out of 10 power-ups`.",
            ],
            explain:
              'Com o −256 no título, quem conhece o chip responde em um minuto: a folha do TMP117 diz que o registrador vale −256 °C até a primeira conversão terminar. A biblioteca lê cedo demais. "Não funciona" teria rendido três dias de perguntas.',
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "a-ficha-de-uma-pagina",
    title: "A ficha de uma página",
    level: "desafio",
    prompt:
      "Monte a ficha que vai junto do seu projeto: um TMP117 ligado a um RP2350, os dois em 3,3 V. Só use os trechos das folhas que estão no alto. Em cada linha entra o valor que garante o projeto no pior caso. Onde a folha dá uma fórmula, faça a conta com duas casas.",
    lang: "texto",
    template: `TMP117, SNOSD82D                                   MIN    TYP    MAX
6.1 Supply voltage, V+                             -0.3           6      V
6.3 Supply voltage, V+, -55 to 150 C               1.8    3.3    5.5    V
6.5 VIL, input logic low level, SCL, SDA                         0.3*(V+) V
6.5 Quiescent current, 1 Hz, 8 averages, 25 C             16     22     uA
6.5 Conversion time, one-shot mode                 13     15.5   17.5   ms
6.7 SCL operating frequency                        1             400    kHz
RP2350, release 9, table 1683, IOVDD = 3.3 V
VOL, output voltage low                            0             0.5    V

FICHA DO PROJETO
Alimentacao do TMP117: de {{1}} V a {{2}} V
Corrente do sensor na conta da bateria: {{3}} uA
Espera depois de pedir uma leitura avulsa: no minimo {{4}} ms
SCL: no maximo {{5}} kHz
Para o TMP117 ler 0 em SCL, a tensao precisa ficar abaixo de {{6}} V
O RP2350, em 0, deixa no pino no maximo {{7}} V
O nivel baixo serve (sim ou nao): {{8}}`,
    blanks: [
      { accept: ["1,8", "1.8", "1,80", "1.80"] },
      { accept: ["5,5", "5.5", "5,50", "5.50"] },
      { accept: ["22"] },
      { accept: ["17,5", "17.5", "17,50", "17.50"] },
      { accept: ["400"] },
      { accept: ["0,99", "0.99"] },
      { accept: ["0,5", "0.5", "0,50", "0.50"] },
      { accept: ["sim", "s", "yes"], ignoreCase: true },
    ],
    hints: [
      "Uma das duas linhas de Supply voltage fala de dano, e não de projeto.",
      "Para corrente e tempo, o que atrapalha é o maior. Para um pino que deveria estar em 0, também.",
      "VIL é 0,3 × 3,3. Compare com o que o RP2350 deixa no pino no pior caso.",
    ],
    explain:
      "Sobram 0,49 V entre o que um garante e o que o outro aceita: serve. No I2C a conta é do 0, porque o 1 quem faz é o resistor de pull-up, e não o pino. Esta ficha, com o número da tabela e a revisão do documento em cada linha, é o que um colega consegue conferir em cinco minutos. Faça a mesma com o seu próximo sensor, e cole a página ao lado de cada valor.",
  },
  recap: [
    "Limite e pino, datasheet. Registrador, reference manual. Comportamento estranho, errata.",
    "Absolute Maximum é onde estraga. Projete dentro do Recommended Operating Conditions.",
    "`Typ` ninguém garante. Na conta entra o `min` ou o `max` que te atrapalha, na condição escrita.",
    "No diagrama de tempo, a seta dá o nome, e a tabela dá o número. Confira todos, e não só a frequência.",
    "Campo W1C se apaga escrevendo só o bit tratado, com `=`. `|=` apaga os outros junto.",
    "Issue boa tem o valor errado no título, passos, esperado, obtido, frequência e versão.",
  ],
};
