import type { Lesson } from "@/domain/lesson";

// Conferido em: FAA AD 2015-09-07 (cópia oficial no portal da EASA): contador que enche em 248 dias;
// folha de dados do TMP117 (TI, SNOSD82D), 7.6.9 e tabela 7-3: registrador Temp_Offset, 7,8125 m°C por
// unidade, somado à leitura, reset 0x0000. As contagens das tabelas e as saídas vêm de programas
// compilados com gcc e os sanitizers ligados.
export const lesson: Lesson = {
  topicId: "estruturas-de-dados-e-memoria",
  opening:
    "Em 2015, a agência de aviação dos Estados Unidos mandou desligar e religar, de tempos em tempos, a energia dos Boeing 787. Um avião ligado por 248 dias seguidos podia perder toda a energia elétrica alternada, em qualquer fase do voo. A causa está escrita na ordem: um contador dentro de um programa, que enche no 248º dia. O que acontece quando um contador enche?",
  goal: "No fim você diz em que dia um contador enche, escreve um número negativo em binário, monta um valor a partir dos bytes de um medidor, acha o laço que deixa um programa lento e escreve em C a fila circular que recebe os bytes de uma porta serial.",
  chapters: [
    {
      id: "o-contador-que-enche",
      title: "O contador que enche",
      covers: [
        "estruturas-de-dados-e-memoria--sistemas-numericos",
        "estruturas-de-dados-e-memoria--complemento-de-dois-e-overflow",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um byte tem oito bits, e cada um vale o dobro do vizinho da direita: 1, 2, 4, 8, até 128. Some os que estão ligados: `1010 0101` é 128 + 32 + 4 + 1, ou 165. Para escrever menos, corte o byte ao meio. Quatro bits formam um algarismo hexadecimal, de 0 a 9 e depois de A a F. `1010` é A, `0101` é 5, e o byte vira `0xA5`. O `0x` só avisa a base.",
        },
        {
          k: "texto",
          text: "O octal junta os bits de três em três e sobrevive nas permissões do Linux. Em C ele tem uma armadilha: um zero na frente já muda a base, e `010` vale 8.",
        },
        {
          k: "texto",
          text: "Com 8 bits cabem 256 valores. Sem sinal, vão de 0 a 255, e em C esse tipo se chama `uint8_t`. Some 1 a 255 e ele volta a 0: a linguagem garante essa volta. Para ter negativos, o bit da esquerda passa a valer −128 em vez de 128. É o complemento de dois. `1111 1111` vira −128 + 127, ou −1. Para escrever −5, faça 256 − 5 = 251, que é `0xFB`.",
        },
        {
          k: "tabela",
          caption: "Os mesmos bits, duas leituras",
          head: ["Bits", "Hexadecimal", "`uint8_t`", "`int8_t`"],
          rows: [
            ["`0000 0101`", "`0x05`", "5", "5"],
            ["`0111 1111`", "`0x7F`", "127", "127"],
            ["`1000 0000`", "`0x80`", "128", "−128"],
            ["`1111 1011`", "`0xFB`", "251", "−5"],
            ["`1111 1111`", "`0xFF`", "255", "−1"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "o-termometro-que-marca-a-mais",
            title: "O termômetro que marca a mais",
            level: "aquecimento",
            prompt:
              "O TMP117 é um termômetro digital com um registrador de correção de 16 bits, em complemento de dois. O chip soma esse valor a cada leitura, e cada unidade vale 7,8125 m°C. O seu marca 0,25 °C a mais que a referência. Escreva a correção.",
            register: {
              name: "Temp_Offset",
              bits: 16,
              initial: 0,
              fields: [
                {
                  name: "D",
                  high: 15,
                  low: 0,
                  text: "Correção somada à temperatura, em unidades de 7,8125 m°C, em complemento de dois.",
                },
              ],
            },
            target: 0xffe0,
            hints: [
              "0,25 °C são 250 m°C. Quantas unidades de 7,8125 cabem aí? E a correção soma ou tira?",
              "É −32. Em 16 bits, faça 65536 − 32.",
              "65504 é `0xFFE0`: os cinco bits da direita em 0 e todos os outros em 1.",
            ],
            explain:
              "−32 em 16 bits é `0xFFE0`. Quem grava `0x0020` soma em vez de tirar, e o erro dobra para 0,5 °C. Ligar todos os bits da esquerda é o que faz o número ser negativo e pequeno, e não enorme.",
          },
        },
        {
          k: "texto",
          text: "E o avião? A ordem não diz o tamanho do contador, mas dá para supor. O maior inteiro de 32 bits com sinal é 2.147.483.647. Contando centésimos de segundo, ele enche em 248,55 dias. A conclusão é desta aula, não do documento.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Com sinal, a volta não é garantida",
          text: "Quando uma soma passa do máximo de um `int`, o C chama isso de comportamento indefinido: o compilador supõe que nunca acontece, e nenhum resultado é garantido. Por isso contador que pode encher é sem sinal, como `uint32_t`. E tempo passado se calcula com `agora - antes`, conta que dá certo mesmo depois da volta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quando-o-relogio-da-a-volta",
            title: "Quando o relógio dá a volta?",
            level: "pratica",
            prompt:
              "Um firmware conta num `uint32_t` os milissegundos desde que ligou. Depois de quantos dias ligado ele volta a zero? Responda com uma casa decimal.",
            answer: 49.7,
            tolerance: 0.06,
            unit: "dias",
            hints: [
              "Sem sinal, 32 bits guardam 4.294.967.296 valores.",
              "Um dia tem 86.400 segundos, ou 86.400.000 milissegundos. Divida.",
            ],
            explain:
              "São 49,7 dias. O defeito que mora aí aparece depois de sete semanas, bem longe da bancada. Para achá-lo hoje, comece o contador perto do fim: ponha nele 4.294.960.000 e espere sete segundos.",
          },
        },
      ],
    },
    {
      id: "do-pedido-ao-laco",
      title: "Do pedido ao laço",
      covers: ["estruturas-de-dados-e-memoria--logica-de-programacao"],
      blocks: [
        {
          k: "texto",
          text: 'O dono da estufa pergunta: "passou de 30 graus quantas vezes ontem?". Antes de programar, feche o pedido. Entra uma lista de leituras e um limite. Sai um número. Três minutos seguidos acima do limite contam como uma vez. Lista vazia dá 0. Trinta graus exatos não passou. Agora escreva os passos em português, que é o tal pseudocódigo: para cada leitura, se agora está acima e antes não estava, some um.',
        },
        {
          k: "codigo",
          lang: "c",
          title: "Quantas vezes passou do limite",
          code: `#include <stdio.h>

int vezes_acima(const int *v, int n, int limite) {
    int vezes = 0;
    int antes = 0;
    for (int i = 0; i < n; i++) {
        int agora = v[i] > limite;
        if (agora && !antes) {
            vezes++;
        }
        antes = agora;
    }
    return vezes;
}

int main(void) {
    int graus[] = {28, 31, 33, 29, 32, 30};
    printf("%d\\n", vezes_acima(graus, 6, 30));
    return 0;
}`,
          notes: [
            {
              from: 3,
              text: "`int` na frente é o tipo do que volta. `v` é o endereço da primeira leitura, e o C não sabe quantas há: `n` precisa vir junto.",
            },
            {
              from: 6,
              text: "Começa em 0, repete enquanto `i < n` e soma 1 a cada volta. A última posição é `n - 1`.",
            },
            { from: 7, text: "Comparação vale 1 quando é verdade e 0 quando não é." },
            {
              from: 8,
              text: '`&&` é "e", `!` é "não". Igualdade se testa com `==`; um `=` só guarda.',
            },
            { from: 13, text: "`return` entrega a resposta e sai da função." },
          ],
          output: "2",
        },
        {
          k: "texto",
          text: "Como saber que o laço está certo sem testar tudo? Procure uma frase que seja verdade no fim de cada volta. Aqui: `vezes` é a resposta para as leituras já vistas. Ela vale antes do laço, com nenhuma leitura, e cada volta a mantém. Logo, vale no fim. Essa frase se chama invariante. Depois teste as bordas: lista vazia, um item só, valor igual ao limite, e o que interessa acontecendo bem no fim.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "a-maior-onda-de-calor",
            title: "A maior onda de calor",
            level: "pratica",
            prompt:
              "`maior_sequencia` deveria devolver a maior quantidade de leituras seguidas acima do limite. Igual ao limite não conta, e lista vazia dá 0. O código tem dois defeitos. Ache a frase que deveria valer no fim de cada volta e conserte.",
            starter: `int maior_sequencia(const int *v, int n, int limite) {
    int atual = 0;
    int maior = 0;
    for (int i = 0; i < n; i++) {
        if (v[i] > limite) {
            atual++;
        } else {
            if (atual > maior) {
                maior = atual;
            }
        }
    }
    return maior;
}
`,
            solution: `int maior_sequencia(const int *v, int n, int limite) {
    int atual = 0;
    int maior = 0;
    for (int i = 0; i < n; i++) {
        if (v[i] > limite) {
            atual++;
        } else {
            atual = 0;
        }
        if (atual > maior) {
            maior = atual;
        }
    }
    return maior;
}
`,
            tests: [
              {
                name: "31, 32, 29, 33 com limite 30: a maior tem 2",
                expr: "({ int v[] = {31, 32, 29, 33}; maior_sequencia(v, 4, 30); })",
                expect: "2",
              },
              {
                name: "ondas separadas não se somam",
                hint: "Quando a temperatura cai, quanto `atual` precisa valer?",
                expr: "({ int v[] = {31, 29, 31, 29, 31, 29}; maior_sequencia(v, 6, 30); })",
                expect: "1",
              },
              {
                name: "a maior onda está no fim do dia",
                hint: "O laço acaba antes de a temperatura cair. Quem compara a última onda?",
                expr: "({ int v[] = {31, 29, 31, 32, 33}; maior_sequencia(v, 5, 30); })",
                expect: "3",
              },
              {
                name: "igual ao limite interrompe a sequência",
                expr: "({ int v[] = {31, 30, 31}; maior_sequencia(v, 3, 30); })",
                expect: "1",
              },
              {
                name: "lista vazia devolve 0",
                expr: "({ int v[] = {99}; maior_sequencia(v, 0, 30); })",
                expect: "0",
              },
              {
                name: "funciona abaixo de zero",
                expr: "({ int v[] = {-3, -2, -9, -1}; maior_sequencia(v, 4, -5); })",
                expect: "2",
              },
            ],
            hints: [
              "Siga no papel `31, 29, 31`, anotando `atual` e `maior` no fim de cada volta.",
              "A frase é: `atual` é o tamanho da onda que termina nesta leitura, e `maior` é a maior já vista. Qual linha quebra cada metade?",
              "No `else`, zere `atual`. A comparação com `maior` sai do `else` e passa a acontecer em toda volta.",
            ],
            explain:
              "Os dois defeitos somem quando a frase vale em toda volta. O segundo é o mais comum: a resposta estava no fim da lista, e ninguém a conferiu. Todo laço que guarda o melhor até agora merece um teste com o melhor na última posição.",
          },
        },
      ],
    },
    {
      id: "bytes-que-viram-numero",
      title: "Bytes que viram número",
      covers: ["estruturas-de-dados-e-memoria--bits-mascaras-e-endianness"],
      blocks: [
        {
          k: "texto",
          text: "Sensor e serial entregam bytes. Para montar um número com eles, ou olhar um bit só, o C tem operadores que trabalham bit a bit.",
        },
        {
          k: "tabela",
          caption: "Cinco ferramentas para bits",
          head: ["Escrita", "O que faz", "Para que serve"],
          rows: [
            ["`x & m`", "Fica 1 só onde os dois têm 1", "Conferir ou apagar bits"],
            ["`x | m`", "Fica 1 onde algum tem 1", "Ligar bits, juntar pedaços"],
            ["`~m`", "Troca 0 por 1 e 1 por 0", "Inverter a máscara"],
            ["`x << n`", "Empurra `n` casas para a esquerda", "Levar o byte ao lugar dele"],
            ["`x >> n`", "Empurra `n` casas para a direita", "Trazer um pedaço para baixo"],
          ],
        },
        {
          k: "texto",
          text: "O número `m` se chama máscara: ele tem 1 só nos bits que interessam. `1u << 3` é a máscara do bit 3, e `(x >> 3) & 1` diz se ele está ligado.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Dois bytes, duas ordens",
          code: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint8_t b[2] = {0x01, 0x2C};
    printf("%d\\n", (b[0] << 8) | b[1]);
    printf("%d\\n", (b[1] << 8) | b[0]);
    return 0;
}`,
          output: "300\n11265",
        },
        {
          k: "texto",
          text: "Se o byte mais importante vem primeiro, a ordem é big-endian, como nós escrevemos. Se vem por último, é little-endian, que é como quase todo microcontrolador guarda na memória. Nenhuma é a certa: vale a que o manual do sensor diz. O sintoma da troca é um número absurdo que muda aos saltos.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Converta antes de empurrar 24 casas",
          text: "Em toda conta, o byte vira `int`. Com `b[3] << 24` e um byte de 128 para cima, um bit cai em cima do sinal, e isso é comportamento indefinido. Escreva `(uint32_t)b[3] << 24`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "o-quadro-do-medidor",
            title: "O quadro do medidor",
            level: "pratica",
            prompt:
              "Um medidor de energia manda 7 bytes, e cada parte tem a sua ordem, como em aparelho de verdade. Complete as três funções, que recebem o quadro em `q`:\n- `tampa_aberta`: o bit 3 de `q[0]`, como 0 ou 1;\n- `pulsos`: `q[1]` a `q[4]`, 32 bits sem sinal, o byte menos importante primeiro;\n- `corrente`: `q[5]` e `q[6]`, 16 bits com sinal, o mais importante primeiro.",
            starter: `#include <stdint.h>

int tampa_aberta(const uint8_t *q) {
    return q[0];
}

uint32_t pulsos(const uint8_t *q) {
    return q[1];
}

int16_t corrente(const uint8_t *q) {
    return q[5];
}
`,
            solution: `#include <stdint.h>

int tampa_aberta(const uint8_t *q) {
    return (q[0] >> 3) & 1;
}

uint32_t pulsos(const uint8_t *q) {
    return (uint32_t)q[1]
         | (uint32_t)q[2] << 8
         | (uint32_t)q[3] << 16
         | (uint32_t)q[4] << 24;
}

int16_t corrente(const uint8_t *q) {
    return (int16_t)((q[5] << 8) | q[6]);
}
`,
            tests: [
              {
                name: "`0x08` tem a tampa aberta e dá 1",
                hint: "O resultado é 0 ou 1. Traga o bit para a posição 0 antes de mascarar.",
                expr: "({ uint8_t q[7] = {0x08}; tampa_aberta(q); })",
                expect: "1",
              },
              {
                name: "os outros bits não enganam a tampa",
                expr: "({ uint8_t a[7] = {0xF7}, b[7] = {0xFF}; tampa_aberta(a) * 10 + tampa_aberta(b); })",
                expect: "1",
              },
              {
                name: "`2C 01 00 00` são 300 pulsos",
                expr: "({ uint8_t q[7] = {0, 0x2C, 0x01, 0, 0, 9, 9}; pulsos(q); })",
                expect: "300",
              },
              {
                name: "`01 02 03 04`: cada byte no seu lugar",
                expr: "({ uint8_t q[7] = {0, 1, 2, 3, 4, 9, 9}; pulsos(q); })",
                expect: "67305985",
              },
              {
                name: "contador perto do fim: `01 00 00 FF`",
                hint: "O byte mais alto passou de 127. Converta para `uint32_t` antes de empurrar.",
                expr: "({ uint8_t q[7] = {0, 1, 0, 0, 0xFF, 9, 9}; pulsos(q); })",
                expect: "4278190081",
              },
              {
                name: "`01 2C` é corrente 300",
                hint: "Nesta parte, o byte mais importante vem primeiro.",
                expr: "({ uint8_t q[7] = {0, 9, 9, 9, 9, 0x01, 0x2C}; corrente(q); })",
                expect: "300",
              },
              {
                name: "`FF 38` é corrente −200",
                expr: "({ uint8_t q[7] = {0, 9, 9, 9, 9, 0xFF, 0x38}; corrente(q); })",
                expect: "-200",
              },
            ],
            hints: [
              "Desenhe 32 casinhas para `pulsos`. `q[1]` ocupa as 8 da direita. Quantas casas cada um dos outros anda?",
              "`q[2]` anda 8, `q[3]` anda 16 e `q[4]` anda 24. Junte com `|`.",
              "Em `corrente`, quem anda 8 é `q[5]`. O tipo `int16_t` já faz a leitura com sinal.",
            ],
            explain:
              "O programa monta o número com deslocamentos, sem depender da ordem de bytes da máquina em que roda. Copiar os quatro bytes por cima de um `uint32_t` funcionaria no seu PC e quebraria no dia em que a ordem do outro lado fosse diferente.",
          },
        },
      ],
    },
    {
      id: "numeros-com-virgula",
      title: "Números com vírgula",
      covers: ["estruturas-de-dados-e-memoria--ponto-flutuante-e-ponto-fixo"],
      blocks: [
        {
          k: "texto",
          text: "Um `float` é notação científica em binário, no padrão IEEE 754: 1 bit de sinal, 8 de expoente e 23 de fração, a mantissa. Cabem números enormes e minúsculos, sempre com uns sete algarismos certos. Daí saem duas surpresas. Um décimo não tem escrita exata em binário, como um terço não tem em decimal, e cada conta arrasta uma sobra. E a precisão é relativa: a partir de 16.777.216, que é 2 elevado a 24, o `float` já não guarda todos os inteiros, só os pares.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-hidrometro-que-parou",
            title: "O hidrômetro que parou",
            level: "pratica",
            prompt:
              "Este firmware soma litros num `float`. No primeiro laço o hidrômetro está em 16.777.210 e passam 10 litros, um de cada vez. No segundo, dez goles de 0,1. `%.0f` escreve sem casas decimais, e `? :` escolhe o primeiro texto se a comparação for verdadeira. Escreva as duas linhas.",
            lang: "c",
            code: `#include <stdio.h>

int main(void) {
    float total = 16777210.0f;
    for (int i = 0; i < 10; i++) {
        total = total + 1.0f;
    }
    printf("%.0f\\n", total);

    float gole = 0.0f;
    for (int i = 0; i < 10; i++) {
        gole = gole + 0.1f;
    }
    printf("%s\\n", gole == 1.0f ? "igual" : "diferente");
    return 0;
}`,
            accept: ["16777216\ndiferente", "16.777.216\ndiferente"],
            hints: [
              "Some 1 de cada vez até 16.777.216. O próximo inteiro, 16.777.217, cabe num `float`?",
              "A soma que não cabe é arredondada, e volta para o mesmo lugar.",
              "No segundo laço, dez vezes um décimo arredondado não fecha 1.",
            ],
            explain:
              "O total para em 16.777.216, sem erro e sem aviso, e pode passar o resto da vida ali. O segundo laço chega a 1,0000001. Contador é inteiro. E `float` não se compara com `==`: veja se a diferença é menor que uma folga, como em `fabsf(a - b) < 0.001f`.",
          },
        },
        {
          k: "texto",
          text: "Muito microcontrolador pequeno não tem unidade de ponto flutuante, a FPU, e cada conta com `float` vira uma chamada de função, bem mais lenta. A saída é o ponto fixo: guarde décimos num inteiro, e 25,3 °C vira 253. O formato Q15 faz o mesmo com potência de dois. O valor é o inteiro de 16 bits dividido por 32768, e vai de −1 até quase 1.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Meio vezes um quarto, em Q15",
          code: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    int16_t meio = 16384;
    int16_t quarto = 8192;
    int32_t produto = (int32_t)meio * quarto;
    printf("%d\\n", (int)(produto >> 15));
    return 0;
}`,
          notes: [
            { from: 5, to: 6, text: "0,5 × 32768 e 0,25 × 32768." },
            {
              from: 7,
              to: 8,
              text: "O produto tem as duas escalas juntas. Faça a conta em 32 bits e desça 15 casas para tirar uma delas.",
            },
          ],
          output: "4096",
        },
        {
          k: "texto",
          text: "4096 dividido por 32768 é 0,125. Falta um cuidado: −1 vezes −1 dá 1, que não cabe em Q15. O código que vai para a placa testa esse caso e devolve o maior valor possível, 32767.",
        },
      ],
    },
    {
      id: "onde-cada-coisa-mora",
      title: "Onde cada coisa mora",
      covers: [
        "estruturas-de-dados-e-memoria--mapa-de-memoria-de-um-programa",
        "estruturas-de-dados-e-memoria--stack-heap-e-fragmentacao",
      ],
      blocks: [
        {
          k: "diagrama",
          caption:
            "A memória de um programa em C num microcontrolador. As duas de baixo ficam na flash, e as outras, na RAM",
          diagram: {
            type: "camadas",
            layers: [
              { label: "stack", text: "Variáveis locais. Cresce para baixo", accent: true },
              { label: "heap", text: "O que `malloc` pede. Cresce para cima", accent: true },
              { label: ".bss", text: "Globais que começam em zero" },
              { label: ".data", text: "Globais com valor inicial. A flash guarda uma cópia" },
              { label: ".rodata", text: "Constantes e textos" },
              { label: ".text", text: "As instruções" },
            ],
          },
        },
        {
          k: "codigo",
          lang: "c",
          title: "Cada variável no seu lugar",
          code: `#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

const char MODELO[] = "termo-1";
uint32_t periodo_ms = 500;
uint32_t leituras[256];

int main(void) {
    uint8_t quadro[8] = {0};
    uint8_t *copia = malloc(64);
    printf("%zu %zu\\n", sizeof leituras, sizeof quadro);
    printf("%zu\\n", sizeof copia);
    free(copia);
    return 0;
}`,
          notes: [
            { from: 5, text: "`.rodata`." },
            {
              from: 6,
              text: "`.data`: 4 bytes na RAM e mais 4 na flash, de onde o 500 é copiado.",
            },
            { from: 7, text: "`.bss`." },
            { from: 10, text: "Stack. Some quando a função termina." },
            {
              from: 11,
              text: "O asterisco diz que `copia` guarda um endereço: é um ponteiro. Os 64 bytes estão no heap, até o `free`.",
            },
            {
              from: 13,
              text: "`sizeof` mede o ponteiro, e não o que ele aponta: 8 bytes num PC, 4 num chip de 32 bits.",
            },
          ],
          output: "1024 8\n8",
        },
        {
          k: "texto",
          text: "Cada chamada de função empilha as variáveis dela, e a volta as joga fora. Por isso devolver o endereço de uma variável local é erro: o lugar vai ser reaproveitado. Num PC, a pilha que passa do limite derruba o programa na hora. Num microcontrolador simples ela avança em silêncio sobre a vizinha, e a variável que muda sozinha aparece longe dali.",
        },
        {
          k: "texto",
          text: "O heap tem outro problema, que demora a aparecer. Blocos vão e voltam, os buracos ficam entre eles, e a memória livre vira retalho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-maior-pedido-que-cabe",
            title: "O maior pedido que ainda cabe",
            level: "pratica",
            prompt:
              "Um heap de 4096 bytes está vazio. Suponha que ele não gasta nada com controle e entrega os blocos encostados, em ordem. O programa pede quatro blocos de 1000 bytes: A, B, C e D. Depois devolve B e D. Qual é o maior bloco, em bytes, que um único `malloc` ainda consegue?",
            answer: 1096,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "Desenhe a faixa de 4096 e pinte o que está ocupado. Quantos buracos há?",
              "B deixou 1000. D deixou 1000 encostados na sobra do fim. Os dois buracos se juntam?",
            ],
            explain:
              "Há 2096 bytes livres, e um pedido de 1500 falha: C está no meio. Isso é fragmentação, e num aparelho que fica ligado por meses ela acaba chegando. Por isso firmware costuma pedir memória só na partida, ou nem isso, e trabalha com vetores de tamanho fixo.",
          },
        },
      ],
    },
    {
      id: "quanto-custa",
      title: "Quanto custa quando cresce?",
      covers: [
        "estruturas-de-dados-e-memoria--complexidade-big-o",
        "estruturas-de-dados-e-memoria--busca-e-ordenacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Big-O responde a uma pergunta: se a entrada cresce dez vezes, o trabalho cresce quanto? Olhar cada item uma vez é O(n): dez vezes. Comparar cada um com todos os outros é O(n²): cem vezes. Cortar o problema ao meio a cada passo é O(log n): três ou quatro passos a mais. A mesma pergunta vale para a memória extra que o código pede.",
        },
        {
          k: "texto",
          text: "Ordenar mostra a diferença. A inserção faz como quem arruma cartas na mão: pega a próxima e empurra as maiores. O merge sort divide ao meio, ordena cada metade e junta as duas, com um vetor extra do mesmo tamanho. O quicksort separa menores e maiores que um valor escolhido, no próprio vetor. Ele é rápido na média, e O(n²) se a escolha for sempre ruim.",
        },
        {
          k: "tabela",
          caption: "Comparações contadas por um programa",
          head: ["Entrada", "Inserção", "Merge sort"],
          rows: [
            ["10 sorteados", "29", "22"],
            ["1000 sorteados", "259.709", "8.685"],
            ["10 quase em ordem", "10", "15"],
            ["1000 quase em ordem", "1.000", "4.933"],
          ],
        },
        {
          k: "texto",
          text: "Com dez itens tanto faz, e a inserção é mais curta e não pede memória. Com a lista quase em ordem ela costuma ganhar, porque quase não empurra. Leituras com carimbo de tempo chegam assim.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "os-dois-lacos-escondidos",
            title: "Os dois laços escondidos",
            level: "pratica",
            prompt:
              "`strlen` anda pelo texto até achar o fim. `strcat` anda até o fim do primeiro texto e copia o segundo ali. As três funções parecem O(n), e duas são O(n²). Marque as duas linhas que refazem uma caminhada inteira a cada volta.",
            lang: "c",
            code: `int conta_virgulas(const char *linha) {
    int total = 0;
    for (size_t i = 0; i < strlen(linha); i++) {
        if (linha[i] == ',') {
            total++;
        }
    }
    return total;
}

void monta_relatorio(char *saida, char linhas[][32], int n) {
    saida[0] = '\\0';
    for (int k = 0; k < n; k++) {
        strcat(saida, linhas[k]);
    }
}

int soma(const int *v, int n) {
    int total = 0;
    for (int k = 0; k < n; k++) {
        total += v[k];
    }
    return total;
}`,
            lines: [3, 14],
            hints: [
              "Num `for`, quais das três partes rodam em toda volta?",
              "Um está na condição do laço. O outro está dentro de um laço que faz o texto crescer.",
            ],
            explain:
              "Com 1000 letras, a primeira anda perto de um milhão de casas para contar vírgulas. Guarde o tamanho numa variável antes do laço, e guarde também onde o relatório termina. O compilador às vezes conserta o `strlen` sozinho, mas não conte com isso.",
          },
        },
        {
          k: "texto",
          text: "Procurar num vetor em ordem é o caso da lista telefônica: abra no meio e jogue metade fora. Num milhão de itens, a busca linear olha até um milhão, e a binária, no máximo 20. O que confunde são as bordas, e a invariante resolve.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Busca binária de um valor exato",
          code: `#include <stdio.h>

int acha(const int *v, int n, int x) {
    int ini = 0;
    int fim = n;
    while (ini < fim) {
        int meio = ini + (fim - ini) / 2;
        if (v[meio] == x) {
            return meio;
        }
        if (v[meio] < x) {
            ini = meio + 1;
        } else {
            fim = meio;
        }
    }
    return -1;
}

int main(void) {
    int v[] = {3, 8, 15, 22, 40};
    printf("%d %d\\n", acha(v, 5, 22), acha(v, 5, 9));
    return 0;
}`,
          notes: [
            {
              from: 4,
              to: 5,
              text: "A frase que vale sempre: se `x` existe, está de `ini` até antes de `fim`.",
            },
            { from: 7, text: "Escrito assim, `ini + fim` nunca passa do máximo de um `int`." },
            {
              from: 12,
              text: "O `+ 1` garante que o pedaço diminui. Sem ele, o laço pode não acabar.",
            },
          ],
          output: "3 -1",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "a-faixa-da-calibracao",
            title: "A faixa da calibração",
            level: "desafio",
            prompt:
              "Uma tabela de calibração em ordem crescente mora numa memória externa lenta. `le(i)` busca o item `i`, e cada chamada custa 1 ms. Reescreva `faixa(n, x)`:\n- ela devolve a posição do último item menor ou igual a `x`;\n- devolve −1 se todos forem maiores;\n- com 1000 itens, chama `le` no máximo 12 vezes;\n- só pede posições de 0 a `n - 1`.\nA versão abaixo acerta a resposta e chega a gastar um segundo.",
            setup: `static const int *tab_;
static int tam_, feitas_, fora_;
int le(int i) {
    feitas_++;
    if (i < 0 || i >= tam_) {
        fora_ = 1;
        return 0;
    }
    return tab_[i];
}
static void usa_(const int *t, int n) {
    tab_ = t;
    tam_ = n;
    feitas_ = 0;
    fora_ = 0;
}
`,
            starter: `int faixa(int n, int x) {
    int achou = -1;
    for (int i = 0; i < n; i++) {
        if (le(i) <= x) {
            achou = i;
        }
    }
    return achou;
}
`,
            solution: `int faixa(int n, int x) {
    int ini = 0;
    int fim = n;
    while (ini < fim) {
        int meio = ini + (fim - ini) / 2;
        if (le(meio) <= x) {
            ini = meio + 1;
        } else {
            fim = meio;
        }
    }
    return ini - 1;
}
`,
            tests: [
              {
                name: "entre dois itens, vale o de baixo",
                expr: "({ int t[] = {0, 120, 250, 400}; usa_(t, 4); faixa(4, 130); })",
                expect: "1",
              },
              {
                name: "valor igual ao item é dele",
                expr: "({ int t[] = {0, 120, 250, 400}; usa_(t, 4); faixa(4, 250); })",
                expect: "2",
              },
              {
                name: "menor que todos devolve −1",
                expr: "({ int t[] = {0, 120, 250, 400}; usa_(t, 4); faixa(4, -5); })",
                expect: "-1",
              },
              {
                name: "maior que todos devolve o último",
                expr: "({ int t[] = {0, 120, 250, 400}; usa_(t, 4); faixa(4, 999); })",
                expect: "3",
              },
              {
                name: "com itens repetidos, vale o último deles",
                hint: "Achar um item igual a `x` ainda não é a resposta: pode haver outro à direita.",
                expr: "({ int t[] = {10, 20, 20, 20, 30}; usa_(t, 5); faixa(5, 20); })",
                expect: "3",
              },
              {
                name: "com 1000 itens, nunca passa de 12 leituras",
                hint: "A cada leitura, metade do que falta tem de ser descartada.",
                expr: "({ static int t[1000]; for (int i = 0; i < 1000; i++) t[i] = i * 10; int pior = 0; for (int x = -5; x < 10000; x += 37) { usa_(t, 1000); faixa(1000, x); if (feitas_ > pior) pior = feitas_; } pior <= 12; })",
                expect: "1",
              },
              {
                name: "com 1000 itens, a resposta continua certa",
                expr: "({ static int t[1000]; for (int i = 0; i < 1000; i++) t[i] = i * 10; int erros = 0; for (int x = -5; x < 10000; x += 37) { usa_(t, 1000); int certo = x < 0 ? -1 : x / 10; if (faixa(1000, x) != certo) erros++; } erros; })",
                expect: "0",
              },
              {
                name: "com 1000 itens espaçados sem regra, também",
                hint: "A posição sai das leituras, e não de uma conta com o valor de `x`.",
                expr: "({ static int t[1000]; for (int i = 0; i < 1000; i++) t[i] = i * i / 7; int erros = 0; for (int x = 0; x < 142572; x += 997) { int certo = -1; for (int i = 0; i < 1000; i++) if (t[i] <= x) certo = i; usa_(t, 1000); if (faixa(1000, x) != certo || feitas_ > 12) erros++; } erros; })",
                expect: "0",
              },
              {
                name: "nunca pede uma posição que não existe",
                expr: "({ int t[] = {5, 9, 12}; int f = 0; for (int x = 0; x < 20; x++) { usa_(t, 3); faixa(3, x); f |= fora_; } usa_(t, 1); faixa(1, 0); f |= fora_; faixa(1, 9); f | fora_; })",
                expect: "0",
              },
            ],
            hints: [
              "Parta da busca exata e mude a frase: tudo antes de `ini` é menor ou igual a `x`, e tudo de `fim` em diante é maior.",
              "Agora só há dois casos. Se `le(meio) <= x`, `ini` passa de `meio`. Senão, `fim` vira `meio`.",
              "Quando `ini` encontra `fim`, o último item que serve é o que vem antes: `ini - 1`.",
            ],
            explain:
              "São 10 leituras no lugar de 1000. O −1 sai de graça: se nada serve, `ini` continua em 0. Todo sensor com curva torta usa isto: acha a faixa e, dentro dela, liga os dois pontos com uma reta.",
          },
        },
      ],
    },
    {
      id: "a-gaveta-certa",
      title: "A gaveta certa",
      covers: [
        "estruturas-de-dados-e-memoria--estruturas-essenciais",
        "estruturas-de-dados-e-memoria--pilhas-filas-e-arvores",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "Cada estrutura é boa em uma coisa",
          head: ["Estrutura", "Faz bem", "O preço"],
          rows: [
            ["Vetor", "Pegar pela posição", "Inserir no meio empurra o resto"],
            ["Fila circular", "Receber e entregar na ordem, sem mover nada", "Tamanho fixo"],
            ["Pilha", "Devolver o último que entrou", "Só mexe na ponta"],
            ["Lista ligada", "Tirar do meio sem mover os outros", "Achar é andar item por item"],
            [
              "Tabela hash",
              "Achar por uma chave, quase sempre num passo",
              "Espaço de sobra, e colisões",
            ],
            ["Árvore binária de busca", "Achar e manter tudo em ordem", "Torta, vira uma lista"],
            ["Heap binário", "Ter o menor sempre à mão", "O resto não está em ordem"],
          ],
        },
        {
          k: "texto",
          text: "Na lista ligada, cada item guarda o endereço do próximo. A tabela hash calcula a posição a partir da chave; duas chaves podem cair no mesmo lugar, e aí ela procura ali por perto. O heap binário só divide o nome com o heap do `malloc`. Ele é uma árvore em que o pai nunca é maior que os filhos, e cabe num vetor: os filhos da posição `i` ficam em `2i + 1` e `2i + 2`.",
        },
        {
          k: "diagrama",
          caption:
            "Temporizadores num heap binário, em ms até vencer. No vetor: 40, 90, 55, 300, 120",
          diagram: {
            type: "arvore",
            root: {
              label: "40",
              hint: "posição 0",
              accent: true,
              children: [
                {
                  label: "90",
                  hint: "posição 1",
                  children: [
                    { label: "300", hint: "posição 3" },
                    { label: "120", hint: "posição 4" },
                  ],
                },
                { label: "55", hint: "posição 2" },
              ],
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-gaveta-usar",
            title: "Que gaveta usar?",
            level: "aquecimento",
            prompt:
              "Ligue cada necessidade do firmware à estrutura que resolve com menos trabalho.",
            pairs: [
              {
                left: "Converter a leitura do ADC em graus, com 4096 respostas prontas na flash",
                right: "Vetor",
              },
              {
                left: "Voltar pelas telas do menu, da mais recente para a mais antiga",
                right: "Pilha",
              },
              {
                left: "Saber qual de 20 temporizadores vence primeiro, com outros chegando",
                right: "Heap binário",
              },
              {
                left: "Achar um sensor pelo número de série, entre 500 sem ordem nenhuma",
                right: "Tabela hash",
              },
              {
                left: "Guardar os bytes que chegam até o programa ter tempo de ler",
                right: "Fila circular",
              },
              {
                left: "Mostrar os alarmes por prioridade, do primeiro ao último, enquanto entram e saem",
                right: "Árvore binária de busca",
              },
            ],
            hints: [
              "Comece pela pergunta que cada uma faz: por posição, por chave, pelo menor, pelo último ou pelo mais antigo?",
              "Duas falam de ordem. Uma só quer o primeiro, e a outra quer a fila inteira.",
            ],
            explain:
              "Ninguém escolhe estrutura pelo nome, e sim pela pergunta que vai fazer a ela mil vezes por segundo. O escalonador de um sistema de tempo real faz uma pergunta só, quem vence primeiro, e o heap responde olhando a posição 0.",
          },
        },
        {
          k: "texto",
          text: "Falta a fila circular, que está em quase todo driver de serial. É um vetor em que a posição depois da última é a primeira. Um contador diz quantos bytes já entraram, outro, quantos já saíram, e os dois só sobem. A diferença entre eles é o que está guardado.",
        },
        {
          k: "diagrama",
          caption:
            "Fila de 8 posições. Entraram 10 e saíram 7: há 3 guardados, nas posições 7, 0 e 1",
          diagram: {
            type: "memoria",
            cells: [
              { address: "0", label: "9º", value: "0x4B", accent: true },
              { address: "1", label: "10º", value: "0x0A", accent: true },
              { address: "2", label: "já saiu", value: "-" },
              { address: "3", label: "já saiu", value: "-" },
              { address: "4", label: "já saiu", value: "-" },
              { address: "5", label: "já saiu", value: "-" },
              { address: "6", label: "já saiu", value: "-" },
              { address: "7", label: "8º, o próximo a sair", value: "0x4F", accent: true },
            ],
          },
        },
        {
          k: "texto",
          text: "A posição vem do contador. Com 8 lugares seria o resto da divisão por 8. Como 8 é potência de dois, `contador & 7` dá o mesmo resultado, e nem todo chip sabe dividir em hardware. E quando os contadores enchem? Nada acontece: `2 - 4294967294`, em `uint32_t`, dá 4. É a volta garantida do primeiro capítulo, agora trabalhando para você.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "a-fila-da-serial",
    title: "A fila da serial",
    level: "desafio",
    prompt:
      "Escreva as três funções da fila circular, sem mudar o `struct` e sem `malloc`. `f->entrou` lê o campo `entrou` da fila apontada por `f`, e `*b = 5` grava no endereço que `b` guarda.\n- `rb_push` guarda um byte e devolve `true`. Com 8 guardados, devolve `false` e não muda nada.\n- `rb_pop` tira o mais antigo, grava em `*b` e devolve `true`. Vazia, devolve `false` e não toca em `*b`.\n- `rb_count` devolve quantos estão guardados.\n- `entrou` e `saiu` só sobem. A máscara entra na hora de achar a posição.\n- Tudo continua certo quando os contadores passam de 4294967295.",
    starter: `#include <stdbool.h>
#include <stdint.h>

#define RB_TAM 8

typedef struct {
    uint8_t dados[RB_TAM];
    uint32_t entrou;
    uint32_t saiu;
} Fila;

uint32_t rb_count(const Fila *f) {
    return f->entrou;
}

bool rb_push(Fila *f, uint8_t b) {
    f->dados[0] = b;
    return true;
}

bool rb_pop(Fila *f, uint8_t *b) {
    *b = f->dados[0];
    return true;
}
`,
    solution: `#include <stdbool.h>
#include <stdint.h>

#define RB_TAM 8

typedef struct {
    uint8_t dados[RB_TAM];
    uint32_t entrou;
    uint32_t saiu;
} Fila;

uint32_t rb_count(const Fila *f) {
    return f->entrou - f->saiu;
}

bool rb_push(Fila *f, uint8_t b) {
    if (rb_count(f) == RB_TAM) {
        return false;
    }
    f->dados[f->entrou & (RB_TAM - 1)] = b;
    f->entrou++;
    return true;
}

bool rb_pop(Fila *f, uint8_t *b) {
    if (rb_count(f) == 0) {
        return false;
    }
    *b = f->dados[f->saiu & (RB_TAM - 1)];
    f->saiu++;
    return true;
}
`,
    tests: [
      {
        name: "fila nova está vazia, e tirar dela devolve false",
        expr: "({ Fila f = {0}; uint8_t b = 77; int r = rb_pop(&f, &b); r * 1000 + b * 10 + (int)rb_count(&f); })",
        expect: "770",
        hint: "Vazia, `rb_pop` não toca em `*b`: ele continua valendo 77.",
      },
      {
        name: "sai na ordem em que entrou",
        expr: "({ Fila f = {0}; uint8_t a = 0, b = 0; rb_push(&f, 5); rb_push(&f, 9); rb_pop(&f, &a); rb_pop(&f, &b); a * 10 + b; })",
        expect: "59",
      },
      {
        name: "cabem 8 bytes, e não 7",
        expr: "({ Fila f = {0}; int ok = 0; for (int i = 0; i < 20; i++) ok += rb_push(&f, (uint8_t)i); ok * 100 + (int)rb_count(&f); })",
        expect: "808",
        hint: "Cheia é quando a diferença entre os contadores chega a `RB_TAM`.",
      },
      {
        name: "o byte recusado não estraga os que estavam lá",
        expr: "({ Fila f = {0}; uint8_t b = 0; int soma = 0; for (int i = 1; i <= 8; i++) rb_push(&f, (uint8_t)i); rb_push(&f, 99); while (rb_count(&f) > 0 && rb_pop(&f, &b)) soma = soma * 10 + b; soma; })",
        expect: "12345678",
      },
      {
        name: "bytes de 128 para cima chegam inteiros",
        expr: "({ Fila f = {0}; uint8_t b = 0; rb_push(&f, 0xFF); rb_pop(&f, &b); b; })",
        expect: "255",
      },
      {
        name: "depois de muitas voltas, a ordem continua",
        expr: "({ Fila f = {0}; uint8_t b = 0; int erros = 0; for (int i = 0; i < 1000; i++) { rb_push(&f, (uint8_t)i); rb_push(&f, (uint8_t)(i + 1)); rb_pop(&f, &b); erros += b != (uint8_t)i; rb_pop(&f, &b); erros += b != (uint8_t)(i + 1); } erros * 10 + (int)rb_count(&f); })",
        expect: "0",
      },
      {
        name: "os contadores enchem no meio do uso, e nada se perde",
        expr: "({ Fila f = {0}; f.entrou = f.saiu = 4294967293u; uint8_t b = 0; int erros = 0; int ok = 0; for (int i = 0; i < 9; i++) ok += rb_push(&f, (uint8_t)(i + 40)); for (int i = 0; i < 8; i++) { erros += !rb_pop(&f, &b); erros += b != i + 40; } ok * 100 + erros * 10 + (int)rb_count(&f); })",
        expect: "800",
        hint: "Não compare os contadores com `<`. Só a diferença entre eles importa.",
      },
      {
        name: "quantos há guardados sai só dos dois contadores",
        hint: "Nada de campo a mais no `struct` nem de variável fora dele: com duas filas no programa, as contas se misturam.",
        expr: "({ Fila rx = {0}, tx = {0}; rx.entrou = 10; rx.saiu = 7; rb_push(&tx, 5); (int)sizeof(Fila) * 100 + (int)rb_count(&rx) * 10 + (int)rb_count(&tx); })",
        expect: "1631",
      },
      {
        name: "os contadores só sobem",
        expr: "({ Fila f = {0}; uint8_t b = 0; for (int i = 0; i < 10; i++) { rb_push(&f, 1); rb_pop(&f, &b); } f.entrou * 100 + f.saiu; })",
        expect: "1010",
        hint: "A máscara vai no índice do vetor, não no contador.",
      },
    ],
    hints: [
      "Comece por `rb_count`: é uma subtração. As outras duas perguntam a ela se a fila está cheia ou vazia.",
      "Em `rb_push`: recuse se está cheia, grave em `f->dados[f->entrou & (RB_TAM - 1)]`, some 1 em `f->entrou`.",
      "`rb_pop` é o espelho: recuse se está vazia, leia da posição de `f->saiu` e só então some 1.",
    ],
    explain:
      "Com contadores que só sobem, cheia e vazia nunca se confundem, e os 8 lugares são usados. Repare em quem escreve o quê: `rb_push` só muda `entrou`, e `rb_pop`, só `saiu`. É o que permite a interrupção da serial guardar enquanto o laço principal tira, assunto da fase de C para embarcados. No PC, compile com `-std=c17 -Wall -Wextra -fsanitize=address,undefined` e transforme cada teste daqui num `assert`.",
  },
  recap: [
    "Quatro bits, um algarismo hexadecimal. Em complemento de dois, −1 é tudo ligado.",
    "Sem sinal, a volta é garantida; com sinal, passar do máximo é comportamento indefinido.",
    "A ordem dos bytes está no manual do sensor. Converta para `uint32_t` antes de deslocar.",
    "`float` tem uns sete algarismos: não conte com ele, e não compare com `==`.",
    "Escreva a frase que vale em toda volta do laço, e teste vazio, um item, limite exato e o fim.",
    "Fila circular: dois contadores que só sobem, uma subtração para saber quantos há e uma máscara para achar o lugar.",
  ],
};
