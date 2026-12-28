import type { Lesson } from "@/domain/lesson";

// Conferido em: docs.kernel.org (EEVDF, a partir do 6.6, PREEMPT_RT e sched-stats); documentação do
// Python 3 (GIL e versão sem GIL); POSIX (pthread_cond_wait); páginas de manual fsync, open, sched e signal-safety; relatos de
// Glenn Reeves (JPL) e de Mike Jones sobre a Mars Pathfinder. A corrida, o relatório do ThreadSanitizer,
// as trocas de contexto e o coletor do desafio foram compilados e rodados.
export const lesson: Lesson = {
  topicId: "sistemas-operacionais-e-concorrencia",
  opening:
    "Um Raspberry Pi lê um sensor I2C a cada 10 ms e grava no cartão. Na bancada, sozinho, não perde uma leitura. Em campo, quando alguém abre o navegador nele, aparecem buracos: 40 ms aqui, 90 ali. O programa não mudou uma linha. Quem roubou o tempo dele?",
  goal: "No fim você segue uma leitura do programa até o hardware, simula a divisão da CPU, quebra e conserta um contador compartilhado, acha a ordem de travas que congela um programa, traduz um endereço virtual, calcula o buffer que aguenta o pior atraso e revisa um coletor de duas threads.",
  chapters: [
    {
      id: "o-programa-nao-toca-no-hardware",
      title: "O programa não toca no hardware",
      covers: [
        "sistemas-operacionais-e-concorrencia--kernel-e-chamadas-de-sistema",
        "sistemas-operacionais-e-concorrencia--processos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Num microcontrolador, o seu código escreve no registrador e pronto. No Linux, não pode. A CPU tem dois modos: no de usuário, onde os programas rodam, mexer no hardware é proibido. No de kernel, tudo é permitido. Para ler a porta serial, o programa pede. O pedido se chama chamada de sistema: `open`, `read`, `write`. O `strace` mostra cada uma, e com `-T`, quanto tempo levou.",
        },
        {
          k: "texto",
          text: "Um programa em execução é um processo. Ele tem um número, uma memória só dele e um estado. Executando: está na CPU. Pronto: poderia estar, mas é a vez de outro. Bloqueado: espera alguma coisa, como um byte, e não gasta CPU nenhuma. O `fork` cria uma cópia do processo, o `exec` troca o programa dentro dela, e o `wait` espera a cópia acabar. É assim que o terminal roda cada comando seu.",
        },
        {
          k: "texto",
          text: "Um processo também recebe avisos, os sinais. `Ctrl+C` manda `SIGINT`, e o `systemctl stop` manda `SIGTERM`. O programa pode tratar os dois, e deve: um coletor que morre no meio de uma gravação deixa uma linha pela metade. Mas o sinal chega em qualquer ponto do código, até no meio de um `printf`. Por isso, na função que o trata, só marque uma variável, do tipo `volatile sig_atomic_t`, e deixe o laço principal fechar o arquivo e sair. O `SIGKILL` não avisa: o kernel apaga o processo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-caminho-de-uma-leitura",
            title: "O caminho de uma leitura",
            level: "aquecimento",
            prompt:
              "O coletor pede um byte à porta serial, e ainda não chegou nenhum. Ponha em ordem o que acontece até ele receber.",
            items: [
              "O coletor chama `read`",
              "A CPU passa para o modo de kernel",
              "Não há byte: o kernel marca o coletor como bloqueado",
              "Outro processo usa a CPU",
              "O byte chega, e o hardware interrompe a CPU",
              "O kernel guarda o byte e marca o coletor como pronto",
              "Chega a vez dele, e o `read` devolve o byte",
            ],
            hints: [
              "O coletor não fica perguntando. Quem avisa que o byte chegou?",
              "Pronto ainda não é executando. Falta a vez dele.",
            ],
            explain:
              "Repare no último passo: entre ficar pronto e rodar existe uma espera, e ela não depende do seu programa. É o primeiro suspeito da abertura. Ninguém promete quanto ela dura.",
          },
        },
      ],
    },
    {
      id: "uma-fatia-para-cada-um",
      title: "Uma fatia para cada um",
      covers: ["sistemas-operacionais-e-concorrencia--escalonamento"],
      blocks: [
        {
          k: "texto",
          text: "Há mais programas do que núcleos. O escalonador decide quem roda e por quanto tempo. Quando a fatia acaba, ele interrompe o programa no meio, guarda os registradores e põe outro no lugar. Isso é preempção, e a troca se chama troca de contexto. O esquema mais simples é o rodízio, ou round-robin: cada um usa uma fatia e volta para o fim da fila.",
        },
        {
          k: "texto",
          text: "O escalonador comum do Linux se chama EEVDF e tomou o lugar do CFS a partir do kernel 6.6. Ele anota quem recebeu menos tempo do que devia e atende esse primeiro. Um coletor que quase só dorme costuma ser atendido em poucos milissegundos. Costuma, mas não há garantia. O `nice` só muda o tamanho da parte de cada um: um programa com `nice 19` recebe pouco, e ainda recebe. Para ter prioridade de verdade existem as classes `SCHED_FIFO` e `SCHED_RR`, que passam na frente de todos os comuns: `sudo chrt -f 50 ./coletor`. Cuidado, porque um laço sem fim ali, na configuração padrão, toma até 95% do núcleo, e o seu terminal mal responde.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-rodizio-da-cpu",
            title: "O rodízio da CPU",
            level: "pratica",
            prompt:
              "`rodizio(tarefas, fatia)` recebe uma lista de pares `(nome, ms)`, todos prontos no instante 0, e devolve os pares `(nome, fim)` na ordem em que terminam. Quem não acaba na sua fatia volta para o fim da fila. Quem acaba antes devolve o resto da fatia. A versão abaixo deixa cada um rodar até o fim: conserte.",
            starter: `def rodizio(tarefas, fatia):
    fila = list(tarefas)
    agora = 0
    fins = []
    while fila:
        nome, falta = fila.pop(0)
        agora += falta
        fins.append((nome, agora))
    return fins
`,
            solution: `def rodizio(tarefas, fatia):
    fila = list(tarefas)
    agora = 0
    fins = []
    while fila:
        nome, falta = fila.pop(0)
        usa = min(falta, fatia)
        agora += usa
        if falta > usa:
            fila.append((nome, falta - usa))
        else:
            fins.append((nome, agora))
    return fins
`,
            tests: [
              {
                name: "três tarefas, fatia de 2 ms",
                hint: "Anote no papel: a usa 2, b usa 2, c usa 2 e acaba no instante 6.",
                expr: 'rodizio([("a", 3), ("b", 6), ("c", 2)], 2)',
                expect: "[('c', 6), ('a', 7), ('b', 11)]",
              },
              {
                name: "quem acaba no meio devolve o resto",
                expr: 'rodizio([("curta", 1), ("longa", 5)], 4)',
                expect: "[('curta', 1), ('longa', 6)]",
              },
              {
                name: "quem precisa exatamente de uma fatia não volta à fila",
                hint: "Faltando zero, a tarefa acabou.",
                expr: 'rodizio([("a", 4), ("b", 8)], 4)',
                expect: "[('a', 4), ('b', 12)]",
              },
              {
                name: "fatia enorme: um depois do outro",
                expr: 'rodizio([("a", 30), ("b", 5)], 1000)',
                expect: "[('a', 30), ('b', 35)]",
              },
              { name: "nenhuma tarefa", expr: "rodizio([], 2)", expect: "[]" },
            ],
            hints: [
              "Cada volta usa o menor entre o que falta e a fatia: `min(falta, fatia)`.",
              "Se ainda falta, `fila.append((nome, falta - usa))`. Se não, guarde o fim.",
            ],
            explain:
              "Sem rodízio, a tarefa de 2 ms só acabaria no instante 11. Com ele, acaba no 6. Fatia menor atende todo mundo mais cedo e gasta mais com trocas. Fatia maior rende mais e responde pior. Todo escalonador é uma escolha entre as duas coisas.",
          },
        },
      ],
    },
    {
      id: "duas-maos-no-mesmo-papel",
      title: "Duas mãos no mesmo papel",
      covers: [
        "sistemas-operacionais-e-concorrencia--threads",
        "sistemas-operacionais-e-concorrencia--condicoes-de-corrida",
      ],
      blocks: [
        {
          k: "texto",
          text: "Processos não enxergam a memória um do outro. Threads, sim: são várias linhas de execução dentro do mesmo processo, cada uma com a sua pilha, e com as variáveis globais em comum. Por isso são leves e perigosas. Em C, `pthread_create` inicia uma, e `pthread_join` espera ela acabar.",
        },
        {
          k: "terminal",
          title: "Duas threads somam 1 milhão cada, com total++",
          lines: [
            { cmd: "gcc -O0 -pthread corrida.c -o corrida" },
            { cmd: "./corrida" },
            { out: "1690708" },
            { cmd: "./corrida" },
            { out: "1743450" },
          ],
        },
        {
          k: "texto",
          text: "Deveria dar 2.000.000. O `total++` parece um passo e são três: ler, somar, gravar. A troca de contexto pode cair entre eles, e com dois núcleos nem precisa de troca. O resultado depende de quem chega antes. É a condição de corrida, e o trecho que não pode ser dividido se chama seção crítica.",
        },
        {
          k: "tabela",
          caption: "Uma ordem que perde uma soma. O total começa em 0",
          head: ["Passo", "Thread A", "Thread B", "Total na memória"],
          rows: [
            ["1", "lê 0", "parada", "0"],
            ["2", "parada", "lê 0", "0"],
            ["3", "soma: 1", "parada", "0"],
            ["4", "grava 1", "parada", "1"],
            ["5", "parada", "soma: 1", "1"],
            ["6", "parada", "grava 1", "1"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "quebre-o-contador",
            title: "Quebre o contador",
            level: "pratica",
            prompt:
              "Agora você é o escalonador. Cada letra dá um passo à thread A ou à B, e os passos de cada soma são ler, somar e gravar. O total começa em 0.\n- `perde`: cada thread soma uma vez, 6 letras. Ache uma ordem, diferente da tabela, em que o total fica em 1.\n- `pior`: cada thread soma duas vezes, 12 letras. O certo seria 4. Ache uma ordem em que o total fica em 2.",
            setup: `def _roda(ordem, voltas):
    total = 0
    onde = {"A": 0, "B": 0}
    reg = {"A": 0, "B": 0}
    for letra in str(ordem).replace(" ", "").upper():
        if letra not in onde:
            return f"não conheço a thread {letra!r}"
        if onde[letra] == 3 * voltas:
            return f"a thread {letra} já terminou: ela só tem {3 * voltas} passos"
        passo = onde[letra] % 3
        if passo == 0:
            reg[letra] = total
        elif passo == 1:
            reg[letra] += 1
        else:
            total = reg[letra]
        onde[letra] += 1
    for letra, n in onde.items():
        if n < 3 * voltas:
            return f"a thread {letra} parou no passo {n} de {3 * voltas}"
    return total
`,
            starter: `perde = "AAABBB"
pior = "AAABBBAAABBB"
`,
            solution: `perde = "ABBBAA"
pior = "ABABABABABAB"
`,
            tests: [
              {
                name: "`perde` termina com 1",
                hint: "As duas precisam ler antes de qualquer uma gravar.",
                expr: "_roda(perde, 1)",
                expect: "1",
              },
              {
                name: "`perde` não é a ordem da tabela",
                expr: '"".join(perde.split()).upper() != "ABAABB"',
                expect: "True",
              },
              {
                name: "`pior` termina com 2",
                hint: "Repita a perda: as duas leem 0, as duas gravam 1. E depois?",
                expr: "_roda(pior, 2)",
                expect: "2",
              },
            ],
            hints: [
              "Para perder uma soma, basta que uma thread leia um valor que a outra está prestes a trocar.",
              "Uma saída para `pior` é alternar as duas o tempo todo, passo a passo.",
            ],
            explain:
              "De 20 ordens possíveis para uma soma cada, 18 perdem. No computador real, as threads costumam andar em blocos compridos, e a perda aparece só de vez em quando. É o pior tipo de defeito: some quando você olha. `volatile` não resolve, porque os três passos continuam sendo três.",
          },
        },
        {
          k: "texto",
          text: "Não espere a sorte mostrar. Um teste de estresse aumenta a chance: mais threads do que núcleos, milhões de voltas e muitas repetições. Só que ele prova que o defeito existe, e nunca que não existe. Compile com `-fsanitize=thread` e o ThreadSanitizer avisa na primeira vez que dois acessos sem proteção se encontram: `data race`, com a linha de cada um. Em Python, o GIL deixa só uma thread executar código Python por vez. Threads ali servem para esperar porta e rede, e conta pesada pede processos, com `multiprocessing`. O GIL não promete que `total += 1` saia inteiro, e já existe um Python sem ele: use `threading.Lock`.",
        },
      ],
    },
    {
      id: "um-de-cada-vez",
      title: "Um de cada vez",
      covers: ["sistemas-operacionais-e-concorrencia--sincronizacao"],
      blocks: [
        {
          k: "texto",
          text: "O mutex é a chave do banheiro. Quem entra tranca, quem chega espera, e só quem trancou destranca. Dentro da seção crítica, faça o mínimo: copie o dado e saia. Já quando uma thread precisa esperar a outra produzir algo, a ferramenta é a variável de condição.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Esperar um dado sem gastar CPU",
          code: `pthread_mutex_lock(&m);
while (n == 0) {
    pthread_cond_wait(&tem, &m);
}
int v = fila[ini];
ini = (ini + 1) % 16;
n--;
pthread_mutex_unlock(&m);`,
          notes: [
            {
              from: 2,
              text: "`while`, e não `if`: a thread pode acordar sem motivo, ou outra pode ter levado o dado antes.",
            },
            {
              from: 3,
              text: "Solta o mutex, dorme e, ao acordar, tranca de novo antes de seguir.",
            },
            { from: 8, text: "Todo caminho precisa passar por aqui, inclusive o de erro." },
          ],
        },
        {
          k: "texto",
          text: "Há outras três. O semáforo é um contador que uns aumentam e outros esperam: serve para avisar ou para contar vagas. O spinlock espera girando, sem dormir, e só compensa quando a espera é de pouquíssimas instruções. A operação atômica, do `<stdatomic.h>`, pede ao hardware que leia, some e grave sem ninguém no meio. Com `atomic_long`, as duas threads de antes dão 2.000.000 em toda execução.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-ferramenta",
            title: "Qual ferramenta?",
            level: "pratica",
            prompt: "Ligue cada situação à ferramenta que resolve com menos.",
            pairs: [
              { left: "Duas threads mudam três campos do mesmo struct", right: "Mutex" },
              {
                left: "Várias threads só somam 1 num total",
                right: "Operação atômica, como `atomic_fetch_add`",
              },
              {
                left: "A interrupção avisa a tarefa de que chegou um quadro",
                right: "Semáforo binário",
              },
              {
                left: "Há 3 canais de DMA livres, e dez tarefas os pedem",
                right: "Semáforo contador",
              },
              {
                left: "A thread dorme até a fila deixar de estar vazia",
                right: "Variável de condição",
              },
              {
                left: "No kernel, dois núcleos protegem dez instruções, e ninguém pode dormir",
                right: "Spinlock",
              },
            ],
            hints: [
              "Avisar é diferente de proteger. Quem avisa não é quem espera.",
              "Só uma delas espera girando no lugar, gastando CPU de propósito.",
            ],
            explain:
              "O mutex tem dono, e o semáforo não: por isso uma interrupção pode sinalizar um semáforo, e nunca soltar um mutex que outra pessoa trancou. A operação atômica faz ler, somar e gravar num passo só, mas protege uma variável, e não três que precisam mudar juntas.",
          },
        },
      ],
    },
    {
      id: "cada-um-espera-o-outro",
      title: "Cada um espera o outro",
      covers: [
        "sistemas-operacionais-e-concorrencia--deadlock",
        "sistemas-operacionais-e-concorrencia--inversao-de-prioridade",
      ],
      blocks: [
        {
          k: "texto",
          text: "A thread A tranca a porta serial e pede o arquivo. A thread B trancou o arquivo e pede a porta. Ninguém solta, ninguém anda, e nenhuma mensagem aparece. Isso é deadlock. Ele precisa de quatro coisas ao mesmo tempo: o recurso é de um só, quem tem um pede outro, ninguém toma à força, e os pedidos fecham um círculo.",
        },
        {
          k: "texto",
          text: "Quebre uma das quatro e ele não acontece. A mais fácil é a última: combine uma ordem para as travas, igual para todo o programa. Outra é desistir depois de um prazo, soltar o que tem e tentar de novo. Mas se as duas desistem e voltam sempre juntas, ninguém anda também: é o livelock. E há um terceiro jeito de parar, a inanição. A trava é solta e retomada tantas vezes pelos outros que uma thread nunca consegue a sua vez. O programa parece vivo, e só aquela parte está muda.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-circulo-das-travas",
            title: "O círculo das travas",
            level: "desafio",
            prompt:
              "Cada thread é uma lista com as travas na ordem em que ela pega, segurando as anteriores. Escreva `pode_travar(threads)`, que devolve `True` se os pedidos podem fechar um círculo e `False` se não podem. Lembre que o círculo pode ter três threads ou mais. A versão abaixo só compara duas a duas.",
            starter: `def pode_travar(threads):
    pares = set()
    for travas in threads:
        for i in range(len(travas)):
            for j in range(i + 1, len(travas)):
                # segurando travas[i], pede travas[j]
                pares.add((travas[i], travas[j]))
    for tem, pede in pares:
        if (pede, tem) in pares:
            return True
    return False
`,
            solution: `def pode_travar(threads):
    pares = set()
    for travas in threads:
        for i in range(len(travas)):
            for j in range(i + 1, len(travas)):
                # segurando travas[i], pede travas[j]
                pares.add((travas[i], travas[j]))
    while pares:
        pedidas = {pede for tem, pede in pares}
        restam = {(tem, pede) for tem, pede in pares if tem in pedidas}
        if restam == pares:
            return True
        pares = restam
    return False
`,
            tests: [
              {
                name: "ordem invertida entre duas threads",
                expr: 'pode_travar([["porta", "arquivo"], ["arquivo", "porta"]])',
                expect: "True",
              },
              {
                name: "mesma ordem nas duas: seguro",
                expr: 'pode_travar([["porta", "arquivo"], ["porta", "arquivo"]])',
                expect: "False",
              },
              {
                name: "círculo de três threads",
                hint: "A espera B, B espera C, e C espera A. Nenhum par está invertido.",
                expr: 'pode_travar([["i2c", "log"], ["log", "rede"], ["rede", "i2c"]])',
                expect: "True",
              },
              {
                name: "círculo de quatro threads",
                hint: "O círculo pode ter qualquer tamanho. Siga as setas até o fim, e não só dois ou três passos.",
                expr: 'pode_travar([["i2c", "log"], ["log", "rede"], ["rede", "disco"], ["disco", "i2c"]])',
                expect: "True",
              },
              {
                name: "três threads em corrente, sem fechar",
                expr: 'pode_travar([["i2c", "log"], ["log", "rede"], ["i2c", "rede"]])',
                expect: "False",
              },
              {
                name: "círculo escondido atrás de quem não tem culpa",
                hint: "Há uma thread que não faz parte do círculo. Ela não pode mudar a resposta.",
                expr: 'pode_travar([["tela", "i2c"], ["i2c", "log"], ["log", "rede"], ["rede", "i2c", "disco"]])',
                expect: "True",
              },
              {
                name: "uma trava por thread, ou nenhuma",
                expr: 'pode_travar([["porta"], ["porta"], ["arquivo"], []])',
                expect: "False",
              },
            ],
            hints: [
              "Pense em setas: de cada trava que se tem para cada trava que se pede. A pergunta é se dá para andar nas setas e voltar ao começo.",
              "Uma trava que ninguém pede enquanto segura outra não pode estar no círculo. Tire as setas que saem dela e olhe de novo.",
              "Repita até não haver o que tirar. Se sobraram setas, há um círculo. Se não sobrou nenhuma, é seguro.",
            ],
            explain:
              "O kernel do Linux tem um vigia que faz exatamente isso, o `lockdep`: anota as ordens que já viu e reclama da que pode fechar um círculo, antes de travar. O seu teste também não precisa esperar o congelamento. Basta conferir as ordens.",
          },
        },
        {
          k: "texto",
          text: "Existe um atraso mais sutil. Uma tarefa urgente espera um mutex que uma tarefa sem pressa segura. Isso é normal e curto. Só que uma terceira, de prioridade média, entra e tira a CPU da sem pressa. Agora a urgente espera a média, sem ter nada a ver com ela. É a inversão de prioridade.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Aconteceu em Marte",
          text: "Em 1997, a sonda Mars Pathfinder reiniciava sozinha na superfície. A tarefa que distribuía os dados esperava um semáforo na mão da tarefa de meteorologia, e tarefas médias passavam na frente. A equipe repetiu a falha no laboratório e ligou à distância a herança de prioridade: quem segura a trava herda a pressa de quem espera.",
        },
      ],
    },
    {
      id: "o-endereco-que-nao-existe",
      title: "O endereço que não existe",
      covers: ["sistemas-operacionais-e-concorrencia--memoria-virtual-e-mmu"],
      blocks: [
        {
          k: "texto",
          text: "Dois processos podem usar o endereço `0x3A2C` ao mesmo tempo sem se atrapalhar, porque ele é virtual. A memória é dividida em páginas de 4 KiB. Uma tabela por processo diz em que quadro da RAM está cada página, e a MMU, um pedaço da CPU, traduz a cada acesso. As traduções recentes ficam numa memória pequena e rápida, a TLB.",
        },
        {
          k: "texto",
          text: "Se a página não está na RAM, a CPU para e chama o kernel: é a falta de página, ou page fault. Quase sempre é normal, como na primeira vez que se usa um trecho. O `fork` se aproveita disso: a cópia divide as páginas com o original, e cada uma só é duplicada quando alguém escreve nela. Se a página tinha ido para o disco, o swap, a espera é longa. E se o endereço não é seu, o processo morre com `Segmentation fault`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "traduza-o-endereco",
            title: "Traduza o endereço",
            level: "pratica",
            prompt:
              "Página de 4 KiB são `0x1000` bytes: os três últimos algarismos do endereço são a posição dentro da página, e não mudam. O que vem antes é o número da página. Use a tabela do processo e complete.",
            lang: "texto",
            template: `Pagina   Quadro na RAM
0x0      0x2A
0x1      0x07
0x2      (no disco)
0x3      0x12

Endereco virtual 0x3A2C: pagina 0x3, posicao 0xA2C
Endereco fisico: {{1}}

Endereco virtual 0x1004
Endereco fisico: {{2}}

Endereco virtual cujo acesso causa falta de pagina
(0x0FFF, 0x1FFF ou 0x2FFF): {{3}}`,
            blanks: [
              {
                accept: ["0x12A2C", "12A2C", "0x012A2C", "0x00012A2C", "00012A2C"],
                ignoreCase: true,
              },
              {
                accept: ["0x7004", "0x07004", "7004", "07004", "0x00007004", "00007004"],
                ignoreCase: true,
              },
              {
                accept: ["0x2FFF", "2FFF", "0x02FFF", "02FFF", "0x00002FFF", "00002FFF"],
                ignoreCase: true,
              },
            ],
            hints: [
              "Troque só o número da página pelo do quadro e mantenha os três últimos.",
              "`0x0FFF` está na página 0, e `0x1FFF`, na 1.",
            ],
            explain:
              "É só trocar o começo, e por isso o hardware faz isso a cada acesso sem você sentir. Um microcontrolador comum não tem MMU: o endereço do ponteiro é o do fio, e um ponteiro errado estraga a variável do vizinho. Alguns têm uma MPU, que não traduz, mas proíbe regiões.",
          },
        },
      ],
    },
    {
      id: "prazo-e-prazo",
      title: "Prazo é prazo",
      covers: [
        "sistemas-operacionais-e-concorrencia--e-s-e-arquivos",
        "sistemas-operacionais-e-concorrencia--tempo-real",
      ],
      blocks: [
        {
          k: "texto",
          text: "Todo arquivo aberto é um número, o descritor, e a porta serial também. Um `read` comum bloqueia. Aberto com `O_NONBLOCK`, ele volta na hora com o erro `EAGAIN` se não há nada, e perguntar assim sem parar gasta a CPU inteira. Para vigiar várias entradas com uma thread só, o `poll` e o `epoll` dormem até alguma ter novidade. Na escrita há outra surpresa: o `write` volta logo, porque o dado foi para a memória do kernel. Só depois de um `fsync` você sabe que ele está no cartão. E o `fsync` pode parar o seu programa por mais tempo do que os 10 ms entre duas leituras.",
        },
        {
          k: "texto",
          text: "Tempo real não quer dizer rápido. Quer dizer que o prazo é cumprido sempre. No airbag, um atraso é uma falha: hard real-time. No vídeo, é um quadro perdido: soft. O que interessa é o pior caso, e a variação em torno do esperado se chama jitter. O Linux comum é ótimo na média e não promete o pior caso. A opção `PREEMPT_RT` do kernel encurta muito esse pior caso, porque quase tudo ali dentro passa a poder ser interrompido. Ainda assim, quem garante o prazo é a medida no seu aparelho, com carga, por horas.",
        },
        {
          k: "texto",
          text: "Volte à abertura. São três suspeitos: a CPU disputada, a gravação no cartão e a memória que foi para o disco. O kernel anota, em `/proc/PID/schedstat`, três números de cada processo: o tempo rodando, o tempo pronto e sem CPU, na fila, e quantas fatias recebeu. Os tempos estão em nanossegundos. O segundo é o que interessa. Este coletor dorme 10 ms entre as leituras, consulta o próprio `schedstat` a cada volta e avisa quando a volta passa de 20 ms. No fim, mostra os totais. O `taskset -c 3` prende o coletor no núcleo em que os programas pesados já rodam. Solto, ele iria para um núcleo livre.",
        },
        {
          k: "terminal",
          title:
            "Oito segundos com oito programas pesados no mesmo núcleo, e oito sem eles, gravando",
          lines: [
            { cmd: "taskset -c 3 nice -n 10 ./coletor | tail -n 5" },
            {
              out: "buraco de 29.6 ms, 19.5 ms na fila da CPU\ndepois schedstat: 43244177 1123645554 693\n   voluntary_ctxt_switches:\t686\n   nonvoluntary_ctxt_switches:\t6\n686 leituras, maior buraco 29.6 ms, acima de 20 ms: 1",
            },
            { cmd: "./coletor grava noite.csv | tail -n 5" },
            {
              out: "buraco de 53.0 ms, 6.9 ms na fila da CPU\ndepois schedstat: 220670726 119080778 2456\n   voluntary_ctxt_switches:\t2404\n   nonvoluntary_ctxt_switches:\t51\n751 leituras, maior buraco 58.4 ms, acima de 20 ms: 8",
            },
          ],
        },
        {
          k: "texto",
          text: "Tire os 10 ms do sono de cada buraco. No primeiro, sobram 19,6 ms, e 19,5 foram na fila: faltou CPU. No segundo, sobram 43, e só 6,9 na fila. O resto foi da gravação: copiar 60 MB e esperar o disco no `fsync`. O total confirma: 1,12 s na fila contra 0,12. Se o segundo número do `schedstat` cresce junto com os buracos, faltou CPU. Se não cresce, o programa esperava outra coisa, como a gravação ou uma página que foi para o disco.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Poucas trocas involuntárias não inocentam a CPU",
          text: "As linhas `ctxt` vêm de `/proc/PID/status` e contam trocas de contexto. Cuidado ao ler. Na primeira rodada, em que faltou CPU, foram só 6 involuntárias. Na segunda, 51. Quem dorme sai da CPU por conta própria, e isso conta como voluntária. Quando acorda, espera a vez na fila, e essa espera não aparece em nenhuma das duas contas.",
        },
        {
          k: "texto",
          text: "Se faltou CPU, mude a prioridade ou o que mais roda ali. Se foi a gravação, separe quem lê de quem grava, com uma fila no meio. E o que nunca pode falhar fica com o microcontrolador, que lê no tempo certo e guarda até o Pi pedir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-buffer-que-aguenta",
            title: "O buffer que aguenta",
            level: "pratica",
            prompt:
              "Você passou a leitura para um microcontrolador: uma leitura de 8 bytes a cada 10 ms, guardada num buffer. O pior atraso que mediu no Pi foi de 95 ms sem ler nada. Quantos bytes o buffer precisa ter para não perder leitura nem nesse caso?",
            answer: 80,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "Quantas leituras inteiras podem chegar em 95 ms, se a primeira chega logo no começo?",
              "Em 0, 10, 20… até 90 ms. Conte quantas são.",
            ],
            explain:
              "São 10 leituras, 80 bytes. Fazer 95 ÷ 10 × 8 dá 76, que nem é um número inteiro de leituras. No projeto, ponha folga: 95 foi o pior que você viu, e não o pior que existe. E conte as perdidas, para saber se um dia passou disso.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "a-revisao-do-coletor",
    title: "A revisão do coletor",
    level: "desafio",
    prompt:
      "Este é o coletor do Pi com duas threads e uma fila de 16 posições. Ele compila, passa no teste rápido e tem quatro defeitos. Um deles explica os buracos da abertura. Marque a linha de cada um:\n- um acesso à fila sem proteção;\n- uma espera que confia em acordar uma vez só;\n- um caminho que nunca destranca;\n- um trabalho demorado feito com a trava na mão.",
    lang: "c",
    code: `void *le_sensor(void *arg) {
    for (;;) {
        int v = le_i2c();
        if (n == 16) {
            perdidas++;
            continue;
        }
        pthread_mutex_lock(&m);
        fila[(ini + n) % 16] = v;
        n++;
        pthread_cond_signal(&tem);
        pthread_mutex_unlock(&m);
    }
}

void *grava(void *arg) {
    for (;;) {
        pthread_mutex_lock(&m);
        if (n == 0)
            pthread_cond_wait(&tem, &m);
        int v = fila[ini];
        ini = (ini + 1) % 16;
        n--;
        if (v == ERRO)
            continue;
        grava_no_cartao(v);
        pthread_mutex_unlock(&m);
    }
}`,
    lines: [4, 19, 25, 26],
    hints: [
      "Percorra cada variável compartilhada, `n`, `ini` e `fila`, e pergunte se a trava está fechada em cada uso.",
      "O `continue` da segunda função volta ao começo do laço. Em que estado fica o mutex?",
      "Enquanto o cartão grava, por 90 ms, o que acontece com quem quer guardar uma leitura?",
    ],
    explain:
      "Compilado com o ThreadSanitizer, ele acusa a linha 4 logo na primeira rodada. Na primeira leitura com `ERRO`, congela por causa da 25. E a 26 é o buraco de 90 ms: a thread que lê fica na porta do mutex enquanto o cartão trabalha. O conserto é copiar o valor, destrancar e só então gravar. Refaça com `while`, rode de novo com `-fsanitize=thread` e espere o silêncio.",
  },
  recap: [
    "O programa pede, o kernel faz. Entre estar pronto e rodar há uma espera que ninguém promete.",
    "Ler, somar e gravar são três passos. O que duas threads mudam precisa de mutex ou de operação atômica.",
    "`volatile` não protege. ThreadSanitizer acha a corrida sem depender de sorte.",
    "Travas sempre na mesma ordem: sem círculo, não há deadlock.",
    "Espere condição com `while`, destranque em todo caminho e não faça nada demorado com a trava na mão.",
    "Tempo real é pior caso. No Linux, separe quem lê de quem grava, e deixe o prazo duro com o microcontrolador.",
  ],
};
