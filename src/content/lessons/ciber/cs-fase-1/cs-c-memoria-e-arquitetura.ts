import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "cs-c-memoria-e-arquitetura",
  opening:
    "O programa pede uma senha e guarda até oito letras. A certa é `girafa`. Você digita `errada` e ele nega. Digita `123456789` e ele responde `entrou`. O código não tem porta dos fundos, e a comparação está correta. A nona letra caiu no vizinho.",
  goal: "No fim você explica onde essa letra foi parar, lê um relatório do AddressSanitizer, corrige os defeitos clássicos de memória e escreve um leitor de mensagens que não acredita no tamanho que o outro lado declarou.",
  chapters: [
    {
      id: "a-nona-letra",
      title: "A nona letra",
      covers: ["cs-c-memoria-e-arquitetura--como-a-cpu-executa"],
      blocks: [
        {
          k: "codigo",
          lang: "c",
          title: "login.c",
          code: `struct sessao {
    char senha[8];
    int liberado;
};

int main(int argc, char **argv) {
    struct sessao s = {0};
    if (argc > 1)
        strcpy(s.senha, argv[1]);
    if (strcmp(s.senha, "girafa") == 0)
        s.liberado = 1;
    puts(s.liberado ? "entrou" : "negado");
    return 0;
}`,
          notes: [
            {
              from: 2,
              text: "Oito bytes para letras e, logo depois, quatro para um número inteiro.",
            },
            {
              from: 9,
              text: "`strcpy` copia até achar o byte zero da origem. Ninguém disse a ela que só cabem oito.",
            },
          ],
        },
        {
          k: "terminal",
          title: "Compilado com gcc, sem nenhuma proteção extra",
          lines: [
            { cmd: "./login errada" },
            { out: "negado" },
            { cmd: "./login 12345678" },
            { out: "negado" },
            { cmd: "./login 123456789" },
            { out: "entrou" },
          ],
        },
        {
          k: "diagrama",
          caption:
            "Depois de `123456789`: as oito casas de `senha` encheram e o caractere `9`, de código 57, caiu no primeiro byte de `liberado`.",
          diagram: {
            type: "memoria",
            cells: [
              { label: "senha[0]", value: "'1'", address: "+0" },
              { label: "senha[1] a [6]", value: "'2' … '7'", address: "+1" },
              { label: "senha[7]", value: "'8'", address: "+7" },
              { label: "liberado", value: "57", address: "+8", accent: true },
            ],
          },
        },
        {
          k: "texto",
          text: "A memória é uma fila de bytes numerados. `senha` e `liberado` são nomes que o compilador usa para saber em que número cada coisa começa, e somem depois. A CPU repete um ciclo: busca a instrução no endereço do ponteiro de instrução, decodifica, executa e avança. As contas acontecem em registradores, poucas gavetas dentro do processador. Uma delas guarda o topo da pilha, que aparece daqui a pouco. Para a CPU, gravar `9` no byte 8 é uma ordem normal.",
        },
        {
          k: "texto",
          text: "Um inteiro ocupa quatro bytes, e nos processadores x86 e na maioria dos ARM em uso o primeiro é o que vale menos. Isso se chama little-endian. Os bytes `39 00 00 00`, nessa ordem, são o número 0x39, que é 57. Se fossem `00 01 00 00`, seriam 256. Como 57 é diferente de zero, `liberado` virou verdadeiro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-vizinho-em-numero",
            title: "Quanto vale o vizinho?",
            level: "aquecimento",
            prompt:
              "Alguém digita `12345678AB`. O código de `A` é 65 e o de `B` é 66. Quanto vale `liberado`, em decimal, depois do `strcpy`? Os dois bytes seguintes ficam em zero.",
            answer: 16961,
            tolerance: 0,
            unit: "em decimal",
            hints: [
              "O `A` cai no byte que vale menos. O `B` cai no segundo, que vale 256 vezes mais.",
              "A conta é 65 + 66 × 256.",
            ],
            explain:
              "Em hexadecimal é 0x4241: o `B`, 42, aparece antes do `A`, 41, embora tenha sido digitado depois. Quem lê memória num depurador tropeça nisso toda semana. Repare também no que isso significa: quem digita escolhe o valor do vizinho.",
          },
        },
      ],
    },
    {
      id: "o-mapa-do-processo",
      title: "O mapa do processo",
      covers: ["cs-c-memoria-e-arquitetura--mapa-de-memoria"],
      blocks: [
        {
          k: "texto",
          text: "Cada processo enxerga uma memória só dele, dividida em regiões com permissões próprias. O Linux mostra o mapa em `/proc/PID/maps`. As letras são ler, escrever e executar, e o `p` diz que a região é privada.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Trecho de um /proc/PID/maps real",
          code: "562e5ed51000-562e5ed52000 r-xp  /home/ana/mapa\n562e5ed54000-562e5ed55000 rw-p  /home/ana/mapa\n562e87b31000-562e87b52000 rw-p  [heap]\n7fd892e24000-7fd892fd2000 r-xp  /usr/lib/libc.so.6\n7fd89304f000-7fd893051000 rw-p  /usr/lib/libc.so.6\n7ffe67563000-7ffe67585000 rw-p  [stack]",
          notes: [
            { from: 1, text: "O código do programa: executa e não muda." },
            { from: 2, text: "Variáveis globais: mudam e não executam." },
            { from: 3, text: "O heap, de onde sai o que você pede com `malloc`." },
            { from: 6, text: "A pilha, com as variáveis locais das funções." },
          ],
        },
        {
          k: "texto",
          text: "Leia de novo as permissões. Nenhuma região tem escrita e execução juntas. A regra é proposital: se alguém conseguir gravar bytes na pilha ou no heap, a CPU se recusa a executá-los como código. Navegadores e máquinas virtuais que compilam na hora precisam abrir exceções, e por isso uma região `rwx` num programa que não é um desses pede explicação.",
        },
        {
          k: "texto",
          text: "Rode o programa duas vezes e os endereços mudam. O Linux sorteia onde cada região começa, e isso se chama ASLR. Para quem conserta, atrapalha pouco. Para quem ataca, é um problema: não adianta desviar o programa para um endereço que na próxima execução guarda outra coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-regiao-que-nao-devia",
            title: "A região que não devia estar ali",
            level: "pratica",
            prompt:
              "Mapa de um serviço de impressão, escrito em C. Marque as duas linhas que você investigaria:\n- uma região em que dá para escrever e também executar;\n- uma biblioteca carregada de uma pasta em que qualquer conta grava.",
            lang: "texto",
            code: "55d1a7c01000-55d1a7c09000 r-xp  /usr/sbin/impressao\n55d1a7c0b000-55d1a7c0c000 rw-p  /usr/sbin/impressao\n55d1a8e12000-55d1a8e33000 rw-p  [heap]\n7f31c0000000-7f31c0021000 rwxp\n7f31c4a24000-7f31c4bd2000 r-xp  /usr/lib/x86_64-linux-gnu/libc.so.6\n7f31c4d10000-7f31c4d14000 r-xp  /dev/shm/.f/libcups2.so\n7f31c4e01000-7f31c4e02000 rw-p  /usr/lib/x86_64-linux-gnu/libc.so.6\n7ffd12a40000-7ffd12a61000 rw-p  [stack]",
            lines: [4, 6],
            hints: [
              "Para a primeira, procure as três letras juntas.",
              "Para a segunda, leia só os caminhos. Quem escreve em `/dev/shm`?",
            ],
            explain:
              "A linha 4 não tem arquivo: é memória pedida em tempo de execução, com as duas permissões. A linha 6 usa um nome de biblioteca conhecida fora do lugar dela. Antes de reiniciar o serviço, copie o mapa e o arquivo, porque os dois somem com ele.",
          },
        },
      ],
    },
    {
      id: "a-pilha-de-recados",
      title: "A pilha de recados",
      covers: ["cs-c-memoria-e-arquitetura--pilha-e-chamadas"],
      blocks: [
        {
          k: "texto",
          text: "Quando `main` chama `dobro`, a CPU precisa saber para onde voltar. Ela anota o endereço da próxima instrução de `main` na pilha e pula. `dobro` empilha o que precisa: o quadro dela, com as variáveis locais. Ao terminar, desempilha o quadro, lê o endereço anotado e volta para ele.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Parado dentro de dobro(21), no GDB",
          code: "(gdb) break 5\n(gdb) run\nBreakpoint 1, dobro (n=21) at dobro.c:5\n5           return r;\n(gdb) bt\n#0  dobro (n=21) at dobro.c:5\n#1  0x000055555555515f in main () at dobro.c:9\n(gdb) info locals\nr = 42\n(gdb) x/gx $rbp+8\n0x7fffffffd678: 0x000055555555515f",
          notes: [
            { from: 5, text: "`bt` mostra a pilha de chamadas: quem chamou quem." },
            {
              from: 10,
              text: "Oito bytes acima da base do quadro está o endereço de retorno. É o mesmo da linha 7.",
            },
          ],
        },
        {
          k: "texto",
          text: "Três registradores contam essa história no x86 de 64 bits. O `rip` guarda o endereço da próxima instrução, o `rsp` aponta para o topo da pilha e o `rbp`, para a base do quadro atual. No GDB, `info registers rip rsp rbp` mostra os três, `next` anda uma linha e `finish` termina a função e mostra o que ela devolveu. Faça isso uma vez com um programa seu de dez linhas: é o que torna o desenho abaixo concreto.",
        },
        {
          k: "diagrama",
          caption:
            "O quadro de uma função. Um vetor local cresce para cima neste desenho, na direção do endereço de retorno.",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Quadro de main", text: "x, e o que main guardou" },
              { label: "Endereço de retorno", text: "para onde voltar", accent: true },
              { label: "Base do quadro anterior" },
              { label: "Variáveis locais", text: "char nome[16], int r" },
            ],
          },
        },
        {
          k: "texto",
          text: "Agora junte com a nona letra. Se o vetor local é pequeno e a cópia não confere o tamanho, o excesso passa pelas outras variáveis, chega ao endereço de retorno e o troca. A função termina e a CPU volta para onde os bytes mandaram. É por isso que um estouro de buffer, que parece um erro de digitação, aparece nos avisos como execução de código.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "a-chamada-passo-a-passo",
            title: "Uma chamada, passo a passo",
            level: "pratica",
            prompt: "Ponha em ordem o que acontece quando `main` executa `x = dobro(21);`.",
            items: [
              "`main` põe o 21 no registrador do primeiro parâmetro",
              "A instrução de chamada empilha o endereço de retorno",
              "`dobro` salva a base do quadro anterior e reserva espaço para `r`",
              "`dobro` calcula 42 e deixa o resultado num registrador",
              "`dobro` desfaz o próprio quadro",
              "A instrução de retorno lê o endereço da pilha e pula para ele",
              "`main` guarda o resultado em `x`",
            ],
            hints: [
              "O endereço de retorno já está na pilha quando a primeira linha de `dobro` roda.",
              "A função precisa desfazer o quadro antes de alcançar o endereço que ficou embaixo dele.",
            ],
            explain:
              "Entre o segundo e o sexto passo, o endereço de retorno fica na pilha, ao alcance de qualquer escrita errada feita por `dobro`. Toda proteção de pilha tenta vigiar esse intervalo.",
          },
        },
      ],
    },
    {
      id: "o-tamanho-nao-vai-junto",
      title: "O tamanho não vai junto",
      covers: ["cs-c-memoria-e-arquitetura--ponteiros-e-strings"],
      blocks: [
        {
          k: "texto",
          text: 'Um ponteiro é um endereço, e só. `char *p` diz onde começa uma letra. Quantas há depois dela, ninguém sabe. Texto em C resolve com uma combinação: ele acaba no primeiro byte zero. `"bia"` ocupa quatro bytes.',
        },
        {
          k: "texto",
          text: "`p[3]` quer dizer: some 3 ao endereço e leia o que estiver lá. Se o vetor tem duas posições, a conta é feita do mesmo jeito, e o que estiver lá é de outra pessoa. Vale para gravar e vale para ler. Um texto sem o zero do fim faz `printf` continuar pela memória até topar com um zero qualquer, mostrando o que houver no caminho: é assim que um programa entrega um segredo sem ninguém gravar nada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-vetor-que-encolheu",
            title: "O vetor que encolheu",
            level: "aquecimento",
            prompt:
              "`sizeof` dá o tamanho em bytes, e um endereço ocupa 8 neste computador. Escreva as três linhas que o programa imprime.",
            lang: "c",
            code: `#include <stdio.h>
#include <string.h>

void mede(char *texto) {
    printf("%zu\\n", sizeof(texto));
}

int main(void) {
    char nome[16] = "bia";
    printf("%zu\\n", sizeof(nome));
    mede(nome);
    printf("%zu\\n", strlen(nome));
    return 0;
}`,
            accept: ["16\n8\n3"],
            hints: [
              "Dentro de `main`, `nome` é um vetor de 16. Dentro de `mede`, `texto` é um endereço.",
              "`strlen` conta as letras até o zero, sem contar o zero.",
            ],
            explain:
              "O 16 se perdeu na chamada, e três números diferentes respondem a três perguntas. A função que recebe só o ponteiro não tem como conferir limite. O conserto está na assinatura: quem passa o endereço passa também o tamanho.",
          },
        },
        {
          k: "comparacao",
          left: {
            title: "Corta e segue",
            verdict: "evite",
            code: { lang: "c", code: "strncpy(destino, origem, cabe);" },
            text: "Se a origem é maior, não sobra o zero do fim, e a próxima leitura passa do ponto. Se você põe o zero à mão, o dado ficou cortado e ninguém soube.",
          },
          right: {
            title: "Confere e decide",
            verdict: "prefira",
            code: {
              lang: "c",
              code: "size_t n = strlen(origem);\nif (n >= cabe)\n    return -1;\nmemcpy(destino, origem, n + 1);",
            },
            text: "Não coube? Quem chamou fica sabendo. O `n + 1` leva o zero junto.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "a-copia-que-recusa",
            runtime: "c",
            title: "A cópia que recusa",
            level: "pratica",
            prompt:
              "Conserte `login` de verdade. Escreva `guarda_senha(s, digitada)`, que copia o texto para `s->senha` e devolve 0. Se ele não cabe com o zero do fim, ela devolve -1 e não muda nada em `s`. Depois faça `tenta(s, digitada)` negar quando a cópia é recusada.\n- `sizeof(s->senha)` vale aqui, porque `senha` é um vetor dentro da struct.\n- `tenta` devolve 1 para a senha certa e 0 para qualquer outra, mesmo que a tentativa anterior tenha dado certo. `s->liberado` termina com esse mesmo valor.",
            starter: `#include <stdio.h>
#include <string.h>

struct sessao {
    char senha[8];
    int liberado;
};

int guarda_senha(struct sessao *s, const char *digitada) {
    strcpy(s->senha, digitada);
    return 0;
}

int tenta(struct sessao *s, const char *digitada) {
    guarda_senha(s, digitada);
    if (strcmp(s->senha, "girafa") == 0)
        s->liberado = 1;
    return s->liberado != 0;
}

int main(void) {
    struct sessao s = {0};
    puts(tenta(&s, "errada") ? "entrou" : "negado");
    return 0;
}
`,
            solution: `#include <stdio.h>
#include <string.h>

struct sessao {
    char senha[8];
    int liberado;
};

int guarda_senha(struct sessao *s, const char *digitada) {
    size_t n = strlen(digitada);
    if (n >= sizeof(s->senha))
        return -1;
    memcpy(s->senha, digitada, n + 1);
    return 0;
}

int tenta(struct sessao *s, const char *digitada) {
    s->liberado = 0;
    if (guarda_senha(s, digitada) != 0)
        return 0;
    s->liberado = strcmp(s->senha, "girafa") == 0;
    return s->liberado;
}

int main(void) {
    struct sessao s = {0};
    puts(tenta(&s, "errada") ? "entrou" : "negado");
    return 0;
}
`,
            tests: [
              {
                name: "a senha certa entra e a errada não",
                expr: '({ struct sessao a = {0}, b = {0}; tenta(&a, "girafa") * 10 + tenta(&b, "errada"); })',
                expect: "10",
              },
              {
                name: "nove letras: recusa, sem tocar no vizinho",
                hint: "Compare `strlen(digitada)` com `sizeof(s->senha)` antes de copiar.",
                expr: '({ struct sessao s = {0}; int r = guarda_senha(&s, "123456789"); r * 100 + s.liberado; })',
                expect: "-100",
              },
              {
                name: "oito letras também não cabem",
                hint: "Oito letras mais o zero dão nove bytes. Use `>=`, e não `>`.",
                expr: '({ struct sessao s = {0}; guarda_senha(&s, "12345678"); })',
                expect: "-1",
              },
              {
                name: "sete letras cabem",
                expr: '({ struct sessao s = {0}; int r = guarda_senha(&s, "1234567"); r == 0 && strcmp(s.senha, "1234567") == 0; })',
                expect: "1",
              },
              {
                name: "recusa não altera a senha guardada",
                hint: "Confira o tamanho antes da primeira escrita.",
                expr: '({ struct sessao s = {"antiga", 0}; guarda_senha(&s, "comprida demais"); strcmp(s.senha, "antiga") == 0; })',
                expect: "1",
              },
              {
                name: "`tenta` nega quando a cópia é recusada",
                hint: "`tenta` ignora o que `guarda_senha` devolve. Trate o -1 antes de comparar.",
                expr: '({ struct sessao s = {"girafa", 0}; int r = tenta(&s, "girafa com sobra"); r * 10 + s.liberado; })',
                expect: "0",
              },
              {
                name: "errar depois de acertar fecha a sessão",
                hint: "`liberado` ficou em 1 da tentativa anterior. Cada tentativa precisa escrever o valor dela.",
                expr: '({ struct sessao s = {0}; int a = tenta(&s, "girafa"); int b = tenta(&s, "errada"); int c = s.liberado; tenta(&s, "girafa"); int d = tenta(&s, "comprida demais"); a * 10000 + b * 1000 + c * 100 + d * 10 + s.liberado; })',
                expect: "10000",
              },
            ],
            hints: [
              "O capítulo mostrou as quatro linhas da cópia. Troque `cabe` por `sizeof(s->senha)`.",
              "Em `tenta`, comece com `s->liberado = 0;` e siga com `if (guarda_senha(s, digitada) != 0) return 0;`.",
            ],
            explain:
              "Reparou no teste das oito letras? No começo da aula ele respondeu `negado` e já estava errado: o zero do fim caía em `liberado`, que por sorte já era zero. Programa que parece certo com um byte fora do lugar é o caso mais comum. E em sistema real a senha nunca é comparada assim: compara-se um hash.",
          },
        },
      ],
    },
    {
      id: "de-quem-e-essa-memoria",
      title: "De quem é essa memória?",
      covers: ["cs-c-memoria-e-arquitetura--heap-e-tempo-de-vida"],
      blocks: [
        {
          k: "texto",
          text: "Variável local morre quando a função termina. Para algo que vive mais, `malloc` pede bytes no heap e devolve o endereço, e `free` os entrega de volta. Entre um e outro, alguém precisa ser o dono. C não anota quem é, então você anota: num comentário, no nome da função, na regra do projeto.",
        },
        {
          k: "tabela",
          caption: "O que acontece quando ninguém sabe quem é o dono",
          head: ["Defeito", "O que é", "O que pode dar"],
          rows: [
            ["Vazamento", "Ninguém libera", "A memória acaba e o serviço cai"],
            [
              "Uso após liberação",
              "Alguém libera e outro continua usando",
              "Ele lê ou altera o dado de quem ganhou o espaço",
            ],
            [
              "Liberação dupla",
              "Dois liberam o mesmo endereço",
              "As anotações do `malloc` se corrompem",
            ],
          ],
        },
        {
          k: "texto",
          text: "O segundo é o mais perigoso. O espaço devolvido costuma ir para o próximo `malloc` de tamanho parecido. Se o ponteiro antigo ainda é usado, dois pedaços do programa mexem no mesmo lugar achando que são coisas diferentes, e quem controla um deles controla o outro.",
        },
        {
          k: "lista",
          items: [
            "Escreva no comentário da função quem libera o que ela devolve.",
            "Quem cria com `algo_cria` termina com `algo_apaga`, e só essa função chama `free`.",
            "Depois do `free`, ponha `NULL` no ponteiro que vai continuar existindo. Usar `NULL` derruba o programa na hora, e isso é melhor do que mexer no dado de outro.",
            "Não guarde um endereço que veio de fora. Guarde uma cópia, ou combine por escrito quanto tempo ele vale.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-nome-do-usuario",
            runtime: "c",
            title: "O nome do usuário",
            level: "pratica",
            prompt:
              "`struct usuario` é dona do próprio `nome`: ela guarda uma cópia, nunca o ponteiro de quem chamou. Há três defeitos de memória nas funções abaixo. Conserte sem mudar as assinaturas:\n- `usuario_cria` reserva o espaço exato, com o zero do fim;\n- `usuario_renomeia` não perde a memória do nome antigo e funciona até quando `novo` é o próprio `u->nome`;\n- `usuario_apaga` libera tudo, na ordem certa.",
            starter: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct usuario {
    char *nome;
};

static char *copia(const char *texto) {
    char *nova = malloc(strlen(texto));
    strcpy(nova, texto);
    return nova;
}

struct usuario *usuario_cria(const char *nome) {
    struct usuario *u = malloc(sizeof *u);
    u->nome = copia(nome);
    return u;
}

void usuario_renomeia(struct usuario *u, const char *novo) {
    u->nome = copia(novo);
}

void usuario_apaga(struct usuario *u) {
    free(u);
    free(u->nome);
}

int main(void) {
    struct usuario *u = usuario_cria("bia");
    usuario_renomeia(u, "beatriz");
    puts(u->nome);
    usuario_apaga(u);
    return 0;
}
`,
            solution: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct usuario {
    char *nome;
};

static char *copia(const char *texto) {
    char *nova = malloc(strlen(texto) + 1);
    strcpy(nova, texto);
    return nova;
}

struct usuario *usuario_cria(const char *nome) {
    struct usuario *u = malloc(sizeof *u);
    u->nome = copia(nome);
    return u;
}

void usuario_renomeia(struct usuario *u, const char *novo) {
    char *nova = copia(novo);
    free(u->nome);
    u->nome = nova;
}

void usuario_apaga(struct usuario *u) {
    free(u->nome);
    free(u);
}

int main(void) {
    struct usuario *u = usuario_cria("bia");
    usuario_renomeia(u, "beatriz");
    puts(u->nome);
    usuario_apaga(u);
    return 0;
}
`,
            tests: [
              {
                name: "criar guarda o nome inteiro, com o zero",
                hint: "`strlen` não conta o zero do fim. O `malloc` precisa de um byte a mais.",
                expr: '({ struct usuario *u = usuario_cria("bia"); u->nome; })',
                expect: "bia",
              },
              {
                name: "reserva o tamanho exato, seja qual for o nome",
                hint: "Um tamanho fixo sobra para `bia` e falta para um nome comprido. A conta sai do `strlen`.",
                expr: '({ struct usuario *u = usuario_cria("bia"); int a = (int)(heap_em_uso() - sizeof *u); struct usuario *v = usuario_cria("0123456789012345678901234567890123456789012345678901234567890123456789"); int b = (int)(heap_em_uso() - 2 * sizeof *u) - a; int c = (int)strlen(v->nome); a * 10000 + b * 100 + c; })',
                expect: "47170",
              },
              {
                name: "criar e apagar não deixa nada para trás",
                hint: "Depois de `free(u)`, `u->nome` já não pode ser lido. Que ordem resolve?",
                expr: '({ struct usuario *u = usuario_cria("bia"); usuario_apaga(u); (int)heap_em_uso(); })',
                expect: "0",
              },
              {
                name: "renomear devolve a memória do nome antigo",
                hint: "O endereço antigo some quando você escreve por cima dele. Libere antes de perder.",
                expr: '({ struct usuario *u = usuario_cria("bia"); usuario_renomeia(u, "beatriz"); usuario_renomeia(u, "bia"); usuario_apaga(u); (int)heap_em_uso(); })',
                expect: "0",
              },
              {
                name: "renomear com o próprio nome funciona",
                hint: "Se você libera o antigo primeiro, `novo` aponta para memória devolvida. Copie, depois libere.",
                expr: '({ struct usuario *u = usuario_cria("caio"); usuario_renomeia(u, u->nome); u->nome; })',
                expect: "caio",
              },
              {
                name: "o nome é uma cópia, e não o ponteiro de quem chamou",
                expr: "({ char origem[8] = \"ana\"; struct usuario *u = usuario_cria(origem); origem[0] = 'X'; u->nome; })",
                expect: "ana",
              },
            ],
            hints: [
              "Um defeito está em `copia`, um em `usuario_renomeia` e um em `usuario_apaga`.",
              "Em `renomeia` são três passos: copiar o novo, liberar o antigo, guardar o endereço novo.",
            ],
            explain:
              "A ordem copiar, liberar, trocar resolve dois problemas de uma vez. O dono agora está claro: `struct usuario` cria, troca e devolve, e ninguém de fora chama `free` no nome. Falta uma coisa que o exercício deixou passar: `malloc` pode devolver `NULL`, e código de produção confere.",
          },
        },
      ],
    },
    {
      id: "a-conta-que-deu-a-volta",
      title: "A conta que deu a volta",
      covers: ["cs-c-memoria-e-arquitetura--classes-de-falha"],
      blocks: [
        {
          k: "texto",
          text: "Quase toda falha de memória é uma confiança no lugar errado. Você já viu a escrita fora do limite e o uso após liberação. Faltam duas, e nelas o defeito está antes do acesso.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "536.870.913 registros de 8 bytes",
          code: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint32_t quantos = 536870913;
    uint32_t tamanho = 8;
    uint32_t total = quantos * tamanho;
    printf("%u\\n", total);
    return 0;
}`,
          output: "8",
          notes: [
            {
              from: 7,
              text: "O resultado passa de 32 bits, e o que sobra na gaveta é 8. O `malloc` reserva 8 bytes, e o laço seguinte grava meio bilhão de registros.",
            },
          ],
        },
        {
          k: "texto",
          text: 'A outra é a string de formato. `printf(texto)`, com um texto que veio de fora, entrega a ele o papel de instruções. Quem digita `%x %x` faz o programa imprimir valores que estavam por ali, e existe um formato que escreve na memória. O certo é `printf("%s", texto)`. O gcc avisa disso na hora, se você compilar com `-Wall -Wformat-security`.',
        },
        {
          k: "tabela",
          caption: "Quatro classes, quatro consertos",
          head: ["Classe", "A confiança errada", "Conserto"],
          rows: [
            ["Fora do limite", "Vai caber", "Conferir o tamanho antes e recusar"],
            ["Uso após liberação", "Ainda é meu", "Um dono só, e ponteiro zerado depois do `free`"],
            [
              "Estouro no cálculo",
              "A conta cabe no tipo",
              "Conferir com uma divisão antes de multiplicar",
            ],
            ["String de formato", "É só um texto", "Formato fixo, com o texto como argumento"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "reserva-sem-dar-a-volta",
            runtime: "c",
            title: "Reserve sem dar a volta",
            level: "pratica",
            prompt:
              "Um arquivo de imagem declara quantos blocos tem e o tamanho de cada um. Conserte `reserva_blocos(quantos, tamanho)`: ela devolve a memória para todos os blocos, ou `NULL` quando algum dos números é zero ou quando o total passa de `LIMITE`. Os dois números vieram do arquivo, então podem ser qualquer coisa que caiba em 32 bits.",
            starter: `#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

#define LIMITE 1048576u

void *reserva_blocos(uint32_t quantos, uint32_t tamanho) {
    uint32_t total = quantos * tamanho;
    if (total > LIMITE)
        return NULL;
    return malloc(total);
}

int main(void) {
    void *p = reserva_blocos(536870913u, 8);
    puts(p ? "reservou" : "recusou");
    free(p);
    return 0;
}
`,
            solution: `#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

#define LIMITE 1048576u

void *reserva_blocos(uint32_t quantos, uint32_t tamanho) {
    if (quantos == 0 || tamanho == 0)
        return NULL;
    if (quantos > LIMITE / tamanho)
        return NULL;
    return malloc((size_t)quantos * tamanho);
}

int main(void) {
    void *p = reserva_blocos(536870913u, 8);
    puts(p ? "reservou" : "recusou");
    free(p);
    return 0;
}
`,
            tests: [
              {
                name: "reserva o tamanho pedido",
                expr: "({ void *p = reserva_blocos(100, 16); p ? (int)heap_em_uso() : -1; })",
                expect: "1600",
              },
              {
                name: "o limite exato é aceito, e um bloco a mais não",
                hint: "`LIMITE / tamanho` diz quantos blocos cabem. Essa quantidade ainda vale.",
                expr: "({ int a = reserva_blocos(1024, 1024) != NULL; int b = reserva_blocos(1025, 1024) != NULL; a * 10 + b; })",
                expect: "10",
              },
              {
                name: "conta que dá a volta é recusada",
                hint: "O `if` compara o total depois do estouro, quando ele já parece pequeno. Pergunte antes de multiplicar.",
                expr: "({ int a = reserva_blocos(536870913u, 8) != NULL; int b = reserva_blocos(65536u, 65537u) != NULL; int c = reserva_blocos(4294967295u, 4294967295u) != NULL; a + b + c; })",
                expect: "0",
              },
              {
                name: "zero é recusado",
                hint: "Zero no divisor derruba o programa. Trate antes da divisão.",
                expr: "({ int a = reserva_blocos(0, 8) != NULL; int b = reserva_blocos(8, 0) != NULL; a + b; })",
                expect: "0",
              },
            ],
            hints: [
              "Em vez de `quantos * tamanho > LIMITE`, escreva a mesma pergunta com uma divisão.",
              "`if (quantos > LIMITE / tamanho) return NULL;`, com o zero tratado antes.",
            ],
            explain:
              "A divisão nunca estoura, e por isso é o jeito clássico. Fazer a conta em 64 bits também funciona aqui, porque dois números de 32 sempre cabem em 64. O `calloc(quantos, tamanho)` já confere o estouro sozinho, mas não conhece o seu limite.",
          },
        },
      ],
    },
    {
      id: "achar-antes-do-invasor",
      title: "Achar antes do invasor",
      covers: [
        "cs-c-memoria-e-arquitetura--ferramentas-que-acham",
        "cs-c-memoria-e-arquitetura--mitigacoes-do-compilador",
      ],
      blocks: [
        {
          k: "texto",
          text: "O gcc não avisou nada sobre o `strcpy` da abertura, nem com `-Wall -Wextra`. Quem acha isso é a execução vigiada. Com `-g -fsanitize=address,undefined`, cada acesso à memória é conferido, e o programa para no primeiro errado, com a linha. Fica mais lento, então é para os testes, todos os dias, e não só quando algo quebra. O Valgrind faz parecido sem recompilar, e a análise estática lê o código sem rodar.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Duas compilações do mesmo programa",
          code: "# para testar\ngcc -g -O1 -Wall -Wextra -fsanitize=address,undefined prog.c -o prog-teste\n\n# para entregar\ngcc -g -O2 -Wall -Wextra -Wformat-security -fstack-protector-strong \\\n    -D_FORTIFY_SOURCE=3 -fPIE -pie prog.c -o prog",
          notes: [
            { from: 2, text: "Lenta e vigiada. É a que os testes automáticos usam." },
            {
              from: 5,
              text: "Rápida, com as proteções da tabela mais abaixo. Muitas distribuições já ligam parte delas.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "leia-o-relatorio",
            title: "Leia o relatório",
            level: "pratica",
            prompt:
              "Relatório real do AddressSanitizer, com os endereços encurtados. Marque três linhas:\n- a que diz que tipo de erro foi;\n- a que aponta a linha do seu programa que escreveu fora do lugar;\n- a que aponta a linha do seu programa que reservou a memória.",
            lang: "texto",
            code: "==4121==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x7c1f…0018\nWRITE of size 4 at 0x7c1f…0018 thread T0\n    #0 0x7fff…6ba8 in strcat (/usr/lib/libasan.so.8+0x156ba8)\n    #1 0x5555…521e in saudacao soma.c:8\n    #2 0x5555…523b in main soma.c:13\n\n0x7c1f…0018 is located 0 bytes after 8-byte region [0x7c1f…0010,0x7c1f…0018)\nallocated by thread T0 here:\n    #0 0x7fff…01c1 in malloc (/usr/lib/libasan.so.8+0x1601c1)\n    #1 0x5555…51ec in saudacao soma.c:6\n    #2 0x5555…523b in main soma.c:13",
            lines: [1, 4, 10],
            hints: [
              "`strcat` e `malloc` são da biblioteca. Procure a primeira linha com o nome do seu arquivo em cada bloco.",
              "O relatório tem dois blocos: quem escreveu, em cima, e quem reservou, depois de `allocated by`.",
            ],
            explain:
              "Lido em português: a linha 8 escreveu logo depois do fim de uma região de 8 bytes, reservada na linha 6. O código era `malloc(strlen(nome) + 5)` para guardar `Ola, `, que tem 5 letras, mais o nome. Faltou o byte do zero. O conserto fica na linha 6, e o erro apareceu na 8: por isso você precisa das duas.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Silêncio não é prova",
          text: "Rode a abertura com o AddressSanitizer e ela responde `entrou`, sem relatório. Ele cerca cada variável e cada `malloc`, e o estouro ali foi de um campo para outro dentro da mesma struct. Já o mesmo programa compilado com `-O2 -D_FORTIFY_SOURCE=3` para com `buffer overflow detected`. Cada ferramenta enxerga um pedaço, e nenhuma vê um caminho que o seu teste não percorreu.",
        },
        {
          k: "tabela",
          caption: "Proteções que você liga na compilação e no sistema",
          head: ["Proteção", "Atrapalha", "Continua possível"],
          rows: [
            [
              "Canário de pilha",
              "Trocar o endereço de retorno passando por cima de tudo",
              "Alterar a variável vizinha, como `liberado`",
            ],
            [
              "Pilha e heap sem execução",
              "Rodar bytes que o invasor gravou",
              "Reaproveitar código que já existe no programa",
            ],
            [
              "ASLR com PIE",
              "Saber de antemão onde cada coisa está",
              "Descobrir com um vazamento de memória",
            ],
            [
              "`FORTIFY_SOURCE`",
              "Cópias em que o compilador sabe o tamanho",
              "Cópias em que ele não sabe",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "protegido-ou-consertado",
            title: "Protegido ou consertado?",
            level: "pratica",
            prompt:
              'Um fornecedor responde a um aviso de estouro de buffer: "nosso produto usa canário, ASLR e pilha não executável, então não é vulnerável". Marque o que você pode responder com base nesta aula.',
            options: [
              {
                text: "O defeito continua lá, e o programa ainda pode cair ou ter um dado vizinho alterado",
                correct: true,
                feedback:
                  "Canário detectado derruba o serviço, e já é um problema. E o dado vizinho nem passa pelo canário.",
              },
              {
                text: "As três proteções juntas tornam impossível qualquer abuso, então o aviso pode ser fechado",
                correct: false,
                feedback:
                  "Elas encarecem o ataque. Combinado com um vazamento de memória, ele volta a ser viável.",
              },
              {
                text: "Vale pedir a correção e, até lá, tratar as proteções como atraso, e não como solução",
                correct: true,
                feedback: "É o uso certo delas: tempo para corrigir com calma.",
              },
              {
                text: "Se o produto fosse compilado sem otimização, o estouro deixaria de acontecer",
                correct: false,
                feedback: "O estouro está na lógica da cópia. Na abertura ele aconteceu com `-O0`.",
              },
              {
                text: "Partes novas em linguagem com segurança de memória evitam essa classe de defeito",
                correct: true,
                feedback:
                  "Rust, Go e outras conferem o limite. O acesso errado vira erro controlado em vez de escrita no vizinho.",
              },
            ],
            hints: [
              "Volte à última coluna da tabela.",
              "Separe duas perguntas: o defeito existe? É fácil abusar dele?",
            ],
            explain:
              'É a diferença entre risco e defeito. As proteções podem baixar a urgência de sexta à noite para segunda de manhã. Não mudam a resposta para "precisa corrigir?".',
          },
        },
        {
          k: "texto",
          text: 'Falta o caso que mais aparece em aviso de equipamento de rede. A mensagem traz o próprio tamanho: "seguem 40 bytes". E se seguem 3? Em 2014, uma conferência que faltava numa extensão do OpenSSL deixava qualquer um ler até 64 KB da memória do servidor por vez, onde havia senhas e chaves. Ficou conhecida como Heartbleed. O programa respondia com a quantidade que o outro lado tinha pedido.',
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "o-tamanho-declarado",
    runtime: "c",
    title: "O tamanho que o outro declarou",
    level: "desafio",
    prompt:
      "Uma mensagem de rede é uma sequência de campos: um byte com o tamanho e, depois dele, essa quantidade de letras. Conserte `ler_campo`, que lê um campo a partir de `*pos`, grava o texto em `saida` com o zero do fim, avança `*pos` para o próximo campo e devolve o tamanho lido. Ela devolve -1, sem mudar `*pos` nem `saida`, quando:\n- a mensagem já acabou, ou `*pos` está além do fim;\n- o tamanho declarado é maior do que os bytes que restam;\n- o campo, com o zero do fim, não cabe nos `cabe` bytes de `saida`.\nCampo de tamanho zero é válido. `tam` é quantos bytes chegaram de verdade.",
    starter: `#include <stdint.h>
#include <stdio.h>
#include <string.h>

int ler_campo(const uint8_t *msg, size_t tam, size_t *pos, char *saida, size_t cabe) {
    size_t n = msg[*pos];
    memcpy(saida, msg + *pos + 1, n);
    saida[n] = '\\0';
    *pos += 1 + n;
    return (int)n;
}

int main(void) {
    const uint8_t msg[] = {3, 'b', 'i', 'a', 5, 'p', 'o', 'r', 't', 'a'};
    size_t pos = 0;
    char campo[8];
    while (pos < sizeof(msg) && ler_campo(msg, sizeof(msg), &pos, campo, sizeof(campo)) >= 0)
        puts(campo);
    return 0;
}
`,
    solution: `#include <stdint.h>
#include <stdio.h>
#include <string.h>

int ler_campo(const uint8_t *msg, size_t tam, size_t *pos, char *saida, size_t cabe) {
    if (*pos >= tam)
        return -1;
    size_t n = msg[*pos];
    size_t restam = tam - *pos - 1;
    if (n > restam)
        return -1;
    if (n >= cabe)
        return -1;
    memcpy(saida, msg + *pos + 1, n);
    saida[n] = '\\0';
    *pos += 1 + n;
    return (int)n;
}

int main(void) {
    const uint8_t msg[] = {3, 'b', 'i', 'a', 5, 'p', 'o', 'r', 't', 'a'};
    size_t pos = 0;
    char campo[8];
    while (pos < sizeof(msg) && ler_campo(msg, sizeof(msg), &pos, campo, sizeof(campo)) >= 0)
        puts(campo);
    return 0;
}
`,
    tests: [
      {
        name: "lê dois campos seguidos e avança",
        expr: "({ const uint8_t m[] = {3, 'b', 'i', 'a', 2, 'o', 'i'}; size_t p = 0; char s[8]; int a = ler_campo(m, 7, &p, s, 8); int b = ler_campo(m, 7, &p, s, 8); a * 1000 + b * 100 + (int)p * 10 + (strcmp(s, \"oi\") == 0); })",
        expect: "3271",
      },
      {
        name: "tamanho declarado maior do que o que chegou",
        hint: "Quantos bytes restam depois do byte do tamanho? É `tam - *pos - 1`.",
        expr: "({ const uint8_t m[] = {40, 'b', 'i', 'a'}; size_t p = 0; char s[64]; ler_campo(m, 4, &p, s, 64); })",
        expect: "-1",
      },
      {
        name: "um byte a menos já é recusado",
        hint: "Na conta do que resta, o próprio byte do tamanho não entra.",
        expr: "({ const uint8_t m[] = {3, 'b', 'i'}; size_t p = 0; char s[8]; ler_campo(m, 3, &p, s, 8); })",
        expect: "-1",
      },
      {
        name: "campo de 200 letras",
        hint: "Um `char` com sinal vai até 127, e o byte 200 vira -56. O tamanho fica em `uint8_t` ou `size_t` do começo ao fim.",
        expr: "({ uint8_t m[201]; memset(m, 'a', sizeof m); m[0] = 200; size_t p = 0; char s[256]; int a = ler_campo(m, sizeof m, &p, s, sizeof s); a * 1000 + (int)strlen(s) + ((int)p == 201); })",
        expect: "200201",
      },
      {
        name: "campo que não cabe em `saida`, contando o zero",
        hint: "Três letras precisam de quatro bytes.",
        expr: "({ const uint8_t m[] = {3, 'b', 'i', 'a'}; size_t p = 0; char s[4]; int a = ler_campo(m, 4, &p, s, 3); int b = ler_campo(m, 4, &p, s, 4); a * 10 + b; })",
        expect: "-7",
      },
      {
        name: "nenhuma das três recusas muda `*pos` nem `saida`",
        hint: "Todas as conferências vêm antes da primeira escrita, inclusive a que esvazia `saida`.",
        expr: "({ const uint8_t m[] = {1, 'x', 9, 'b', 'i'}; char s[16] = \"antes\"; size_t p = 2, q = 5, z = 0; int r = ler_campo(m, 5, &p, s, 16) + ler_campo(m, 5, &q, s, 16) + ler_campo(m, 5, &z, s, 1); r == -3 && p == 2 && q == 5 && z == 0 && strcmp(s, \"antes\") == 0; })",
        expect: "1",
      },
      {
        name: "mensagem que acabou, ou posição além do fim",
        hint: "Compare `*pos` com `tam` antes de ler `msg[*pos]`. Com `size_t`, `tam - *pos - 1` negativo vira um número enorme.",
        expr: "({ const uint8_t m[] = {1, 'x'}; char s[8]; size_t p = 2; int a = ler_campo(m, 2, &p, s, 8); p = 7; int b = ler_campo(m, 2, &p, s, 8); p = 0; int c = ler_campo(m, 0, &p, s, 8); a + b + c; })",
        expect: "-3",
      },
      {
        name: "campo vazio é válido, se houver lugar para o zero",
        hint: "Tamanho zero grava só o zero do fim. Com `cabe` igual a 0, nem isso cabe.",
        expr: "({ const uint8_t m[] = {0, 1, 'x'}; char s[4] = \"zzz\"; size_t p = 0; int a = ler_campo(m, 3, &p, s, 4); int ok = a == 0 && p == 1 && s[0] == 0; p = 0; int b = ler_campo(m, 3, &p, s, 0); ok * 10 + b; })",
        expect: "9",
      },
    ],
    hints: [
      "Três `if`, nesta ordem, antes de qualquer escrita: acabou? chegou tudo? cabe?",
      "Guarde `size_t restam = tam - *pos - 1;` depois de garantir que `*pos < tam`.",
      "`n > restam` recusa o que não chegou. `n >= cabe` recusa o que não cabe com o zero.",
    ],
    explain:
      "A função continua recebendo o tamanho que o outro lado declarou, e agora ele é só uma alegação, conferida contra dois números que você conhece: quanto chegou e quanto cabe. Na sua máquina, compile isto com `-g -fsanitize=address,undefined` e jogue mensagens aleatórias por alguns minutos. É o começo do fuzzing, que é como boa parte desses defeitos é encontrada.",
  },
  recap: [
    "Escrever fora do limite altera o vizinho, e quem digita escolhe com que valor.",
    "Na pilha, o endereço de retorno fica perto das variáveis locais. Por isso um estouro pode desviar o programa.",
    "O tamanho não viaja com o ponteiro: passe os dois e recuse o que não cabe.",
    "Cada bloco do heap tem um dono. Copie, libere, troque, nessa ordem.",
    "Confira a conta antes de multiplicar, com uma divisão, e nunca use texto de fora como formato.",
    "Sanitizador acha cedo, proteção atrasa o ataque, e só a correção remove o defeito.",
  ],
};
