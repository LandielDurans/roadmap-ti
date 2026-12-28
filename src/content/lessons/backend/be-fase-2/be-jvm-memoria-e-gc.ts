import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "be-jvm-memoria-e-gc",
  opening:
    "O contêiner tem limite de 512 MB. Todo dia, no meio da tarde, a aplicação cai. O log termina no meio de uma requisição comum: nenhuma exceção, nenhum aviso, só o código de saída 137. Alguém dobra a memória, e ela passa a cair à noite. Quem matou o processo, se a JVM não reclamou de nada?",
  goal: "No fim você monta o orçamento de memória de um contêiner, conta a vida de um objeto até a coleta, escolhe o coletor pelo objetivo, lê um log de coleta e aponta o sinal de vazamento, põe limite num cache que crescia para sempre, desconfia de medição a frio, escolhe a ferramenta pelo sintoma e corrige uma configuração que termina em 137.",
  chapters: [
    {
      id: "a-memoria-alem-do-heap",
      title: "A memória além do heap",
      covers: ["be-jvm-memoria-e-gc--areas-de-memoria"],
      blocks: [
        {
          k: "texto",
          text: "Tudo o que você cria com `new` mora no heap, e é dele que fala o `-Xmx`. Só que o processo ocupa mais que isso. As classes carregadas ficam no metaspace. O código compilado tem a área dele. Cada thread reserva uma pilha: por padrão, 1 MB no Linux x64 e 2 MB em ARM. O coletor de lixo guarda as próprias anotações. O limite do contêiner vale para a soma.",
        },
        {
          k: "diagrama",
          caption: "O que o sistema operacional enxerga como a memória do processo",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Heap", text: "os seus objetos; limitado por `-Xmx`", accent: true },
              { label: "Metaspace", text: "as classes carregadas" },
              { label: "Código compilado", text: "o que o JIT traduziu para o processador" },
              { label: "Pilhas", text: "uma por thread, com as chamadas em andamento" },
              { label: "Coletor e memória nativa", text: "anotações do GC, buffers de rede" },
            ],
          },
        },
        {
          k: "terminal",
          title: "Um programa pequeno com `-Xmx128m` e `-XX:NativeMemoryTracking=summary`",
          lines: [
            { cmd: 'jcmd <pid> VM.native_memory summary | grep -E "Total|Heap|GC |Code"' },
            {
              out: "Total: reserved=1586291KB, committed=209315KB\n-                 Java Heap (reserved=131072KB, committed=131072KB)\n-                      Code (reserved=247744KB, committed=7604KB)\n-                        GC (reserved=52356KB, committed=52356KB)",
            },
          ],
        },
        {
          k: "texto",
          text: "Leia a coluna `committed`, que é o que a JVM pediu de verdade ao sistema: 128 MB de heap e 204 MB no total. Num serviço real, com milhares de classes e dezenas de threads, a parte de fora passa fácil de 200 MB. Meça a sua, em vez de adivinhar.",
        },
        {
          k: "texto",
          text: "Cada área também quebra do seu jeito, e a mensagem diz qual foi. Recursão sem fim enche a pilha de uma thread e lança `StackOverflowError`, com o heap vazio. `OutOfMemoryError: Java heap space` é o heap, e `OutOfMemoryError: Metaspace` são classes demais. Leia o que vem depois dos dois-pontos antes de aumentar o `-Xmx`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-orcamento-do-conteiner",
            title: "O orçamento do contêiner",
            level: "aquecimento",
            prompt:
              "Um serviço vai rodar com limite de 1.024 MB. Você mediu, com ele em uso:\nmetaspace: 130 MB\ncódigo compilado: 60 MB\ncoletor: 50 MB\n120 threads, contadas a 1 MB cada\n\nVocê quer deixar 100 MB de folga. Quantos MB pode dar ao heap?",
            answer: 564,
            tolerance: 0,
            unit: "MB",
            hints: [
              "Some tudo o que não é heap, incluindo as pilhas e a folga.",
              "O limite do contêiner cobre a soma. O heap fica com o que resta.",
            ],
            explain:
              "Fora do heap são 360 MB, mais 100 de folga, e sobram 564. Quem põe `-Xmx1024m` num contêiner de 1.024 MB está contando com 360 MB que não existem. Contar a pilha inteira de cada thread é o pior caso: a maioria usa bem menos.",
          },
        },
      ],
    },
    {
      id: "a-maioria-morre-cedo",
      title: "A maioria morre cedo",
      covers: ["be-jvm-memoria-e-gc--alocacao-e-geracoes"],
      blocks: [
        {
          k: "texto",
          text: "Um objeto vira lixo quando nada mais chega até ele, partindo das variáveis em uso e dos campos `static`. Você não o apaga: o coletor de lixo descobre quem ainda é alcançável e recupera o resto. O trabalho dele, então, depende de quantos objetos estão vivos, e não de quantos morreram.",
        },
        {
          k: "texto",
          text: "Daí vem a ideia das gerações. Numa requisição, quase tudo o que nasce morre quando a resposta sai. Por isso o objeto novo vai para uma região jovem, que enche rápido e é limpa muitas vezes, a baixo custo: poucos sobrevivem, e só eles são copiados. Quem escapa de várias coletas é promovido para a região velha, onde a limpeza é mais rara e mais cara.",
        },
        {
          k: "texto",
          text: "Na prática, isso muda duas coisas no seu código. Criar objeto pequeno e largar em seguida é barato: não vale reaproveitar um `record` para poupar o coletor. O que pesa é segurar muito, por tempo médio. Carregar 50 mil pedidos numa lista para montar um relatório mantém todos vivos durante várias coletas; processar um por vez deixa cada um morrer jovem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "a-vida-de-um-objeto",
            title: "A vida de um objeto teimoso",
            level: "aquecimento",
            prompt:
              "Um objeto vai para um cache e fica lá por horas. Ponha em ordem o que acontece com ele no G1.",
            items: [
              "O `new` reserva espaço na região jovem",
              "A região jovem enche, e a JVM pausa a aplicação para coletar",
              "Como o cache ainda o alcança, ele é copiado para uma área de sobreviventes",
              "Depois de escapar de mais algumas coletas, é promovido à região velha",
              "O cache o remove, e ele vira lixo na região velha",
              "Uma coleta que inclui regiões velhas recupera o espaço",
            ],
            hints: [
              "Ele nasce entre os jovens e envelhece a cada coleta que atravessa.",
              "Ninguém recupera o espaço enquanto alguém ainda alcança o objeto.",
            ],
            explain:
              "O pior caso é o objeto de vida média: vive o bastante para ser promovido e morre logo depois. Ele enche a região velha de lixo e força as coletas caras. Guardar a resposta inteira em memória por alguns segundos, em cada requisição, faz exatamente isso.",
          },
        },
      ],
    },
    {
      id: "escolha-pelo-objetivo",
      title: "Escolha pelo objetivo",
      covers: ["be-jvm-memoria-e-gc--coletores"],
      blocks: [
        {
          k: "texto",
          text: "Coletar tem três custos que brigam entre si: o tempo em que a aplicação fica parada, o processador gasto com a coleta e a memória extra. Cada coletor escolhe um lado. Comece pelo padrão e troque só com uma medição que mostre o problema.",
        },
        {
          k: "tabela",
          caption: "Quatro coletores do HotSpot, a JVM que você usa",
          head: ["Coletor", "Bom para", "O preço"],
          rows: [
            ["G1, `-XX:+UseG1GC`", "Equilíbrio, o caso comum", "Pausas curtas, com meta de 200 ms"],
            [
              "ZGC, `-XX:+UseZGC`",
              "Pausas abaixo de 1 ms, com heap de centenas de MB a terabytes",
              "Parte da vazão",
            ],
            [
              "Parallel, `-XX:+UseParallelGC`",
              "Terminar mais trabalho por hora, como num lote noturno",
              "Pausas longas",
            ],
            [
              "Serial, `-XX:+UseSerialGC`",
              "Um processador só, heap pequeno",
              "Uma thread faz tudo, com a aplicação parada",
            ],
          ],
        },
        {
          k: "texto",
          text: "Cuidado com o padrão que muda sozinho. Até o Java 26, a JVM escolhe o G1 se enxergar pelo menos dois processadores e 1.792 MB de memória. Abaixo disso, fica com o Serial, sem avisar. O seu computador roda um coletor, e o contêiner pequeno roda outro. Pergunte a ela:",
        },
        {
          k: "terminal",
          title: "JDK 21, com tudo e com um processador só",
          lines: [
            { cmd: "java -Xlog:gc -version" },
            { out: "[0.006s][info][gc] Using G1" },
            { cmd: "java -XX:ActiveProcessorCount=1 -Xlog:gc -version" },
            { out: "[0.005s][info][gc] Using Serial" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-coletor-que-ninguem-escolheu",
            title: "O coletor que ninguém escolheu",
            level: "pratica",
            prompt:
              "Um serviço roda em contêiner com 1 processador e 768 MB, no Java 21, sem nenhuma opção de coletor. O time atualiza a imagem para o Java 27 e não muda mais nada. O que acontece com o coletor?",
            options: [
              {
                text: "Era o Serial e passa a ser o G1, porque a regra do tamanho da máquina deixou de existir.",
                correct: true,
                feedback:
                  "No 21, a máquina está abaixo dos dois limites. A partir do 27, o G1 é o padrão em qualquer ambiente.",
              },
              {
                text: "Era o G1 e continua sendo, porque ele é o padrão do Java desde antes da versão 21.",
                correct: false,
                feedback:
                  "É o padrão em máquina com dois processadores e 1.792 MB ou mais. Este contêiner não chega lá.",
              },
              {
                text: "Era o Serial e continua sendo, porque o contêiner segue com um processador só.",
                correct: false,
                feedback:
                  "Seria assim até o Java 26. A partir do 27, o tamanho não entra mais na escolha.",
              },
              {
                text: "Era o G1 e passa a ser o ZGC, porque as versões novas preferem pausas menores.",
                correct: false,
                feedback: "O ZGC nunca foi o padrão. Quem o quer precisa pedir com `-XX:+UseZGC`.",
              },
            ],
            hints: [
              "Compare o contêiner com os dois números do texto. Ele passa dos dois?",
              "A regra do texto tem um prazo: até qual versão ela vale?",
            ],
            explain:
              "Uma atualização que parecia neutra troca o coletor, o consumo de memória e as pausas. Escreva a escolha no comando de partida, `-XX:+UseSerialGC` ou `-XX:+UseG1GC`, e ela deixa de depender da versão e do tamanho da máquina.",
          },
        },
      ],
    },
    {
      id: "o-numero-depois-da-seta",
      title: "O número depois da seta",
      covers: ["be-jvm-memoria-e-gc--log-de-gc"],
      blocks: [
        {
          k: "texto",
          text: "Ligue o log de coleta em produção. Ele custa pouco e responde às três perguntas que importam: com que frequência coleta, quanto tempo para, e quanto sobra depois. `-Xlog:gc` dá uma linha por coleta, e `-Xlog:gc*` dá os detalhes.",
        },
        {
          k: "terminal",
          title: "Dois programas com `-Xmx128m`: o primeiro é saudável, o segundo não",
          lines: [
            { cmd: "java -Xmx128m -Xlog:gc Saudavel" },
            {
              out: "[1.187s][info][gc] GC(28) Pause Young (Normal) (G1 Evacuation Pause) 77M->10M(128M) 3.729ms\n[1.224s][info][gc] GC(29) Pause Young (Normal) (G1 Evacuation Pause) 77M->10M(128M) 4.927ms\n[1.267s][info][gc] GC(30) Pause Young (Normal) (G1 Evacuation Pause) 77M->9M(128M) 6.150ms",
            },
            { cmd: "java -Xmx128m -Xlog:gc Vazamento" },
            {
              out: "[0.343s][info][gc] GC(7) Pause Young (Normal) (G1 Evacuation Pause) 96M->34M(128M) 6.098ms\n[0.383s][info][gc] GC(8) Pause Young (Normal) (G1 Evacuation Pause) 101M->39M(128M) 5.815ms\n[0.423s][info][gc] GC(9) Pause Young (Normal) (G1 Evacuation Pause) 105M->44M(128M) 7.760ms",
            },
          ],
        },
        {
          k: "texto",
          text: "`77M->10M(128M)` se lê assim: o heap tinha 77 MB, ficou com 10 e tem 128 de tamanho. O número antes da seta sempre sobe e não assusta. O de depois é o que sobrou: os vivos mais o lixo que já mora na região velha. Por isso, até em programa sadio, ele pode subir por várias coletas e despencar quando a região velha é coletada. Compare esses pisos. Se voltam sempre para perto do mesmo valor, está tudo bem. Se cada piso fica acima do anterior, por horas e com o mesmo tráfego, alguém está segurando objetos.",
        },
        {
          k: "texto",
          text: "Os outros dois números respondem pela lentidão. No programa saudável há uma coleta a cada 40 ms, e cada uma para tudo por uns 5 ms: mais de um décimo do tempo parado, sem vazamento nenhum. Ele cria 67 MB de objetos entre uma coleta e outra. Aí há dois remédios, criar menos ou dar mais heap, e o segundo só espaça as coletas. Linha com `Pause Full` merece atenção: é a coleta do heap inteiro, o último recurso do G1 quando falta espaço.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "leia-o-log-de-coleta",
            title: "Leia o log por mim",
            level: "pratica",
            prompt:
              "Escreva dois métodos sobre as linhas de um log de coleta:\n1. `depoisDaColeta(log)` devolve, em ordem, o número depois da seta, em MB, de cada linha que tem `antes->depois(total)` com os três valores em `M`, como `77M->10M(128M)`. As outras linhas são ignoradas, até as de `-Xlog:gc*` que têm seta e contam outra coisa: `Eden regions: 23->0(37)`.\n2. `suspeita(log)` devolve `true` quando há pelo menos quatro desses números e os quatro últimos estão em ordem crescente, sem repetição.",
            runtime: "java",
            starter: `import java.util.*;

static List<Integer> depoisDaColeta(List<String> log) {
    return List.of();
}

static boolean suspeita(List<String> log) {
    return false;
}

public static void main(String[] args) {
    List<String> log = List.of(
            "[0.003s][info][gc] Using G1",
            "[0.176s][info][gc] GC(3) Pause Young (Normal) (G1 Evacuation Pause) 78M->15M(128M) 3.790ms",
            "[0.220s][info][gc] GC(4) Pause Young (Normal) (G1 Evacuation Pause) 81M->20M(128M) 12.570ms",
            "[0.264s][info][gc] GC(5) Pause Young (Normal) (G1 Evacuation Pause) 86M->25M(128M) 11.386ms",
            "[0.305s][info][gc] GC(6) Pause Young (Normal) (G1 Evacuation Pause) 91M->30M(128M) 6.550ms");
    System.out.println(depoisDaColeta(log));
    System.out.println(suspeita(log));
}
`,
            solution: `import java.util.*;

static List<Integer> depoisDaColeta(List<String> log) {
    List<Integer> depois = new ArrayList<>();
    for (String linha : log) {
        int seta = linha.indexOf("M->");
        int fim = linha.indexOf("M(", seta);
        if (seta < 0 || fim < 0) continue;
        depois.add(Integer.parseInt(linha.substring(seta + 3, fim)));
    }
    return depois;
}

static boolean suspeita(List<String> log) {
    List<Integer> depois = depoisDaColeta(log);
    int n = depois.size();
    if (n < 4) return false;
    for (int i = n - 3; i < n; i++) {
        if (depois.get(i) <= depois.get(i - 1)) return false;
    }
    return true;
}

public static void main(String[] args) {
    List<String> log = List.of(
            "[0.003s][info][gc] Using G1",
            "[0.176s][info][gc] GC(3) Pause Young (Normal) (G1 Evacuation Pause) 78M->15M(128M) 3.790ms",
            "[0.220s][info][gc] GC(4) Pause Young (Normal) (G1 Evacuation Pause) 81M->20M(128M) 12.570ms",
            "[0.264s][info][gc] GC(5) Pause Young (Normal) (G1 Evacuation Pause) 86M->25M(128M) 11.386ms",
            "[0.305s][info][gc] GC(6) Pause Young (Normal) (G1 Evacuation Pause) 91M->30M(128M) 6.550ms");
    System.out.println(depoisDaColeta(log));
    System.out.println(suspeita(log));
}
`,
            tests: [
              {
                name: "pega o número depois da seta e ignora as outras linhas",
                hint: "A linha sem coleta não casa com o formato: pule. O número que interessa fica entre a seta e o segundo `M`.",
                expr: 'depoisDaColeta(List.of("[0.003s][info][gc] Using G1", "[0.069s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 24M->2M(128M) 1.720ms", "[0.785s][info][gc] GC(13) Concurrent Mark Cycle", "[2.935s][info][gc] GC(246) Pause Full (G1 Compaction Pause) 127M->126M(128M) 16.774ms", "[2.935s][info][gc] GC(247) Concurrent Mark Cycle 16.856ms"))',
                expect: "[2, 126]",
              },
              {
                name: "ignora linhas de `-Xlog:gc*` que têm seta e não são o heap",
                hint: "A de regiões não tem `M`, e a de metaspace vem em `K`. Exija o formato inteiro: número, `M`, seta, número, `M` e o total entre parênteses.",
                expr: 'depoisDaColeta(List.of("[0.249s][info][gc,heap     ] GC(0) Eden regions: 23->0(37)", "[0.249s][info][gc,metaspace] GC(0) Metaspace: 73K(320K)->73K(320K)", "[0.249s][info][gc          ] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 24M->21M(256M) 32.158ms"))',
                expect: "[21]",
              },
              {
                name: "log sem nenhuma coleta",
                expr: '{ List<String> log = List.of("[0.003s][info][gc] Using G1"); return depoisDaColeta(log) + " " + suspeita(log); }',
                expect: "[] false",
              },
              {
                name: "quatro em alta seguida: suspeita",
                expr: 'suspeita(List.of("GC(3) Pause Young 78M->15M(128M) 3.790ms", "GC(4) Pause Young 81M->20M(128M) 12.570ms", "GC(5) Pause Young 86M->25M(128M) 11.386ms", "GC(6) Pause Young 91M->30M(128M) 6.550ms"))',
                expect: "true",
              },
              {
                name: "subiu na partida e estabilizou: sem suspeita",
                hint: "O começo sempre sobe, porque o programa está carregando. Olhe só os quatro últimos.",
                expr: 'suspeita(List.of("GC(0) 24M->2M(128M) 1ms", "GC(1) 58M->6M(128M) 5ms", "GC(2) 76M->8M(128M) 1ms", "GC(3) 77M->10M(128M) 4ms", "GC(4) 77M->10M(128M) 3ms", "GC(5) 77M->9M(128M) 5ms"))',
                expect: "false",
              },
              {
                name: "estável no começo e subindo no fim: suspeita",
                hint: "Uma queda antiga não desfaz a alta de agora. Conte as quatro últimas coletas, e não as quatro últimas linhas do log.",
                expr: 'suspeita(List.of("GC(0) 77M->10M(128M) 1ms", "GC(1) 77M->9M(128M) 5ms", "GC(2) 77M->14M(128M) 1ms", "GC(3) Concurrent Mark Cycle", "GC(4) 80M->19M(128M) 4ms", "GC(5) 86M->24M(128M) 3ms"))',
                expect: "true",
              },
              {
                name: "três altas depois de uma queda ainda não são quatro em ordem",
                hint: "São quatro números, e portanto três comparações. Confira por qual posição o laço começa.",
                expr: 'suspeita(List.of("GC(0) 77M->10M(128M) 1ms", "GC(1) 77M->16M(128M) 5ms", "GC(2) 77M->12M(128M) 1ms", "GC(3) 80M->19M(128M) 4ms", "GC(4) 86M->24M(128M) 3ms"))',
                expect: "false",
              },
              {
                name: "valor repetido não é alta",
                expr: 'suspeita(List.of("GC(0) 77M->10M(128M) 1ms", "GC(1) 77M->11M(128M) 5ms", "GC(2) 77M->11M(128M) 1ms", "GC(3) 77M->12M(128M) 4ms"))',
                expect: "false",
              },
              {
                name: "três coletas são pouco para concluir",
                expr: 'suspeita(List.of("GC(0) 24M->2M(128M) 1ms", "GC(1) 58M->6M(128M) 5ms", "GC(2) 76M->12M(128M) 1ms"))',
                expect: "false",
              },
            ],
            hints: [
              'Comece por uma linha só. `linha.indexOf("M->")` acha a seta, e `linha.indexOf("M(", seta)` acha o fim do número. Se um deles vier -1, a linha não é de coleta.',
              "O número fica entre `seta + 3` e o fim: `substring` recorta, e `Integer.parseInt` converte.",
              "Para os quatro últimos, compare cada um com o anterior: são três comparações.",
            ],
            explain:
              "`suspeita` avisa, e não condena. Quatro altas seguidas também aparecem em programa sadio, enquanto o lixo promovido espera a coleta da região velha. Num serviço de verdade, olhe horas de log com tráfego parecido e compare os pisos. O sinal forte é o piso que nunca volta.",
          },
        },
      ],
    },
    {
      id: "quem-ainda-segura",
      title: "Quem ainda segura",
      covers: ["be-jvm-memoria-e-gc--vazamentos"],
      blocks: [
        {
          k: "texto",
          text: "Em Java ninguém esquece de liberar memória. Esquece de soltar. O objeto não serve mais, porém uma referência antiga ainda chega até ele, e o coletor respeita. Os suspeitos de sempre são poucos:",
        },
        {
          k: "lista",
          items: [
            "O cache sem limite, um `Map` que só recebe `put`.",
            "A coleção `static`, que vive enquanto o processo viver.",
            "O `ThreadLocal` sem `remove()`, porque a thread do pool nunca termina.",
            "O ouvinte registrado e nunca retirado, que segura o objeto que o criou.",
          ],
        },
        {
          k: "terminal",
          title: "O programa do vazamento, visto por dentro",
          lines: [
            { cmd: "jcmd <pid> GC.class_histogram | head -8" },
            {
              out: " num     #instances         #bytes  class name (module)\n-------------------------------------------------------\n   1:         63082      114377720  [B (java.base@21.0.13.1)\n   2:          1231        1126216  [Ljdk.internal.vm.FillerElement; (java.base@21.0.13.1)\n   3:         28519         912608  java.util.HashMap$Node (java.base@21.0.13.1)\n   4:         35500         852000  java.lang.String (java.base@21.0.13.1)\n   5:         27501         660024  Vazamento$Sessao",
            },
          ],
        },
        {
          k: "texto",
          text: "`[B` é `byte[]`, e quase todo heap tem isso no topo, porque texto e buffer são bytes. A pista é a primeira classe sua: 27.501 sessões vivas num sistema com 200 usuários. Para saber quem as segura, tire um despejo do heap com `jcmd <pid> GC.heap_dump /dados/heap.hprof` e abra no Eclipse Memory Analyzer, que mostra o caminho de referências até a raiz. Trate esse arquivo como banco de produção: ele contém senhas e dados de clientes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-cache-com-fim",
            title: "O cache com fim",
            level: "pratica",
            prompt:
              "Este `Cache` nunca esquece nada. Corrija-o:\n1. `busca(chave, carrega)` devolve o valor guardado. Se não houver, chama `carrega`, guarda e devolve.\n2. Nunca há mais de `limite` valores guardados.\n3. Quando falta lugar, sai a chave que está há mais tempo sem ser buscada. Buscar uma chave guardada conta como uso.",
            runtime: "java",
            starter: `import java.util.*;
import java.util.function.*;

class Cache {
    private final Map<String, String> guardados = new HashMap<>();

    Cache(int limite) {
    }

    String busca(String chave, Function<String, String> carrega) {
        return guardados.computeIfAbsent(chave, carrega);
    }

    int tamanho() {
        return guardados.size();
    }
}

class Main {
    public static void main(String[] args) {
        Cache cache = new Cache(2);
        for (String id : List.of("ana", "rui", "ana", "bia", "ana", "rui")) {
            String nome = cache.busca(id, chave -> {
                System.out.println("carregou " + chave);
                return chave.toUpperCase();
            });
            System.out.println(nome + ", guardados: " + cache.tamanho());
        }
    }
}
`,
            solution: `import java.util.*;
import java.util.function.*;

class Cache {
    private final Map<String, String> guardados = new LinkedHashMap<>();
    private final int limite;

    Cache(int limite) {
        this.limite = limite;
    }

    String busca(String chave, Function<String, String> carrega) {
        String valor = guardados.remove(chave);
        if (valor == null) {
            valor = carrega.apply(chave);
            if (guardados.size() >= limite) {
                String maisAntiga = guardados.keySet().iterator().next();
                guardados.remove(maisAntiga);
            }
        }
        guardados.put(chave, valor);
        return valor;
    }

    int tamanho() {
        return guardados.size();
    }
}

class Main {
    public static void main(String[] args) {
        Cache cache = new Cache(2);
        for (String id : List.of("ana", "rui", "ana", "bia", "ana", "rui")) {
            String nome = cache.busca(id, chave -> {
                System.out.println("carregou " + chave);
                return chave.toUpperCase();
            });
            System.out.println(nome + ", guardados: " + cache.tamanho());
        }
    }
}
`,
            tests: [
              {
                name: "carrega uma vez e depois devolve o guardado",
                expr: '{ List<String> d = new ArrayList<>(); Cache c = new Cache(3); Function<String, String> f = k -> { d.add(k); return k + "!"; }; String r = c.busca("a", f) + c.busca("a", f) + c.busca("b", f); return r + " " + d; }',
                expect: "a!a!b! [a, b]",
              },
              {
                name: "mil chaves diferentes, e só cabem três",
                hint: "Antes ou depois de guardar, confira o tamanho e tire uma.",
                expr: '{ Cache c = new Cache(3); int maior = 0; for (int i = 0; i < 1000; i++) { c.busca("k" + i, k -> k); maior = Math.max(maior, c.tamanho()); } return maior + " " + c.tamanho(); }',
                expect: "3 3",
              },
              {
                name: "sem novas buscas, sai a que entrou primeiro",
                expr: '{ List<String> d = new ArrayList<>(); Cache c = new Cache(2); Function<String, String> f = k -> { d.add(k); return k; }; for (String k : List.of("a", "b", "c", "b", "c")) c.busca(k, f); return d; }',
                expect: "[a, b, c]",
              },
              {
                name: "buscar de novo renova: sai a outra",
                hint: "Um `LinkedHashMap` guarda a ordem de entrada. Tire a chave e ponha de volta para mandá-la ao fim da fila.",
                expr: '{ List<String> d = new ArrayList<>(); Cache c = new Cache(2); Function<String, String> f = k -> { d.add(k); return k; }; for (String k : List.of("a", "b", "a", "c", "a", "b")) c.busca(k, f); return d; }',
                expect: "[a, b, c, b]",
              },
              {
                name: "com limite 1, guarda só a última",
                expr: '{ List<String> d = new ArrayList<>(); Cache c = new Cache(1); Function<String, String> f = k -> { d.add(k); return k; }; for (String k : List.of("a", "a", "b", "b", "a")) c.busca(k, f); return d + " " + c.tamanho(); }',
                expect: "[a, b, a] 1",
              },
            ],
            hints: [
              "`HashMap` não tem ordem, então ele não sabe quem é a mais antiga. `LinkedHashMap` sabe.",
              "A primeira chave de um `LinkedHashMap` é `keySet().iterator().next()`.",
              "Outro caminho: `new LinkedHashMap<>(16, 0.75f, true)` já reordena a cada leitura, e o método `removeEldestEntry` decide se a mais antiga sai.",
            ],
            explain:
              "O limite transforma um vazamento em custo fixo. Em produção, prefira uma biblioteca como o Caffeine, que faz isso com várias threads ao mesmo tempo e ainda expira por tempo. A pergunta de revisão é sempre a mesma: o que tira coisas daqui?",
          },
        },
      ],
    },
    {
      id: "a-primeira-chamada-engana",
      title: "A primeira chamada engana",
      covers: ["be-jvm-memoria-e-gc--jit-e-aquecimento"],
      blocks: [
        {
          k: "texto",
          text: "O `javac` gera um código intermediário, o bytecode, e a JVM começa interpretando, instrução por instrução. Enquanto roda, ela conta quais métodos se repetem. Os mais chamados passam por um compilador rápido, e os campeões passam por outro, mais demorado, que otimiza com base no que viu acontecer. Isso é o JIT, a compilação durante a execução.",
        },
        {
          k: "terminal",
          title: "O mesmo método, chamado 2.000 vezes seguidas",
          lines: [
            { cmd: "java Aquece" },
            {
              out: "chamada 1: 463 us\nchamada 10: 210 us\nchamada 100: 32 us\nchamada 2000: 31 us",
            },
            { cmd: "java -Xint Aquece" },
            {
              out: "chamada 1: 663 us\nchamada 10: 697 us\nchamada 100: 555 us\nchamada 2000: 723 us",
            },
          ],
        },
        {
          k: "texto",
          text: "`-Xint` desliga o JIT e mostra o que ele faz por você. Os números mudam a cada máquina, e a forma se repete: a primeira chamada custa muitas vezes mais que a centésima. Duas consequências práticas. Um serviço recém-publicado responde mal nos primeiros segundos, então mande tráfego aos poucos. E medir uma chamada isolada mede o aquecimento, não o método.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-comparacao-injusta",
            title: "A comparação injusta",
            level: "pratica",
            prompt:
              "Um colega mede duas versões de um método no mesmo `main`: chama a versão A uma vez, depois chama a B mil vezes e tira a média da B. Resultado: A em 460 us e B em 35 us. Ele quer trocar tudo para a B. O que você responde?",
            options: [
              {
                text: "A B venceu por mais de dez vezes, e uma diferença desse tamanho não vem de erro de medição.",
                correct: false,
                feedback:
                  "Vem, sim. O mesmo método, medido frio e quente, deu 463 e 31 na tabela acima.",
              },
              {
                text: "A medição não vale: a A rodou fria, e a média da B junta centenas de chamadas compiladas.",
                correct: true,
                feedback:
                  "As duas precisam aquecer antes, em execuções separadas. É para isso que existe o JMH.",
              },
              {
                text: "Basta inverter a ordem no `main`, medir de novo e ficar com a média das duas rodadas.",
                correct: false,
                feedback:
                  "A mistura de frio e quente continua, só que agora com o erro dos dois lados.",
              },
              {
                text: "O teste deveria usar `-Xint`, que desliga o JIT e deixa as duas em condições iguais.",
                correct: false,
                feedback:
                  "Iguais e irreais: em produção o JIT está ligado, e a versão mais rápida interpretada pode perder depois de compilada.",
              },
            ],
            hints: [
              "Quantas vezes cada versão rodou antes de ser medida?",
              "Compare com os dois números da primeira execução mostrada no terminal.",
            ],
            explain:
              "O JMH, do OpenJDK, aquece, repete em processos separados e impede outra pegadinha: se ninguém usa o resultado, o JIT pode apagar a conta inteira, e você mede o vazio. Para a maioria das decisões, porém, um perfil do sistema real vale mais que um teste isolado.",
          },
        },
      ],
    },
    {
      id: "onde-o-tempo-vai",
      title: "Onde o tempo vai",
      covers: ["be-jvm-memoria-e-gc--profiling"],
      blocks: [
        {
          k: "texto",
          text: "Quem adivinha o gargalo erra. Um perfil amostra a aplicação muitas vezes por segundo e conta qual método estava rodando. O JDK traz o próprio gravador, o JFR, feito para ligar em produção: `jcmd <pid> JFR.start duration=60s filename=perfil.jfr`. O arquivo abre no JDK Mission Control ou no próprio terminal.",
        },
        {
          k: "terminal",
          title: "Uma importação lenta, com 385 amostras",
          lines: [
            { cmd: "jfr view hot-methods perfil.jfr" },
            {
              out: "Method                                                          Samples Percent\n--------------------------------------------------------------- ------- -------\nImportacao.repetido(int[], int, int)                                356  92.47%\njava.lang.Long.getChars(long, int, byte[])                           15   3.90%\njava.lang.Integer.getChars(int, int, byte[])                          9   2.34%",
            },
          ],
        },
        {
          k: "texto",
          text: "Mais de 90% do processador está em `repetido`, que percorre um array para saber se o número já veio. Um `HashSet` resolve. Sem o perfil, alguém teria trocado a montagem de texto, que soma uns 6%. O gráfico de chamas mostra o mesmo dado com o caminho das chamadas: a largura de cada bloco é a parte do tempo, e você procura os blocos largos no topo.",
        },
        {
          k: "texto",
          text: "O mesmo arquivo responde quem cria mais objetos, com `jfr view allocation-by-class`, e lista as coletas, com `jfr view gc`. Só não procure ali o motivo de uma espera: thread parada, à espera do banco, não gasta processador e não aparece entre os métodos quentes. Se a requisição leva 2 segundos e o processador está ocioso, o problema é de quem ela espera.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "do-sintoma-a-ferramenta",
            title: "Do sintoma à ferramenta",
            level: "pratica",
            prompt: "Ligue cada sintoma ao primeiro comando que você daria.",
            pairs: [
              {
                left: "Processador em 100%, com o tráfego de sempre",
                right: "`jcmd <pid> JFR.start duration=60s`",
              },
              {
                left: "Requisições paradas, e o processador quase ocioso",
                right: "`jcmd <pid> Thread.print`",
              },
              {
                left: "O heap só sobe, e você quer saber qual classe se acumula",
                right: "`jcmd <pid> GC.class_histogram`",
              },
              {
                left: "Você já sabe a classe, e falta descobrir quem a segura",
                right: "`jcmd <pid> GC.heap_dump`",
              },
              {
                left: "O processo ocupa 900 MB, e o heap tem 300",
                right: "`jcmd <pid> VM.native_memory summary`",
              },
            ],
            hints: [
              "Processador ocupado pede quem está rodando. Processador ocioso pede quem está esperando.",
              "Um comando conta objetos por classe, e outro grava o heap inteiro com as referências.",
            ],
            explain:
              "Comece pelo mais barato. O histograma também força uma coleta completa e para a aplicação; ainda assim pesa menos que o despejo do heap, que grava um arquivo do tamanho do que está vivo. O último comando só funciona se a JVM partiu com `-XX:NativeMemoryTracking=summary`.",
          },
        },
      ],
    },
    {
      id: "duas-mortes-diferentes",
      title: "Duas mortes diferentes",
      covers: ["be-jvm-memoria-e-gc--jvm-em-conteiner"],
      blocks: [
        {
          k: "texto",
          text: "Volte ao 137. Há dois jeitos de morrer por memória, e eles pedem correções opostas. No primeiro, o heap enche, e a JVM lança `OutOfMemoryError`: você tem mensagem, pilha e, se pediu, um despejo. No segundo, a soma de tudo passa do limite do contêiner, e o sistema operacional mata o processo com o sinal 9. A JVM não chega a saber. 137 é 128 mais 9.",
        },
        {
          k: "terminal",
          title: "O mesmo programa num limite de 128 MB, com dois tamanhos de heap",
          lines: [
            {
              cmd: "systemd-run --user --scope -q -p MemoryMax=128M -p MemorySwapMax=0 java -Xmx512m Vazamento; echo $?",
            },
            { out: "137" },
            {
              cmd: "systemd-run --user --scope -q -p MemoryMax=128M -p MemorySwapMax=0 java -Xmx48m Vazamento; echo $?",
            },
            {
              out: 'Exception in thread "main" java.lang.OutOfMemoryError: Java heap space\n\tat Vazamento.main(Vazamento.java:11)\n1',
            },
          ],
        },
        {
          k: "texto",
          text: "O programa tem vazamento nos dois casos, mas só o segundo conta. Um heap que cabe no contêiner transforma a morte muda em mensagem. A JVM enxerga o limite sozinha e, sem opção nenhuma, usa um quarto dele como heap máximo: num contêiner de 512 MB, 128 MB. Quase sempre é pouco. Ajuste com `-XX:MaxRAMPercentage`, que acompanha o limite quando ele muda, e deixe a parte de fora do heap caber no resto.",
        },
        {
          k: "texto",
          text: "O limite de processador também conta. A JVM usa o número de núcleos que enxerga para dimensionar as threads do coletor e o pool comum. Com meio núcleo, o aquecimento do JIT disputa espaço com as requisições, e a partida fica lenta. Se o serviço demora a responder logo depois de publicado, olhe esse limite antes de culpar o código.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-compose-que-termina-em-137",
            title: "O serviço que morre calado",
            level: "pratica",
            prompt:
              "Este serviço cai com 137 e, quando falta heap, o despejo nunca é encontrado: depois da queda, a plataforma cria um contêiner novo no lugar. Marque a linha que causa a morte pelo sistema e a que perde o despejo.",
            lang: "yaml",
            code: `services:
  pedidos:
    image: loja/pedidos:3.4
    mem_limit: 512m
    volumes:
      - ./diagnostico:/dados
    command:
      - java
      - -Xmx512m
      - -Xlog:gc*:file=/dados/gc.log
      - -XX:+HeapDumpOnOutOfMemoryError
      - -XX:HeapDumpPath=/tmp
      - -XX:+ExitOnOutOfMemoryError
      - -jar
      - /app/app.jar`,
            lines: [9, 12],
            hints: [
              "Compare dois números do arquivo e lembre o que mais precisa caber no limite.",
              "Quais arquivos sobrevivem à troca do contêiner? Só os da pasta que vem de fora.",
            ],
            explain:
              "Na linha 9, o heap pode ocupar o limite inteiro, e não sobra nada para metaspace, pilhas e coletor. Aumentar o limite e o `-Xmx` juntos só adia a queda. Na 12, `/tmp` some com o contêiner: grave em `/dados`. O `ExitOnOutOfMemoryError` está certo, porque uma JVM que perdeu uma thread por falta de memória segue viva e quebrada.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "a-partida-e-o-plantao",
    title: "A partida e o plantão",
    level: "desafio",
    prompt:
      "Prepare um serviço para um contêiner de 1.000 MB e 2 processadores. O que se sabe:\n1. Fora do heap, ele usa 320 MB, medidos. Deixe mais 80 MB de folga e dê todo o resto ao heap.\n2. É uma API comum. Fixe o coletor de uso geral, para ele não depender da versão nem do tamanho da máquina.\n3. Se faltar heap, o despejo fica em `/dados`, e o processo sai.\n\nDepois complete a folha de plantão, com o comando certo para cada sintoma.",
    lang: "bash",
    template: `# partida
exec java -XX:MaxRAMPercentage={{1}} \\
  -XX:+Use{{2}}GC \\
  "-Xlog:gc*:file=/dados/gc.log" \\
  -XX:+{{3}} -XX:HeapDumpPath=/dados \\
  -XX:+ExitOnOutOfMemoryError \\
  -jar /app/app.jar

# o heap depois da coleta só sobe: que classe se acumula?
jcmd 1 GC.{{4}}

# processador em 100%: grave um minuto de perfil
jcmd 1 JFR.{{5}} duration=60s filename=/dados/perfil.jfr

# nada responde, e o processador está ocioso
jcmd 1 Thread.{{6}}`,
    blanks: [
      { accept: ["60", "60.0"] },
      { accept: ["G1"] },
      { accept: ["HeapDumpOnOutOfMemoryError"] },
      { accept: ["class_histogram"] },
      { accept: ["start"] },
      { accept: ["print"] },
    ],
    hints: [
      "Ache primeiro quantos MB sobram para o heap. Depois, quanto isso é, em porcentagem, de 1.000.",
      "A opção do despejo tem um nome comprido, que diz quando ele acontece. Ela aparece no arquivo do capítulo anterior.",
      "Os três comandos do plantão estão no exercício dos sintomas.",
    ],
    explain:
      "De 1.000 MB, saem 320 e 80, e sobram 600: 60%. Os três comandos do plantão deixam o processo de pé, e o do histograma cobra uma pausa. Por isso vêm antes de reiniciar, que apaga a evidência. Depois da correção, repita a mesma medição: mudar uma coisa por vez é o que separa diagnóstico de palpite.",
  },
  recap: [
    "O limite do contêiner cobre heap, metaspace, código, pilhas e coletor. O heap fica com o que sobra.",
    "Objeto novo é barato. Caro é o que vive o bastante para ser promovido e morre depois.",
    "Fixe o coletor no comando de partida: até o Java 26, máquina pequena recebe o Serial.",
    "No log, compare os pisos, o que sobra depois que a região velha é coletada. Piso que só sobe é referência que ninguém soltou.",
    "Todo cache precisa de algo que tire coisas dele. Meça com o código aquecido, e siga o perfil em vez do palpite.",
    "137 é o sistema matando o processo; `OutOfMemoryError` é a JVM avisando.",
  ],
};
