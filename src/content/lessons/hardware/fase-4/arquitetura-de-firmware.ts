import type { Lesson } from "@/domain/lesson";

// Conferido na documentação do Zephyr (SMF: entry, run, exit e estados ancestrais; zbus: listener roda no
// contexto de quem publica) e do FreeRTOS (API de fila para interrupção).
export const lesson: Lesson = {
  topicId: "arquitetura-de-firmware",
  opening:
    "O cliente do portão automático pediu uma coisa pequena: se algo passar na frente do sensor durante o fechamento, abra de novo. Você procura no código onde o portão fecha e acha onze lugares. Muda dez. Na semana seguinte o portão desce sobre o capô de um carro. A regra estava certa. Por que ela precisava estar em onze lugares?",
  goal: "No fim você escreve o comportamento de um aparelho em uma tabela, leva eventos da interrupção ao laço sem perder nenhum calado, testa a lógica no PC com um sensor falso e acha, em código alheio, onde a arquitetura foi furada.",
  chapters: [
    {
      id: "quem-pode-chamar-quem",
      title: "Quem pode chamar quem",
      covers: ["arquitetura-de-firmware--camadas"],
      blocks: [
        {
          k: "texto",
          text: "Nas onze ocorrências, a mesma função lia um pino, decidia e ligava o motor. Separe por motivo de mudança. A placa muda quando o fabricante para de vender um conector. O chip muda uma vez a cada tantos anos. A regra do portão muda toda vez que o cliente liga. Cada motivo ganha uma camada.",
        },
        {
          k: "diagrama",
          caption: "Uma camada só chama as de baixo. Ninguém embaixo sabe quem está em cima.",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Aplicação", text: "Quando abrir, quando parar", accent: true },
              { label: "Serviços", text: "Log, configuração, armazenamento" },
              { label: "Drivers de dispositivo", text: "Sensor de distância, motor" },
              { label: "HAL e drivers de periférico", text: "GPIO, timer, I2C" },
              { label: "BSP", text: "Que pino é o quê nesta placa, e os clocks" },
            ],
          },
        },
        {
          k: "texto",
          text: "E quando o sensor precisa avisar a aplicação? Ele não a chama pelo nome. Recebe um callback ou põe um evento em uma fila, e continua sem saber quem escuta. O teste de que as camadas existem é simples: a pasta da aplicação compila com o `gcc` do seu PC, sem um único arquivo do fabricante do chip.",
        },
        {
          k: "pense",
          question:
            "Um projeto de fim de semana, com um sensor e um LED, precisa das cinco camadas?",
          answer:
            "Não. Camada que só repassa a chamada é trabalho sem retorno. Comece com uma separação só: o que decide de um lado, o que toca em registrador do outro. As outras nascem quando aparece a segunda placa ou o segundo sensor.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "onde-mora-a-mudanca",
            title: "Um pedido, uma camada",
            level: "aquecimento",
            prompt:
              "Ligue cada pedido à camada que deveria ser a única a mudar. Se um pedido parece mexer em duas, a separação está errada.",
            pairs: [
              {
                left: "A revisão C passou o relé do motor de PB3 para PC7",
                right: "BSP",
              },
              {
                left: "O sensor de distância saiu de linha, e o novo tem outro mapa de registradores",
                right: "Driver de dispositivo",
              },
              {
                left: "O portão deve fechar sozinho depois de 30 s aberto",
                right: "Aplicação",
              },
              {
                left: "O I2C travou em campo e precisa de prazo em cada espera",
                right: "Driver de periférico",
              },
              {
                left: "O histórico de falhas deve sobreviver à falta de energia",
                right: "Serviços",
              },
            ],
            hints: [
              "Pergunte quem conhece o detalhe que mudou: um pino, um registrador, um barramento ou uma vontade do cliente.",
              "O sensor usa o I2C, mas não é o I2C.",
            ],
            explain:
              "Pino é da placa, mesmo que quem use seja o motor. O par que mais confunde é o do sensor com o do I2C: um conhece o mapa de registradores do componente, o outro conhece o periférico do chip e serve a qualquer componente no fio.",
          },
        },
      ],
    },
    {
      id: "um-laco-varios-prazos",
      title: "Um laço, vários prazos",
      covers: ["arquitetura-de-firmware--superloop-e-agendador"],
      blocks: [
        {
          k: "texto",
          text: "O superloop chama tudo em sequência, para sempre. Com flags levantadas por interrupção, ele só trabalha quando há o que fazer. Muito produto vendido funciona assim. O próximo degrau é o agendador cooperativo: uma tabela com função e período, e um laço que chama cada uma quando o prazo dela vence.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Um agendador cooperativo inteiro",
          code: `typedef struct { void (*roda)(void); uint32_t periodo; uint32_t vez; } Tarefa;

static Tarefa tarefas[] = {
    {obstaculo_passo, 10, 0},   /* a mais urgente vem primeiro */
    {motor_passo, 20, 0},
    {tela_passo, 200, 0},
};

void agenda_volta(uint32_t agora) {
    for (size_t i = 0; i < sizeof tarefas / sizeof tarefas[0]; i++) {
        Tarefa *t = &tarefas[i];
        if ((int32_t)(agora - t->vez) >= 0) {
            t->vez += t->periodo;
            t->roda();
            return;             /* recomeça pela mais urgente */
        }
    }
}`,
          notes: [
            {
              from: 12,
              text: "Subtrair e olhar o sinal continua certo quando o contador de milissegundos dá a volta.",
            },
            {
              from: 13,
              text: "Somar o período, em vez de usar `agora`, evita que um atraso se acumule nas próximas vezes.",
            },
          ],
        },
        {
          k: "texto",
          text: "Cooperativo quer dizer que ninguém é interrompido no meio por outra tarefa, e boa parte dos problemas de concorrência some. O preço é que a tarefa mais demorada atrasa todas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-roda-agora",
            title: "A tela entra no caminho",
            level: "aquecimento",
            prompt:
              "Este programa simula o agendador por 40 ms, com duas tarefas, e anota o instante em que cada uma começa. Escreva o que ele imprime.",
            lang: "c",
            code: `#include <stdint.h>
#include <stdio.h>

typedef struct { const char *nome; int periodo; int dura; int vez; } Tarefa;

int main(void) {
    Tarefa t[] = {{"sensor", 10, 1, 0}, {"tela", 40, 15, 0}};
    int agora = 0;

    while (agora < 40) {
        int rodou = 0;
        for (int i = 0; i < 2 && !rodou; i++) {
            if (agora >= t[i].vez) {
                printf("%d %s\\n", agora, t[i].nome);
                t[i].vez += t[i].periodo;
                agora += t[i].dura;
                rodou = 1;
            }
        }
        if (!rodou) agora++;
    }
    return 0;
}`,
            accept: ["0 sensor\n1 tela\n16 sensor\n20 sensor\n30 sensor"],
            hints: [
              "Anote ao lado o campo `vez` de cada tarefa. Ele soma o período, e não o instante em que a tarefa rodou.",
              "A leitura do sensor marcada para 10 encontra a tela rodando de 1 a 16.",
            ],
            explain:
              "A leitura de 10 ms saiu em 16, e a seguinte voltou para 20. Isso é um atraso que não se acumula. Se o código fizesse `vez = agora + periodo`, as leituras iriam para 16, 26 e 36, e o sensor deixaria de ter um ritmo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "pior-atraso",
            title: "Quanto o portão anda até parar?",
            level: "pratica",
            prompt:
              "No agendador acima, ler o obstáculo e mandar parar leva 1 ms, o passo do motor leva 2 ms e redesenhar a tela leva 18 ms. No pior caso, quantos milissegundos se passam entre o obstáculo aparecer e o motor receber a ordem de parar?",
            answer: 29,
            tolerance: 1,
            unit: "ms",
            hints: [
              "O pior caso junta dois azares: o obstáculo aparece logo depois de uma leitura, e a tarefa mais longa começa logo antes da próxima.",
              "Espera de um período inteiro, mais a tela, mais a própria leitura.",
            ],
            explain:
              "10 + 18 + 1 dão 29 ms. Um portão a 20 cm/s anda menos de 1 cm nisso, e o agendador basta. Se a tela passasse a 300 ms, seriam mais de 6 cm, e a saída barata seria desenhar em fatias. Faça essa conta com o pior caso medido, e não com o tempo médio.",
          },
        },
        {
          k: "tabela",
          caption: "Até onde cada desenho aguenta",
          head: ["Desenho", "Basta quando", "Peça mais quando"],
          rows: [
            [
              "Superloop",
              "Tudo é rápido e nada tem prazo apertado",
              "Uma função passa a atrasar as outras",
            ],
            [
              "Superloop com flags de interrupção",
              "Os eventos são poucos, e o laço dorme entre eles",
              "Surgem tarefas periódicas com ritmos diferentes",
            ],
            [
              "Agendador cooperativo",
              "A tarefa mais longa cabe no menor prazo",
              "Fatiar o trabalho longo dá mais código que o próprio trabalho",
            ],
            [
              "RTOS",
              "Há prazos curtos ao lado de trabalho que bloqueia, como rede",
              "O chip não tem RAM para uma pilha por tarefa",
            ],
          ],
        },
      ],
    },
    {
      id: "a-regra-em-tabela",
      title: "Onze lugares viram uma linha",
      covers: ["arquitetura-de-firmware--maquinas-de-estado"],
      blocks: [
        {
          k: "texto",
          text: "Você já escreveu uma máquina de estados como matriz, com uma célula para cada par de estado e evento. Quando a maioria dos pares não faz nada, uma lista de regras fica mais curta: estando em X, quando acontecer Y, vá para Z e faça W. O que não está na lista é ignorado, de propósito e em um lugar só.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Uma cancela de garagem, em três regras",
          code: `static const Regra REGRAS[] = {
    /* de         quando      para       ação */
    {BAIXA,      CARTAO,     ALTA,      motor_sobe},
    {ALTA,       CARRO_FORA, BAIXA,     motor_desce},
    {QUALQUER,   INCENDIO,   LIBERADA,  motor_sobe},
};`,
          notes: [
            {
              from: 5,
              text: "Uma regra para todos os estados. Sem o `QUALQUER`, cada estado novo seria uma chance de esquecer o incêndio.",
            },
          ],
        },
        {
          k: "texto",
          text: "O `QUALQUER` é o caso mais simples de uma ideia maior, a máquina hierárquica. Nela um estado pode ter um pai, e o evento que o filho não trata sobe para ele. O SMF, do Zephyr, faz isso: cada estado tem funções de entrada, de execução e de saída, e a de execução devolve `SMF_EVENT_PROPAGATE` para passar o evento ao pai. Vale a pena quando vários estados dividem o mesmo comportamento. Com cinco estados, uma lista resolve.",
        },
        {
          k: "texto",
          text: "As funções de entrada e saída resolvem outra repetição. Se todo caminho que leva a `FECHANDO` precisa ligar o pisca-alerta, ligue na entrada do estado, e não em cada regra que chega nele. O mesmo vale para o que precisa ser desfeito ao sair: um timer armado, um relé ligado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "regras-do-portao",
            title: "O portão em uma lista",
            level: "pratica",
            prompt:
              "Escreva as `REGRAS` e a função `portao_evento`, que procura a primeira regra que serve, muda `estado` e chama a ação.\n- `FECHADO` com `CONTROLE`: abre. `ABRINDO` com `FIM_ABERTO`: para, e fica `ABERTO`.\n- `ABERTO` com `CONTROLE`: fecha. `FECHANDO` com `FIM_FECHADO`: para, e fica `FECHADO`.\n- `FECHANDO` com `OBSTACULO` ou com `CONTROLE`: abre.\n- `MOTOR_TRAVOU`, em qualquer estado: para, e fica em `FALHA`.\n- `FALHA` com `CONTROLE`: abre.\n- Qualquer outra combinação não muda o estado nem chama ação.\nAs ações `motor_abre`, `motor_fecha` e `motor_para` já existem.",
            setup: `#include <stddef.h>
#include <stdio.h>
typedef enum { FECHADO, ABRINDO, ABERTO, FECHANDO, FALHA, QUALQUER } Estado;
typedef enum { CONTROLE, FIM_ABERTO, FIM_FECHADO, OBSTACULO, MOTOR_TRAVOU } Evento;
typedef struct { Estado de; Evento quando; Estado para; void (*acao)(void); } Regra;
static int motor;      /* 0 parado, 1 abrindo, 2 fechando */
static int ordens;
void motor_abre(void) { motor = 1; ordens++; }
void motor_fecha(void) { motor = 2; ordens++; }
void motor_para(void) { motor = 0; ordens++; }
extern Estado estado;
void portao_evento(Evento e);
static int de_para(Estado de, Evento e) {
    estado = de; motor = 9; ordens = 0;
    portao_evento(e);
    return estado * 100 + ordens * 10 + motor;
}
`,
            starter: `/* Já existem: Estado { FECHADO, ABRINDO, ABERTO, FECHANDO, FALHA, QUALQUER },
   Evento { CONTROLE, FIM_ABERTO, FIM_FECHADO, OBSTACULO, MOTOR_TRAVOU } e
   Regra { de, quando, para, acao }. */
#include <stddef.h>

Estado estado = FECHADO;

static const Regra REGRAS[] = {
    {FECHADO, CONTROLE, ABRINDO, motor_abre},
    // Faltam as outras.
};

void portao_evento(Evento e) {
    // Falta procurar a regra, mudar o estado e chamar a ação.
    (void)e;
}
`,
            solution: `#include <stddef.h>

Estado estado = FECHADO;

static const Regra REGRAS[] = {
    {FECHADO,  CONTROLE,     ABRINDO,  motor_abre},
    {ABRINDO,  FIM_ABERTO,   ABERTO,   motor_para},
    {ABERTO,   CONTROLE,     FECHANDO, motor_fecha},
    {FECHANDO, FIM_FECHADO,  FECHADO,  motor_para},
    {FECHANDO, OBSTACULO,    ABRINDO,  motor_abre},
    {FECHANDO, CONTROLE,     ABRINDO,  motor_abre},
    {FALHA,    CONTROLE,     ABRINDO,  motor_abre},
    {QUALQUER, MOTOR_TRAVOU, FALHA,    motor_para},
};

void portao_evento(Evento e) {
    for (size_t i = 0; i < sizeof REGRAS / sizeof REGRAS[0]; i++) {
        const Regra *r = &REGRAS[i];
        if ((r->de == estado || r->de == QUALQUER) && r->quando == e) {
            estado = r->para;
            r->acao();
            return;
        }
    }
}
`,
            tests: [
              {
                name: "ciclo completo: abre, para, fecha, para",
                expr: "de_para(FECHADO, CONTROLE) == 111 && de_para(ABRINDO, FIM_ABERTO) == 210 && de_para(ABERTO, CONTROLE) == 312 && de_para(FECHANDO, FIM_FECHADO) == 10",
                expect: "1",
                hint: "Cada regra tem um estado de chegada e uma ação. Confira se a função muda os dois.",
              },
              {
                name: "obstáculo durante o fechamento abre de novo",
                expr: "de_para(FECHANDO, OBSTACULO)",
                expect: "111",
                hint: "O resultado junta estado (1 é `ABRINDO`), quantas ordens saíram e a ordem (1 é abrir).",
              },
              {
                name: "o controle durante o fechamento também abre",
                expr: "de_para(FECHANDO, CONTROLE)",
                expect: "111",
              },
              {
                name: "motor travado leva qualquer estado para FALHA",
                expr: "de_para(FECHADO, MOTOR_TRAVOU) == 410 && de_para(ABRINDO, MOTOR_TRAVOU) == 410 && de_para(ABERTO, MOTOR_TRAVOU) == 410 && de_para(FECHANDO, MOTOR_TRAVOU) == 410 && de_para(FALHA, MOTOR_TRAVOU) == 410",
                expect: "1",
                hint: "Uma regra com `QUALQUER` só serve se a função souber o que `QUALQUER` quer dizer.",
              },
              {
                name: "depois da falha, o controle abre",
                expr: "de_para(FALHA, CONTROLE)",
                expect: "111",
              },
              {
                name: "o que não está nas regras não faz nada",
                expr: "({ int ruins = 0; const Estado D[] = {FECHADO, FECHADO, FECHADO, ABRINDO, ABRINDO, ABRINDO, ABERTO, ABERTO, ABERTO, FECHANDO, FALHA, FALHA, FALHA}; const Evento E[] = {FIM_ABERTO, FIM_FECHADO, OBSTACULO, CONTROLE, FIM_FECHADO, OBSTACULO, FIM_ABERTO, FIM_FECHADO, OBSTACULO, FIM_ABERTO, FIM_ABERTO, FIM_FECHADO, OBSTACULO}; for (int i = 0; i < 13; i++) ruins += de_para(D[i], E[i]) != D[i] * 100 + 9; ruins; })",
                expect: "0",
                hint: "São 13 combinações sem regra, e o resultado diz quantas fizeram algo. Nelas, nem o estado muda nem o motor recebe ordem.",
              },
              {
                name: "um evento usa uma regra só",
                expr: "({ estado = FECHADO; portao_evento(CONTROLE); portao_evento(FIM_ABERTO); portao_evento(CONTROLE); portao_evento(OBSTACULO); estado * 10 + ordens; })",
                expect: "14",
                hint: "Depois de aplicar uma regra, pare. Se o laço segue, o estado novo casa com outra linha.",
              },
            ],
            hints: [
              "A função percorre a lista e compara dois campos: `de` com o estado atual e `quando` com o evento.",
              "`de` também serve quando vale `QUALQUER`. Achou a regra: mude o estado, chame `r->acao()` e saia com `return`.",
              "São oito regras. O número de linhas é `sizeof REGRAS / sizeof REGRAS[0]`.",
            ],
            explain:
              "O pedido do cliente é uma linha da lista: `{FECHANDO, OBSTACULO, ABRINDO, motor_abre}`. E a função que percorre nunca mais muda. Repare que a lista também diz o que não acontece: obstáculo com o portão parado e aberto não faz nada, e quem revisa enxerga isso sem ler código.",
          },
        },
      ],
    },
    {
      id: "da-interrupcao-ao-laco",
      title: "Da interrupção ao laço",
      covers: ["arquitetura-de-firmware--comunicacao-isr-tarefa"],
      blocks: [
        {
          k: "texto",
          text: "A máquina de estados roda no laço. Os eventos nascem em interrupções. Se a interrupção chamasse `portao_evento`, poderia cortar outra chamada pela metade, com o estado mudado e o motor ainda não. Então ela só registra, e o laço executa.",
        },
        {
          k: "texto",
          text: "Uma flag serve quando basta saber que aconteceu. Dois toques antes de o laço olhar viram um só. Se a ordem e a quantidade importam, use uma fila circular com um produtor e um consumidor: só a interrupção mexe em `escreve`, só o laço mexe em `le`, e ninguém precisa desligar interrupções. Copie o dado primeiro e avance o índice depois, porque é o índice que anuncia o dado.",
        },
        {
          k: "diagrama",
          caption: "O caminho de um obstáculo. A interrupção termina antes de qualquer decisão.",
          diagram: {
            type: "sequencia",
            actors: ["Interrupção", "Fila", "Laço", "Motor"],
            messages: [
              { from: 0, to: 1, label: "põe OBSTACULO" },
              { from: 2, to: 1, label: "há evento?" },
              { from: 1, to: 2, label: "OBSTACULO", dashed: true },
              { from: 2, to: 3, label: "regra encontrada: abre" },
            ],
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Um núcleo, um produtor",
          text: "Esse desenho vale com um só produtor. Duas interrupções que podem cortar uma à outra precisam de duas filas ou de uma seção crítica curta. Em chip de dois núcleos, como RP2040 e ESP32, `volatile` não garante a ordem vista pelo outro núcleo: use `<stdatomic.h>` ou a fila do RTOS, que tem função própria para interrupção (`xQueueSendFromISR`, no FreeRTOS).",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "fila-de-eventos",
            title: "Fila que confessa o que perdeu",
            level: "pratica",
            prompt:
              "Complete a fila de eventos.\n- Cabem exatamente `N` eventos, e eles saem na ordem em que entraram.\n- `fila_poe` devolve `false` com a fila cheia, soma 1 em `perdidos` e não estraga o que já estava lá.\n- `fila_tira` devolve `false` com a fila vazia e não mexe em `*e`.\n- Os índices têm 8 bits e dão a volta em 255: depois de milhares de eventos, tudo continua valendo.\nNão acrescente campos à `struct`.",
            starter: `#include <stdbool.h>
#include <stdint.h>

#define N 8u   /* potência de 2 */

typedef struct {
    volatile uint8_t escreve;    /* só a interrupção muda */
    volatile uint8_t le;         /* só o laço muda */
    uint8_t dados[N];
    volatile uint16_t perdidos;
} Fila;

bool fila_poe(Fila *f, uint8_t e) {
    f->dados[f->escreve % N] = e;
    f->escreve++;
    return true;
}

bool fila_tira(Fila *f, uint8_t *e) {
    *e = f->dados[f->le % N];
    f->le++;
    return true;
}
`,
            solution: `#include <stdbool.h>
#include <stdint.h>

#define N 8u   /* potência de 2 */

typedef struct {
    volatile uint8_t escreve;    /* só a interrupção muda */
    volatile uint8_t le;         /* só o laço muda */
    uint8_t dados[N];
    volatile uint16_t perdidos;
} Fila;

bool fila_poe(Fila *f, uint8_t e) {
    if ((uint8_t)(f->escreve - f->le) == N) {
        f->perdidos++;
        return false;
    }
    f->dados[f->escreve % N] = e;
    f->escreve++;
    return true;
}

bool fila_tira(Fila *f, uint8_t *e) {
    if (f->le == f->escreve) {
        return false;
    }
    *e = f->dados[f->le % N];
    f->le++;
    return true;
}
`,
            tests: [
              {
                name: "sai na ordem em que entrou",
                expr: "({ static Fila f; uint8_t a = 0, b = 0, c = 0; fila_poe(&f, 7); fila_poe(&f, 3); fila_poe(&f, 5); fila_tira(&f, &a); fila_tira(&f, &b); fila_tira(&f, &c); a * 100 + b * 10 + c; })",
                expect: "735",
              },
              {
                name: "vazia: devolve false e não mexe na variável",
                expr: "({ static Fila f; uint8_t e = 42; bool r = fila_tira(&f, &e); r * 1000 + e; })",
                expect: "42",
                hint: "Fila vazia é quando os dois índices são iguais. Confira antes de copiar.",
              },
              {
                name: "cabem 8, e o nono é recusado e contado",
                expr: "({ static Fila f; int ok = 0; for (int i = 0; i < 10; i++) ok += fila_poe(&f, (uint8_t)i); ok * 10 + f.perdidos; })",
                expect: "82",
                hint: "A quantidade guardada é `escreve - le`.",
              },
              {
                name: "a recusa não estraga o mais antigo",
                expr: "({ static Fila f; uint8_t e = 0; for (int i = 0; i < 9; i++) fila_poe(&f, (uint8_t)(i + 50)); fila_tira(&f, &e); e; })",
                expect: "50",
              },
              {
                name: "depois de 1000 eventos ainda sai tudo em ordem",
                expr: "({ static Fila f; int erros = 0; for (int i = 0; i < 1000; i++) { uint8_t e = 0; if (!fila_poe(&f, (uint8_t)(i % 200))) erros++; if (!fila_tira(&f, &e) || e != i % 200) erros++; } erros + f.perdidos; })",
                expect: "0",
                hint: "Um índice já deu a volta e o outro ainda não. Quanto dá 2 - 250 em `int`?",
              },
              {
                name: "cheia com um índice já depois da volta",
                expr: "({ static Fila f; uint8_t e; for (int i = 0; i < 252; i++) { fila_poe(&f, 1); fila_tira(&f, &e); } int ok = 0; for (int i = 0; i < 9; i++) ok += fila_poe(&f, (uint8_t)i); ok * 10 + f.perdidos; })",
                expect: "81",
                hint: "A subtração de dois `uint8_t` é feita em `int`. Traga o resultado de volta para 8 bits antes de comparar.",
              },
            ],
            hints: [
              "Os índices nunca voltam a zero por ordem sua: eles crescem, e o `% N` escolhe a posição.",
              "Vazia: `le == escreve`. Cheia: a diferença vale `N`.",
              "A diferença precisa ser `(uint8_t)(f->escreve - f->le)`, porque em `int` ela fica negativa depois da volta.",
            ],
            explain:
              "Fila cheia é erro de projeto, e o contador faz esse erro aparecer no log em vez de virar um portão que ignorou o fim de curso. Dimensione pelo pior atraso do laço vezes a maior taxa de eventos. E `N` precisa ser potência de 2 porque 256 é múltiplo dela: com `N` de 10, a volta do índice embaralharia as posições.",
          },
        },
      ],
    },
    {
      id: "quem-avisa-quem-escuta",
      title: "Quem avisa e quem escuta",
      covers: ["arquitetura-de-firmware--eventos-e-objetos-ativos"],
      blocks: [
        {
          k: "texto",
          text: "Agora há eventos de várias origens, e vários módulos interessados: o portão, o log, o LED. Dê a cada módulo uma fila e um contexto próprio, uma tarefa do RTOS ou uma vaga no agendador. Ele tira um evento, trata até o fim e só então pega o próximo. Isso é um objeto ativo. Ninguém de fora mexe nos dados dele, então ele não precisa de trava.",
        },
        {
          k: "texto",
          text: "Quando uma sequência precisa esperar, a espera vira estado. Em vez de `buzzer_liga(); delay(2000); motor_fecha();`, o portão entra em `AVISANDO`, arma um timer de 2 s e volta para a fila. Se um obstáculo aparecer nesse meio-tempo, há uma regra para ele. Com o `delay`, ele só seria ouvido depois.",
        },
        {
          k: "texto",
          text: "Quem publica não deveria conhecer a lista de interessados. Um barramento de publicação e assinatura cuida disso: o sensor publica no canal de obstáculo e cada módulo assina o que quer. No Zephyr esse papel é do zbus. Leia um detalhe com atenção: o `listener` do zbus é chamado no contexto de quem publicou. Se quem publicou foi uma interrupção, o seu código está dentro dela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "log-no-lugar-errado",
            title: "O portão que ignora a segunda pessoa",
            level: "pratica",
            prompt:
              "O tratador do evento de obstáculo manda abrir e em seguida grava a ocorrência na flash, o que leva 40 ms. Quando duas pessoas passam seguidas, a reação à segunda às vezes atrasa. O que você muda?",
            options: [
              {
                text: "O tratador publica a ocorrência, e o módulo de log a grava no contexto dele",
                correct: true,
                feedback:
                  "O portão fica livre em microssegundos. A gravação acontece quando der, na fila de quem pode esperar.",
              },
              {
                text: "A fila do portão passa de 8 para 32 eventos, para não perder nenhum",
                correct: false,
                feedback:
                  "Nada estava sendo perdido. O evento espera 40 ms atrás da gravação, e uma fila maior só deixa mais gente esperar.",
              },
              {
                text: "A gravação passa para a interrupção do sensor, que tem prioridade",
                correct: false,
                feedback:
                  "Agora a espera de 40 ms bloqueia também as interrupções de prioridade igual ou menor. É o pior lugar para ela.",
              },
              {
                text: "O tratador dispara a gravação e consulta em laço até a flash terminar",
                correct: false,
                feedback:
                  "Esperar em laço é bloquear do mesmo jeito. A tarefa continua sem ler o próximo evento.",
              },
            ],
            hints: [
              "O defeito é tempo de espera, e não perda. Quem está ocupando o tratador?",
              "A gravação precisa acontecer. Ela precisa acontecer ali?",
            ],
            explain:
              "Um tratador de eventos não espera: nada de `delay`, de laço à espera de periférico nem de gravação longa. Se um trabalho demora, ele vira outro evento, para outro módulo ou para o próprio, em partes. Essa regra vale igual no superloop, no objeto ativo e na interrupção. Só muda quanto tempo é tempo demais.",
          },
        },
      ],
    },
    {
      id: "um-sensor-de-mentira",
      title: "Um sensor de mentira",
      covers: [
        "arquitetura-de-firmware--interfaces-e-inversao-de-dependencia",
        "arquitetura-de-firmware--tratamento-de-erro",
      ],
      blocks: [
        {
          k: "texto",
          text: "Como testar o portão com o sensor desligado no meio do fechamento, cem vezes por dia, sem arrancar fio? A aplicação não chama o driver do sensor: ela recebe uma `struct` com ponteiros de função e chama o que veio dentro. Na placa, a `struct` aponta para o driver. No PC, para uma função sua que devolve o que o teste mandar. É a inversão de dependência: a aplicação dita o contrato, e o hardware se encaixa.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "O contrato, no .h da aplicação",
          code: `typedef enum { LEU_OK, LEU_TEMPO, LEU_FAIXA } Leitura;

typedef struct {
    Leitura (*le_mm)(void *ctx, uint16_t *mm);   /* só escreve em *mm com LEU_OK */
    void *ctx;                                   /* o que a função precisar lembrar */
} Distancia;

typedef struct motor Motor;                      /* handle opaco */
Motor *motor_cria(const MotorPinos *pinos);
void motor_abre(Motor *m);`,
          notes: [
            {
              from: 3,
              to: 6,
              text: "O `ctx` permite dois sensores iguais com dados diferentes, sem variável global.",
            },
            {
              from: 8,
              text: "O `.h` declara o tipo e não conta o que há dentro. Quem usa guarda o ponteiro e não alcança os campos: você muda o interior sem quebrar ninguém.",
            },
          ],
        },
        {
          k: "texto",
          text: "O retorno é um `enum`, e não a distância. Com `uint16_t le_mm(void)` o driver teria de inventar um número para dizer que falhou, e um dia alguém compararia 0 mm com o limite. Erro tem de ser visível e ter destino. Escreva a política uma vez, com números, e siga a mesma em todos os módulos.",
        },
        {
          k: "tabela",
          caption: "A política de erro do portão",
          head: ["O que falhou", "Na hora", "Se insistir"],
          rows: [
            [
              "Uma leitura do sensor",
              "Vale como se houvesse alguém na frente",
              "Com 5 seguidas, modo seguro: não fecha mais, e pisca o aviso",
            ],
            ["Gravação do log", "Segue sem gravar, e conta", "O contador vai na próxima mensagem"],
            ["Motor travado", "Desliga o motor e vai para `FALHA`", "Só sai com o controle"],
            [
              "Algo que nunca deveria acontecer",
              "Grava a causa, desliga o motor e reinicia",
              "No terceiro reinício em um minuto, fica parado",
            ],
          ],
        },
        {
          k: "texto",
          text: "Para a última linha, um ponteiro nulo ou um estado que não existe, use `assert`: ele para no defeito, com arquivo e linha. Em produção, troque por uma função que grava a causa, desliga os atuadores e reinicia. No boot seguinte, isso vai para o log junto com a causa do reset.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "sensor-falso",
            title: "Na dúvida, há alguém",
            level: "pratica",
            prompt:
              "Escreva as duas metades do teste.\n- `falso_le`: o `ctx` aponta para um `Roteiro`. Cada chamada devolve o próximo passo e só escreve em `*mm` se ele for `LEU_OK`. Acabado o roteiro, repete o último passo.\n- `caminho_livre`: lê pelo contrato e devolve `true` só com `LEU_OK` e distância igual ou maior que `limite`.\n- Cada leitura com erro soma 1 em `*falhas`, que para em 255. Uma leitura boa zera `*falhas`, livre ou não.",
            setup: `#include <stdbool.h>
#include <stdint.h>
typedef enum { LEU_OK, LEU_TEMPO, LEU_FAIXA } Leitura;
typedef struct { Leitura (*le_mm)(void *ctx, uint16_t *mm); void *ctx; } Distancia;
typedef struct { Leitura resultado; uint16_t mm; } Passo;
typedef struct { const Passo *passos; int n; int i; } Roteiro;
static Leitura t_r; static uint16_t t_mm;
static Leitura t_le(void *ctx, uint16_t *mm) { (void)ctx; if (t_r == LEU_OK) *mm = t_mm; return t_r; }
static Distancia t_s = {t_le, 0};
`,
            starter: `/* Já existem:
   Leitura { LEU_OK, LEU_TEMPO, LEU_FAIXA }
   Distancia { Leitura (*le_mm)(void *ctx, uint16_t *mm); void *ctx; }
   Passo { Leitura resultado; uint16_t mm; }
   Roteiro { const Passo *passos; int n; int i; }  com n de 1 em diante e i em 0 */

Leitura falso_le(void *ctx, uint16_t *mm) {
    Roteiro *r = ctx;
    *mm = r->passos[0].mm;
    return LEU_OK;
}

bool caminho_livre(const Distancia *s, uint16_t limite, uint8_t *falhas) {
    uint16_t mm = 0;
    s->le_mm(s->ctx, &mm);
    (void)falhas;
    return mm >= limite;
}
`,
            solution: `Leitura falso_le(void *ctx, uint16_t *mm) {
    Roteiro *r = ctx;
    const Passo *p = &r->passos[r->i];
    if (r->i < r->n - 1) {
        r->i++;
    }
    if (p->resultado == LEU_OK) {
        *mm = p->mm;
    }
    return p->resultado;
}

bool caminho_livre(const Distancia *s, uint16_t limite, uint8_t *falhas) {
    uint16_t mm = 0;
    if (s->le_mm(s->ctx, &mm) != LEU_OK) {
        if (*falhas < 255) {
            (*falhas)++;
        }
        return false;
    }
    *falhas = 0;
    return mm >= limite;
}
`,
            tests: [
              {
                name: "o falso segue o roteiro e repete o fim",
                expr: "({ static const Passo p[] = {{LEU_OK, 900}, {LEU_TEMPO, 0}, {LEU_OK, 200}}; Roteiro r = {p, 3, 0}; uint16_t mm = 0; int s = 0; for (int i = 0; i < 5; i++) { Leitura l = falso_le(&r, &mm); s = s * 10 + (l == LEU_OK ? mm / 100 : 1); } s; })",
                expect: "91222",
                hint: "O índice fica no `Roteiro`, que chega por `ctx`. Ele avança até o último passo e para.",
              },
              {
                name: "com erro, o falso não escreve a distância",
                expr: "({ static const Passo p[] = {{LEU_FAIXA, 777}}; Roteiro r = {p, 1, 0}; uint16_t mm = 5; int l = falso_le(&r, &mm); l * 1000 + mm; })",
                expect: "2005",
              },
              {
                name: "longe do limite é livre; no limite também; abaixo, não",
                expr: "({ uint8_t f = 0; t_r = LEU_OK; t_mm = 1500; int a = caminho_livre(&t_s, 500, &f); t_mm = 500; int b = caminho_livre(&t_s, 500, &f); t_mm = 499; int c = caminho_livre(&t_s, 500, &f); a * 100 + b * 10 + c; })",
                expect: "110",
              },
              {
                name: "erro de leitura nunca é caminho livre",
                expr: "({ uint8_t f = 0; t_r = LEU_TEMPO; int a = caminho_livre(&t_s, 0, &f); t_r = LEU_FAIXA; a * 10 + caminho_livre(&t_s, 0, &f); })",
                expect: "0",
                hint: "Aqui o limite é 0, e mesmo assim a resposta é não. Olhe o que a função devolveu antes de olhar `mm`.",
              },
              {
                name: "falhas somam, e uma leitura boa zera mesmo com alguém na frente",
                expr: "({ uint8_t f = 0; t_r = LEU_TEMPO; caminho_livre(&t_s, 500, &f); caminho_livre(&t_s, 500, &f); int a = f; t_r = LEU_OK; t_mm = 10; caminho_livre(&t_s, 500, &f); a * 10 + f; })",
                expect: "20",
              },
              {
                name: "o contador para em 255",
                expr: "({ uint8_t f = 250; t_r = LEU_TEMPO; for (int i = 0; i < 20; i++) caminho_livre(&t_s, 500, &f); f; })",
                expect: "255",
                hint: "Um `uint8_t` em 255 mais 1 vira 0, e o sensor morto pareceria novo.",
              },
              {
                name: "as duas metades juntas",
                expr: "({ static const Passo p[] = {{LEU_OK, 900}, {LEU_TEMPO, 0}, {LEU_TEMPO, 0}, {LEU_OK, 300}}; Roteiro r = {p, 4, 0}; Distancia s = {falso_le, &r}; uint8_t f = 0; int v = 0; for (int i = 0; i < 4; i++) v = v * 10 + caminho_livre(&s, 500, &f) * 5 + f; v; })",
                expect: "5120",
              },
            ],
            hints: [
              "No falso, `r->passos[r->i]` é o passo da vez. Avance `r->i` só enquanto houver outro depois.",
              "Em `caminho_livre`, guarde o que `le_mm` devolveu. Só com `LEU_OK` a variável `mm` quer dizer alguma coisa.",
              "Erro: some em `*falhas` se for menor que 255 e devolva `false`. Bom: zere e devolva `mm >= limite`.",
            ],
            explain:
              "Com o falso, sensor desconectado vira um caso de teste que roda em milissegundos, junto com os outros, a cada mudança. Ferramentas como Unity e CMock organizam esses testes e geram falsos a partir do `.h`. O contador deixa a política fora daqui: quem chama decide que 5 falhas seguidas levam ao modo seguro.",
          },
        },
      ],
    },
    {
      id: "o-que-fica-escrito",
      title: "O que fica escrito",
      covers: [
        "arquitetura-de-firmware--configuracao-e-variantes",
        "arquitetura-de-firmware--documentar-a-arquitetura",
      ],
      blocks: [
        {
          k: "texto",
          text: "A placa nova troca pinos e tira o buzzer. Espalhar `#ifdef PLACA_V2` leva você de volta aos onze lugares. Em vez disso, cada placa tem a sua pasta com o mesmo `placa.h`, e o build escolhe qual compilar.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O repositório e a linha do CMake que escolhe a placa",
          code: `app/            regras e máquina de estados (compila no PC)
servicos/       log, configuração
drivers/        distancia_vl53.c, motor.c
placas/v1/      placa.c: pinos e clocks da v1
placas/v2/      placa.c: pinos e clocks da v2
testes/         falsos e testes do PC

target_sources(firmware PRIVATE placas/\${PLACA}/placa.c)`,
          notes: [
            {
              from: 8,
              text: "`cmake -DPLACA=v2` troca o arquivo inteiro. Nenhum `#ifdef` na aplicação.",
            },
          ],
        },
        {
          k: "texto",
          text: "O que é decidido na compilação (tamanho de fila, recurso presente ou não) fica em um lugar central: o Kconfig, no ESP-IDF e no Zephyr, ou um `config.h`. O que o cliente ajusta depois de comprar, como o tempo de fechar sozinho, fica na memória não volátil.",
        },
        {
          k: "texto",
          text: "Documente o que o código não conta. O contrato de cada função vai no `.h`: quem pode chamar, de que contexto, o que devolve quando falha. A decisão difícil vira um ADR, uma página com o contexto, a escolha e o que se perdeu com ela. E o desenho dos estados vai em texto, para ser revisado na mesma mudança que a tabela. O Mermaid desenha a partir disto:",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "diagrama-do-portao",
            title: "O desenho igual à lista",
            level: "aquecimento",
            prompt:
              "Complete o diagrama com as regras do portão que você escreveu. Cada linha é `origem --> destino: evento`, e `[*]` marca o começo: o portão liga fechado. Use os nomes dos estados e dos eventos como estão no código.",
            lang: "texto",
            template: `stateDiagram-v2
    [*] --> {{1}}
    FECHADO --> ABRINDO: CONTROLE
    ABRINDO --> ABERTO: {{2}}
    ABERTO --> {{3}}: CONTROLE
    FECHANDO --> FECHADO: FIM_FECHADO
    FECHANDO --> {{4}}: OBSTACULO
    FECHANDO --> ABRINDO: {{5}}
    FALHA --> {{6}}: CONTROLE
    note right of FALHA: MOTOR_TRAVOU traz qualquer estado para cá`,
            blanks: [
              { accept: ["FECHADO"], ignoreCase: true },
              { accept: ["FIM_ABERTO"], ignoreCase: true },
              { accept: ["FECHANDO"], ignoreCase: true },
              { accept: ["ABRINDO"], ignoreCase: true },
              { accept: ["CONTROLE"], ignoreCase: true },
              { accept: ["ABRINDO"], ignoreCase: true },
            ],
            hints: [
              "Volte à lista de regras: cada linha dela tem uma linha aqui.",
              "Duas regras levam de `FECHANDO` para `ABRINDO`.",
            ],
            explain:
              "Diagrama em texto aparece na revisão ao lado do código: se a mudança acrescenta uma regra e nenhuma linha aqui, alguém pergunta. Uma imagem exportada de outra ferramenta envelhece em silêncio.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revisao-do-portao",
    title: "Revisão antes de ir para a rua",
    level: "desafio",
    prompt:
      "Um colega reescreveu a aplicação do portão. As regras do projeto são estas:\n- A pasta `app` compila no PC, sem nada do fabricante do chip.\n- Interrupção só registra o evento na fila.\n- O laço nunca espera.\n- `estado` só muda dentro de `portao_evento`.\n- Todo erro devolvido por um driver é tratado.\n`tela_passo`, `portao_evento` e `sensor` estão corretos, `fila_poe` conta sozinha o que perde, e as duas interrupções têm a mesma prioridade. Marque as cinco linhas que quebram uma regra, uma para cada.",
    lang: "c",
    code: `/* app/portao.c */
#include "portao.h"
#include "fila.h"
#include "log.h"
#include "stm32f4xx_hal_flash.h"

static Fila eventos;

/* Chamadas pelas interrupções dos sensores. */
void portao_avisa_obstaculo(void) {
    fila_poe(&eventos, OBSTACULO);
}

void portao_avisa_fim(void) {
    fila_poe(&eventos, FIM_FECHADO);
    log_grava_na_flash("fim de curso");
}

/* Chamada a cada volta do laço. */
void portao_passo(const Distancia *sensor, uint32_t agora) {
    uint8_t e;
    while (fila_tira(&eventos, &e)) {
        portao_evento(e);
    }

    uint16_t mm = 0;
    sensor->le_mm(sensor->ctx, &mm);
    if (mm < LIMITE_MM) {
        portao_evento(OBSTACULO);
    }

    if (estado == ABERTO && agora - abriu_em >= FECHA_SOZINHO_MS) {
        buzzer_liga();
        while (relogio_ms() - agora < 2000) { }
        buzzer_desliga();
        estado = FECHANDO;
        motor_fecha();
    }
    tela_passo(agora);
}`,
    lines: [5, 16, 27, 34, 36],
    hints: [
      "Pegue uma regra por vez e leia o arquivo inteiro procurando só ela.",
      "O que acontece com `mm` se o sensor estiver desligado? E o que o portão faz com um obstáculo durante o aviso sonoro?",
      "Há um defeito no topo do arquivo, um em uma função chamada por interrupção e três dentro de `portao_passo`.",
    ],
    explain:
      "A linha 5 prende a aplicação ao chip e impede o teste no PC. A 16 grava na flash dentro da interrupção. A 27 joga fora o erro: com o sensor morto `mm` fica em 0, o portão nunca mais fecha e nada no log diz por quê. A 34 segura o laço por 2 s, justo antes de fechar. A 36 fura a máquina de estados, e o caminho certo é um evento novo, `TEMPO_ABERTO`, com uma regra na lista. Todas compilam e passam em uma demonstração rápida.",
  },
  recap: [
    "Separe por motivo de mudança: placa, chip, componente, regra. Dependência só aponta para baixo.",
    "No agendador cooperativo, o pior atraso é um período mais a tarefa mais longa.",
    "Regras em uma lista: a exceção que vale para todos os estados se escreve uma vez.",
    "A interrupção registra, o laço executa, e a fila cheia vira um contador.",
    "Quem trata eventos não espera. Trabalho demorado vira outro evento.",
    "A aplicação dita o contrato e recebe o hardware pronto. Sem leitura confiável, vale o lado seguro.",
  ],
};
