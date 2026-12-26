import type { Lesson } from "@/domain/lesson";

// Conferido por execução: C e C++ com clang e com o gcc da Arm (15.2) para cortex-m4 (-Os), saída do
// exemplo de RAII com g++, `[[nodiscard]]` com g++ e clang++ em C++17, 20 e 23 (na classe só o
// clang++ avisa; no construtor, os dois), medida de pino.cpp com e sem exceções. Os dois arquivos do desafio compilam sem aviso. Erros e
// tamanho do firmware com o rustc oficial para thumbv7em-none-eabihf (cortex-m 0.7,
// cortex-m-rt 0.7, critical-section 1). Ecossistema: Embedded Rust Book, livros do Embassy, do RTIC
// e do defmt, docs.rs (embedded-hal, critical-section, svd2rust) e documentação do probe-rs.
export const lesson: Lesson = {
  topicId: "cpp-embarcado-e-rust",
  opening:
    "O aparelho funciona até alguém tentar gastar mais do que tem. A partir daí o LED congela, o relógio para e o botão não responde. A função que recusa o pedido tem um `return false;` no lugar certo e com o valor certo. Só que, três linhas antes, ela tinha desligado as interrupções.",
  goal: "No fim você conserta esse defeito em C, escreve à mão o que o `virtual` do C++ gera, controla a posse de um bloco de memória como Rust faria e revisa um driver em C++ e em Rust, apontando a linha de cada defeito.",
  chapters: [
    {
      id: "o-return-no-meio",
      title: "O `return` no meio do caminho",
      covers: ["cpp-embarcado-e-rust--cpp-classes-e-raii"],
      blocks: [
        {
          k: "texto",
          text: "Muita coisa em firmware vem em par: desliga e religa a interrupção, sobe e desce o chip select, pega e solta o mutex. Em C, a segunda metade é por sua conta, em todos os caminhos de saída. Comece consertando isso à mão.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "o-led-que-congela",
            title: "O LED que congela",
            prompt:
              "O TIM2 inverte o LED em PA5 a cada 10 ms. Aos 50 ms, o `main` pede um valor maior que o saldo, e o LED para. Conserte `saca` para que ela devolva as interrupções ao estado em que as encontrou, em todas as saídas. O teste do saldo e a subtração continuam protegidos, com as interrupções desligadas. Ela também é chamada de dentro de outra seção crítica.",
            level: "aquecimento",
            setup: `#include <fsk32.h>
static uint32_t cortes_;
static uint32_t corta_(uint32_t v) {
    cortes_ += v & 1u;
    return v;
}
#define __disable_irq() (corta_(1u), (__disable_irq)())
#define __set_PRIMASK(v) (__set_PRIMASK)(corta_(v))
`,
            board: { durationMs: 200 },
            starter: `#include <fsk32.h>
#include <stdbool.h>

#define LED (1u << 5)

static volatile uint32_t tiques;
static int saldo = 50;

void TIM2_IRQHandler(void) {
    TIM2->SR &= ~TIM_SR_UIF;
    GPIOA->ODR ^= LED;
    tiques++;
}

bool saca(int valor) {
    __disable_irq();
    if (valor > saldo) {
        return false;
    }
    saldo -= valor;
    __enable_irq();
    return true;
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    RCC->APBENR |= RCC_APBENR_TIM2EN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    TIM2->PSC = 16000 - 1;
    TIM2->ARR = 10 - 1;
    TIM2->DIER = TIM_DIER_UIE;
    NVIC_EnableIRQ(TIM2_IRQn);
    TIM2->CR1 = TIM_CR1_CEN;

    saca(30);
    while (tiques < 5) {
        __WFI();
    }
    saca(80);
    while (1) {
        __WFI();
    }
}
`,
            solution: `#include <fsk32.h>
#include <stdbool.h>

#define LED (1u << 5)

static volatile uint32_t tiques;
static int saldo = 50;

void TIM2_IRQHandler(void) {
    TIM2->SR &= ~TIM_SR_UIF;
    GPIOA->ODR ^= LED;
    tiques++;
}

bool saca(int valor) {
    uint32_t antes = __get_PRIMASK();
    bool pode = false;

    __disable_irq();
    if (valor <= saldo) {
        saldo -= valor;
        pode = true;
    }
    __set_PRIMASK(antes);
    return pode;
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    RCC->APBENR |= RCC_APBENR_TIM2EN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    TIM2->PSC = 16000 - 1;
    TIM2->ARR = 10 - 1;
    TIM2->DIER = TIM_DIER_UIE;
    NVIC_EnableIRQ(TIM2_IRQn);
    TIM2->CR1 = TIM_CR1_CEN;

    saca(30);
    while (tiques < 5) {
        __WFI();
    }
    saca(80);
    while (1) {
        __WFI();
    }
}
`,
            tests: [
              {
                name: "o LED continua piscando depois da recusa",
                pin: { pin: 5, check: "alterna", halfPeriodMs: 10, tolerancePct: 5 },
                hint: "Siga o caminho do `return false`. Quem religa as interrupções?",
              },
              {
                name: "dentro de outra seção crítica, continua desligado",
                expr: "({ __disable_irq(); saca(1); int r = __get_PRIMASK(); __enable_irq(); r; })",
                expect: "1",
                hint: "`__enable_irq()` liga sempre. Guarde o `PRIMASK` na entrada e restaure na saída.",
              },
              {
                name: "e continua desligado também quando ela recusa",
                expr: "({ __disable_irq(); saca(1000); int r = __get_PRIMASK(); __enable_irq(); r; })",
                expect: "1",
                hint: "São duas saídas. As duas restauram o que estava antes.",
              },
              {
                name: "fora dela, volta ligado nas duas saídas",
                expr: "({ saca(1); int a = __get_PRIMASK(); saca(1000); a + __get_PRIMASK(); })",
                expect: "0",
              },
              {
                name: "a conta é feita com as interrupções desligadas",
                expr: "({ cortes_ = 0; saca(1); cortes_ > 0; })",
                expect: "1",
                hint: "Tirar o `__disable_irq()` acaba com o sintoma e abre uma corrida: a interrupção pode entrar entre o teste e a subtração.",
              },
              {
                name: "a recusa não mexe no saldo",
                expr: "({ int antes = saldo; bool r = saca(1000); r == false && saldo == antes; })",
                expect: "1",
              },
              {
                name: "o saldo inteiro pode ser sacado",
                expr: "({ saldo = 20; bool r = saca(20); r == true && saldo == 0; })",
                expect: "1",
                hint: "Só se recusa o que passa do saldo.",
              },
            ],
            hints: [
              "Há duas saídas, e só uma passa por `__enable_irq()`.",
              "Uma saída única ajuda: guarde o resultado numa variável e termine com `__set_PRIMASK(antes)`.",
            ],
            explain:
              "Funciona, e depende de disciplina: a próxima pessoa que acrescentar um `return` traz o defeito de volta. As outras duas linguagens desta aula atacam justamente isso. Elas deixam a segunda metade do par com o compilador.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "C++ e Rust rodam na sua máquina, e não aqui",
          text: "A plataforma só compila C. Nos trechos em C++ e em Rust desta aula você lê, prevê e revisa. Para rodar os que não dependem de placa, salve o trecho como `trava.cpp` e use `g++ -std=c++20 -Wall trava.cpp -o trava`. Em Rust, crie um projeto com `cargo new` e rode `cargo check`: é o suficiente para ver o compilador recusar um erro de posse.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O mesmo par em C++",
          code: `#include <cstdint>

class SecaoCritica {
    std::uint32_t antes_;
public:
    [[nodiscard]] SecaoCritica() : antes_(__get_PRIMASK()) { __disable_irq(); }
    ~SecaoCritica() { __set_PRIMASK(antes_); }
    SecaoCritica(const SecaoCritica &) = delete;
    SecaoCritica &operator=(const SecaoCritica &) = delete;
};

bool saca(int valor) {
    SecaoCritica trava;
    if (valor > saldo) return false;
    saldo -= valor;
    return true;
}`,
          notes: [
            {
              from: 6,
              text: "O construtor roda quando a variável nasce. O `[[nodiscard]]` faz o compilador avisar se alguém criar o objeto sem dar nome a ele.",
            },
            {
              from: 7,
              text: "O destrutor roda quando ela sai de escopo, por qualquer `return`.",
            },
            { from: 8, to: 9, text: "Proíbe a cópia: duas cópias restaurariam duas vezes." },
          ],
        },
        {
          k: "texto",
          text: "O nome da técnica é RAII: o recurso pertence a um objeto, e a vida do objeto decide quando ele é devolvido. Compilado para Cortex-M4 com `-Os`, o `saca` em C++ ocupou 52 bytes. A versão em C com as duas saídas escritas à mão ocupou 58. Nos dois casos o assembly é a mesma sequência: lê `PRIMASK`, desliga, faz a conta, restaura.",
        },
        {
          k: "texto",
          text: "Dois recursos menores ajudam no mesmo espírito. Uma referência, como `Uart &porta`, é um endereço que sempre aponta para algo: quem recebe não precisa testar `NULL`. E `namespace` separa nomes, então `radio::inicia` e `sensor::inicia` convivem. Nenhum dos dois gasta um byte a mais que o C equivalente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quando-o-destrutor-roda",
            title: "Quando o destrutor roda",
            prompt: "Escreva o que este programa em C++ imprime, linha por linha.",
            level: "aquecimento",
            lang: "texto",
            code: `#include <cstdio>

struct Trava {
    Trava()  { puts("desliga"); }
    ~Trava() { puts("religa"); }
};

int saldo = 50;

bool saca(int valor) {
    Trava trava;
    if (valor > saldo) {
        puts("recusa");
        return false;
    }
    saldo -= valor;
    puts("saca");
    return true;
}

int main() {
    saca(80);
    saca(30);
}`,
            accept: ["desliga\nrecusa\nreliga\ndesliga\nsaca\nreliga"],
            hints: [
              "A variável `trava` nasce na primeira linha da função e morre quando a função termina.",
              "São seis linhas. O destrutor é a última coisa de cada chamada, com ou sem recusa.",
            ],
            explain:
              "Uma armadilha comum: escrever `SecaoCritica();` sem dar nome. O objeto nasce e morre na mesma linha, e o resto da função roda sem proteção. É para isso o `[[nodiscard]]` no construtor. Na classe inteira ele não basta: testado de C++17 a C++23, o `g++` ficou calado e só o `clang++` avisou.",
          },
        },
      ],
    },
    {
      id: "abstracao-que-some",
      title: "Abstração que some na compilação",
      covers: [
        "cpp-embarcado-e-rust--abstracoes-de-custo-zero",
        "cpp-embarcado-e-rust--footprint-c-x-cpp",
      ],
      blocks: [
        {
          k: "texto",
          text: "Custo zero quer dizer que o recurso trabalha durante a compilação e não deixa rastro no binário. `constexpr` calcula antes de o chip ligar. `enum class` cria um tipo próprio, então um canal de ADC não entra onde se espera um pino. Um template gera uma versão do código para cada parâmetro, já com as constantes no lugar.",
        },
        {
          k: "comparacao",
          left: {
            title: "C, com endereço direto",
            verdict: "neutro",
            text: "Cinco instruções, 12 bytes.",
            code: {
              lang: "texto",
              code: "GPIOA_BSRR = 1u << 5;\n\nmovs r0, #0x18\nmovt r0, #0x4002\nmovs r1, #0x20\nstr  r1, [r0]\nbx   lr",
            },
          },
          right: {
            title: "C++, com `Pino<GPIOA, 5>`",
            verdict: "neutro",
            text: "As mesmas cinco. E `Pino<GPIOA, 17>` nem compila.",
            code: {
              lang: "texto",
              code: "Led::liga();\n\nmovs r0, #0x18\nmovt r0, #0x4002\nmovs r1, #0x20\nstr  r1, [r0]\nbx   lr",
            },
          },
        },
        {
          k: "texto",
          text: "O template também cobra: vinte tipos diferentes podem virar vinte cópias da mesma função. Por isso se mede, com o seu compilador e as suas opções. Estes são os dois arquivos da comparação acima, para você repetir em casa:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "pino.cpp e pino.c",
          code: `// pino.cpp
#include <cstdint>
template <std::uintptr_t Base, unsigned Bit>
struct Pino {
    static_assert(Bit < 16);
    static void liga() {
        *reinterpret_cast<volatile std::uint32_t *>(Base + 0x18) = 1u << Bit;
    }
};
using Led = Pino<0x40020000, 5>;
extern "C" void liga() { Led::liga(); }

// pino.c
#include <stdint.h>
#define GPIOA_BSRR (*(volatile uint32_t *)0x40020018)
void liga(void) { GPIOA_BSRR = 1u << 5; }`,
        },
        {
          k: "terminal",
          title: "Na sua máquina, com a toolchain da Arm",
          lines: [
            { cmd: 'OP="-mcpu=cortex-m4 -mthumb -Os"' },
            { cmd: "arm-none-eabi-g++ $OP -c pino.cpp -o cpp.o" },
            { cmd: "arm-none-eabi-g++ $OP -fno-exceptions -c pino.cpp -o cpp-sem.o" },
            { cmd: "arm-none-eabi-gcc $OP -c pino.c -o c.o" },
            { cmd: "arm-none-eabi-size cpp.o cpp-sem.o c.o" },
            {
              out: "   text\t   data\t    bss\t    dec\t    hex\tfilename\n     20\t      0\t      0\t     20\t     14\tcpp.o\n     12\t      0\t      0\t     12\t      c\tcpp-sem.o\n     12\t      0\t      0\t     12\t      c\tc.o",
            },
          ],
        },
        {
          k: "texto",
          text: "O template saiu de graça: com `-fno-exceptions`, os 12 bytes do C. Os 8 a mais da primeira medida são a entrada da função na tabela de exceções, a seção `.ARM.exidx`, que o `g++` escreve mesmo sem nenhum `throw` no arquivo. É o tipo de custo que só a medida mostra.",
        },
        {
          k: "tabela",
          caption: "As opções que quase todo firmware em C++ liga",
          head: ["Opção", "O que tira", "O que você perde"],
          rows: [
            ["`-fno-exceptions`", "tabelas e código de `throw`", "`throw` deixa de compilar"],
            [
              "`-fno-rtti`",
              "nome e tipo de cada classe com `virtual`",
              "`dynamic_cast` e `typeid`",
            ],
            [
              "`-fno-threadsafe-statics`",
              "a guarda das variáveis `static` de função",
              "proteção se duas tarefas entrarem juntas",
            ],
          ],
        },
      ],
    },
    {
      id: "virtual-por-dentro",
      title: "O C++ moderno que cabe no chip",
      covers: ["cpp-embarcado-e-rust--cpp-moderno-util"],
      blocks: [
        {
          k: "codigo",
          lang: "texto",
          title: "Nada aqui aloca memória",
          code: `#include <array>      // e <cstdint>, <optional>, <span>

constexpr std::uint32_t divisor(std::uint32_t clock, std::uint32_t baud) {
    return (clock + baud / 2) / baud;
}
static_assert(divisor(16'000'000, 115'200) == 139, "confira o clock");

std::optional<int> media(std::span<const int> amostras) {
    if (amostras.empty()) return std::nullopt;
    int soma = 0;
    for (int a : amostras) soma += a;
    return soma / static_cast<int>(amostras.size());
}

std::array<int, 4> leituras{10, 20, 30, 40};
auto m = media(leituras);`,
          notes: [
            { from: 6, text: "Conferido pelo compilador. Não gera código." },
            {
              from: 8,
              text: "`span` é ponteiro e tamanho juntos. `optional` obriga quem chama a lembrar que pode não haver resultado.",
            },
            { from: 15, text: "`array` é o vetor do C que sabe o próprio tamanho." },
          ],
        },
        {
          k: "texto",
          text: "`constexpr` pode rodar na compilação; `consteval` só roda nela, e é erro se não der. E para tratar sensores diferentes do mesmo jeito, você tem dois caminhos. Com `virtual`, a escolha é feita com o programa rodando. Com template, inclusive o padrão CRTP, em que a classe base recebe a derivada como parâmetro, ela é feita na compilação e a chamada desaparece.",
        },
        {
          k: "texto",
          text: "O preço de `virtual` é fácil de enxergar quando você o escreve em C. O compilador monta uma tabela de ponteiros de função por classe, na flash, e põe em cada objeto um ponteiro para a tabela da classe dele.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "virtual-na-unha",
            title: "Escreva o `virtual` na unha",
            prompt:
              'Faça à mão o que o C++ gera para uma classe base `Sensor` e duas derivadas. A temperatura está pronta. Falta a vazão, que vale `pulsos * 2`, em `"mL/s"`:\n- escreva as duas funções dela e uma `Tabela` constante;\n- corrija `cria_vazao`, que usa a tabela errada;\n- corrija `leitura`, que chama a função certa pela tabela do objeto. Ela não pode conhecer os tipos: um terceiro sensor, criado em outro arquivo, também tem de funcionar.',
            level: "pratica",
            setup: `typedef struct Sensor Sensor;
static int umidade_le_(const Sensor *s) {
    (void)s;
    return 61;
}
static const char *umidade_unidade_(const Sensor *s) {
    (void)s;
    return "%";
}
`,
            starter: `#include <stddef.h>

typedef struct Sensor Sensor;

typedef struct {
    int (*le)(const Sensor *s);
    const char *(*unidade)(const Sensor *s);
} Tabela;

struct Sensor {
    const Tabela *tabela;   // o ponteiro escondido de todo objeto com virtual
};

typedef struct { Sensor base; int adc; } Temperatura;
typedef struct { Sensor base; int pulsos; } Vazao;

static int temperatura_le(const Sensor *s) {
    // base é o primeiro campo: os dois ponteiros têm o mesmo endereço.
    const Temperatura *t = (const Temperatura *)s;
    return t->adc / 4;
}

static const char *temperatura_unidade(const Sensor *s) {
    (void)s;
    return "C";
}

static const Tabela TABELA_TEMPERATURA = {temperatura_le, temperatura_unidade};

Temperatura cria_temperatura(int adc) {
    Temperatura t = {{&TABELA_TEMPERATURA}, adc};
    return t;
}

Vazao cria_vazao(int pulsos) {
    Vazao v = {{&TABELA_TEMPERATURA}, pulsos};
    return v;
}

int leitura(const Sensor *s) {
    return temperatura_le(s);
}
`,
            solution: `#include <stddef.h>

typedef struct Sensor Sensor;

typedef struct {
    int (*le)(const Sensor *s);
    const char *(*unidade)(const Sensor *s);
} Tabela;

struct Sensor {
    const Tabela *tabela;   // o ponteiro escondido de todo objeto com virtual
};

typedef struct { Sensor base; int adc; } Temperatura;
typedef struct { Sensor base; int pulsos; } Vazao;

static int temperatura_le(const Sensor *s) {
    // base é o primeiro campo: os dois ponteiros têm o mesmo endereço.
    const Temperatura *t = (const Temperatura *)s;
    return t->adc / 4;
}

static const char *temperatura_unidade(const Sensor *s) {
    (void)s;
    return "C";
}

static int vazao_le(const Sensor *s) {
    const Vazao *v = (const Vazao *)s;
    return v->pulsos * 2;
}

static const char *vazao_unidade(const Sensor *s) {
    (void)s;
    return "mL/s";
}

static const Tabela TABELA_TEMPERATURA = {temperatura_le, temperatura_unidade};
static const Tabela TABELA_VAZAO = {vazao_le, vazao_unidade};

Temperatura cria_temperatura(int adc) {
    Temperatura t = {{&TABELA_TEMPERATURA}, adc};
    return t;
}

Vazao cria_vazao(int pulsos) {
    Vazao v = {{&TABELA_VAZAO}, pulsos};
    return v;
}

int leitura(const Sensor *s) {
    return s->tabela->le(s);
}
`,
            tests: [
              {
                name: "temperatura com adc 100",
                expr: "({ Temperatura t = cria_temperatura(100); leitura(&t.base); })",
                expect: "25",
              },
              {
                name: "vazão com 100 pulsos",
                expr: "({ Vazao v = cria_vazao(100); leitura(&v.base); })",
                expect: "200",
                hint: "`leitura` precisa chamar o que está na tabela do objeto, e a vazão precisa da tabela dela.",
              },
              {
                name: "a unidade da vazão vem da tabela",
                expr: "({ Vazao v = cria_vazao(1); v.base.tabela->unidade(&v.base); })",
                expect: "mL/s",
              },
              {
                name: "a unidade da temperatura continua a mesma",
                expr: "({ Temperatura t = cria_temperatura(1); t.base.tabela->unidade(&t.base); })",
                expect: "C",
              },
              {
                name: "um terceiro tipo, que leitura nunca viu",
                expr: "({ Tabela umidade = {umidade_le_, umidade_unidade_}; Sensor s = {&umidade}; leitura(&s); })",
                expect: "61",
                hint: "Um `if` por tipo quebra aqui. Chame o ponteiro que está em `s->tabela`.",
              },
              {
                name: "uma lista com os dois tipos",
                expr: "({ Vazao v = cria_vazao(100); Temperatura t = cria_temperatura(8); const Sensor *l[] = {&v.base, &t.base}; int s = 0; for (int i = 0; i < 2; i++) s += leitura(l[i]); s; })",
                expect: "202",
              },
            ],
            hints: [
              "Escreva `vazao_le` e `vazao_unidade` seguindo as da temperatura.",
              "`leitura` tem uma linha: `return s->tabela->le(s);`.",
            ],
            explain:
              "Agora dá para ver a conta: um ponteiro de RAM por objeto, uma tabela na flash por tipo e, em cada chamada, duas leituras de memória antes do salto. Além disso o compilador não consegue embutir a função no lugar. Para ler um sensor a cada 100 ms, isso não pesa. Dentro do laço de um filtro, prefira o template.",
          },
        },
      ],
    },
    {
      id: "o-que-vem-sem-pedir",
      title: "O que vem sem você pedir",
      covers: ["cpp-embarcado-e-rust--cpp-o-que-controlar"],
      blocks: [
        {
          k: "texto",
          text: "`new`, `std::vector` e `std::string` usam o heap. Num aparelho que fica anos ligado, pedaços de tamanhos diferentes vão picotando a RAM, até que um pedido falha com memória sobrando. O costume é alocar tudo na partida, ou não alocar nunca. `<iostream>` fica de fora por outro motivo: arrasta formatação, idiomas e objetos globais que você não usa.",
        },
        {
          k: "texto",
          text: "Objeto global com construtor roda antes do `main`, chamado pelo startup, em geral com o clock ainda no valor de partida. Entre arquivos diferentes, a ordem não é garantida: um driver global que usa outro driver global pode encontrar o segundo ainda zerado. Deixe o construtor só guardar valores e crie um `inicia()` que você chama na ordem certa.",
        },
        {
          k: "texto",
          text: "Há surpresas menores. Um destrutor virtual numa classe base, sem nenhum `new` no programa, levou um arquivo objeto de teste de 48 para 120 bytes e passou a exigir `operator delete`. Quem conta essas histórias é a lista de símbolos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quem-trouxe-o-simbolo",
            title: "Quem trouxe este símbolo?",
            prompt:
              "O firmware cresceu, e `nm -C` mostra nomes que ninguém escreveu. Ligue cada um ao que o trouxe.",
            level: "pratica",
            pairs: [
              {
                left: "`operator new(unsigned int)`",
                right: "um contêiner que cresce, como `std::vector`",
              },
              {
                left: "`__cxa_guard_acquire`",
                right: "variável `static` dentro de função, com construtor",
              },
              { left: "`__cxa_throw`", right: "exceções ligadas na compilação" },
              { left: "`typeinfo for Sensor`", right: "RTTI ligado e uma classe com `virtual`" },
              {
                left: "`_GLOBAL__sub_I_main.cpp`",
                right: "objeto global que precisa rodar código antes do `main`",
              },
            ],
            hints: [
              "Guarda é o que protege uma inicialização feita uma vez só. `throw` é lançar.",
              "O último tem GLOBAL no nome e o arquivo de onde veio.",
            ],
            explain:
              "Todos aparecem num arquivo de dez linhas compilado sem as opções da tabela anterior. Procure por eles no seu `.map` antes de cada versão: é mais rápido do que descobrir, com a flash cheia, que uma biblioteca trouxe exceções.",
          },
        },
      ],
    },
    {
      id: "na-fronteira-com-c",
      title: "Na fronteira com o C",
      covers: ["cpp-embarcado-e-rust--interoperabilidade"],
      blocks: [
        {
          k: "texto",
          text: "A HAL do fabricante é C, e ninguém vai reescrevê-la. O obstáculo é o nome. O C++ guarda os tipos dos parâmetros no símbolo: `sensor_le(uint8_t)` vira `_Z9sensor_leh` no objeto. O arquivo em C oferece `sensor_le`, o linker procura o outro, e você recebe um `undefined reference` para uma função que está ali.",
        },
        {
          k: "texto",
          text: '`extern "C"` manda usar o nome simples. Vale para chamar C e para ser chamado por ele, e isso inclui os tratadores de interrupção: um `TIM2_IRQHandler` escrito em C++ sem `extern "C"` compila, ganha outro nome e nunca entra na tabela de vetores. O padrão fraco do startup continua lá, em laço infinito.',
        },
        {
          k: "texto",
          text: 'Rust fala a mesma língua. Uma função em C é declarada num bloco `unsafe extern "C"`, e chamá-la pede `unsafe`, porque o compilador não tem como conferir o outro lado. O `bindgen` escreve essas declarações a partir do `.h`. No sentido contrário, você exporta uma função Rust com o nome intacto.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "cabecalho-para-tres-linguagens",
            title: "Um cabeçalho, três linguagens",
            prompt:
              '`sensor.h` será incluído por arquivos em C e em C++. Quem compila C não conhece `extern "C"`, então ele só pode aparecer para o C++. Complete o cabeçalho e, no fim, a função em Rust que o implementa.',
            level: "pratica",
            lang: "texto",
            template: `/* sensor.h */
#ifndef SENSOR_H
#define SENSOR_H
#include <stdint.h>

#if defined({{1}})
{{2}} {
#endif

int32_t sensor_le(uint8_t canal);

#ifdef __cplusplus
}
#endif

#endif

/* sensor.rs */
#[unsafe({{3}})]
pub {{4}} fn sensor_le(canal: u8) -> i32 {
    i32::from(canal) * 10
}`,
            blanks: [
              { accept: ["__cplusplus"] },
              { accept: ['extern "C"'] },
              { accept: ["no_mangle"] },
              { accept: ['extern "C"'] },
            ],
            hints: [
              "A macro que todo compilador de C++ define está no próprio cabeçalho, perto da chave que fecha.",
              "Em Rust, o atributo diz para não embaralhar o nome: `no` mais `mangle`. O `extern` é o mesmo do C++.",
            ],
            explain:
              "Para migrar aos poucos, comece por um módulo com fronteira estreita e entrada que vem de fora, como o que interpreta mensagens da serial. É onde um índice errado faz mais estrago, e três ou quatro funções bastam para ligá-lo ao resto.",
          },
        },
      ],
    },
    {
      id: "quem-e-o-dono",
      title: "Rust: quem é o dono?",
      covers: ["cpp-embarcado-e-rust--rust-no-std-ownership"],
      blocks: [
        {
          k: "texto",
          text: "Em Rust, todo valor tem um dono. Passar o valor adiante muda o dono, e o antigo não pode mais usá-lo. Emprestar é permitido, com uma regra: ou vários leem, ou um só escreve, nunca os dois ao mesmo tempo. Quem confere é o borrow checker, na compilação. Não há coletor de lixo nem custo no chip.",
        },
        {
          k: "texto",
          text: "Firmware usa `#![no_std]`: sai a biblioteca que depende de sistema operacional e fica a `core`, com inteiros, `Option`, `Result`, fatias e iteradores. `Vec` e `String` só existem se você trouxer um alocador, pela `alloc`. Para um caso em que a posse resolve um defeito conhecido, veja um buffer entregue ao DMA.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-buffer-emprestado",
            title: "O buffer já tem outro dono",
            prompt:
              "`envia` recebe o buffer inteiro e o DMA começa a lê-lo sozinho. `espera` aguarda o fim e devolve o buffer. O compilador recusa esta função. Marque a linha.",
            level: "pratica",
            lang: "texto",
            code: `pub fn manda(dma: &mut Dma, buf: &'static mut [u8]) {
    buf[0] = 0x7E;
    buf[1] = 3;
    let envio = dma.envia(buf);
    buf[0] = 0x7F;
    let buf = envio.espera();
    buf[1] = 4;
}`,
            lines: [5],
            hints: [
              "Depois de `envia`, quem está com o buffer?",
              "A última linha é válida: `espera` devolveu o buffer antes.",
            ],
            explain:
              "O compilador responde `cannot assign to buf[_] because it is borrowed` e aponta a chamada de `envia`. Em C a mesma linha compila, e de vez em quando o pacote sai com `0x7F` no lugar de `0x7E`, conforme quem chega primeiro. Aqui a biblioteca descreveu a posse nos tipos, e o erro deixou de ser um teste que alguém precisa lembrar de fazer.",
          },
        },
        {
          k: "texto",
          text: "A plataforma não roda Rust, mas dá para sentir a regra em C. No próximo exercício a posse vira um número de geração, conferido com o programa rodando. É a mesma pergunta do borrow checker, só que feita a cada acesso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "blocos-com-dono",
            title: "Blocos com dono, em C",
            prompt:
              "Um rádio tem 4 blocos de memória para pacotes, sem heap. Quem pega um bloco recebe um `Dono`: o número do bloco e a geração dele. Toda vez que o bloco muda de mão, a geração sobe, e os `Dono` antigos deixam de valer. Geração 0 é dono de nada: nenhum `Dono` válido a usa. Escreva:\n- `pega`: entrega o primeiro bloco livre. Sem bloco livre, devolve `false` e deixa `*d` com geração 0.\n- `dados`: devolve o ponteiro do bloco, ou `NULL` se aquele `Dono` não vale mais.\n- `passa`: transfere o bloco para `*para` e invalida o antigo, inclusive as cópias dele. O conteúdo fica.\n- `devolve`: libera o bloco e invalida o `Dono` e as cópias.\n`passa` e `devolve`, com um `Dono` que não vale, respondem `false` e não mexem em nada.",
            level: "pratica",
            starter: `#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#define N_BLOCOS 4
#define TAMANHO 32

typedef struct {
    uint8_t bloco;
    uint8_t geracao;   // 0: não é dono de nada
} Dono;

static uint8_t memoria[N_BLOCOS][TAMANHO];
static uint8_t geracao[N_BLOCOS] = {1, 1, 1, 1};
static bool ocupado[N_BLOCOS];

bool pega(Dono *d) {
    // Entrega sempre o bloco 0, mesmo ocupado.
    d->bloco = 0;
    d->geracao = geracao[0];
    ocupado[0] = true;
    return true;
}

uint8_t *dados(Dono d) {
    return memoria[d.bloco];
}

bool passa(Dono *de, Dono *para) {
    *para = *de;
    return true;
}

bool devolve(Dono *d) {
    ocupado[d->bloco] = false;
    return true;
}
`,
            solution: `#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#define N_BLOCOS 4
#define TAMANHO 32

typedef struct {
    uint8_t bloco;
    uint8_t geracao;   // 0: não é dono de nada
} Dono;

static uint8_t memoria[N_BLOCOS][TAMANHO];
static uint8_t geracao[N_BLOCOS] = {1, 1, 1, 1};
static bool ocupado[N_BLOCOS];

static bool vale(Dono d) {
    return d.geracao != 0 && d.bloco < N_BLOCOS && ocupado[d.bloco] &&
           geracao[d.bloco] == d.geracao;
}

static void nova_geracao(uint8_t bloco) {
    geracao[bloco]++;
    if (geracao[bloco] == 0) {
        geracao[bloco] = 1;   // 0 é reservado
    }
}

bool pega(Dono *d) {
    for (uint8_t b = 0; b < N_BLOCOS; b++) {
        if (!ocupado[b]) {
            ocupado[b] = true;
            d->bloco = b;
            d->geracao = geracao[b];
            return true;
        }
    }
    d->bloco = 0;
    d->geracao = 0;
    return false;
}

uint8_t *dados(Dono d) {
    return vale(d) ? memoria[d.bloco] : NULL;
}

bool passa(Dono *de, Dono *para) {
    if (!vale(*de)) {
        return false;
    }
    uint8_t b = de->bloco;
    nova_geracao(b);
    de->geracao = 0;
    para->bloco = b;
    para->geracao = geracao[b];
    return true;
}

bool devolve(Dono *d) {
    if (!vale(*d)) {
        return false;
    }
    ocupado[d->bloco] = false;
    nova_geracao(d->bloco);
    d->geracao = 0;
    return true;
}
`,
            tests: [
              {
                name: "quatro blocos diferentes, e o quinto pedido é recusado",
                expr: "({ Dono d[5]; int n = 0; for (int i = 0; i < 5; i++) n += pega(&d[i]); int dif = 1; for (int i = 0; i < 4; i++) for (int j = 0; j < i; j++) if (dados(d[i]) == dados(d[j])) dif = 0; for (int i = 0; i < 4; i++) devolve(&d[i]); n * 10 + dif; })",
                expect: "41",
                hint: "Procure um bloco com `ocupado` em `false`. Sem nenhum, a resposta é `false`.",
              },
              {
                name: "o pedido recusado deixa um Dono de nada",
                expr: "({ Dono d[4], x = {2, 7}; for (int i = 0; i < 4; i++) pega(&d[i]); bool r = pega(&x); int ok = r == false && x.geracao == 0 && dados(x) == NULL; for (int i = 0; i < 4; i++) devolve(&d[i]); ok; })",
                expect: "1",
                hint: "Quem ignorar o `false` não pode ficar com um `Dono` que parece bom.",
              },
              {
                name: "entrega o primeiro bloco livre",
                expr: "({ Dono d[3], x; for (int i = 0; i < 3; i++) pega(&d[i]); devolve(&d[1]); pega(&x); int b = x.bloco; devolve(&x); devolve(&d[0]); devolve(&d[2]); b; })",
                expect: "1",
                hint: "Percorra do bloco 0 em diante e pare no primeiro livre.",
              },
              {
                name: "depois de devolver, uma cópia antiga não acessa mais",
                expr: "({ Dono a; pega(&a); Dono copia = a; devolve(&a); dados(copia) == NULL && dados(a) == NULL; })",
                expect: "1",
                hint: "`dados` compara a geração do `Dono` com a do bloco.",
              },
              {
                name: "nem quando o bloco já foi entregue a outro",
                expr: "({ Dono a, b; pega(&a); Dono copia = a; devolve(&a); pega(&b); int ok = dados(copia) == NULL && dados(b) != NULL; devolve(&b); ok; })",
                expect: "1",
                hint: "O bloco está ocupado de novo, só que com outra geração.",
              },
              {
                name: "devolver duas vezes não solta o bloco do outro",
                expr: "({ Dono a, b; pega(&a); Dono copia = a; devolve(&a); pega(&b); bool r = devolve(&copia); int ok = r == false && dados(b) != NULL; devolve(&b); ok; })",
                expect: "1",
                hint: "Confira se o `Dono` vale antes de liberar.",
              },
              {
                name: "passar leva o conteúdo e tira o acesso do antigo",
                expr: "({ Dono a, b = {0, 0}; pega(&a); Dono copia = a; uint8_t *p = dados(a); if (p) p[0] = 0x7E; passa(&a, &b); int ok = dados(a) == NULL && dados(copia) == NULL && dados(b) == p && p[0] == 0x7E; devolve(&b); ok; })",
                expect: "1",
                hint: "Suba a geração na passagem, e só o novo `Dono` fica com o valor atual.",
              },
              {
                name: "passar o que não é seu não muda nada",
                expr: "({ Dono a = {0, 0}, b = {3, 9}; bool r = passa(&a, &b); r == false && b.bloco == 3 && b.geracao == 9; })",
                expect: "1",
                hint: "Confira `*de` antes de escrever em `*para`.",
              },
              {
                name: "passar com uma cópia velha é recusado, e o dono atual continua",
                expr: "({ Dono a, b, c = {3, 9}; pega(&a); Dono copia = a; bool r1 = passa(&a, &b); bool r2 = passa(&copia, &c); int ok = r1 == true && r2 == false && c.geracao == 9 && dados(b) != NULL; bool r3 = devolve(&b); ok && r3 == true; })",
                expect: "1",
              },
              {
                name: "funciona por 600 pacotes seguidos",
                expr: "({ int ok = 1; for (int i = 0; i < 600; i++) { Dono d; if (!pega(&d) || d.geracao == 0 || dados(d) == NULL) ok = 0; devolve(&d); } ok; })",
                expect: "1",
                hint: "A geração tem 8 bits. Depois de 255 vem 0, que está reservado.",
              },
            ],
            hints: [
              "Escreva primeiro uma função `vale(Dono d)`: geração diferente de 0, bloco ocupado e gerações iguais. As outras quatro ficam curtas.",
              "Suba a geração em `passa` e em `devolve`, pulando o 0, e zere a geração do `Dono` que perdeu o bloco.",
              "Em `passa`, confira `*de` antes de tocar em `*para`.",
            ],
            explain:
              "Você fez com o programa rodando o que Rust faz na compilação. A sua versão custa uma comparação por acesso e aceita um engano a cada 255 trocas do mesmo bloco. Numa interrupção, `pega` e `devolve` ainda precisam de seção crítica. Se quiser comparar, escreva o mesmo pool em Rust no seu computador e veja quais destes testes nem compilam.",
          },
        },
      ],
    },
    {
      id: "a-interrupcao-e-o-unsafe",
      title: "A interrupção e o `unsafe`",
      covers: ["cpp-embarcado-e-rust--rust-unsafe-e-concorrencia"],
      blocks: [
        {
          k: "texto",
          text: "Uma variável dividida entre o `main` e uma interrupção é a corrida de dados mais comum em firmware. Em C, você precisa se lembrar de protegê-la. Em Rust, uma global só é aceita se o tipo dela puder ser dividido, e um inteiro que muda não pode. O caminho usual é o `Mutex` do crate `critical-section`: para chegar ao valor você precisa mostrar um comprovante, `cs`, que só existe dentro da seção crítica.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um contador de milissegundos",
          code: `static MILIS: Mutex<RefCell<u32>> = Mutex::new(RefCell::new(0));

#[exception]
fn SysTick() {
    critical_section::with(|cs| {
        *MILIS.borrow_ref_mut(cs) += 1;
    });
}`,
          notes: [
            {
              from: 5,
              text: "No Cortex-M de um núcleo vira `mrs`, `cpsid i`, a conta e `msr primask`: guarda e restaura, como o seu `saca` do começo.",
            },
            {
              from: 6,
              text: "Sem `cs`, esta linha não compila. Não há como esquecer a proteção.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-o-rustc-aceita",
            title: "O que o compilador aceita",
            prompt:
              "Um contador é somado na interrupção e lido no `main`, sem nenhum bloco `unsafe`. Num Cortex-M4, quais versões compilam?",
            level: "pratica",
            options: [
              {
                text: "`static N: AtomicU32`, com `N.fetch_add(1, Ordering::Relaxed)`",
                correct: true,
                feedback:
                  "O tipo atômico foi feito para isso. No M0+, que não tem as instruções, `fetch_add` não existe e o erro também vem na compilação.",
              },
              {
                text: "`static N: Mutex<RefCell<u32>>`, com `critical_section::with`",
                correct: true,
                feedback: "É o exemplo acima. Serve para qualquer tipo, não só inteiros.",
              },
              {
                text: "`static mut N: u32`, com `N += 1`",
                correct: false,
                feedback:
                  "Erro E0133: usar uma global mutável pede `unsafe`, porque ninguém garante que não há corrida.",
              },
              {
                text: "`static N: RefCell<u32>`, com `*N.borrow_mut() += 1`",
                correct: false,
                feedback:
                  "Erro E0277: `RefCell` não pode ser dividido sozinho. Falta a seção crítica em volta.",
              },
              {
                text: "`static N: u32`, com `N += 1`",
                correct: false,
                feedback: "Erro E0594: sem `mut`, a global é constante.",
              },
            ],
            hints: [
              "Uma global precisa de um tipo que se proteja sozinho.",
              "São duas: uma usa instrução atômica, a outra desliga a interrupção.",
            ],
            explain:
              "Os três códigos de erro são do `rustc`, e `rustc --explain E0133` mostra a explicação longa. Uma corrida que em C aparece uma vez por semana na bancada aqui aparece antes de o firmware existir.",
          },
        },
        {
          k: "texto",
          text: "`unsafe` continua existindo, porque alguém precisa escrever no endereço `0x40020018`. O bloco não desliga as outras regras; ele diz que uma garantia ficou com você. O costume é escrever qual, num comentário `// SAFETY:`, e guardar o bloco dentro de uma função segura. Na revisão, você procura por `unsafe` e lê algumas dezenas de linhas, não o projeto todo.",
        },
      ],
    },
    {
      id: "um-projeto-de-verdade",
      title: "Abrindo um projeto em Rust",
      covers: [
        "cpp-embarcado-e-rust--ecossistema-rust-embarcado",
        "cpp-embarcado-e-rust--rust-na-pratica",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "As camadas, de baixo para cima",
          head: ["Peça", "Papel", "Equivalente que você conhece"],
          rows: [
            ["`cortex-m-rt`", "startup, tabela de vetores, linker script", "`startup.s` e `.ld`"],
            ["PAC, gerado por `svd2rust`", "registradores com nome e tipo", "cabeçalho do CMSIS"],
            ["HAL do chip", "UART, SPI, timers", "HAL do fabricante"],
            [
              "`embedded-hal`",
              "traits que toda HAL implementa",
              "um driver que serve em qualquer chip",
            ],
            ["Embassy", "tarefas com `async`, sem RTOS separado", "FreeRTOS"],
            ["RTIC", "tarefas com a prioridade do NVIC", "interrupções bem organizadas"],
            ["`probe-rs` e `defmt`", "gravar, depurar e registrar", "OpenOCD, GDB e `printf`"],
          ],
        },
        {
          k: "texto",
          text: "O `defmt` merece uma palavra: o chip manda só o número da mensagem e os valores, e o seu computador monta o texto. O log fica barato o bastante para continuar ligado. No Embassy, uma tarefa que espera devolve a CPU, e o núcleo dorme se ninguém tem o que fazer.",
        },
        {
          k: "terminal",
          title: "Do zero ao binário para um Cortex-M4 com FPU",
          lines: [
            { cmd: "rustup target add thumbv7em-none-eabihf" },
            { cmd: "cargo build --release" },
            { cmd: "llvm-size target/thumbv7em-none-eabihf/release/pisca" },
            { out: "   text\t   data\t    bss\t    dec\t    hex\tfilename" },
            {
              out: "   1340\t      0\t      8\t   1348\t    544\ttarget/thumbv7em-none-eabihf/release/pisca",
            },
          ],
        },
        {
          k: "texto",
          text: 'É um firmware completo: startup, SysTick contando, um LED e a seção crítica, com `opt-level = "s"` e `lto = true` no `Cargo.toml`. Para um núcleo RISC-V, muda o alvo, por exemplo `riscv32imac-unknown-none-elf`. Com placa, configure `probe-rs run` como `runner`, e `cargo run` grava e mostra os logs. Sem placa, o Embedded Rust Book tem um capítulo que roda no QEMU.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-e-codigo",
            title: "Quanto disso é código?",
            prompt:
              "Dos 1340 bytes de `text`, uma parte é a tabela de vetores. Sem um chip definido, o `cortex-m-rt` reserva o máximo da arquitetura: 16 posições do núcleo e 240 de interrupção, com 4 bytes cada. Quantos bytes sobram para o código?",
            level: "pratica",
            answer: 316,
            tolerance: 0,
            unit: "bytes",
            hints: ["A tabela tem 256 posições.", "256 × 4 = 1024. Tire isso de 1340."],
            explain:
              "São 316 bytes, com o startup dentro. O receio de que Rust não cabe costuma vir de medir sem `--release`: este mesmo programa ocupa 6924 bytes assim. Outra causa é deixar o pânico formatar mensagem, o que traz o código de texto da `core`. Compare sempre o mesmo programa, com otimização por tamanho dos dois lados.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revisao-do-driver",
    title: "Revise antes de ir para o campo",
    prompt:
      "Este driver compila sem nenhum aviso, com o gcc da Arm e com o rustc. Em campo, ele falha de cinco jeitos, e cada um vem de uma linha de código. Marque as cinco:\n- o rádio liga em alguns builds e em outros não, conforme a ordem dos arquivos na ligação;\n- a interrupção do TIM2 nunca chega à função, e o chip para no laço do startup;\n- depois de dias, o aparelho trava dentro de um pedido de memória;\n- a média sai errada quando a interrupção chega no meio da conta;\n- na parte em Rust, um pulso some de vez em quando.",
    level: "desafio",
    lang: "texto",
    code: `// pulsos.cpp
#include "placa.hpp"   // SecaoCritica, Spi, Radio
#include <cstdint>

extern Spi spi;               // criado em spi.cpp
static Radio radio(spi);      // o construtor usa o spi

struct Pulso { std::uint32_t largura; Pulso *seguinte; };
static Pulso *fila = nullptr;
static std::uint64_t soma = 0;
static std::uint32_t quantos = 0;

void TIM2_IRQHandler() {
    TIM2->SR = 0;
    const std::uint32_t largura = TIM2->CCR1;
    soma += largura;
    quantos++;
    fila = new Pulso{largura, fila};
}

std::uint32_t media() {
    SecaoCritica();
    if (quantos == 0) return 0;
    return static_cast<std::uint32_t>(soma / quantos);
}

void envia_um() {
    Pulso *p;
    {
        SecaoCritica trava;
        p = fila;
        if (p == nullptr) return;
        fila = p->seguinte;
    }
    radio.envia(p->largura);
    delete p;
}

// pulsos.rs
static mut PULSOS: u32 = 0;

#[unsafe(no_mangle)]
pub extern "C" fn TIM3_IRQHandler() {
    // SAFETY: só esta interrupção soma, e nenhuma outra a corta.
    unsafe { PULSOS += 1 };
}

pub fn le_e_zera() -> u32 {
    // SAFETY: só o main chama esta função.
    unsafe { let n = PULSOS; PULSOS = 0; n }
}`,
    lines: [6, 13, 18, 22, 50],
    hints: [
      "Comece pelo que roda antes do `main`, e depois compare o nome dos dois tratadores: um deles sai do objeto com o nome que a tabela de vetores espera.",
      "Heap dentro de interrupção é uma linha só. E entre `media` e `envia_um` há uma diferença pequena no jeito de abrir a seção crítica.",
      "Em `le_e_zera`, o que acontece se o TIM3 chegar entre a leitura e o zero?",
    ],
    explain:
      'Linha 6: `spi` nasce em outro arquivo, talvez depois; deixe o construtor só guardar a referência e ligue o rádio num `inicia()`. Linha 13: sem `extern "C"` o símbolo é `_Z15TIM2_IRQHandlerv`, e o padrão fraco continua na tabela. Linha 18: use um vetor de tamanho fixo. Linha 22: o objeto sem nome morre ali mesmo; `[[nodiscard]]` no construtor teria avisado. Linha 50: o comentário `SAFETY` esqueceu a interrupção, e a cura é `critical_section::with`. Repare que o `unsafe` levou você direto a duas linhas. No C++, foi preciso ler tudo.',
  },
  recap: [
    "RAII amarra a segunda metade do par à vida de um objeto. Todo `return` passa pelo destrutor.",
    "Abstração de custo zero se confirma com `size` e assembly, nas mesmas opções.",
    "`virtual` custa um ponteiro por objeto, uma tabela por tipo e um salto indireto.",
    "Heap, exceções, RTTI e construtores globais aparecem na lista de símbolos: procure por eles.",
    'Tratador de interrupção em C++ precisa de `extern "C"`, e objeto de proteção precisa de nome.',
    "Em Rust, posse e tipos fazem a corrida de dados virar erro de compilação; `unsafe` marca onde a garantia é sua.",
  ],
};
