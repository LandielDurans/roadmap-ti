import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "be-estruturas-de-dados-e-algoritmos",
  opening:
    "São seis da tarde. O relatório de acessos levou 2 segundos com mil registros. Com dez mil, levou 3 minutos e 20 segundos. O cliente novo tem cem mil, e a apresentação é amanhã às nove. Dá para deixar rodando durante a noite, ou você precisa mexer no código agora? Os dois números que você já tem bastam para responder.",
  goal: "No fim você prevê quanto um código demora quando os dados crescem, acha o laço escondido numa revisão, reconhece no enunciado a técnica que o elimina e escreve janela deslizante, busca binária na resposta, menor caminho em grafo, memorização e ordem de dependências.",
  chapters: [
    {
      id: "de-dois-segundos-a-noite-inteira",
      title: "De dois segundos à noite inteira",
      covers: ["be-estruturas-de-dados-e-algoritmos--notacao-big-o"],
      blocks: [
        {
          k: "texto",
          text: "Os dados cresceram 10 vezes e o tempo cresceu 100. Essa relação diz mais que o tempo em si, porque continua valendo num computador mais rápido. Para enxergá-la sem cronômetro, conte as operações. O método abaixo compara cada id com todos os que vêm depois.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Conte, não cronometre",
          code: `public class Main {
    static long comparacoes;

    static boolean temRepetido(int[] ids) {
        for (int i = 0; i < ids.length; i++) {
            for (int j = i + 1; j < ids.length; j++) {
                comparacoes++;
                if (ids[i] == ids[j]) return true;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        for (int n = 250; n <= 2000; n *= 2) {
            int[] ids = new int[n];
            for (int i = 0; i < n; i++) ids[i] = i;
            comparacoes = 0;
            temRepetido(ids);
            System.out.println(n + " ids: " + comparacoes);
        }
    }
}`,
          notes: [
            {
              from: 17,
              text: "Nenhum id se repete. É o pior caso: o método só descobre isso depois de comparar todos os pares.",
            },
          ],
          output: "250 ids: 31125\n500 ids: 124750\n1000 ids: 499500\n2000 ids: 1999000",
        },
        {
          k: "texto",
          text: "Cada vez que `n` dobra, a conta quadruplica. A fórmula exata é `n × (n - 1) / 2`, mas para prever crescimento basta a parte que domina: `n × n`. A notação Big O escreve isso como `O(n²)` e joga fora as constantes e os termos menores. Ela não diz quantos segundos leva. Diz o que acontece com os segundos quando os dados crescem.",
        },
        {
          k: "tabela",
          caption: "Se os dados crescem 10 vezes, o trabalho cresce…",
          head: ["Notação", "Crescimento", "De onde costuma vir"],
          rows: [
            ["`O(1)` constante", "nada", "`get` num array ou num `HashMap`"],
            ["`O(log n)` logarítmico", "3 ou 4 passos a mais", "Cortar o problema pela metade"],
            ["`O(n)` linear", "10 vezes", "Uma passada pelos dados"],
            ["`O(n log n)`", "um pouco mais de 10 vezes", "Ordenar"],
            ["`O(n²)` quadrático", "100 vezes", "Laço dentro de laço"],
            [
              "`O(2ⁿ)` exponencial",
              "deixa de terminar",
              "Testar todas as combinações: cada item a mais dobra tudo",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "da-tempo-ate-as-nove",
            title: "Dá tempo até as nove?",
            level: "aquecimento",
            prompt:
              "O relatório levou 2 segundos com 1 mil registros e 200 segundos com 10 mil. Se o crescimento continuar igual, quantas horas ele leva com 100 mil? Responda com uma casa decimal.",
            answer: 5.6,
            tolerance: 0.1,
            unit: "h",
            hints: [
              "De 1 mil para 10 mil, os dados cresceram 10 vezes. Quantas vezes o tempo cresceu?",
              "O próximo salto também é de 10 vezes nos dados, então multiplique os 200 segundos por 100 e divida por 3.600.",
            ],
            explain:
              "São 20 mil segundos, cerca de 5 horas e meia: dá para rodar hoje à noite. E não serve para mais nada, porque com um milhão de registros seriam 23 dias. Com o mesmo hardware, um código linear faria os 100 mil em 200 segundos. É essa troca que o resto da aula ensina.",
          },
        },
        {
          k: "texto",
          text: "O laço de dentro nem sempre está escrito como laço. `contains` numa lista percorre a lista. Somar texto com `+=` copia o texto inteiro a cada volta, como você viu em `String`. Na revisão, leia cada linha dentro de um laço e pergunte se ela fica mais cara quando os dados crescem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-laco-escondido",
            title: "Um `for` só, e mesmo assim quadrático",
            level: "pratica",
            prompt:
              "Este método compara os e-mails de hoje com os já conhecidos, e as duas listas têm dezenas de milhares de itens. Ele tem um laço só. Marque as duas linhas dentro do laço que fazem, a cada volta, um trabalho que cresce com a quantidade de dados.",
            lang: "java",
            code: `static List<String> novos(List<String> hoje, List<String> conhecidos) {
    List<String> novos = new ArrayList<>();
    String registro = "";
    for (String email : hoje) {
        if (!conhecidos.contains(email)) {
            novos.add(email);
            registro += email + "\\n";
        }
    }
    System.out.print(registro);
    return novos;
}`,
            lines: [5, 7],
            hints: [
              "`add` no fim de um `ArrayList` é barato. Procure quem precisa percorrer ou copiar algo que já é grande.",
              "Uma das linhas pergunta a uma lista. A outra cria um texto novo com tudo o que já havia no antigo.",
            ],
            explain:
              "`contains` numa lista olha item por item: troque `conhecidos` por um `HashSet` montado uma vez, antes do laço. `registro +=` copia todo o texto acumulado: use `StringBuilder`. Com as duas trocas o método faz uma passada. A linha 6 é inocente, e o próximo parágrafo explica por quê.",
          },
        },
        {
          k: "texto",
          text: "Incluir no fim de um `ArrayList` às vezes copia tudo para um array maior. Como o tamanho novo é proporcional ao antigo, as cópias ficam cada vez mais raras. Divididas por todas as inclusões, custam um valor fixo por item. É o custo amortizado, e a documentação do `ArrayList` promete exatamente isso. Memória também tem Big O: montar um `HashSet` com os conhecidos gasta `O(n)` de espaço para economizar tempo.",
        },
      ],
    },
    {
      id: "uma-passada-basta",
      title: "Uma passada basta",
      covers: [
        "be-estruturas-de-dados-e-algoritmos--arrays-e-janelas",
        "be-estruturas-de-dados-e-algoritmos--tabelas-de-espalhamento",
      ],
      blocks: [
        {
          k: "texto",
          text: "Chegou um estorno de 6.000 centavos, e ele é a soma de dois lançamentos do extrato. Quais? A força bruta testa todos os pares. A tabela de espalhamento, que no Java é o `HashMap`, inverte a pergunta: ao olhar para 750, já sei que preciso de 5.250. Ele já passou por aqui?",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O par que fecha a conta",
          code: `import java.util.*;

public class Main {
    static int[] parQueSoma(int[] centavos, int alvo) {
        Map<Integer, Integer> ondeVi = new HashMap<>();
        for (int i = 0; i < centavos.length; i++) {
            Integer outro = ondeVi.get(alvo - centavos[i]);
            if (outro != null) return new int[] {outro, i};
            ondeVi.put(centavos[i], i);
        }
        return new int[0];
    }

    public static void main(String[] args) {
        int[] lancamentos = {1990, 4500, 750, 3200, 5250};
        System.out.println(Arrays.toString(parQueSoma(lancamentos, 6000)));
        System.out.println(Arrays.toString(parQueSoma(lancamentos, 9000)));
    }
}`,
          notes: [
            {
              from: 7,
              text: "A busca que era um laço virou uma consulta. O mapa guarda o que já passou: valor e posição.",
            },
            {
              from: 9,
              text: "Guarda depois de consultar. Na ordem inversa, 4.500 mais 4.500 daria 9.000 usando o mesmo lançamento duas vezes.",
            },
          ],
          output: "[2, 4]\n[]",
        },
        {
          k: "texto",
          text: "O mapa é uma das formas de não voltar atrás. As outras três servem para arrays e textos. Duas quase não gastam memória; a soma de prefixos guarda um array do tamanho dos dados:",
        },
        {
          k: "tabela",
          caption: "Três formas de trocar o laço duplo por uma passada",
          head: ["Técnica", "Quando serve", "Como anda"],
          rows: [
            [
              "Dois ponteiros",
              "Dados ordenados, procurando um par",
              "Um começa em cada ponta. Soma pequena avança o da esquerda, soma grande recua o da direita",
            ],
            [
              "Janela deslizante",
              "Melhor trecho seguido de itens",
              "Entra um item à direita, sai um à esquerda, e o resto da conta é aproveitado",
            ],
            [
              "Soma de prefixos",
              "Muitas perguntas do tipo quanto deu do dia A ao dia B",
              "Guarde `ate[i]`, a soma dos `i` primeiros. A resposta é `ate[b + 1] - ate[a]`",
            ],
          ],
        },
        {
          k: "texto",
          text: "Na janela de 7 dias, a semana que começa na terça tem seis dias em comum com a que começou na segunda. Recalcular os sete é desperdício: some o dia que entrou e tire o que saiu. O custo deixa de depender do tamanho da janela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-melhor-periodo",
            title: "O melhor período de assinaturas",
            level: "pratica",
            prompt:
              "`saldo[i]` é o saldo de assinaturas do dia `i`: entradas menos cancelamentos, então pode ser negativo. Escreva `melhorPeriodo(int[] saldo, int dias)`, que devolve a maior soma de `dias` dias seguidos.\n- `dias` é sempre 1 ou mais. Se houver menos dias que isso no array, devolva 0.\n- Se todos os períodos forem negativos, devolva o menos ruim.\n- O histórico tem até 40 mil dias, e o método precisa dar conta com uma janela de 20 mil. Somar tudo de novo a cada posição passa do limite do editor.",
            starter: `static int melhorPeriodo(int[] saldo, int dias) {
    int melhor = 0;
    for (int inicio = 0; inicio + dias <= saldo.length; inicio++) {
        int soma = 0;
        for (int i = inicio; i < inicio + dias; i++) {
            soma += saldo[i];
        }
        melhor = Math.max(melhor, soma);
    }
    return melhor;
}
`,
            solution: `static int melhorPeriodo(int[] saldo, int dias) {
    if (saldo.length < dias) return 0;
    int soma = 0;
    for (int i = 0; i < dias; i++) {
        soma += saldo[i];
    }
    int melhor = soma;
    for (int i = dias; i < saldo.length; i++) {
        soma += saldo[i] - saldo[i - dias];
        melhor = Math.max(melhor, soma);
    }
    return melhor;
}
`,
            tests: [
              {
                name: "3 dias seguidos no meio do mês",
                expr: "melhorPeriodo(new int[] {2, -1, 5, 4, 3, -6, 8}, 3)",
                expect: "12",
              },
              {
                name: "o melhor período é o primeiro",
                expr: "melhorPeriodo(new int[] {9, 9, 1, 2, 3}, 2)",
                expect: "18",
                hint: "A primeira janela também concorre, antes de qualquer troca.",
              },
              {
                name: "o melhor período é o último",
                expr: "melhorPeriodo(new int[] {1, 2, 1, 7, 7}, 2)",
                expect: "14",
                hint: "O laço precisa chegar ao último dia.",
              },
              {
                name: "todos negativos: devolve o menos ruim",
                expr: "melhorPeriodo(new int[] {-5, -2, -9, -4}, 2)",
                expect: "-7",
                hint: "Se `melhor` começa em 0, nenhum período negativo ganha dele.",
              },
              {
                name: "janela do tamanho do array",
                expr: "melhorPeriodo(new int[] {4, -1, 2}, 3)",
                expect: "5",
              },
              {
                name: "menos dias que a janela devolve 0",
                expr: 'melhorPeriodo(new int[] {4, 6}, 3) + " " + melhorPeriodo(new int[0], 1)',
                expect: "0 0",
              },
              {
                name: "40 mil dias com janela de 20 mil",
                expr: "{ int[] v = new int[40000]; for (int i = 0; i < v.length; i++) v[i] = i % 7 - 3; v[39999] = 500; return melhorPeriodo(v, 20000); }",
                expect: "500",
                hint: "São 20 mil posições com 20 mil somas cada. De uma janela para a seguinte, o que muda?",
              },
            ],
            hints: [
              "Calcule a primeira janela com um laço. Ela já é o melhor até agora.",
              "Para cada dia seguinte, `soma += saldo[i] - saldo[i - dias]`: um entra, o outro sai.",
              "`melhor` começa com a soma da primeira janela, e não com 0. Trate antes o caso de haver menos dias que a janela.",
            ],
            explain:
              "O laço duplo faz `n × dias` somas; a janela faz `n`. O mesmo desenho calcula média móvel de monitoramento e limite de requisições por minuto. Com janela de tamanho variável, a borda da direita avança sempre e a da esquerda só quando a regra é quebrada.",
          },
        },
      ],
    },
    {
      id: "quem-sai-primeiro",
      title: "Quem sai primeiro",
      covers: ["be-estruturas-de-dados-e-algoritmos--pilha-fila-e-heap"],
      blocks: [
        {
          k: "texto",
          text: "Você já conhece `ArrayDeque` e `PriorityQueue`. Falta saber que problema chama cada uma. Quando o último que abriu precisa ser o primeiro a fechar, é pilha: parênteses, tags, chamadas de método, desfazer.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Este JSON fecha tudo o que abre?",
          code: `import java.util.*;

public class Main {
    static boolean fechaCerto(String texto) {
        Map<Character, Character> parDe = Map.of(')', '(', ']', '[', '}', '{');
        Deque<Character> abertos = new ArrayDeque<>();
        for (char c : texto.toCharArray()) {
            if (parDe.containsValue(c)) {
                abertos.push(c);
            } else if (parDe.containsKey(c)) {
                if (abertos.isEmpty() || !abertos.pop().equals(parDe.get(c))) return false;
            }
        }
        return abertos.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(fechaCerto("{\\"itens\\": [1, 2]}"));
        System.out.println(fechaCerto("{\\"itens\\": [1, 2}]"));
        System.out.println(fechaCerto("{\\"itens\\": [1, 2]"));
    }
}`,
          notes: [
            {
              from: 11,
              text: "Quem fecha tem de combinar com o último aberto. Um contador de chaves e outro de colchetes aprovariam o segundo texto.",
            },
            { from: 14, text: "Sobrou alguém na pilha: abriu e não fechou." },
          ],
          output: "true\nfalse\nfalse",
        },
        {
          k: "texto",
          text: 'Heap é a estrutura por trás da `PriorityQueue`. Ela mantém só uma promessa, a de que o primeiro é o menor, e por isso incluir e retirar custam `O(log n)`. O uso que mais rende é "os 10 maiores entre milhões": guarde só dez por vez e, quando entrar o décimo primeiro, expulse o menor. Para guardar os maiores, o heap precisa entregar o menor. Parece trocado, e é a parte que todo mundo erra.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "as-mais-lentas",
            title: "As dez mais lentas, sem guardar o milhão",
            level: "pratica",
            prompt:
              "`maisLentas` recebe os tempos de um milhão de requisições, um por vez, e fica só com as `k` maiores durações. Em nenhum momento o heap guarda mais que `k + 1` tempos. Complete a condição e o método que retira o menor.",
            lang: "java",
            template: `static List<Integer> maisLentas(Iterator<Integer> tempos, int k) {
    Queue<Integer> heap = new PriorityQueue<>();
    while (tempos.hasNext()) {
        heap.offer(tempos.next());
        if (heap.size() {{1}} k) {
            heap.{{2}}();
        }
    }
    List<Integer> resultado = new ArrayList<>(heap);
    resultado.sort(Comparator.{{3}}()); // da maior para a menor
    return resultado;
}`,
            blanks: [
              { accept: [">"] },
              { accept: ["poll", "remove", "poll()", "remove()"] },
              { accept: ["reverseOrder", "reverseOrder()"] },
            ],
            hints: [
              "Com exatamente `k` itens, ninguém precisa sair ainda.",
              "Quem sai é sempre o menor, que já está na frente da fila. É o mesmo método que retira o próximo de qualquer fila.",
              "Na última lacuna, o `Comparator` do Java tem a ordem natural, `naturalOrder`, e a ordem contrária.",
            ],
            explain:
              "Ordenar um milhão para usar dez exige ter o milhão na memória. O heap de tamanho `k` custa `O(n log k)` e cabe em qualquer lugar, então serve até para dados que chegam sem parar. Um `PriorityQueue` com a ordem invertida expulsaria justamente os mais lentos.",
          },
        },
      ],
    },
    {
      id: "corte-pela-metade",
      title: "Corte pela metade",
      covers: ["be-estruturas-de-dados-e-algoritmos--busca-binaria-e-ordenacao"],
      blocks: [
        {
          k: "texto",
          text: "Um log de um milhão de linhas está em ordem de horário, e você quer a primeira linha depois das 14h. Olhe a do meio. Se ela é das 11h, metade do arquivo saiu do jogo. Vinte perguntas dessas bastam, porque 2 elevado a 20 passa de um milhão. A exigência é a ordem: em dados fora dela, a busca binária devolve qualquer coisa sem reclamar.",
        },
        {
          k: "texto",
          text: "Na prática, use o que vem pronto. `Collections.binarySearch` e `Arrays.binarySearch` acham o item ou, se ele falta, devolvem um número negativo que diz onde ele entraria. `List.sort` custa `O(n log n)` e é estável: quem empata mantém a ordem em que estava. Por isso ordenar por nome e depois por cidade deixa os nomes em ordem dentro de cada cidade.",
        },
        {
          k: "texto",
          text: "O uso que quase ninguém procura é buscar na resposta. Se a velocidade 50 dá conta do trabalho, qualquer uma acima também dá. Se 20 não dá, nenhuma abaixo dá. As respostas possíveis formam uma fila de nãos seguida de uma fila de sins, e você quer o primeiro sim.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O primeiro sim, em trinta perguntas",
          code: `int menor = 1;
int maior = LIMITE;                            // aqui a resposta já é sim
while (menor < maior) {
    int meio = menor + (maior - menor) / 2;
    if (daConta(meio)) maior = meio;           // pode ser ele: fica na disputa
    else menor = meio + 1;                     // não serve, nem os de baixo
}
// menor == maior: é o primeiro sim`,
          notes: [
            {
              from: 4,
              text: "`(menor + maior) / 2` estoura o `int` quando os dois são grandes. A subtração não.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "a-menor-velocidade",
            title: "A menor velocidade que termina a tempo",
            level: "pratica",
            prompt:
              "Uma falha encheu várias filas de mensagens, e um robô vai reprocessá-las. A cada hora ele cuida de uma fila só e processa até `v` mensagens dela. Se a fila acaba antes, ele espera a hora virar. Escreva `menorVelocidade(int[] filas, int horas)`: o menor `v` inteiro que esvazia tudo em até `horas` horas.\n- Cada fila tem de 1 a 2 bilhões de mensagens.\n- `horas` nunca é menor que o número de filas, então sempre existe resposta.\n- Exemplo: filas de 30, 11 e 23 com 6 horas pedem `v` igual a 12. São 3, 1 e 2 horas.\n- Testar as velocidades uma a uma passa do limite do editor.",
            starter: `static int menorVelocidade(int[] filas, int horas) {
    int v = 1;
    while (horasNecessarias(filas, v) > horas) {
        v++;
    }
    return v;
}

static long horasNecessarias(int[] filas, int v) {
    long total = 0;
    for (int fila : filas) {
        total += fila / v; // e o que sobra da divisão?
    }
    return total;
}
`,
            solution: `static int menorVelocidade(int[] filas, int horas) {
    int menor = 1;
    int maior = 1;
    for (int fila : filas) {
        maior = Math.max(maior, fila);
    }
    while (menor < maior) {
        int meio = menor + (maior - menor) / 2;
        if (horasNecessarias(filas, meio) <= horas) {
            maior = meio;
        } else {
            menor = meio + 1;
        }
    }
    return menor;
}

static long horasNecessarias(int[] filas, int v) {
    long total = 0;
    for (int fila : filas) {
        total += fila / v + (fila % v == 0 ? 0 : 1);
    }
    return total;
}
`,
            tests: [
              {
                name: "o exemplo do enunciado",
                expr: "menorVelocidade(new int[] {30, 11, 23}, 6)",
                expect: "12",
                hint: "30 mensagens a 12 por hora são 3 horas, e não 2. A hora quebrada conta inteira.",
              },
              {
                name: "uma hora por fila: precisa vencer a maior",
                expr: "menorVelocidade(new int[] {30, 11, 23}, 3)",
                expect: "30",
              },
              {
                name: "com tempo de sobra, 1 mensagem por hora",
                expr: "menorVelocidade(new int[] {3, 4}, 100)",
                expect: "1",
              },
              {
                name: "2 bilhões numa hora só",
                expr: "menorVelocidade(new int[] {2000000000}, 1)",
                expect: "2000000000",
                hint: "Duas contas estouram o `int` aqui: `menor + maior` e `(fila + v - 1) / v`. Use `menor + (maior - menor) / 2`, e conte a hora quebrada pelo resto da divisão.",
              },
              {
                name: "a soma das horas passa do que cabe num int",
                expr: "menorVelocidade(new int[] {2000000000, 2000000000}, 2000000000)",
                expect: "2",
                hint: "Com velocidade 1 são 4 bilhões de horas. Some em `long`.",
              },
              {
                name: "divisão exata não ganha hora extra",
                expr: "menorVelocidade(new int[] {1000000000, 500000000}, 3)",
                expect: "500000000",
              },
            ],
            hints: [
              "Primeiro acerte `horasNecessarias`: sobrou resto, some uma hora.",
              "A resposta está entre 1 e a maior fila. Pergunte pelo meio: se dá tempo, a resposta é ele ou alguém abaixo.",
              "É o trecho mostrado logo acima, com `maior` começando na maior fila e `daConta(meio)` trocado por `horasNecessarias(filas, meio) <= horas`.",
            ],
            explain:
              'São no máximo 31 perguntas no lugar de 2 bilhões. O sinal no enunciado é "o menor valor que ainda serve", com uma conta simples para testar cada candidato. Vale para tamanho de lote, número de servidores e limite de tempo.',
          },
        },
      ],
    },
    {
      id: "arvores",
      title: "Árvore: ordem que aceita inclusão",
      covers: ["be-estruturas-de-dados-e-algoritmos--arvores"],
      blocks: [
        {
          k: "texto",
          text: "Manter um array ordenado enquanto chegam dados sai caro: cada inclusão empurra os vizinhos. A árvore de busca guarda a ordem em ligações. Cada nó tem os menores à esquerda e os maiores à direita, e achar um valor é descer decidindo um lado por vez.",
        },
        {
          k: "diagrama",
          caption: "Os valores 50, 70, 30, 40, 90 e 20, incluídos nesta ordem",
          diagram: {
            type: "arvore",
            root: {
              label: "50",
              hint: "raiz",
              accent: true,
              children: [
                { label: "30", children: [{ label: "20" }, { label: "40" }] },
                { label: "70", children: [{ label: "90", hint: "à direita do 70" }] },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "Há dois jeitos de visitar tudo. Em profundidade, você vai até o fim de um ramo antes de olhar o outro, e a recursão faz isso em três linhas. Se visitar a esquerda, depois o nó, depois a direita, os valores saem em ordem. Por nível, você visita a raiz, depois os filhos, depois os netos, com uma fila guardando quem falta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dois-passeios",
            title: "Dois passeios e uma árvore torta",
            level: "pratica",
            prompt:
              "Escreva as quatro linhas que o programa imprime. As duas primeiras são os passeios na árvore que recebe 8, 3, 10, 1 e 6, nessa ordem. As duas últimas são alturas: quantos nós há no caminho mais longo da raiz até o fim.",
            lang: "java",
            code: `import java.util.*;

public class Main {
    static class No {
        final int valor;
        No menor, maior;
        No(int valor) { this.valor = valor; }

        void inclui(int novo) {
            if (novo < valor) {
                if (menor == null) menor = new No(novo); else menor.inclui(novo);
            } else {
                if (maior == null) maior = new No(novo); else maior.inclui(novo);
            }
        }
    }

    static No arvore(int... valores) {
        No raiz = new No(valores[0]);
        for (int i = 1; i < valores.length; i++) raiz.inclui(valores[i]);
        return raiz;
    }

    static void emOrdem(No no, List<Integer> saida) {
        if (no == null) return;
        emOrdem(no.menor, saida);
        saida.add(no.valor);
        emOrdem(no.maior, saida);
    }

    static List<Integer> porNivel(No raiz) {
        List<Integer> saida = new ArrayList<>();
        Queue<No> fila = new ArrayDeque<>();
        fila.offer(raiz);
        while (!fila.isEmpty()) {
            No no = fila.poll();
            saida.add(no.valor);
            if (no.menor != null) fila.offer(no.menor);
            if (no.maior != null) fila.offer(no.maior);
        }
        return saida;
    }

    static int altura(No no) {
        return no == null ? 0 : 1 + Math.max(altura(no.menor), altura(no.maior));
    }

    public static void main(String[] args) {
        No raiz = arvore(8, 3, 10, 1, 6);
        List<Integer> saida = new ArrayList<>();
        emOrdem(raiz, saida);
        System.out.println(saida);
        System.out.println(porNivel(raiz));
        System.out.println(altura(raiz));
        System.out.println(altura(arvore(1, 2, 3, 4, 5, 6)));
    }
}`,
            accept: ["[1, 3, 6, 8, 10]\n[8, 3, 10, 1, 6]\n3\n6"],
            hints: [
              "Desenhe a árvore: 3 desce à esquerda do 8, 10 à direita, 1 e 6 ficam embaixo do 3.",
              "Uma lista impressa sai com colchetes, vírgula e espaço, como `[1, 2]`.",
              "Na última árvore, cada valor é maior que todos os anteriores. De que lado cada um entra?",
            ],
            explain:
              "Seis valores já ordenados viram uma fileira de altura 6, e a busca volta a ser linear. É por isso que as árvores de verdade se rebalanceiam a cada inclusão. `TreeMap` é uma delas, do tipo rubro-negra, e garante `O(log n)` em qualquer ordem de chegada.",
          },
        },
        {
          k: "texto",
          text: "O índice de um banco de dados também é uma árvore, com nós muito mais gordos. Ler o disco custa caro e traz uma página inteira por vez (8 kB por padrão no PostgreSQL), então a B-tree enche cada nó com centenas de chaves. Se cabem 200 chaves por página, três níveis alcançam 200 × 200 × 200, 8 milhões de linhas, com três leituras. Uma árvore de dois filhos por nó pediria 23.",
        },
      ],
    },
    {
      id: "grafos",
      title: "Grafo: quem alcança quem",
      covers: ["be-estruturas-de-dados-e-algoritmos--grafos"],
      blocks: [
        {
          k: "texto",
          text: "Serviços que chamam serviços, cidades com voos, tarefas que esperam tarefas: quando as ligações podem dar volta, você tem um grafo. O jeito prático de guardá-lo é a lista de adjacência, um `Map<String, List<String>>` que diz, para cada ponto, aonde dá para ir em um passo.",
        },
        {
          k: "texto",
          text: "A busca em largura é o passeio por nível da árvore com um cuidado a mais: um conjunto com quem já entrou na fila, porque aqui dá para voltar ao mesmo lugar. Ela visita primeiro quem está a 1 passo, depois quem está a 2. Quando o destino aparece, o número de passos é o menor possível. A busca em profundidade segue um ramo até o fim, então acha um caminho, e não o menor. Ela serve para outra pergunta: se, no ramo atual, você reencontra alguém que ainda está aberto, há um ciclo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "menos-voos",
            title: "Com quantos voos se chega lá?",
            level: "pratica",
            prompt:
              "Escreva `menosVoos(Map<String, List<String>> voos, String origem, String destino)`: a menor quantidade de voos entre as duas cidades.\n- `voos` diz, para cada cidade, aonde ela tem voo direto. O voo só vale na direção escrita.\n- Origem igual ao destino devolve 0. Sem caminho, devolve -1.\n- Há rotas que dão a volta e retornam à mesma cidade.\n- Uma cidade sem nenhum voo de saída pode não aparecer como chave.",
            starter: `import java.util.*;

static int menosVoos(Map<String, List<String>> voos, String origem, String destino) {
    if (origem.equals(destino)) return 0;
    if (voos.get(origem).contains(destino)) return 1;
    // e se precisar de escala?
    return -1;
}
`,
            solution: `import java.util.*;

static int menosVoos(Map<String, List<String>> voos, String origem, String destino) {
    Map<String, Integer> distancia = new HashMap<>();
    Queue<String> fila = new ArrayDeque<>();
    distancia.put(origem, 0);
    fila.offer(origem);
    while (!fila.isEmpty()) {
        String cidade = fila.poll();
        if (cidade.equals(destino)) return distancia.get(cidade);
        for (String proxima : voos.getOrDefault(cidade, List.of())) {
            if (!distancia.containsKey(proxima)) {
                distancia.put(proxima, distancia.get(cidade) + 1);
                fila.offer(proxima);
            }
        }
    }
    return -1;
}
`,
            tests: [
              {
                name: "voo direto e a mesma cidade",
                expr: 'menosVoos(Map.of("Belém", List.of("Recife")), "Belém", "Recife") + " " + menosVoos(Map.of("Belém", List.of("Recife")), "Belém", "Belém")',
                expect: "1 0",
              },
              {
                name: "o caminho mais curto não é o primeiro da lista",
                expr: 'menosVoos(Map.of("Belém", List.of("Natal", "Recife"), "Natal", List.of("Recife"), "Recife", List.of("Salvador"), "Salvador", List.of()), "Belém", "Salvador")',
                expect: "2",
                hint: "Ir até o fim do primeiro ramo encontra um caminho de 3 voos. Visite por distância, com uma fila.",
              },
              {
                name: "nem é sempre o último da lista",
                expr: 'menosVoos(Map.of("Belém", List.of("Natal", "Recife"), "Natal", List.of("Salvador"), "Recife", List.of("Maceió"), "Maceió", List.of("Salvador")), "Belém", "Salvador")',
                expect: "2",
                hint: "Quem entrou antes precisa sair antes. É fila, e não pilha.",
              },
              {
                name: "cidade sem saída pode não estar no mapa",
                expr: 'menosVoos(Map.of("Belém", List.of("Manaus", "Natal"), "Natal", List.of("Recife")), "Belém", "Recife")',
                expect: "2",
                hint: "Manaus não é chave: `get` devolve `null`.",
              },
              {
                name: "rota que dá a volta não prende o programa",
                expr: 'menosVoos(Map.of("Belém", List.of("Natal"), "Natal", List.of("Belém")), "Belém", "Recife")',
                expect: "-1",
                hint: "Quem já entrou na fila não entra de novo.",
              },
              {
                name: "a ida existe, a volta não",
                expr: 'menosVoos(Map.of("Belém", List.of("Recife")), "Recife", "Belém")',
                expect: "-1",
              },
              {
                name: "30 escalas com dois caminhos em cada uma",
                expr: '{ Map<String, List<String>> m = new HashMap<>(); for (int i = 0; i < 30; i++) { m.put("c" + i, List.of("a" + i, "b" + i)); m.put("a" + i, List.of("c" + (i + 1))); m.put("b" + i, List.of("c" + (i + 1))); } return menosVoos(m, "c0", "c30"); }',
                expect: "60",
                hint: "Sem lembrar quem já foi visitado, o número de caminhos dobra a cada escala.",
              },
            ],
            hints: [
              "É o passeio por nível da árvore. Em vez de filhos, as cidades com voo direto.",
              "Um `Map<String, Integer>` com a distância resolve duas coisas: diz a quantos voos cada cidade está e quem já foi visto.",
              "Para cada `proxima` que ainda não está no mapa, guarde `distancia.get(cidade) + 1` e ponha na fila. Leia os voos com `getOrDefault(cidade, List.of())`.",
            ],
            explain:
              "Cada cidade entra na fila uma vez e cada voo é olhado uma vez, então o custo é o número de cidades mais o de voos. A mesma busca responde quantos serviços uma queda alcança e se um usuário chega a um recurso por meio de grupos dentro de grupos.",
          },
        },
        {
          k: "texto",
          text: "Se cada trecho tem um peso, como minutos ou preço, menos trechos pode custar mais. O algoritmo de Dijkstra troca a fila comum por uma `PriorityQueue`: quem sai é sempre o ponto com o menor total acumulado, e não o que chegou antes. Ele exige pesos que não sejam negativos.",
        },
        {
          k: "texto",
          text: "O último uso é a ordenação topológica: pôr tarefas numa ordem em que ninguém começa antes daquilo de que depende. Conte de quantas cada tarefa ainda depende. Quem está em zero pode começar. Ao concluir uma, desconte 1 de quem a esperava e veja quem chegou a zero. Se acabaram os zeros e sobrou gente, há um ciclo entre os que sobraram.",
        },
        {
          k: "diagrama",
          caption: "Quantas dependências faltam para cada serviço, antes de subir o primeiro",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "banco", label: "banco", hint: "0: pode subir", accent: true },
              { id: "conta", label: "conta", hint: "1: espera o banco" },
              { id: "estoque", label: "estoque", hint: "1: espera o banco" },
              { id: "loja", label: "loja", hint: "2: conta e estoque" },
            ],
            edges: [
              { from: "banco", to: "conta" },
              { from: "banco", to: "estoque" },
              { from: "conta", to: "loja" },
              { from: "estoque", to: "loja" },
            ],
          },
        },
      ],
    },
    {
      id: "nao-calcule-duas-vezes",
      title: "Não calcule duas vezes",
      covers: ["be-estruturas-de-dados-e-algoritmos--recursao-e-programacao-dinamica"],
      blocks: [
        {
          k: "texto",
          text: "Um robô de galpão anda só para a direita ou para baixo. Quantos trajetos existem até a doca, 11 corredores abaixo e 11 à direita? O número de trajetos de um ponto é a soma dos trajetos do vizinho de cima e do vizinho da esquerda. A recursão escreve isso quase em português, e repete a mesma conta sem parar.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A mesma recursão, com e sem memória",
          code: `public class Main {
    static long chamadas;

    static long trajetos(int linha, int coluna) {
        chamadas++;
        if (linha == 0 || coluna == 0) return 1;
        return trajetos(linha - 1, coluna) + trajetos(linha, coluna - 1);
    }

    static long trajetos(int linha, int coluna, long[][] feito) {
        chamadas++;
        if (linha == 0 || coluna == 0) return 1;
        if (feito[linha][coluna] == 0) {
            feito[linha][coluna] = trajetos(linha - 1, coluna, feito)
                    + trajetos(linha, coluna - 1, feito);
        }
        return feito[linha][coluna];
    }

    public static void main(String[] args) {
        System.out.println(trajetos(11, 11) + " trajetos, " + chamadas + " chamadas");
        chamadas = 0;
        System.out.println(trajetos(11, 11, new long[12][12]) + " trajetos, " + chamadas + " chamadas");
    }
}`,
          notes: [
            {
              from: 13,
              text: 'Cada ponto do galpão é calculado uma vez. Zero serve de "ainda não sei" porque nenhum ponto tem zero trajetos.',
            },
          ],
          output: "705432 trajetos, 1410863 chamadas\n705432 trajetos, 243 chamadas",
        },
        {
          k: "texto",
          text: "Guardar o resultado de cada subproblema chama-se memorização, e a técnica é a programação dinâmica. Dois sinais a denunciam: a resposta se monta com respostas de versões menores, e essas versões se repetem. Dá para virar a recursão do avesso e preencher uma tabela do menor caso para o maior. Some a pilha de chamadas e, com ela, o risco de `StackOverflowError`.",
        },
        {
          k: "texto",
          text: "Quando a pergunta é listar todas as combinações, não há o que reaproveitar. O retrocesso (backtracking) escolhe uma opção, segue adiante e, na volta, desfaz a escolha para tentar a próxima: `escolhidos.add(x)`, chamada recursiva, `escolhidos.removeLast()`. Custa exponencial e vale para poucos itens, uns vinte.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "menos-cedulas",
            title: "O caixa que entrega menos cédulas",
            level: "pratica",
            prompt:
              "Escreva `menosCedulas(int valor, int[] cedulas)`: a menor quantidade de cédulas que soma exatamente `valor`, com quantas você quiser de cada uma.\n- Valor 0 pede 0 cédulas. Se não der para formar o valor, devolva -1.\n- Pegar sempre a maior cédula nem sempre acerta: com cédulas de 1, 3 e 4, o valor 6 sai com duas de 3.\n- `valor` vai até 5 mil, e a recursão que testa tudo de novo passa do limite do editor.",
            starter: `import java.util.*;

static int menosCedulas(int valor, int[] cedulas) {
    if (valor == 0) return 0;
    int melhor = -1;
    for (int c : cedulas) {
        if (c > valor) continue;
        int resto = menosCedulas(valor - c, cedulas); // quantas vezes este mesmo valor já foi calculado?
        if (resto >= 0 && (melhor < 0 || resto + 1 < melhor)) {
            melhor = resto + 1;
        }
    }
    return melhor;
}
`,
            solution: `import java.util.*;

static int menosCedulas(int valor, int[] cedulas) {
    int[] melhor = new int[valor + 1];
    for (int v = 1; v <= valor; v++) {
        melhor[v] = -1;
        for (int c : cedulas) {
            if (c > v || melhor[v - c] < 0) continue;
            if (melhor[v] < 0 || melhor[v - c] + 1 < melhor[v]) {
                melhor[v] = melhor[v - c] + 1;
            }
        }
    }
    return melhor[valor];
}
`,
            tests: [
              {
                name: "6 com cédulas de 1, 3 e 4 são duas",
                expr: "menosCedulas(6, new int[] {1, 3, 4})",
                expect: "2",
                hint: "A maior primeiro dá 4 + 1 + 1. Compare todas as opções.",
              },
              {
                name: "a ordem das cédulas não importa",
                expr: 'menosCedulas(6, new int[] {4, 1, 3}) + " " + menosCedulas(80, new int[] {20, 50, 5})',
                expect: "2 4",
              },
              {
                name: "valor 0 pede 0 cédulas",
                expr: "menosCedulas(0, new int[] {2, 5})",
                expect: "0",
              },
              {
                name: "valor que não se forma devolve -1",
                expr: 'menosCedulas(3, new int[] {2, 5}) + " " + menosCedulas(1, new int[] {2, 5})',
                expect: "-1 -1",
                hint: "Um valor impossível não pode entrar na conta de outro como se fosse 0.",
              },
              {
                name: "o caminho passa por um valor impossível",
                expr: "menosCedulas(6, new int[] {5, 2})",
                expect: "3",
                hint: "6 - 5 dá 1, que é impossível. Isso não impede 2 + 2 + 2.",
              },
              {
                name: "valor de 5 mil",
                expr: "menosCedulas(4999, new int[] {1, 7, 10, 25})",
                expect: "202",
                hint: "Guarde a resposta de cada valor num array e consulte antes de recalcular.",
              },
            ],
            hints: [
              "O subproblema é o valor que ainda falta. Só existem `valor + 1` respostas diferentes.",
              "Preencha um array de 1 até `valor`. Para cada `v` e cada cédula `c`, a resposta de `v - c` já está pronta: some 1.",
              "Marque com -1 o valor impossível e pule quando `melhor[v - c]` for -1. No fim, devolva `melhor[valor]`.",
            ],
            explain:
              "O custo virou `valor × cédulas`. A recursão pura refaz os mesmos valores tantas vezes que o de 5 mil não termina. Escolher sempre a maior cédula é um algoritmo guloso: rápido, e certo só quando o conjunto de cédulas ajuda. Antes de confiar num guloso, procure um contraexemplo pequeno, como o 6.",
          },
        },
      ],
    },
    {
      id: "em-voz-alta",
      title: "Resolva em voz alta",
      covers: ["be-estruturas-de-dados-e-algoritmos--metodo-de-resolucao"],
      blocks: [
        {
          k: "texto",
          text: "Numa entrevista de código, ou diante de um colega, o silêncio pesa mais que a resposta errada. Siga sempre a mesma sequência e diga cada passo:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Repita o enunciado e pergunte o que falta: pode vir vazio? repetido? negativo? qual o tamanho máximo?",
            "Diga a força bruta e o custo dela. Já é uma resposta, e mostra o que precisa melhorar.",
            "Aponte o trabalho repetido e procure a estrutura que o elimina.",
            "Combine o custo novo antes de escrever.",
            "Escreva, falando os nomes que escolheu.",
            "Passe um exemplo pequeno à mão, depois os limites que você levantou no primeiro passo.",
          ],
        },
        {
          k: "texto",
          text: "O tamanho máximo entrega quase tudo. Um computador comum faz algo como dezenas de milhões de operações simples em bem menos de um segundo. Com 100 mil itens, `O(n²)` são 10 bilhões, e está fora. `O(n log n)` são uns 2 milhões, e sobra tempo. Com 20 itens, até o exponencial cabe: 2 elevado a 20 é um milhão.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-sinal-do-enunciado",
            title: "Qual frase chama qual técnica?",
            level: "pratica",
            prompt:
              "Leia só a frase, como se fosse o começo de uma entrevista, e ligue à técnica que você proporia depois da força bruta.",
            pairs: [
              {
                left: "Acessos únicos: este visitante já apareceu hoje?",
                right: "Tabela de espalhamento",
              },
              {
                left: "Os 30 minutos seguidos com mais erros",
                right: "Janela deslizante",
              },
              {
                left: "O menor lote com que ainda dá tempo de terminar",
                right: "Busca binária na resposta",
              },
              {
                left: "As 5 vendas mais altas de um fluxo que não acaba",
                right: "Heap de tamanho fixo",
              },
              {
                left: "Menos apresentações entre duas pessoas de uma rede",
                right: "Busca em largura",
              },
              {
                left: "Compilar os módulos sem que falte o que cada um usa",
                right: "Ordenação topológica",
              },
              {
                left: "De quantos jeitos dá para somar 100 com moedas",
                right: "Programação dinâmica",
              },
            ],
            hints: [
              '"Seguidos" fala de vizinhos. "Menos passos" fala de distância. "Já apareceu" fala de memória.',
              "Se um valor serve e todos os maiores também, dá para cortar pela metade.",
            ],
            explain:
              "O enunciado muda de roupa e o sinal fica. Ao treinar, anote ao lado de cada problema a frase que entregou a técnica. Depois de uns trinta, você passa a ouvir o sinal antes de pensar em código.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "java",
    id: "ordem-de-subida",
    title: "Em que ordem sobem os serviços?",
    level: "desafio",
    prompt:
      "Depois de uma queda geral, os serviços precisam subir numa ordem que funcione. Escreva `ordemDeSubida(Map<String, List<String>> dependeDe)`, que devolve uma `List<String>`.\n- A chave é um serviço, e a lista traz os serviços que precisam estar no ar antes dele.\n- Um serviço pode aparecer só dentro de uma lista, sem ser chave. Ele não depende de ninguém e também entra na resposta.\n- A cada passo, entre os que já podem subir, sobe o primeiro em ordem alfabética.\n- Se houver um ciclo, lance `IllegalStateException` com a mensagem `não sobem: ` seguida de todos os que ficaram sem poder subir, em ordem alfabética, separados por vírgula e espaço: `não sobem: conta, loja`.\n- São até 10 mil serviços. Com tantos, procurar o próximo percorrendo todos a cada passo fica lento demais.",
    starter: `import java.util.*;

static List<String> ordemDeSubida(Map<String, List<String>> dependeDe) {
    // 1. quantas dependências faltam para cada um? e quem espera por quem?
    // 2. quem está em zero pode subir
    // 3. ao subir um, desconte dos que o esperavam
    return new ArrayList<>(dependeDe.keySet());
}
`,
    solution: `import java.util.*;

static List<String> ordemDeSubida(Map<String, List<String>> dependeDe) {
    Map<String, Integer> faltam = new HashMap<>();
    Map<String, List<String>> esperam = new HashMap<>();
    for (String servico : dependeDe.keySet()) {
        faltam.putIfAbsent(servico, 0);
        for (String antes : dependeDe.get(servico)) {
            faltam.putIfAbsent(antes, 0);
            faltam.merge(servico, 1, (a, b) -> a + b);
            esperam.computeIfAbsent(antes, k -> new ArrayList<>()).add(servico);
        }
    }

    Queue<String> livres = new PriorityQueue<>();
    for (String servico : faltam.keySet()) {
        if (faltam.get(servico) == 0) livres.offer(servico);
    }

    List<String> ordem = new ArrayList<>();
    while (!livres.isEmpty()) {
        String servico = livres.poll();
        ordem.add(servico);
        faltam.remove(servico);
        for (String depois : esperam.getOrDefault(servico, List.of())) {
            if (faltam.merge(depois, -1, (a, b) -> a + b) == 0) livres.offer(depois);
        }
    }

    if (!faltam.isEmpty()) {
        throw new IllegalStateException("não sobem: " + String.join(", ", new TreeSet<>(faltam.keySet())));
    }
    return ordem;
}
`,
    tests: [
      {
        name: "quem é dependência sobe antes",
        expr: 'ordemDeSubida(Map.of("loja", List.of("conta", "estoque"), "conta", List.of("banco"), "estoque", List.of("banco"), "banco", List.of()))',
        expect: "[banco, conta, estoque, loja]",
      },
      {
        name: "entre os que podem, sobe o primeiro do alfabeto",
        expr: 'ordemDeSubida(Map.of("zebra", List.of(), "agenda", List.of("zebra"), "mapa", List.of(), "bilhete", List.of("mapa")))',
        expect: "[mapa, bilhete, zebra, agenda]",
        hint: "`bilhete` fica livre assim que `mapa` sobe, e passa na frente de `zebra`. A escolha é refeita a cada passo.",
      },
      {
        name: "serviço que só aparece como dependência também sobe",
        expr: 'ordemDeSubida(Map.of("loja", List.of("cache")))',
        expect: "[cache, loja]",
        hint: "`cache` não é chave do mapa. Registre com zero quem aparece nas listas.",
      },
      {
        name: "sem serviços, lista vazia",
        expr: "ordemDeSubida(Map.of())",
        expect: "[]",
      },
      {
        name: "ciclo acusa todos os que ficaram presos",
        expr: '{ try { return "" + ordemDeSubida(Map.of("loja", List.of("conta"), "conta", List.of("loja"), "app", List.of("loja"), "banco", List.of())); } catch (IllegalStateException e) { return e.getMessage(); } }',
        expect: "não sobem: app, conta, loja",
        hint: "`app` não faz parte do ciclo, mas espera por ele e também não sobe. `banco` sobe.",
      },
      {
        name: "serviço que depende de si mesmo é um ciclo",
        expr: '{ try { return "" + ordemDeSubida(Map.of("fila", List.of("fila"))); } catch (IllegalStateException e) { return e.getMessage(); } }',
        expect: "não sobem: fila",
      },
      {
        name: "3 mil serviços em cadeia, do último nome para o primeiro",
        expr: '{ Map<String, List<String>> m = new HashMap<>(); for (int i = 0; i < 3000; i++) m.put("s" + (102999 - i), i == 0 ? List.of() : List.of("s" + (103000 - i))); List<String> o = ordemDeSubida(m); return o.size() + " " + o.get(0) + " " + o.get(2999); }',
        expect: "3000 s102999 s100000",
        hint: "Só quem acabou de chegar a zero interessa. Avise os que esperavam por ele em vez de olhar todos.",
      },
    ],
    hints: [
      "Monte dois mapas numa passada: quantas dependências faltam para cada serviço, e quem espera por cada um.",
      "Os que têm zero vão para uma `PriorityQueue`. Retire um, ponha na resposta, desconte 1 de quem o esperava e inclua os que chegaram a zero.",
      'Quando a fila esvazia, compare: quem não subiu está preso. `new TreeSet<>(...)` põe os nomes em ordem e `String.join(", ", ...)` monta o texto.',
    ],
    explain:
      "Você juntou mapa, heap e grafo. Cada serviço entra e sai do heap uma vez e cada dependência é descontada uma vez, então dobrar os serviços só dobra o trabalho, com um pouco a mais pelo heap. O Maven e o Gradle fazem essa mesma conta para decidir a ordem dos módulos, e o Spring também precisa de uma ordem assim para criar os objetos. É dela que sai a mensagem de dependência circular.",
  },
  recap: [
    "Dobre os dados e veja o que acontece com o trabalho: se quadruplica, é quadrático. O tempo de hoje prevê o de amanhã.",
    "O laço pode estar escondido em `contains`, `remove` e `+=` de texto. Pergunte o custo de cada linha dentro do laço.",
    "Um mapa responde se algo já passou. A janela aproveita a conta anterior.",
    "Heap pequeno guarda os maiores. Busca binária acha o primeiro valor que serve.",
    "Largura dá o menor número de passos, Dijkstra o menor peso, ordem topológica acusa o ciclo.",
    "Se a mesma conta volta, guarde a resposta. Diga a força bruta antes de melhorar.",
  ],
};
