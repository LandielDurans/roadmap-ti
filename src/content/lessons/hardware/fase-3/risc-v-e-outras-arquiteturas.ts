import type { Lesson } from "@/domain/lesson";

// Conferido em: especificações da RISC-V International (RV32I, privilegiada: mtvec, mcause, mtime e
// mtimecmp; nomes de ISA; ABI; ACLINT; PLIC), manuais do ESP32-C3, do ESP32-C6 e do RP2350,
// devicetrees do Zephyr (GD32VF103 e CH32V003) e código da máquina `virt` do QEMU (endereços).
// O assembly e os tamanhos são saída real do clang e do llvm-size, com -O2. O driver do último
// capítulo foi compilado para ATmega328P: `int` tem 2 bytes e as duas contas saem em 16 bits.
export const lesson: Lesson = {
  topicId: "risc-v-e-outras-arquiteturas",
  opening:
    "O RP2350 tem quatro núcleos e usa dois. Na partida, você escolhe: o par Cortex-M33 ou o par RISC-V. Os periféricos são os mesmos, os endereços também, e quase todo o seu C compila para os dois sem mudar uma linha. O pouco que não compila é o assunto desta aula: como o núcleo é avisado de uma interrupção, quem guarda os registradores e como se volta.",
  goal: "No fim você lê o nome de um núcleo RISC-V e sabe o que ele executa, calcula para onde vai cada interrupção, programa o temporizador padrão sem alarme falso, acha o que quebra num driver que muda de arquitetura e escreve o tratador de traps de um sistema pequeno.",
  chapters: [
    {
      id: "um-contrato-aberto",
      title: "Um contrato que qualquer um pode implementar",
      covers: ["risc-v-e-outras-arquiteturas--isa-base-registradores-e-abi"],
      blocks: [
        {
          k: "texto",
          text: "RISC-V não é um chip. É um documento que diz quais instruções existem e o que cada uma faz, publicado para quem quiser implementar. Uma empresa pode vender um núcleo fechado que segue o documento, e uma universidade pode publicar outro com o código aberto. O seu programa roda nos dois.",
        },
        {
          k: "texto",
          text: "A base chama RV32I: inteiros de 32 bits e umas 40 instruções. São 32 registradores, `x0` a `x31`, e o `x0` vale sempre zero. Parece desperdício, mas economiza instruções: copiar é somar zero, carregar uma constante é somá-la ao `x0`, e descartar um resultado é escrever nele. O RV64I usa 64 bits. O RV32E corta para 16 registradores, em chips mínimos.",
        },
        {
          k: "tabela",
          caption: "Os nomes que aparecem no assembly vêm da ABI, o acordo entre funções",
          head: ["Nome", "Registrador", "Uso", "Quem preserva"],
          rows: [
            ["`zero`", "`x0`", "sempre 0", "ninguém precisa"],
            ["`ra`", "`x1`", "endereço de retorno", "quem chama"],
            ["`sp`", "`x2`", "topo da pilha", "a função chamada"],
            ["`a0` a `a7`", "`x10` a `x17`", "argumentos; retorno em `a0`", "quem chama"],
            ["`t0` a `t6`", "`x5` a `x7`, `x28` a `x31`", "rascunho", "quem chama"],
            [
              "`s0` a `s11`",
              "`x8`, `x9`, `x18` a `x27`",
              "valores que sobrevivem",
              "a função chamada",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "desmonta-um-addi",
            title: "Desmonte uma instrução",
            prompt:
              "Um `addi` soma uma constante a um registrador. Escreva `separa`, a parte de um desmontador que tira os três campos dos 32 bits:\n- `destino`, nos bits 7 a 11;\n- `origem`, nos bits 15 a 19;\n- `constante`, nos bits 20 a 31, com sinal.\nO número `0xFC010113` é `addi sp, sp, -64`, a primeira instrução de muita função.",
            level: "aquecimento",
            starter: `#include <stdint.h>

typedef struct {
    uint32_t destino, origem;
    int32_t constante;
} Addi;

Addi separa(uint32_t instrucao) {
    Addi a = {0, 0, 0};
    a.destino = instrucao >> 7;
    a.origem = instrucao >> 15;
    a.constante = instrucao >> 20;
    return a;
}
`,
            solution: `#include <stdint.h>

typedef struct {
    uint32_t destino, origem;
    int32_t constante;
} Addi;

Addi separa(uint32_t instrucao) {
    Addi a = {0, 0, 0};
    a.destino = (instrucao >> 7) & 0x1Fu;
    a.origem = (instrucao >> 15) & 0x1Fu;
    a.constante = (int32_t)instrucao >> 20;
    return a;
}
`,
            tests: [
              {
                name: "addi sp, sp, -64: destino x2",
                expr: "separa(0xFC010113u).destino",
                expect: "2",
                hint: "O campo tem 5 bits. Corte o que sobra com `& 0x1F`.",
              },
              {
                name: "addi sp, sp, -64: constante -64",
                expr: "separa(0xFC010113u).constante",
                expect: "-64",
                hint: "Se saiu 4032, o bit do sinal se perdeu no deslocamento.",
              },
              {
                name: "addi t0, s0, 2047: origem x8",
                expr: "separa(0x7FF40293u).origem",
                expect: "8",
              },
              {
                name: "addi t0, s0, 2047: a maior constante",
                expr: "separa(0x7FF40293u).constante",
                expect: "2047",
              },
              {
                name: "li a0, 5 é um addi a partir do x0",
                expr: "({ Addi a = separa(0x00500513u); a.destino * 100 + a.origem * 10 + a.constante; })",
                expect: "1005",
              },
              {
                name: "addi t3, s11, -1: registradores acima do x15",
                expr: "({ Addi a = separa(0xFFFD8E13u); a.destino == 28 && a.origem == 27 && a.constante == -1; })",
                expect: "1",
                hint: "São 32 registradores: o campo tem 5 bits, e não 4.",
              },
            ],
            hints: [
              "Desloque até o campo chegar ao bit 0 e corte com uma máscara do tamanho dele.",
              "A constante já está encostada no bit 31. Deslocar um `int32_t` para a direita repete o sinal.",
            ],
            explain:
              "O destino e as origens ficam sempre no mesmo lugar, seja qual for a instrução que os usa. Com isso o hardware começa a ler os registradores antes de terminar de decodificar. A constante de 12 bits vai de -2048 a 2047: um valor maior precisa de duas instruções, `lui` e `addi`, e você vai ver esse par o tempo todo.",
          },
        },
      ],
    },
    {
      id: "as-letras-do-nome",
      title: "O nome diz o que o núcleo sabe fazer",
      covers: ["risc-v-e-outras-arquiteturas--extensoes-e-string-isa"],
      blocks: [
        {
          k: "texto",
          text: "Tudo além da base é extensão, e cada uma tem letra. `M` traz multiplicação e divisão. `A`, operações atômicas. `F` e `D`, ponto flutuante de 32 e 64 bits. `C`, versões de 16 bits das instruções mais comuns. As de nome comprido vêm no fim, separadas por sublinhado: `Zicsr` dá acesso aos registradores de controle, `Zifencei` sincroniza as instruções depois que você reescreve código. `B` mexe em bits e `V` trabalha com vetores.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "`return soma / n;` em três alvos",
          code: `RV32I: 8 bytes
    tail __udivsi3

RV32IMC: 6 bytes
    divu a0, a0, a1
    ret

Cortex-M4: 6 bytes
    udiv r0, r0, r1
    bx   lr`,
          notes: [
            {
              from: 2,
              text: "Sem `M` não há instrução de divisão: o compilador chama uma função de biblioteca, que divide com somas e deslocamentos. Ela ocupa mais espaço à parte.",
            },
          ],
        },
        {
          k: "texto",
          text: "O arquivo com essa função e mais duas pequenas ocupou 40 bytes em RV32I e 24 em RV32IMC. Boa parte da diferença vem do `C`. A regra para escolher é simples: o compilador pode usar menos do que o núcleo tem, nunca mais. Instrução que o núcleo não conhece vira exceção na hora em que é executada, e não na compilação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-roda-no-c3",
            title: "O que roda no ESP32-C3",
            prompt:
              "O núcleo do ESP32-C3 é RV32IMC. Marque os valores de `-march` cujo código roda nele sem exceção de instrução ilegal.",
            level: "aquecimento",
            options: [
              {
                text: "`rv32imc`",
                correct: true,
                feedback: "É o que ele tem, nem mais nem menos.",
              },
              {
                text: "`rv32im`",
                correct: true,
                feedback: "Funciona. O código só fica maior, porque nenhuma instrução é compacta.",
              },
              {
                text: "`rv32ic`",
                correct: true,
                feedback: "Funciona. A divisão vira chamada de biblioteca, mais lenta.",
              },
              {
                text: "`rv32imac`",
                correct: false,
                feedback:
                  "O dia em que o compilador usar `amoadd.w` ou `lr.w`, o núcleo para com instrução ilegal.",
              },
              {
                text: "`rv32imfc`",
                correct: false,
                feedback:
                  "O C3 não tem ponto flutuante em hardware. A primeira conta com `float` cairia numa exceção.",
              },
            ],
            hints: [
              "Compare letra por letra com `I`, `M` e `C`.",
              "Sobrar no chip pode. Sobrar no `-march` não pode.",
            ],
            explain:
              "O erro com `rv32imac` é traiçoeiro: o programa roda por semanas, até alguém usar uma variável atômica ou ligar uma biblioteca pronta que usa. Bibliotecas também têm nome de ISA, e `readelf -A biblioteca.a` mostra qual foi.",
          },
        },
      ],
    },
    {
      id: "o-trap",
      title: "O trap: o hardware faz só o mínimo",
      covers: ["risc-v-e-outras-arquiteturas--privilegios-e-csrs"],
      blocks: [
        {
          k: "texto",
          text: "Há três modos de privilégio: `M`, de máquina, que pode tudo; `S`, de supervisor, para sistemas como o Linux; e `U`, de usuário. Microcontrolador tem o `M` e às vezes o `U`. No RISC-V, interrupção e exceção têm um nome só: trap. Quando um acontece, o núcleo mexe em poucos registradores de controle, os CSRs, e salta.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "`mepc` recebe o endereço da instrução interrompida, ou da que falhou.",
            "`mcause` recebe o motivo. O bit 31 em 1 diz que é interrupção.",
            "Em `mstatus`, o bit `MIE` é copiado para `MPIE` e zerado: interrupções desligadas.",
            "O `PC` vai para o endereço guardado em `mtvec`.",
          ],
        },
        {
          k: "texto",
          text: "Repare no que falta: a pilha. Nenhum registrador é guardado. Todos continuam com os valores do programa interrompido, e o seu tratador precisa salvar cada um antes de usar. No fim, `mret` desfaz o caminho: `PC` recebe `mepc` e `MIE` volta ao que era. As interrupções que você quer aceitar ficam no `mie`, e as que estão esperando aparecem no `mip`.",
        },
        {
          k: "comparacao",
          left: {
            title: "Cortex-M4",
            verdict: "neutro",
            text: "O núcleo já empilhou 8 palavras antes de entrar.",
            code: {
              lang: "texto",
              code: "push {r7, lr}\nbl   rearma\n...\npop  {r7, pc}",
            },
          },
          right: {
            title: "RV32IMAC",
            verdict: "neutro",
            text: "O compilador salva 16 registradores, um por um, e devolve todos no fim.",
            code: {
              lang: "texto",
              code: "addi sp, sp, -64\nsw   ra, 60(sp)\nsw   t0, 56(sp)\n... mais 14 ...\ncall rearma\n... 16 leituras ...\naddi sp, sp, 64\nmret",
            },
          },
        },
        {
          k: "texto",
          text: "Os dois saíram do mesmo C: um tratador que chama uma função e soma 1 num contador. A diferença é o atributo `__attribute__((interrupt))`, que no RISC-V é obrigatório: ele manda salvar tudo e terminar com `mret`. Se o tratador não chama ninguém, o compilador salva só o que usa, e a entrada fica curta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "conta-so-o-primeiro",
            title: "Conta só o primeiro pulso",
            prompt:
              "Este tratador soma pulsos de um sensor. Ele conta o primeiro, e depois disso nenhuma interrupção chega mais. Marque a linha errada.",
            level: "pratica",
            lang: "texto",
            code: `trata_pulso:
    addi  sp, sp, -16
    sw    t0, 0(sp)
    sw    t1, 4(sp)
    la    t0, pulsos
    lw    t1, 0(t0)
    addi  t1, t1, 1
    sw    t1, 0(t0)
    la    t0, GPIO_LIMPA
    li    t1, 1
    sw    t1, 0(t0)
    lw    t1, 4(sp)
    lw    t0, 0(sp)
    addi  sp, sp, 16
    ret`,
            lines: [15],
            hints: [
              "Os registradores usados foram salvos e devolvidos, e o pedido foi apagado no periférico.",
              "Na entrada, o núcleo zerou o `MIE`. Qual instrução deveria ligá-lo de novo?",
            ],
            explain:
              "`ret` salta para `ra`, que ainda é o do programa interrompido: a função que estava rodando é abandonada no meio, e `MIE` fica em 0 para sempre. `mret` volta por `mepc` e religa as interrupções. Em C, quem esquece o atributo `interrupt` ganha o mesmo `ret`, e ainda perde o `t0` e o `t1` de quem foi interrompido.",
          },
        },
      ],
    },
    {
      id: "quem-chamou",
      title: "Quem chamou, e para onde ir",
      covers: ["risc-v-e-outras-arquiteturas--interrupcoes-clint-plic"],
      blocks: [
        {
          k: "texto",
          text: "Os dois bits baixos de `mtvec` escolhem o modo. Em 0, o direto, todo trap cai no mesmo endereço, e o tratador lê `mcause` para saber o que houve. Em 1, o vetorado, cada interrupção salta para a base mais 4 vezes o número dela. As exceções continuam indo para a base. Naquela posição não há um ponteiro, como no Cortex-M: há uma instrução de salto.",
        },
        {
          k: "tabela",
          caption: "Os números de `mcause` que um microcontrolador mais vê",
          head: ["Bit 31", "Número", "Motivo"],
          rows: [
            ["1", "3", "interrupção de software"],
            ["1", "7", "temporizador"],
            ["1", "11", "externa, dos periféricos"],
            ["0", "2", "instrução ilegal"],
            ["0", "5 e 7", "leitura e escrita em endereço que falhou"],
            ["0", "8 e 11", "`ecall`, vindo do modo `U` e do modo `M`"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "para-onde-o-pc-vai",
            title: "Para onde o PC vai",
            prompt:
              "Escreva `destino`, que recebe `mtvec` e `mcause` e devolve o endereço para onde o núcleo salta. Trate os modos 0 e 1. No modo 1, só as interrupções são espalhadas. Ela serve para conferir a sua tabela de vetores no computador, antes de gravar.",
            level: "pratica",
            starter: `#include <stdint.h>

uint32_t destino(uint32_t mtvec, uint32_t mcause) {
    return mtvec + 4u * mcause;
}
`,
            solution: `#include <stdint.h>

uint32_t destino(uint32_t mtvec, uint32_t mcause) {
    uint32_t base = mtvec & ~3u;
    uint32_t modo = mtvec & 3u;
    uint32_t interrupcao = mcause >> 31;
    uint32_t numero = mcause & 0x7FFFFFFFu;

    if (modo == 1 && interrupcao) {
        return base + 4u * numero;
    }
    return base;
}
`,
            tests: [
              {
                name: "modo direto: o temporizador vai para a base",
                expr: "destino(0x80000100u, 0x80000007u) == 0x80000100u",
                expect: "1",
                hint: "Com os dois bits baixos em 0, o número não entra na conta.",
              },
              {
                name: "modo vetorado: o temporizador vai para base + 0x1C",
                expr: "destino(0x42000101u, 0x80000007u) == 0x4200011Cu",
                expect: "1",
                hint: "Tire os bits do modo da base, e o bit 31 do número.",
              },
              {
                name: "modo vetorado: a externa vai para base + 0x2C",
                expr: "destino(0x42000101u, 0x8000000Bu) == 0x4200012Cu",
                expect: "1",
              },
              {
                name: "modo vetorado: instrução ilegal vai para a base",
                expr: "destino(0x42000101u, 2) == 0x42000100u",
                expect: "1",
                hint: "Exceção tem o bit 31 em 0 e não é espalhada.",
              },
            ],
            hints: [
              "Separe quatro valores: base, modo, bit 31 e número.",
              "`mtvec & ~3u` dá a base; `mcause >> 31` diz se é interrupção.",
            ],
            explain:
              "Cada posição tem 4 bytes, então só cabe um salto para o tratador de verdade. O ESP32-C3 só oferece o modo vetorado e exige a base alinhada em 256 bytes; o manual do chip é quem diz isso, porque a especificação deixa o alinhamento por conta do fabricante.",
          },
        },
        {
          k: "texto",
          text: "Falta saber quem gera os pedidos. O CLINT cuida do que é de cada núcleo: temporizador e aviso de um núcleo para outro. O PLIC junta os periféricos, com prioridades, e entrega tudo como interrupção 11; o tratador pergunta qual foi (claim) e avisa quando termina (complete). O CLIC é outra proposta, com vetor e preempção por nível, mais parecida com o NVIC.",
        },
        {
          k: "texto",
          text: "E há quem faça o seu. No ESP32-C3 uma matriz liga cada periférico a uma das 31 linhas do núcleo, e quem escolhe a linha é você. Por isso um driver de interrupção quase nunca muda de chip sem mexer, mesmo entre dois RISC-V.",
        },
      ],
    },
    {
      id: "alarme-em-duas-partes",
      title: "Um alarme de 64 bits em duas escritas",
      covers: ["risc-v-e-outras-arquiteturas--comparacao-com-cortex-m"],
      blocks: [
        {
          k: "texto",
          text: "O temporizador padrão conta em `mtime`, de 64 bits, e nunca para. Você escreve em `mtimecmp` o instante do próximo aviso, e o pedido fica de pé enquanto `mtime` for maior ou igual. Não há bandeira para apagar: o que derruba o pedido é marcar um instante no futuro. Só que um núcleo de 32 bits escreve `mtimecmp` em duas partes, e no meio do caminho o valor é uma mistura do velho com o novo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "alarme-sem-alarme-falso",
            title: "Sem alarme falso",
            prompt:
              "`escreve_cmp(0, v)` grava a metade baixa de `mtimecmp`, e `escreve_cmp(1, v)`, a alta. Depois de cada escrita, o simulador compara com o relógio e soma um em `falsos` se o alarme disparar antes da hora. Corrija `arma`: no fim, `mtimecmp` vale `quando`, e nenhum valor do meio do caminho dispara, qualquer que seja o alarme antigo.",
            level: "pratica",
            setup: `#include <stdint.h>
static uint64_t mtime_;
static uint32_t cmp_[2];
static int falsos;
void escreve_cmp(int parte, uint32_t valor) {
    cmp_[parte] = valor;
    if (mtime_ >= (((uint64_t)cmp_[1] << 32) | cmp_[0])) falsos++;
}
static void cena(uint64_t agora, uint64_t antigo) {
    mtime_ = agora; cmp_[0] = (uint32_t)antigo; cmp_[1] = (uint32_t)(antigo >> 32); falsos = 0;
}
static uint64_t cmp_final(void) { return ((uint64_t)cmp_[1] << 32) | cmp_[0]; }
`,
            starter: `#include <stdint.h>

void escreve_cmp(int parte, uint32_t valor);

void arma(uint64_t quando) {
    escreve_cmp(0, (uint32_t)quando);
    escreve_cmp(1, (uint32_t)(quando >> 32));
}
`,
            solution: `#include <stdint.h>

void escreve_cmp(int parte, uint32_t valor);

void arma(uint64_t quando) {
    escreve_cmp(0, 0xFFFFFFFFu);   // nunca antes do valor antigo
    escreve_cmp(1, (uint32_t)(quando >> 32));
    escreve_cmp(0, (uint32_t)quando);
}
`,
            tests: [
              {
                name: "o alarme fica no instante pedido",
                expr: "({ cena(0, 1000); arma(0x200000100ull); cmp_final() == 0x200000100ull; })",
                expect: "1",
              },
              {
                name: "a metade alta muda de 1 para 2",
                expr: "({ cena(0x1FFFFFFF0ull, 0x1FFFFFFFFull); arma(0x200000100ull); falsos; })",
                expect: "0",
                hint: "Escrever a baixa primeiro cria `0x1_00000100`, que já passou.",
              },
              {
                name: "o alarme antigo estava bem longe",
                expr: "({ cena(0x180000000ull, 0x500000010ull); arma(0x1FFFFFF00ull); falsos; })",
                expect: "0",
                hint: "Trocar a ordem resolve o caso anterior e quebra este: aparece `0x1_00000010`.",
              },
              {
                name: "caso comum: mesma metade alta",
                expr: "({ cena(5000, 6000); arma(7000); falsos == 0 && cmp_final() == 7000; })",
                expect: "1",
              },
            ],
            hints: [
              "Nenhuma das duas ordens com duas escritas serve para todos os casos.",
              "Comece por uma escrita que empurre o alarme para o mais longe possível dentro da metade alta atual.",
              "A sequência é: baixa com `0xFFFFFFFF`, alta nova, baixa nova.",
            ],
            explain:
              "É a sequência que a própria especificação traz. O alarme falso apareceria uma vez a cada volta da metade baixa, cerca de 7 minutos com o relógio a 10 MHz: raro o bastante para passar no teste de bancada. Para um tique regular, some o período ao `mtimecmp` antigo, e não ao `mtime`, ou o atraso de cada tratador se acumula.",
          },
        },
        {
          k: "texto",
          text: "O resto da comparação com o Cortex-M é quase um dicionário. As ideias são as mesmas; mudam o nome e quem faz o trabalho. A seção crítica, por exemplo, é uma instrução só: `csrrci t0, mstatus, 8` lê o estado antigo e zera o `MIE` de uma vez.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dicionario-arm-risc-v",
            title: "O dicionário",
            prompt:
              "Você está portando um sistema pequeno de Cortex-M para RISC-V. Ligue cada peça do Cortex-M à que faz o mesmo papel do outro lado.",
            level: "pratica",
            pairs: [
              { left: "`PRIMASK`", right: "`MIE`, em `mstatus`" },
              { left: "`VTOR`", right: "`mtvec`" },
              { left: "`SVC`", right: "`ecall`" },
              { left: "SysTick", right: "`mtime` e `mtimecmp`" },
              { left: "`BX LR` com `EXC_RETURN`", right: "`mret`" },
              { left: "MPU", right: "PMP" },
            ],
            hints: [
              "Comece pelos que têm função única: chamada de sistema, temporizador, tabela de vetores.",
              "O `PRIMASK` liga e desliga tudo de uma vez. A proteção de memória do RISC-V tem P e M no nome.",
            ],
            explain:
              "Dois itens não têm par na base. O empilhamento automático não existe, e quem o quer escreve em software. E as prioridades do NVIC dependem do controlador: o PLIC tem prioridade, mas quem interrompe um tratador em andamento é decisão do seu código, que precisa religar o `MIE`.",
          },
        },
      ],
    },
    {
      id: "chips-e-ferramentas",
      title: "Chips para comprar, ferramentas para começar hoje",
      covers: [
        "risc-v-e-outras-arquiteturas--exemplos-de-mcus",
        "risc-v-e-outras-arquiteturas--ecossistema-e-ferramentas",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "Mesma ISA, controladores de interrupção diferentes",
          head: ["Chip", "Núcleo", "Interrupções"],
          rows: [
            ["ESP32-C3", "RV32IMC", "matriz da Espressif, sem CLINT"],
            ["ESP32-C6", "RV32IMAC", "matriz da Espressif, com CLINT"],
            ["RP2350", "RV32IMAC e mais (Hazard3)", "controlador próprio, 16 níveis"],
            ["GD32VF103", "RV32IMAC", "ECLIC, da família do CLIC"],
            ["CH32V003", "RV32EC", "PFIC, da WCH"],
          ],
        },
        {
          k: "texto",
          text: "A última coluna é a que dá trabalho. Alguns fabricantes ainda acrescentam o que a especificação não tem, como a pilha em hardware de vários CH32V, que guarda os registradores na entrada. Leia no manual a string da ISA e o capítulo de interrupções antes de escolher.",
        },
        {
          k: "texto",
          text: "As ferramentas são as que você já usa. GCC e Clang recebem `-march`, com a ISA, e `-mabi`, com o acordo de chamadas: `ilp32` passa `float` em registrador inteiro, `ilp32f` em registrador da FPU. O prefixo do GCC varia com quem empacotou: `riscv64-unknown-elf-` e `riscv-none-elf-` geram código de 32 bits do mesmo jeito. O OpenOCD grava e depura, e Zephyr e FreeRTOS têm porte pronto.",
        },
        {
          k: "texto",
          text: "Sem placa, o QEMU imita uma máquina chamada `virt`, com CLINT em `0x02000000`, PLIC em `0x0C000000`, serial em `0x10000000` e RAM em `0x80000000`. `mtimecmp` fica 0x4000 depois do início do CLINT, e `mtime`, 0xBFF8 depois. Não decore: a máquina sabe se descrever num devicetree.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "do-c-ao-qemu",
            title: "Do C ao QEMU",
            prompt:
              "Complete os comandos. O firmware é para um núcleo de 32 bits com `I`, `M`, `A` e `C`, usa CSRs e não tem ponto flutuante em hardware. Ele roda na máquina `virt`, na RAM dela.",
            level: "pratica",
            lang: "bash",
            template: `# 1. Compila, já com acesso aos CSRs
clang --target=riscv32-unknown-elf -march=rv32imac_{{1}} -mabi={{2}} \\
      -Os -ffreestanding -c main.c -o main.o

# 2. Liga na RAM da máquina
ld.lld -Ttext={{3}} start.o main.o -o firmware.elf

# 3. Executa direto em modo M, sem firmware antes
qemu-system-riscv32 -M {{4}} -nographic -bios none -kernel firmware.elf

# 4. Pede a descrição da máquina e lê os endereços
qemu-system-riscv32 -M virt,dumpdtb=virt.dtb
dtc -I dtb -O dts virt.dtb`,
            blanks: [
              { accept: ["zicsr", "zicsr_zifencei"], ignoreCase: true },
              { accept: ["ilp32"] },
              { accept: ["0x80000000"], ignoreCase: true },
              { accept: ["virt"] },
            ],
            hints: [
              "A primeira é a extensão que dá acesso a `mstatus` e companhia. A segunda é a ABI sem registrador de FPU.",
              "A terceira é o endereço da RAM, no parágrafo acima. A quarta é o nome da máquina.",
            ],
            explain:
              "Faça isso na sua máquina: um `start.o` que ajusta o `sp`, escreve `mtvec` e chama `main` tem umas dez linhas. Para sair do QEMU sem janela, `Ctrl+A` e depois `X`. O Renode faz papel parecido e imita placas inteiras, e o Wokwi roda um ESP32-C3 no navegador.",
          },
        },
      ],
    },
    {
      id: "o-resto-do-mundo",
      title: "O que mais você vai encontrar",
      covers: ["risc-v-e-outras-arquiteturas--outras-arquiteturas"],
      blocks: [
        {
          k: "texto",
          text: "Muito produto em linha há anos não usa nem Arm nem RISC-V. Você vai dar manutenção nele, e as perguntas a fazer são poucas: quantos bits tem um `int`, onde a constante mora, quem salva os registradores na interrupção.",
        },
        {
          k: "tabela",
          caption: "Arquiteturas que continuam em produção",
          head: ["Arquitetura", "Onde aparece", "O que estranha"],
          rows: [
            [
              "AVR, 8 bits",
              "ATmega328P, o do Arduino Uno",
              "flash e RAM em espaços separados: constante na flash pede `PROGMEM`",
            ],
            ["PIC, 8 bits", "eletrodomésticos, controles", "RAM dividida em bancos"],
            [
              "MSP430, 16 bits",
              "medidores a bateria",
              "ponteiros de 16 bits, vários modos de sono",
            ],
            [
              "8051, 8 bits",
              "chips de rádio e de USB",
              "`data`, `xdata` e `code`: a memória entra no tipo",
            ],
            [
              "Xtensa, 32 bits",
              "ESP32 original e ESP32-S3",
              "janela de registradores que gira a cada chamada",
            ],
          ],
        },
        {
          k: "texto",
          text: "No AVR e no MSP430 o `int` tem 16 bits, e C faz a conta no tamanho do `int`, seja qual for o tipo que recebe o resultado. O tipo da variável à esquerda do `=` não salva uma multiplicação que já estourou à direita.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-driver-que-encolheu",
            title: "O driver que encolheu",
            prompt:
              "Este driver foi escrito e testado num ESP32-C3. No ATmega328P ele compila sem aviso, mas a temperatura sai errada acima de 20 °C, e o tempo volta para trás depois de um minuto. Marque as duas linhas em que a conta estoura.",
            level: "pratica",
            lang: "c",
            code: `#include <stdint.h>

int16_t junta(uint8_t alto, uint8_t baixo) {
    return (int16_t)(((uint16_t)alto << 8) | baixo);
}

// O sensor mede em 1/16 de grau.
int16_t centesimos(int16_t bruto) {
    int conta = bruto * 100;
    return conta / 16;
}

uint8_t confere(const uint8_t *p, uint8_t n) {
    uint8_t soma = 0;
    for (uint8_t i = 0; i < n; i++) {
        soma += p[i];
    }
    return soma;
}

uint32_t em_ms(uint16_t segundos) {
    return segundos * 1000;
}`,
            lines: [9, 22],
            hints: [
              "Procure multiplicações. Qual é o maior valor que cabe em 16 bits, com e sem sinal?",
              "20,5 °C chegam como 328, e 328 vezes 100 passa de 32767. Um minuto e seis segundos vezes 1000 passa de 65535.",
            ],
            explain:
              "`(int32_t)bruto * 100` e `(uint32_t)segundos * 1000` fazem a conta em 32 bits nos dois chips. Devolver `uint32_t` não ajudou: a conversão só acontece depois da conta. `junta` e `confere` já usavam tipos de largura fixa do começo ao fim, e por isso mudaram de chip sem defeito.",
          },
        },
        {
          k: "texto",
          text: "Separe o driver em duas camadas: em cima, a lógica do sensor, em C comum com `stdint.h`; embaixo, uma dúzia de funções que falam com o chip. Interrupção, seção crítica e atraso ficam só embaixo. Com essa divisão, mudar de arquitetura é reescrever a camada de baixo, e os testes da de cima continuam valendo.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "tratador-de-traps",
    title: "O tratador de traps de um sistema pequeno",
    prompt:
      "O código de entrada, em assembly, já salvou os 32 registradores em `x` e chama `trata_trap`. O valor devolvido vai para `mepc`. Trate estes casos:\n- Temporizador (interrupção 7): some 1 em `ticks` e `PERIODO` em `mtimecmp`.\n- Externa (interrupção 11): chame `plic_claim()` até ela devolver 0. Para cada número, chame `atende(n)` e só depois `plic_complete(n)`.\n- `ecall` do modo `U` (exceção 8): o serviço vem em `a7`. O 1 devolve `ticks` em `a0`; qualquer outro devolve `0xFFFFFFFF`.\n- Outra exceção: chame `panico(mcause, mepc)`.\n- Outra interrupção: ignore.\nSó o `ecall` volta na instrução seguinte. Todos os outros voltam ao mesmo lugar.",
    level: "desafio",
    setup: `#include <stdint.h>
#include <stdio.h>
#include <string.h>
static uint32_t ticks;
static uint64_t mtimecmp = 1000;
static uint32_t fila_[4], n_fila_, panicos_, panico_pc_;
static char diario_[80];
static void anota_(char c, uint32_t n) {
    char *p = diario_ + strlen(diario_);
    sprintf(p, "%s%c%u", p == diario_ ? "" : " ", c, (unsigned)n);
}
uint32_t plic_claim(void) { return n_fila_ ? fila_[--n_fila_] : 0; }
void plic_complete(uint32_t n) { anota_('c', n); }
void atende(uint32_t n) { anota_('a', n); }
void panico(uint32_t mcause, uint32_t mepc) { panicos_ = mcause; panico_pc_ = mepc; }
static uint32_t regs_[32];
`,
    starter: `#include <stdint.h>

#define PERIODO 1000u

// Prontas no sistema:
uint32_t plic_claim(void);          // 0 quando não há mais pedidos
void plic_complete(uint32_t n);
void atende(uint32_t n);
void panico(uint32_t mcause, uint32_t mepc);
// Variáveis do sistema: ticks (uint32_t) e mtimecmp (uint64_t).

uint32_t trata_trap(uint32_t mcause, uint32_t mepc, uint32_t x[32]) {
    // x[1] é ra, x[2] é sp, e assim por diante.
    (void)x;
    if (mcause == 7) {
        ticks++;
    }
    return mepc;
}
`,
    solution: `#include <stdint.h>

#define PERIODO 1000u
#define INTERRUPCAO (1u << 31)

// Prontas no sistema:
uint32_t plic_claim(void);          // 0 quando não há mais pedidos
void plic_complete(uint32_t n);
void atende(uint32_t n);
void panico(uint32_t mcause, uint32_t mepc);
// Variáveis do sistema: ticks (uint32_t) e mtimecmp (uint64_t).

enum { A0 = 10, A7 = 17 };

uint32_t trata_trap(uint32_t mcause, uint32_t mepc, uint32_t x[32]) {
    switch (mcause) {
    case INTERRUPCAO | 7:
        ticks++;
        mtimecmp += PERIODO;
        return mepc;
    case INTERRUPCAO | 11: {
        uint32_t n;
        while ((n = plic_claim()) != 0) {
            atende(n);
            plic_complete(n);
        }
        return mepc;
    }
    case 8:
        x[A0] = x[A7] == 1 ? ticks : 0xFFFFFFFFu;
        return mepc + 4;
    default:
        if ((mcause & INTERRUPCAO) == 0) {
            panico(mcause, mepc);
        }
        return mepc;
    }
}
`,
    tests: [
      {
        name: "temporizador: conta o tique e volta ao mesmo lugar",
        expr: "({ ticks = 5; uint32_t r = trata_trap(0x80000007u, 0x80001000u, regs_); ticks == 6 && r == 0x80001000u; })",
        expect: "1",
        hint: "Interrupção tem o bit 31 em 1. O valor inteiro de `mcause` é `0x80000007`.",
      },
      {
        name: "temporizador: o próximo alarme parte do anterior",
        expr: "({ mtimecmp = 4000; trata_trap(0x80000007u, 0, regs_); int a = mtimecmp == 5000; mtimecmp = 0xFFFFFF00ull; trata_trap(0x80000007u, 0, regs_); a && mtimecmp == 0x1000002E8ull; })",
        expect: "1",
        hint: "Some `PERIODO` ao próprio `mtimecmp`, que tem 64 bits.",
      },
      {
        name: "externa: atende cada pedido e depois avisa que terminou",
        expr: "({ fila_[0] = 10; fila_[1] = 3; fila_[2] = 8; n_fila_ = 3; diario_[0] = 0; trata_trap(0x8000000Bu, 0, regs_); diario_; })",
        expect: "a8 c8 a3 c3 a10 c10",
        hint: "`a8` é `atende(8)` e `c8` é `plic_complete(8)`. Repita o claim até vir 0, e use o número que ele devolveu.",
      },
      {
        name: "externa: volta ao mesmo lugar, mesmo sem pedido na fila",
        expr: "({ n_fila_ = 0; diario_[0] = 0; trata_trap(0x8000000Bu, 0x80004000u, regs_) == 0x80004000u && diario_[0] == 0; })",
        expect: "1",
        hint: "Uma interrupção chega entre duas instruções. Só o `ecall` avança o `mepc`.",
      },
      {
        name: "ecall, serviço 1: ticks em a0",
        expr: "({ ticks = 42; regs_[17] = 1; regs_[10] = 0; trata_trap(8, 0x80002000u, regs_); regs_[10]; })",
        expect: "42",
        hint: "Pela ABI, `a0` é o `x10` e `a7` é o `x17`.",
      },
      {
        name: "ecall: volta na instrução seguinte",
        expr: "({ regs_[17] = 1; trata_trap(8, 0x80002000u, regs_) == 0x80002004u; })",
        expect: "1",
        hint: "`mepc` aponta para o próprio `ecall`. Voltar nele repete o pedido para sempre.",
      },
      {
        name: "ecall, serviço desconhecido: responde e também avança",
        expr: "({ regs_[17] = 99; regs_[10] = 0; uint32_t r = trata_trap(8, 0x80002000u, regs_); regs_[10] == 0xFFFFFFFFu && r == 0x80002004u; })",
        expect: "1",
        hint: "Responder não basta: sem o `+ 4`, a tarefa repete o mesmo `ecall`.",
      },
      {
        name: "exceção 7 não é o temporizador",
        expr: "({ ticks = 0; panicos_ = 0; uint32_t r = trata_trap(7, 0x80003000u, regs_); ticks == 0 && panicos_ == 7 && r == 0x80003000u; })",
        expect: "1",
        hint: "Exceção 7 é uma escrita que falhou. Só o bit 31 separa os dois casos.",
      },
      {
        name: "o pânico recebe o motivo e o endereço",
        expr: "({ panicos_ = panico_pc_ = 0; trata_trap(2, 0x80003010u, regs_); panicos_ == 2 && panico_pc_ == 0x80003010u; })",
        expect: "1",
        hint: "Sem o `mepc`, ninguém acha a instrução que falhou.",
      },
      {
        name: "exceção 11 não é a interrupção externa",
        expr: "({ panicos_ = 0; fila_[0] = 5; n_fila_ = 1; diario_[0] = 0; trata_trap(11, 0x100, regs_); panicos_ == 11 && diario_[0] == 0; })",
        expect: "1",
        hint: "É um `ecall` vindo do modo `M`. Compare `mcause` inteiro.",
      },
      {
        name: "interrupção sem tratador não vira pânico",
        expr: "({ panicos_ = 0; trata_trap(0x80000003u, 0x100, regs_) == 0x100 && panicos_ == 0; })",
        expect: "1",
      },
    ],
    hints: [
      "Compare `mcause` inteiro: `(1u << 31) | 7` é o temporizador, e 7 sozinho é uma escrita que falhou.",
      "Para o PLIC: `while ((n = plic_claim()) != 0) { atende(n); plic_complete(n); }`.",
      "No `ecall`, leia `x[17]`, escreva `x[10]` e devolva `mepc + 4`.",
    ],
    explain:
      "Este é o miolo de um RTOS pequeno. O assembly em volta salva `x`, passa os três argumentos em `a0`, `a1` e `a2`, copia o resultado para `mepc`, devolve os registradores e executa `mret`. O `+ 4` está certo porque `ecall` não tem versão compacta. No QEMU, troque `mtimecmp +=` pela função `arma` do capítulo do alarme e você tem um tique de verdade.",
  },
  recap: [
    "RISC-V é a especificação; o núcleo é de quem o fez. O nome diz as extensões: `M`, `A`, `F`, `D`, `C`.",
    "O `-march` pode pedir menos do que o chip tem, nunca mais.",
    "No trap, o hardware escreve `mepc`, `mcause` e `mstatus`. Os registradores são por sua conta, e a volta é com `mret`.",
    "O bit 31 de `mcause` separa interrupção de exceção com o mesmo número.",
    "`mtimecmp` em 32 bits pede três escritas, para o valor do meio não disparar.",
    "Entre dois chips RISC-V, o que mais muda é o controlador de interrupções.",
  ],
};
