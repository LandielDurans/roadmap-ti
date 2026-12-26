import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "c-para-embarcados",
  opening:
    "O monitor do freezer passou o dia na bancada marcando 25 °C, sem um erro. Colocado no lugar, a tela mostra 238 °C. O sensor está bom, a fiação também, e o código compila sem aviso nenhum. O defeito está em uma linha de C que faz exatamente o que alguém escreveu: juntar dois bytes sem pensar no sinal.",
  goal: "No fim você lê um número com sinal a partir de bytes crus, muda um campo de registrador sem tocar nos vizinhos, divide dados com uma interrupção e escreve uma máquina de estados que roda sem comportamento indefinido.",
  chapters: [
    {
      id: "largura-e-sinal",
      title: "Largura e sinal: onde nasce o 238 °C",
      covers: ["c-para-embarcados--tipos-de-tamanho-fixo"],
      blocks: [
        {
          k: "texto",
          text: "O tamanho de `int` muda de chip para chip: 16 bits num ATmega328P, 32 num Cortex-M. Um contador que funciona num estoura no outro. Por isso firmware usa `<stdint.h>`, em que o nome do tipo diz quantos bits ele tem. Para verdadeiro e falso, `bool`, de `<stdbool.h>`.",
        },
        {
          k: "tabela",
          caption: "Os tipos que você mais vai usar",
          head: ["Tipo", "Faixa", "Onde aparece"],
          rows: [
            ["`uint8_t`", "0 a 255", "byte de serial, SPI ou I2C"],
            ["`int16_t`", "-32768 a 32767", "leitura de sensor com sinal"],
            ["`uint32_t`", "0 a 4294967295", "registrador, contador de milissegundos"],
            ["`size_t`", "sem sinal, do tamanho do endereço", "tamanho de vetor"],
          ],
        },
        {
          k: "texto",
          text: "Um sensor de 12 bits entrega a temperatura em complemento de dois, em passos de 1/16 de grau. A -18 °C ele manda `0xEE` e `0x00`. Juntos e deslocados, os bits formam 3808. O bit 11 está ligado, e ele quer dizer número negativo, mas só para quem sabe que o valor tem 12 bits. Um `int16_t` procura o sinal no bit 15.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Os mesmos bytes, duas leituras",
          code: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint8_t msb = 0xEE, lsb = 0x00;
    uint16_t cru = (uint16_t)((msb << 4) | (lsb >> 4));

    printf("cru: %u\\n", cru);
    printf("sem sinal: %d C\\n", cru / 16);

    if (cru & 0x800u) {
        cru |= 0xF000u;
    }
    printf("com sinal: %d C\\n", (int16_t)cru / 16);
    return 0;
}`,
          notes: [
            {
              from: 6,
              text: "`msb` tem 8 bits, mas `msb << 4` não perde nada: antes da conta ele vira `int`.",
            },
            {
              from: 11,
              to: 13,
              text: "Extensão de sinal: copia o bit 11 para os bits 12 a 15.",
            },
          ],
          output: "cru: 3808\nsem sinal: 238 C\ncom sinal: -18 C",
        },
        {
          k: "texto",
          text: "A nota da linha 6 esconde uma regra que derruba até gente experiente. Em C, um operando menor que `int` vira `int` antes da operação. É a promoção de inteiros. A soma de dois `uint8_t` não dá a volta em 255; o corte só acontece quando você guarda o resultado num `uint8_t`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "promocao-de-inteiros",
            title: "Quanto dá 200 + 100?",
            prompt:
              "Escreva as três linhas que este programa imprime. Pense em que tipo cada conta é feita, e só depois em que tipo ela é guardada.",
            level: "aquecimento",
            lang: "c",
            code: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint8_t a = 200;
    uint8_t b = 100;
    uint8_t soma = a + b;

    printf("%d\\n", a + b);
    printf("%d\\n", soma);
    printf("%d\\n", ~a == 55);
    return 0;
}`,
            accept: ["300\n44\n0"],
            hints: [
              "`a + b` é uma conta entre dois `int`. Só a variável `soma` tem 8 bits.",
              "300 menos 256 dá 44. Em `~a`, o `~` age sobre os 32 bits do `int`, e o resultado é -201.",
            ],
            explain:
              "Na terceira linha, inverter 200 em 8 bits daria 55, mas `~a` é feito em `int` e vale -201. Numa comparação com registrador ou soma de verificação, isso vira um `if` que nunca entra. O conserto é converter de volta: `(uint8_t)~a == 55`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "decimos-de-grau",
            title: "Conserte o monitor do freezer",
            prompt:
              "Escreva `int16_t decimos_de_grau(uint8_t msb, uint8_t lsb)`, que devolve décimos de grau: 25 °C é 250, e -18 °C é -180.\n- Os 12 bits altos de `msb` e `lsb` juntos trazem a temperatura em complemento de dois, em passos de 1/16 °C.\n- Os 4 bits baixos de `lsb` são lixo e não mudam o resultado.\n- A divisão pode cortar as casas que sobram.\nA conta inteira sai com inteiros: você não precisa de `float`.",
            level: "pratica",
            starter: `#include <stdint.h>

int16_t decimos_de_grau(uint8_t msb, uint8_t lsb) {
    // Funciona acima de zero. E no freezer?
    uint16_t cru = (uint16_t)((msb << 4) | (lsb >> 4));
    return cru * 10 / 16;
}
`,
            solution: `#include <stdint.h>

int16_t decimos_de_grau(uint8_t msb, uint8_t lsb) {
    uint16_t cru = (uint16_t)((msb << 4) | (lsb >> 4));
    if (cru & 0x800u) {
        cru |= 0xF000u;
    }
    return (int16_t)((int16_t)cru * 10 / 16);
}
`,
            tests: [
              { name: "25 °C na bancada", expr: "decimos_de_grau(0x19, 0x00)", expect: "250" },
              {
                name: "-18 °C no freezer",
                expr: "decimos_de_grau(0xEE, 0x00)",
                expect: "-180",
                hint: "O bit 11 diz que o número é negativo. Quem precisa ficar sabendo é o `int16_t`.",
              },
              {
                name: "-0,5 °C",
                expr: "decimos_de_grau(0xFF, 0x80)",
                expect: "-5",
                hint: "A multiplicação precisa receber o valor já com sinal.",
              },
              {
                name: "o lixo de lsb não muda nada",
                expr: "decimos_de_grau(0x19, 0x0F)",
                expect: "250",
              },
              {
                name: "o lixo também não muda nada abaixo de zero",
                expr: "decimos_de_grau(0xEE, 0x0F)",
                expect: "-180",
                hint: "Tire os 4 bits baixos de `lsb` antes de fazer a conta.",
              },
              {
                name: "o maior valor possível",
                expr: "decimos_de_grau(0x7F, 0xF0)",
                expect: "1279",
              },
              {
                name: "o menor valor possível, -128 °C",
                expr: "decimos_de_grau(0x80, 0x00)",
                expect: "-1280",
              },
            ],
            hints: [
              "Teste o bit 11 com a máscara `0x800u`.",
              "Se ele estiver ligado, ligue os bits 12 a 15 com `cru |= 0xF000u;`.",
              "Converta para `int16_t` antes de multiplicar: `(int16_t)cru * 10 / 16`.",
            ],
            explain:
              "Guardar décimos num inteiro evita `float`, que em chip sem unidade de ponto flutuante custa dezenas de ciclos por conta. A extensão de sinal aparece na maioria dos sensores de 10, 12 ou 14 bits: procure `two's complement` no manual dele.",
          },
        },
      ],
    },
    {
      id: "bits-de-registrador",
      title: "Um bit por vez, sem tocar nos vizinhos",
      covers: ["c-para-embarcados--operadores-bitwise"],
      blocks: [
        {
          k: "texto",
          text: "Um registrador é uma palavra de 32 bits em que cada pedaço comanda uma coisa. O `MODER` da porta A guarda a direção de 16 pinos, 2 bits para cada um. Se você escreve a palavra inteira para mudar o pino 5, desconfigura os outros 15, e a serial que estava em PA9 para de falar. A solução é ler, trocar só os seus bits e escrever de volta.",
        },
        {
          k: "tabela",
          caption: "Com `m = 1u << n`, a máscara do bit n",
          head: ["Quero", "Escrevo", "Por que funciona"],
          rows: [
            ["ligar", "`reg |= m;`", "`x | 0` é `x`: os outros ficam"],
            ["desligar", "`reg &= ~m;`", "`x & 1` é `x`, e só o bit n recebe 0"],
            ["trocar", "`reg ^= m;`", "`x ^ 1` inverte, `x ^ 0` mantém"],
            ["testar", "`if (reg & m)`", "sobra só o bit n: zero ou diferente de zero"],
          ],
        },
        {
          k: "comparacao",
          left: {
            title: "Só liga",
            verdict: "evite",
            text: "Se o campo valia `11`, continua `11`: o `|` nunca desliga um bit.",
            code: { lang: "c", code: "GPIOA->MODER |= 1u << 10;" },
          },
          right: {
            title: "Limpa e grava",
            verdict: "prefira",
            text: "Zera os 2 bits do pino 5 e então coloca `01`, seja qual for o valor anterior.",
            code: {
              lang: "c",
              code: "GPIOA->MODER = (GPIOA->MODER & ~(3u << 10))\n             | (1u << 10);",
            },
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O `u` de `1u` tem função",
          text: "`1 << 31` desloca um `int` com sinal, e o resultado não cabe nele: comportamento indefinido. `1u << 31` é uma conta sem sinal, com resultado certo. Escreva o `u` em toda máscara, assim você não precisa pensar em qual bit está.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "grava-campo",
            title: "Grave um campo de qualquer largura",
            prompt:
              "Escreva `void campo_grava(volatile uint32_t *reg, uint8_t pos, uint8_t largura, uint32_t valor)`.\n- Ela grava `valor` nos `largura` bits que começam em `pos` e não muda nenhum outro.\n- Se `valor` não couber no campo, os bits que sobram são descartados.\n- `largura` vai de 1 a 32, e `pos + largura` nunca passa de 32.",
            level: "pratica",
            setup: `#include <stdint.h>
#include <stdio.h>
static const char *hex(uint32_t v) {
    static char texto[11];
    snprintf(texto, sizeof texto, "0x%08X", v);
    return texto;
}
`,
            starter: `#include <stdint.h>

void campo_grava(volatile uint32_t *reg, uint8_t pos, uint8_t largura, uint32_t valor) {
    // Liga os bits do valor, mas não limpa o que havia antes.
    *reg |= valor << pos;
}
`,
            solution: `#include <stdint.h>

void campo_grava(volatile uint32_t *reg, uint8_t pos, uint8_t largura, uint32_t valor) {
    uint32_t mascara = (largura == 32) ? UINT32_MAX : (1u << largura) - 1u;
    *reg = (*reg & ~(mascara << pos)) | ((valor & mascara) << pos);
}
`,
            tests: [
              {
                name: "campo zerado recebe 01",
                expr: "hex(({ volatile uint32_t r = 0; campo_grava(&r, 10, 2, 1); r; }))",
                expect: "0x00000400",
              },
              {
                name: "campo que valia 11 passa a 01, e os vizinhos ficam",
                expr: "hex(({ volatile uint32_t r = 0xFFFFFFFF; campo_grava(&r, 26, 2, 1); r; }))",
                expect: "0xF7FFFFFF",
                hint: "Antes de ligar os bits novos, limpe o campo com `& ~`.",
              },
              {
                name: "valor grande demais não vaza para o vizinho",
                expr: "hex(({ volatile uint32_t r = 0; campo_grava(&r, 4, 3, 0xFF); r; }))",
                expect: "0x00000070",
                hint: "Corte o valor com a mesma máscara do campo.",
              },
              {
                name: "o bit 31 sozinho",
                expr: "hex(({ volatile uint32_t r = 0; campo_grava(&r, 31, 1, 1); r; }))",
                expect: "0x80000000",
                hint: "Com sinal, um 1 deslocado 31 casas não cabe no `int`. A máscara precisa ser `uint32_t`, feita com `1u`.",
              },
              {
                name: "largura de 32 bits troca o registrador inteiro",
                expr: "hex(({ volatile uint32_t r = 0x12345678; campo_grava(&r, 0, 32, 0xCAFEBABE); r; }))",
                expect: "0xCAFEBABE",
                hint: "`1u << 32` não é definido: o deslocamento tem de ser menor que a largura do tipo.",
              },
            ],
            hints: [
              "A máscara de um campo de N bits é `(1u << N) - 1u`: para 3 bits, `0b111`.",
              "Limpe com `*reg & ~(mascara << pos)` e some o valor cortado com `(valor & mascara) << pos`.",
              "Trate a largura 32 à parte: `(largura == 32) ? UINT32_MAX : (1u << largura) - 1u`.",
            ],
            explain:
              "As macros `MODIFY_REG` dos fabricantes fazem essa mesma conta. A leitura e a escrita são duas operações: se uma interrupção mexer no mesmo registrador entre elas, a mudança dela se perde. Para pinos de saída existe o `BSRR`, que liga ou desliga com uma escrita só.",
          },
        },
      ],
    },
    {
      id: "ponteiros-e-callbacks",
      title: "Ponteiros: ler um quadro, chamar uma função",
      covers: ["c-para-embarcados--ponteiros-e-callbacks"],
      blocks: [
        {
          k: "texto",
          text: "Um ponteiro guarda um endereço e o tipo do que mora lá. O tipo define o passo: somar 1 a um `uint32_t *` anda 4 bytes, somar 1 a um `uint8_t *` anda 1. É assim que uma função percorre um buffer recebido pela serial sem copiar nada.",
        },
        {
          k: "diagrama",
          caption:
            "Um quadro de 6 bytes no buffer: início, tamanho, três dados e a soma. `dados` é `buf + 2`, e continua dentro do mesmo vetor.",
          diagram: {
            type: "memoria",
            cells: [
              { label: "buf[0]", value: "0xAA", address: "0x20000000" },
              { label: "buf[1]", value: "3", address: "0x20000001" },
              { label: "buf[2]", value: "10", address: "0x20000002", accent: true },
              { label: "buf[3]", value: "20", address: "0x20000003" },
              { label: "buf[4]", value: "30", address: "0x20000004" },
              { label: "buf[5]", value: "60", address: "0x20000005" },
              { label: "dados", value: "0x20000002" },
            ],
            pointers: [{ from: 6, to: 2 }],
          },
        },
        {
          k: "texto",
          text: "O `const` antes do tipo é uma promessa: em `const uint8_t *buf`, a função lê e não escreve. O compilador cobra, e quem chama sabe que o buffer volta igual. Leia da direita para a esquerda: `uint8_t *const p` é outra coisa, um ponteiro fixo para dados que podem mudar.",
        },
        {
          k: "texto",
          text: "Função também tem endereço. Um driver de serial não sabe o que a sua aplicação quer fazer com cada byte, então recebe o endereço de uma função e a chama quando o byte chega. Isso é um callback.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "O driver avisa, a aplicação decide",
          code: `#include <stdint.h>
#include <stdio.h>

typedef void (*ao_receber_t)(uint8_t byte);

static ao_receber_t avisa;

void serial_registra(ao_receber_t f) {
    avisa = f;
}

void serial_chegou(uint8_t byte) {
    if (avisa) {
        avisa(byte);
    }
}

static void mostra(uint8_t byte) {
    printf("recebi 0x%02X\\n", byte);
}

int main(void) {
    serial_chegou(0x01);
    serial_registra(mostra);
    serial_chegou(0x02);
    return 0;
}`,
          notes: [
            {
              from: 4,
              text: "O `typedef` dá nome ao tipo. Sem ele, a assinatura vira um quebra-cabeça.",
            },
            {
              from: 13,
              text: "Ninguém registrado: o ponteiro é nulo, e chamar um ponteiro nulo trava o chip.",
            },
          ],
          output: "recebi 0x02",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "valida-quadro",
            title: "Não confie no que chega pela serial",
            prompt:
              "Um quadro é: `0xAA`, o tamanho N (de 0 a 255), N bytes de dados e um byte com a soma dos dados, só os 8 bits baixos dela. Escreva `const uint8_t *quadro_dados(const uint8_t *buf, size_t n, uint8_t *tam)`, em que `n` é quantos bytes chegaram.\n- Quadro completo e soma certa: grave N em `*tam` e devolva o endereço do primeiro dado.\n- Bytes que chegaram depois da soma são do próximo quadro: ignore-os.\n- Qualquer outro caso: devolva `NULL` e não mexa em `*tam`.\n- Nunca leia além dos `n` bytes.",
            level: "pratica",
            starter: `#include <stddef.h>
#include <stdint.h>

const uint8_t *quadro_dados(const uint8_t *buf, size_t n, uint8_t *tam) {
    // Acredita no tamanho que veio no quadro.
    *tam = buf[1];
    return buf + 2;
}
`,
            solution: `#include <stddef.h>
#include <stdint.h>

const uint8_t *quadro_dados(const uint8_t *buf, size_t n, uint8_t *tam) {
    if (n < 3 || buf[0] != 0xAA) {
        return NULL;
    }
    uint8_t tamanho = buf[1];
    if (n < (size_t)tamanho + 3) {
        return NULL;
    }

    const uint8_t *dados = buf + 2;
    uint8_t soma = 0;
    for (size_t i = 0; i < tamanho; i++) {
        soma += dados[i];
    }
    if (soma != dados[tamanho]) {
        return NULL;
    }

    *tam = tamanho;
    return dados;
}
`,
            tests: [
              {
                name: "quadro bom: os dados começam no terceiro byte",
                expr: "({ uint8_t b[] = {0xAA, 3, 10, 20, 30, 60}, t = 0; const uint8_t *d = quadro_dados(b, 6, &t); d ? d - b : -1; })",
                expect: "2",
              },
              {
                name: "quadro bom: o tamanho sai em *tam",
                expr: "({ uint8_t b[] = {0xAA, 3, 10, 20, 30, 60}, t = 0; quadro_dados(b, 6, &t); t; })",
                expect: "3",
              },
              {
                name: "soma que passa de 255 usa só os 8 bits baixos",
                expr: "({ uint8_t b[] = {0xAA, 2, 200, 100, 44}, t = 0; quadro_dados(b, 5, &t); t; })",
                expect: "2",
                hint: "200 + 100 é 300 em `int`. A soma do quadro tem 8 bits.",
              },
              {
                name: "soma errada devolve NULL",
                expr: "({ uint8_t b[] = {0xAA, 1, 5, 6}, t = 0; quadro_dados(b, 4, &t) == NULL; })",
                expect: "1",
              },
              {
                name: "soma errada também não muda *tam",
                expr: "({ uint8_t b[] = {0xAA, 1, 5, 6}, t = 77; quadro_dados(b, 4, &t); t; })",
                expect: "77",
                hint: "Grave `*tam` só depois da última conferência.",
              },
              {
                name: "quadro sem dados é um quadro bom",
                expr: "({ uint8_t b[] = {0xAA, 0, 0}, t = 77; const uint8_t *d = quadro_dados(b, 3, &t); (d ? d - b : -1) * 100 + t; })",
                expect: "200",
                hint: "Com N igual a 0, a soma de nenhum dado é 0 e o quadro tem 3 bytes.",
              },
              {
                name: "bytes do próximo quadro não atrapalham",
                expr: "({ uint8_t b[] = {0xAA, 1, 5, 5, 0xAA, 9}, t = 0; quadro_dados(b, 6, &t); t; })",
                expect: "1",
                hint: "Chegar mais que o necessário não é problema. Chegar menos é.",
              },
              {
                name: "tamanho mentiroso devolve NULL sem ler fora do vetor",
                expr: "({ uint8_t b[] = {0xAA, 255, 1}, t = 0; quadro_dados(b, 3, &t) == NULL; })",
                expect: "1",
                hint: "Compare N com `n` antes de percorrer os dados. E cuidado: num `uint8_t`, 255 + 3 dá 2.",
              },
              {
                name: "falta só o byte da soma",
                expr: "({ uint8_t b[] = {0xAA, 2, 1, 2}, t = 0; quadro_dados(b, 4, &t) == NULL; })",
                expect: "1",
                hint: "O quadro inteiro ocupa N + 3 bytes: início, tamanho, dados e soma.",
              },
              {
                name: "quadro recusado não muda *tam",
                expr: "({ uint8_t b[] = {0xBB, 1, 5, 5}, t = 77; quadro_dados(b, 4, &t); t; })",
                expect: "77",
              },
              {
                name: "nenhum byte ainda",
                expr: "({ uint8_t b[] = {0}, t = 0; quadro_dados(b, 0, &t) == NULL; })",
                expect: "1",
                hint: "Com `n` igual a 0, nem `buf[0]` pode ser lido.",
              },
              {
                name: "só o primeiro byte chegou",
                expr: "({ uint8_t b[] = {0xAA}, t = 0; quadro_dados(b, 1, &t) == NULL; })",
                expect: "1",
                hint: "O tamanho ainda não chegou: `buf[1]` não existe.",
              },
            ],
            hints: [
              "Um quadro sem dados tem 3 bytes. Se chegou menos que isso, não há o que conferir.",
              "O quadro inteiro ocupa N + 3 bytes. Só leia os dados se `n` chegar a isso.",
              "Some num `uint8_t` e compare com `dados[tamanho]`, que é o byte da soma. Grave `*tam` por último.",
            ],
            explain:
              "O tamanho veio de fora, e um cabo ruim ou um atacante escreve ali o que quiser. Ler `N` bytes sem comparar com o que chegou é a leitura fora dos limites, uma das falhas mais exploradas em dispositivos. Conferir primeiro e só então andar com o ponteiro vale para qualquer protocolo.",
          },
        },
      ],
    },
    {
      id: "volatile-static-extern",
      title: "Memória que muda sem você: `volatile`, `static` e `extern`",
      covers: ["c-para-embarcados--volatile-static-extern"],
      blocks: [
        {
          k: "texto",
          text: "O compilador supõe que só o seu programa mexe na memória. Se um laço lê a mesma variável mil vezes e nada nele a altera, ele lê uma vez e guarda o valor num registrador da CPU. Certo para uma conta, errado para um registrador de hardware ou uma variável que a interrupção atualiza. `volatile` diz: leia e escreva de verdade, toda vez que eu mandar.",
        },
        {
          k: "pense",
          question:
            "O laço `while (!pronto) { }` espera uma variável comum que a interrupção põe em 1. Funciona compilado sem otimização e trava com `-O2`. Por quê?",
          answer:
            "Sem otimização, o compilador lê `pronto` da memória a cada volta. Com `-O2`, ele vê que nada dentro do laço muda a variável, lê uma vez e repete o teste com a cópia. A interrupção escreve na memória, e ninguém mais olha para lá. Com `volatile`, cada volta lê de novo.",
        },
        {
          k: "texto",
          text: "`volatile` não protege contra interrupção no meio. Num MCU de 8 bits, ler um `uint32_t` são quatro leituras de um byte. Se o contador passar de `0x000000FF` para `0x00000100` entre elas, você junta metade do valor velho com metade do novo. O remédio é copiar com as interrupções desligadas, no menor trecho possível.",
        },
        {
          k: "diagrama",
          caption: "Uma leitura de 32 bits partida ao meio num MCU de 8 bits",
          diagram: {
            type: "sequencia",
            actors: ["main", "memória", "interrupção"],
            messages: [
              { from: 0, to: 1, label: "lê o byte baixo: 0xFF" },
              { from: 2, to: 1, label: "contador++: agora 0x0100" },
              { from: 0, to: 1, label: "lê o byte seguinte: 0x01" },
              { from: 1, to: 0, label: "main fica com 0x01FF: 511", dashed: true },
            ],
          },
        },
        {
          k: "lista",
          items: [
            "`static` numa variável de função: ela guarda o valor entre as chamadas. Recebe o valor inicial uma vez, antes do `main`.",
            "`static` numa função ou variável do arquivo: o nome não sai dali. É o que separa o interior de um módulo do que ele oferece.",
            "`extern` num `.h`: avisa que a variável existe, definida em um único `.c`. Prefira oferecer uma função que devolve o valor.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "tempo-pela-interrupcao",
            title: "Marque o tempo com o SysTick",
            prompt:
              "Faça o LED do PA5 piscar com 250 ms aceso e 250 ms apagado. O SysTick já chama `SysTick_Handler` a cada milissegundo. Conte os milissegundos ali e complete o laço principal. A função `espera` está certa, mas falta algo na declaração de `ms`. A onda do pino aparece quando você executa.",
            level: "pratica",
            board: { durationMs: 2000 },
            starter: `#include <fsk32.h>

static uint32_t ms;

void SysTick_Handler(void) {
    // Falta contar.
}

static void espera(uint32_t n) {
    uint32_t inicio = ms;
    while (ms - inicio < n) {
    }
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    SysTick_Config(SystemCoreClock / 1000u);

    while (1) {
        GPIOA->BSRR = 1u << 5;
        espera(250);
        // Falta apagar e esperar de novo.
    }
}
`,
            solution: `#include <fsk32.h>

static volatile uint32_t ms;

void SysTick_Handler(void) {
    ms++;
}

static void espera(uint32_t n) {
    uint32_t inicio = ms;
    while (ms - inicio < n) {
    }
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    SysTick_Config(SystemCoreClock / 1000u);

    while (1) {
        GPIOA->BSRR = 1u << 5;
        espera(250);
        GPIOA->BRR = 1u << 5;
        espera(250);
    }
}
`,
            tests: [
              {
                name: "PA5 troca a cada 250 ms",
                pin: { pin: 5, check: "alterna", halfPeriodMs: 250, tolerancePct: 1 },
                hint: "O LED precisa de duas esperas por ciclo: uma aceso, outra apagado.",
              },
              {
                name: "ms conta um por milissegundo",
                expr: "ms >= 1998 && ms <= 2000",
                expect: "1",
              },
            ],
            hints: [
              "No tratador, `ms++;` basta.",
              "`ms` muda fora do fluxo que o compilador enxerga: a declaração pede `volatile`.",
              "Para apagar: `GPIOA->BRR = 1u << 5;`, seguido de outra `espera(250);`.",
            ],
            explain:
              "`ms - inicio < n` continua certo quando `ms` dá a volta em 2 elevado a 32, depois de uns 49 dias, porque a subtração sem sinal também dá a volta. Comparar `ms < inicio + n` falha nesse dia. Num Cortex-M a leitura de 32 bits é uma instrução só, então aqui `volatile` é suficiente.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "contador-de-64-bits",
            title: "E se o contador tiver 64 bits?",
            prompt:
              "Num microcontrolador de 32 bits, a interrupção soma 1 a `static volatile uint64_t us;` a cada microssegundo. O `main` faz `uint64_t agora = us;`. De vez em quando, um registro sai com o horário errado por mais de uma hora. O que resolve?",
            level: "pratica",
            options: [
              {
                text: "Copiar `us` com as interrupções desligadas.",
                correct: true,
                feedback:
                  "A cópia são duas leituras de 32 bits. Sem interrupção no meio, as duas metades são do mesmo instante. Religue logo depois da cópia.",
              },
              {
                text: "Trocar a declaração para `volatile const uint64_t`.",
                correct: false,
                feedback:
                  "`const` impede a escrita pelo seu código, inclusive a da interrupção. A leitura continua em duas partes.",
              },
              {
                text: "Tirar o `volatile`, para o compilador ler de uma vez.",
                correct: false,
                feedback:
                  "A CPU tem registradores de 32 bits, e a leitura segue em duas partes. E o laço que espera `us` mudar pode travar.",
              },
              {
                text: "Aumentar a prioridade da interrupção que soma.",
                correct: false,
                feedback:
                  "Ela já interrompe o `main`. O problema é justamente ela entrar entre as duas leituras.",
              },
            ],
            hints: ["Quantas leituras de memória uma CPU de 32 bits faz para copiar 64 bits?"],
            explain:
              "Quando a metade baixa dá a volta entre as duas leituras, o erro é de 2 elevado a 32 microssegundos, cerca de 71 minutos. Guarde o estado das interrupções, desligue, copie e restaure. Outra saída é ler a metade alta antes e depois, e repetir se ela mudou. Há chips em que uma instrução só lê o par e recomeça se for interrompida, e o defeito some. Não conte com isso: a linguagem não promete.",
          },
        },
      ],
    },
    {
      id: "structs-e-alinhamento",
      title: "Structs: os bytes que você não escreveu",
      covers: ["c-para-embarcados--structs-unions-e-alinhamento"],
      blocks: [
        {
          k: "texto",
          text: "A CPU lê um `uint32_t` com mais facilidade em endereço múltiplo de 4. Para garantir isso, o compilador coloca bytes de preenchimento entre os campos. A `struct` ainda cresce no fim, até um múltiplo do maior alinhamento, para que em um vetor todos os elementos fiquem alinhados.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "A mesma informação em 8 ou 12 bytes",
          code: `#include <stddef.h>
#include <stdint.h>
#include <stdio.h>

typedef struct {
    uint8_t  porta;
    uint32_t contagem;
    uint16_t falhas;
} Solta;

typedef struct {
    uint32_t contagem;
    uint16_t falhas;
    uint8_t  porta;
} Ordenada;

int main(void) {
    printf("Solta: %zu bytes\\n", sizeof(Solta));
    printf("contagem comeca em %zu\\n", offsetof(Solta, contagem));
    printf("Ordenada: %zu bytes\\n", sizeof(Ordenada));
    return 0;
}`,
          notes: [
            {
              from: 6,
              to: 8,
              text: "1 byte, 3 de preenchimento, 4 bytes, 2 bytes e mais 2 no fim.",
            },
          ],
          output: "Solta: 12 bytes\ncontagem comeca em 4\nOrdenada: 8 bytes",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "ram-do-historico",
            title: "Quanta RAM a ordem dos campos custa?",
            prompt:
              "O histórico guarda 100 elementos de `struct { uint8_t id; uint32_t instante; uint8_t bateria; uint16_t temperatura; }`, num Cortex-M. Quantos bytes você economiza no vetor inteiro reordenando os campos do maior para o menor?",
            level: "pratica",
            answer: 400,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "Desenhe os deslocamentos: `id` em 0, `instante` em 4, `bateria` em 8. Onde pode começar um `uint16_t`?",
              "Do jeito original são 12 bytes. Na ordem 4, 2, 1, 1 não sobra buraco nenhum: 8 bytes.",
            ],
            explain:
              "São 1200 bytes contra 800. Num chip com 20 KB de RAM, 400 bytes são espaço para outro buffer. Confira sempre com `sizeof`, e trave o tamanho com `_Static_assert` quando ele importar.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`packed` tira os buracos e cria outro problema",
          text: "`__attribute__((packed))` gruda os campos, e um `uint32_t` pode cair em endereço ímpar. Acessar pelo nome do campo funciona, porque o compilador lê byte a byte. Pegar o endereço do campo e usar como `uint32_t *` causa HardFault num Cortex-M0. Copie para uma variável com `memcpy`.",
        },
        {
          k: "texto",
          text: "Campos de bits (`unsigned modo : 2;`) deixam o código legível, mas a ordem deles dentro da palavra é escolha do compilador. Use em dados internos, e máscaras em registradores e protocolos. Uma `union` mostra os mesmos bytes com dois tipos, e o resultado depende da ordem dos bytes no chip: num Cortex-M, o menos significativo vem primeiro. Para montar um número que veio da rede, desloque byte a byte.",
        },
      ],
    },
    {
      id: "fsm-sem-malloc",
      title: "Sem `malloc`, com uma tabela de estados",
      covers: ["c-para-embarcados--boas-praticas-sem-malloc-e-fsm"],
      blocks: [
        {
          k: "texto",
          text: "Um firmware fica ligado meses. Se ele reserva e devolve blocos de tamanhos variados, a memória vira pedaços pequenos entre blocos ocupados, e um dia um pedido falha com espaço livre de sobra. Ninguém está ali para reiniciar. Por isso o tamanho de tudo se decide na compilação: vetores `static`, com o limite num `#define` e um teste para quando enche.",
        },
        {
          k: "texto",
          text: "Outra fonte de defeito é o emaranhado de variáveis `ligado`, `esperando`, `ja_piscou`. Com três delas há oito combinações, e só algumas fazem sentido. A máquina de estados troca isso por um estado só e uma tabela que diz, para cada estado e evento, qual o próximo e o que fazer.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Bomba de uma caixa d'água",
          code: `#include <stddef.h>
#include <stdio.h>

typedef enum { PARADA, ENCHENDO, N_ESTADOS } Estado;
typedef enum { NIVEL_BAIXO, NIVEL_ALTO, N_EVENTOS } Evento;
typedef struct {
    Estado proximo;
    void (*acao)(void);
} Passo;

static void liga(void) { puts("liga a bomba"); }
static void desliga(void) { puts("desliga a bomba"); }

static const Passo TABELA[N_ESTADOS][N_EVENTOS] = {
    [PARADA]   = {[NIVEL_BAIXO] = {ENCHENDO, liga}, [NIVEL_ALTO] = {PARADA, NULL}},
    [ENCHENDO] = {[NIVEL_BAIXO] = {ENCHENDO, NULL}, [NIVEL_ALTO] = {PARADA, desliga}},
};

static Estado estado = PARADA;

void bomba_evento(Evento e) {
    const Passo *p = &TABELA[estado][e];
    estado = p->proximo;
    if (p->acao) {
        p->acao();
    }
}

int main(void) {
    bomba_evento(NIVEL_BAIXO);
    bomba_evento(NIVEL_BAIXO);
    bomba_evento(NIVEL_ALTO);
    return 0;
}`,
          notes: [
            { from: 14, text: "`static const`: fica na flash e não gasta RAM." },
            {
              from: 15,
              to: 16,
              text: "Cada par de estado e evento tem uma casa. A que você esqueceu fica com zeros, e aparece na revisão.",
            },
          ],
          output: "liga a bomba\ndesliga a bomba",
        },
        {
          k: "pense",
          question:
            "Um sensor com defeito manda `NIVEL_ALTO` com a bomba parada. O que o programa faz, e em que lugar do código isso foi decidido?",
          answer:
            "Continua em `PARADA` e não chama nada: é a casa `TABELA[PARADA][NIVEL_ALTO]`. Com variáveis soltas, um caso assim costuma nem aparecer no código, e ninguém percebe que faltou decidir.",
        },
        {
          k: "texto",
          text: "Num projeto, isso vira um módulo. O `bomba.h` mostra só `void bomba_evento(Evento e);` e o `enum` de eventos, com uma guarda contra inclusão dupla. O `bomba.c` guarda a tabela, o estado e as ações, tudo `static`. Quem usa não consegue mudar o estado por fora, e você troca o interior sem quebrar ninguém.",
        },
      ],
    },
    {
      id: "padroes-e-avisos",
      title: "Qual C, e com que avisos",
      covers: ["c-para-embarcados--padroes-c11-c17-c23"],
      blocks: [
        {
          k: "texto",
          text: "O padrão da linguagem é uma opção do compilador. C11 e C17 são a base segura: C17 só corrigiu textos do C11, e os compiladores de ARM atuais aceitam os dois. C23 (ISO/IEC 9899:2024) é o padrão em vigor, e o `gcc` o usa por padrão desde a versão 15. Num projeto, escolha sempre: a mesma linha muda de sentido de um para outro.",
        },
        {
          k: "tabela",
          caption: "O que muda no dia a dia",
          head: ["Recurso", "C11 e C17", "C23"],
          rows: [
            ["`bool`, `true`, `false`", "pedem `<stdbool.h>`", "são da linguagem"],
            ["checar na compilação", '`_Static_assert(x, "texto")`', "também `static_assert(x)`"],
            ["número em binário", "extensão do `gcc`", "`0b1010` é oficial"],
            ["`void f()`", "aceita qualquer argumento", "igual a `void f(void)`"],
          ],
        },
        {
          k: "texto",
          text: "Antes de comprar a briga por C23, veja a versão do compilador que o fabricante do chip entrega: muitas vezes ela está anos atrás. O caminho comum é `-std=c17`, com a lógica do projeto separada do hardware e testada no PC. Lá você liga os avisos e os sanitizers, que vigiam a execução e param na linha do defeito.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "linha-de-compilacao",
            title: "Monte a compilação de teste",
            prompt:
              "Complete o comando que compila os testes no PC: padrão C17, avisos comuns e extras, aviso tratado como erro, e os dois sanitizers, o de endereço e o de comportamento indefinido.",
            level: "aquecimento",
            lang: "bash",
            template:
              "gcc -std={{1}} -Wall {{2}} {{3}} -g \\\n    -fsanitize={{4}},undefined quadro.c teste.c -o teste",
            blanks: [
              { accept: ["c17", "c18", "iso9899:2017", "iso9899:2018"] },
              { accept: ["-Wextra"] },
              { accept: ["-Werror"] },
              { accept: ["address"] },
            ],
            hints: [
              "`-Wall` não liga todos os avisos. O complemento se chama `-Wextra`.",
              "`-Werror` faz a compilação falhar com qualquer aviso, e o sanitizer de memória é o `address`.",
            ],
            explain:
              "No chip não há espaço para os sanitizers, mas a lógica que não toca em registrador roda igual no PC. Rodar esses testes a cada mudança acha acesso fora do vetor e estouro de inteiro antes de a placa sair da gaveta.",
          },
        },
      ],
    },
    {
      id: "comportamento-indefinido",
      title: "Comportamento indefinido: funciona até não funcionar",
      covers: ["c-para-embarcados--comportamento-indefinido"],
      blocks: [
        {
          k: "texto",
          text: "Para algumas operações o padrão não promete nada: nem erro, nem valor, nem que o resto do programa continue. O compilador parte de que elas nunca acontecem e otimiza com base nisso. O efeito aparece longe da causa, ou some quando você põe um `printf`.",
        },
        {
          k: "lista",
          items: [
            "Estourar inteiro com sinal: `INT32_MAX + 1`. Sem sinal, a conta dá a volta e é definida.",
            "Ler ou escrever fora do vetor, mesmo que por um elemento.",
            "Deslocar por um número igual ou maior que a largura do tipo, ou `1 << 31` em `int`.",
            "Usar variável local que nunca recebeu valor.",
            "Aliasing: ler um vetor de `uint8_t` por um ponteiro `uint32_t *`. Além do tipo errado, o endereço pode estar desalinhado.",
          ],
        },
        {
          k: "codigo",
          lang: "c",
          title: "Um `<=` a mais, visto pelo sanitizer",
          code: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    int16_t leituras[4] = {250, 251, 249, 250};
    int32_t soma = 0;
    for (int i = 0; i <= 4; i++) {
        soma += leituras[i];
    }
    printf("%d\\n", (int)(soma / 4));
    return 0;
}`,
          notes: [
            {
              from: 7,
              text: "Com `i` igual a 4, a leitura cai no que estiver depois do vetor. Sem sanitizer, o programa imprime uma média errada e termina como se nada tivesse acontecido.",
            },
          ],
          output: "runtime error: index 4 out of bounds for type 'int16_t [4]'",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "revisao-de-firmware",
            title: "Revise antes de gravar na placa",
            prompt:
              "Marque as quatro linhas que causam comportamento indefinido. Quem chama garante `n` maior que zero, `bit` de 0 a 31, e que `p` aponta para 4 bytes válidos em qualquer endereço.",
            level: "pratica",
            lang: "c",
            code: `int32_t media(const int16_t *v, int n) {
    int32_t soma;
    for (int i = 0; i <= n; i++) {
        soma += v[i];
    }
    return soma / n;
}

uint32_t mascara(int bit) {
    return 1 << bit;
}

uint32_t le_u32(const uint8_t *p) {
    return *(const uint32_t *)p;
}`,
            lines: [2, 3, 10, 14],
            hints: [
              "Na primeira função há duas: uma é o valor com que a soma começa, a outra é a última volta do laço.",
              "Nas outras duas, pense no bit 31 e num `p` ímpar.",
            ],
            explain:
              "Consertos: `int32_t soma = 0;`, `i < n`, `1u << bit` e, em `le_u32`, montar o valor com deslocamentos ou `memcpy`. No `gcc` 16, `-Wall -Wextra` com `-O2` avisa só da primeira, e sem otimização não avisa de nenhuma. As outras aparecem nos sanitizers, e somente se um teste passar por elas.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "um-botao-tres-modos",
    title: "Um botão, três modos",
    prompt:
      "Termine o firmware de uma luminária com um botão só (PC13, para o GND) e um LED (PA5). Escreva `botao_passo`, que devolve o evento, e a `TABELA` de estados. O `main` já faz o resto, inclusive piscar.\n- Um toque liga e desliga. No modo pisca, um toque desliga.\n- Segurar por 800 ms entra no modo pisca, na hora em que o tempo se completa, sem esperar soltar. Vale em qualquer estado: quem já está no pisca recomeça nele.\n- Soltar depois de segurar não é toque.\n- O contato trepida e recebe esbarrões: só aceite uma leitura parada há 20 ms.",
    level: "desafio",
    board: {
      durationMs: 5750,
      inputs: [
        {
          pin: 45,
          label: "botão",
          events: [
            { atMs: 200, level: 0 },
            { atMs: 203, level: 1 },
            { atMs: 205, level: 0 },
            { atMs: 350, level: 1 },
            { atMs: 354, level: 0 },
            { atMs: 357, level: 1 },
            { atMs: 600, level: 0 },
            { atMs: 602, level: 1 },
            { atMs: 606, level: 0 },
            { atMs: 700, level: 1 },
            { atMs: 850, level: 0 },
            { atMs: 865, level: 1 },
            { atMs: 1000, level: 0 },
            { atMs: 1004, level: 1 },
            { atMs: 1008, level: 0 },
            { atMs: 2200, level: 1 },
            { atMs: 2203, level: 0 },
            { atMs: 2205, level: 1 },
            { atMs: 2870, level: 0 },
            { atMs: 2955, level: 1 },
            { atMs: 3400, level: 0 },
            { atMs: 3500, level: 1 },
            { atMs: 3700, level: 0 },
            { atMs: 4600, level: 1 },
            { atMs: 4850, level: 0 },
          ],
        },
      ],
    },
    starter: `#include <fsk32.h>
#include <stdbool.h>

typedef enum { DESLIGADO, LIGADO, PISCANDO, N_ESTADOS } Estado;
typedef enum { TOQUE, SEGUROU, N_EVENTOS, NENHUM } Evento;

static volatile uint32_t ms;

void SysTick_Handler(void) {
    ms++;
}

static void led(bool aceso) {
    GPIOA->BSRR = aceso ? (1u << 5) : (1u << 21);
}

// Leitura crua, com trepidação. Apertado leva o pino a 0.
static bool botao_apertado(void) {
    return (GPIOC->IDR & (1u << 13)) == 0;
}

// Chamada a cada milissegundo. Devolve TOQUE, SEGUROU ou NENHUM.
static Evento botao_passo(uint32_t agora) {
    (void)agora;
    return botao_apertado() ? TOQUE : NENHUM;
}

// Próximo estado para cada estado e evento.
static const Estado TABELA[N_ESTADOS][N_EVENTOS] = {
    [DESLIGADO] = {[TOQUE] = LIGADO},
};

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN | RCC_AHBENR_GPIOCEN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    GPIOC->PUPDR = (GPIOC->PUPDR & ~(3u << 26)) | (1u << 26);
    SysTick_Config(SystemCoreClock / 1000u);

    Estado estado = DESLIGADO;
    uint32_t entrou_em = 0;

    while (1) {
        uint32_t agora = ms;
        Evento e = botao_passo(agora);
        if (e != NENHUM) {
            estado = TABELA[estado][e];
            entrou_em = agora;
        }
        bool fase_acesa = ((agora - entrou_em) / 100u) % 2u == 0;
        led(estado == LIGADO || (estado == PISCANDO && fase_acesa));
        __WFI();
    }
}
`,
    solution: `#include <fsk32.h>
#include <stdbool.h>

typedef enum { DESLIGADO, LIGADO, PISCANDO, N_ESTADOS } Estado;
typedef enum { TOQUE, SEGUROU, N_EVENTOS, NENHUM } Evento;

static volatile uint32_t ms;

void SysTick_Handler(void) {
    ms++;
}

static void led(bool aceso) {
    GPIOA->BSRR = aceso ? (1u << 5) : (1u << 21);
}

// Leitura crua, com trepidação. Apertado leva o pino a 0.
static bool botao_apertado(void) {
    return (GPIOC->IDR & (1u << 13)) == 0;
}

// Chamada a cada milissegundo. Devolve TOQUE, SEGUROU ou NENHUM.
static Evento botao_passo(uint32_t agora) {
    static bool anterior;
    static bool aceito;
    static bool segurou;
    static uint32_t mudou_em;
    static uint32_t apertou_em;

    bool cru = botao_apertado();
    if (cru != anterior) {
        anterior = cru;
        mudou_em = agora;
    }
    if (cru != aceito && agora - mudou_em >= 20u) {
        aceito = cru;
        if (aceito) {
            apertou_em = agora;
            segurou = false;
        } else if (!segurou) {
            return TOQUE;
        }
    }
    if (aceito && !segurou && agora - apertou_em >= 800u) {
        segurou = true;
        return SEGUROU;
    }
    return NENHUM;
}

// Próximo estado para cada estado e evento.
static const Estado TABELA[N_ESTADOS][N_EVENTOS] = {
    [DESLIGADO] = {[TOQUE] = LIGADO,    [SEGUROU] = PISCANDO},
    [LIGADO]    = {[TOQUE] = DESLIGADO, [SEGUROU] = PISCANDO},
    [PISCANDO]  = {[TOQUE] = DESLIGADO, [SEGUROU] = PISCANDO},
};

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN | RCC_AHBENR_GPIOCEN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    GPIOC->PUPDR = (GPIOC->PUPDR & ~(3u << 26)) | (1u << 26);
    SysTick_Config(SystemCoreClock / 1000u);

    Estado estado = DESLIGADO;
    uint32_t entrou_em = 0;

    while (1) {
        uint32_t agora = ms;
        Evento e = botao_passo(agora);
        if (e != NENHUM) {
            estado = TABELA[estado][e];
            entrou_em = agora;
        }
        bool fase_acesa = ((agora - entrou_em) / 100u) % 2u == 0;
        led(estado == LIGADO || (estado == PISCANDO && fase_acesa));
        __WFI();
    }
}
`,
    tests: [
      {
        name: "o primeiro toque liga",
        pin: { pin: 5, check: "nivel", atMs: 480, level: 1 },
        hint: "Toque é apertar e soltar. O evento sai quando a soltura é aceita.",
      },
      {
        name: "o segundo toque desliga",
        pin: { pin: 5, check: "nivel", atMs: 800, level: 0 },
        hint: "O que a tabela diz para LIGADO com TOQUE?",
      },
      {
        name: "um esbarrão de 15 ms não é toque",
        pin: { pin: 5, check: "nivel", atMs: 950, level: 0 },
        hint: "Guarde o instante da última mudança e só aceite depois de 20 ms parado.",
      },
      {
        name: "com 700 ms apertado, nada mudou ainda",
        pin: { pin: 5, check: "nivel", atMs: 1700, level: 0 },
        hint: "Enquanto o botão está apertado ainda não dá para saber se é toque.",
      },
      {
        name: "no modo pisca, um toque desliga",
        pin: { pin: 5, check: "nivel", atMs: 3300, level: 0 },
        hint: "O que a tabela diz para PISCANDO com TOQUE?",
      },
      {
        name: "segurar com a luz acesa também entra no modo pisca",
        pin: { pin: 5, check: "nivel", atMs: 4670, level: 0 },
        hint: "A casa de LIGADO com SEGUROU ficou de fora, ou o LED não está piscando.",
      },
      {
        name: "segurar no modo pisca recomeça o pisca",
        pin: { pin: 5, check: "nivel", atMs: 5700, level: 1 },
        hint: "Casa esquecida na tabela vale 0, e 0 é DESLIGADO.",
      },
      {
        name: "ao todo, a luz acende 14 vezes: 2 nos toques e 12 piscando",
        pin: { pin: 5, check: "bordas", count: 14 },
        hint: "Compare as subidas com a onda do botão: o pisca começa ao completar 800 ms, e soltar depois disso não o encerra.",
      },
    ],
    hints: [
      "`botao_passo` precisa lembrar coisas entre as chamadas: a última leitura, quando ela mudou, o estado aceito e quando o aperto foi aceito. Use variáveis `static`.",
      "Aceite a leitura nova com `agora - mudou_em >= 20u`. Se aceitou uma soltura, e ainda não houve SEGUROU neste aperto, é TOQUE.",
      "A cada chamada, se está apertado, ainda não avisou e já se passaram 800 ms, marque que avisou e devolva SEGUROU. Na tabela, só TOQUE em DESLIGADO leva a LIGADO.",
    ],
    explain:
      "A aula inteira está aqui: máscaras para configurar dois pinos, `volatile` no contador da interrupção, `static` para a memória do botão, conta de tempo sem sinal e uma tabela `const` no lugar de `if` aninhado. Para um quarto modo, você acrescenta uma linha na tabela e o resto fica como está.",
  },
  recap: [
    "Use tipos de `<stdint.h>` e lembre que toda conta menor que `int` é feita em `int`.",
    "Para mudar um campo de registrador: limpe com `& ~`, grave com `|`, sempre com `1u`.",
    "`volatile` obriga a ler de novo. Não impede que uma interrupção entre no meio de uma leitura em partes.",
    "Ordem dos campos muda o `sizeof`. Confira com `sizeof` e `offsetof`, e trave com `_Static_assert`.",
    "Estado num `enum`, transições numa tabela `const`, memória reservada na compilação.",
    "Compile a lógica no PC com `-Wall -Wextra -Werror` e sanitizers: comportamento indefinido não avisa sozinho.",
  ],
};
