import type { Lesson } from "@/domain/lesson";

const DOIS_SAQUES = `import java.util.*;

/** Uma conta com 100 e dois saques de 80. Executa os passos na ordem pedida. */
class Conta {
    int saldo = 100;
    int saiu = 0;
    final List<String> aprovados = new ArrayList<>();

    static Conta executa(List<String> passos) {
        List<String> nomes = List.of("lê", "confere", "grava");
        Conta conta = new Conta();
        Map<String, Integer> feitos = new TreeMap<>(Map.of("A", 0, "B", 0));
        Map<String, Integer> lido = new HashMap<>();
        for (String passo : passos) {
            String[] p = passo.split(" ");
            if (p.length != 2 || !feitos.containsKey(p[0]) || !nomes.contains(p[1])) {
                throw new IllegalArgumentException("não conheço o passo: " + passo);
            }
            int proximo = feitos.get(p[0]);
            if (proximo > 2 || !nomes.get(proximo).equals(p[1])) {
                throw new IllegalArgumentException("fora de ordem ou repetido: " + passo);
            }
            feitos.put(p[0], proximo + 1);
            if (p[1].equals("lê")) lido.put(p[0], conta.saldo);
            if (p[1].equals("confere") && lido.get(p[0]) >= 80) conta.aprovados.add(p[0]);
            if (p[1].equals("grava") && conta.aprovados.contains(p[0])) {
                conta.saldo = lido.get(p[0]) - 80;
                conta.saiu += 80;
            }
        }
        if (!feitos.equals(Map.of("A", 3, "B", 3))) {
            throw new IllegalArgumentException("faltam passos: " + feitos);
        }
        return conta;
    }
}
`;

const CELULA = `/** Imita um AtomicInteger disputado: outras threads mexem no valor logo antes da troca. */
class Celula {
    private int valor;
    private final int[] mexidas;
    private int usadas = 0;
    private int tentativas = 0;

    Celula(int valor, int... mexidas) {
        this.valor = valor;
        this.mexidas = mexidas;
    }

    int le() { return valor; }

    boolean troca(int esperado, int novo) {
        if (++tentativas > 1000) {
            throw new IllegalStateException("mil trocas recusadas: leia o valor de novo a cada volta");
        }
        if (usadas < mexidas.length) valor += mexidas[usadas++];
        if (valor != esperado) return false;
        valor = novo;
        return true;
    }
}
`;

const TRAVAS = `import java.util.*;

class Trava {
    private final int numero;
    private final List<String> diario;
    private int presa = 0;

    Trava(int numero, List<String> diario) {
        this.numero = numero;
        this.diario = diario;
    }

    void lock() {
        presa++;
        diario.add("pega " + numero);
    }

    void unlock() {
        if (presa == 0) throw new IllegalMonitorStateException("soltou a " + numero + " sem ter pegado");
        presa--;
        diario.add("solta " + numero);
    }

    boolean estaPresa() { return presa > 0; }
}

class Conta {
    final int numero;
    final Trava trava;
    private int saldo;

    Conta(int numero, int saldo, List<String> diario) {
        this.numero = numero;
        this.saldo = saldo;
        this.trava = new Trava(numero, diario);
    }

    int saldo() {
        exigeTrava();
        return saldo;
    }

    void soma(int centavos) {
        exigeTrava();
        saldo += centavos;
    }

    private void exigeTrava() {
        if (!trava.estaPresa()) throw new AssertionError("mexeu na conta " + numero + " sem a trava dela");
    }

    /** Só para os testes. */
    String resumo() { return numero + ":" + saldo + (trava.estaPresa() ? " presa" : " livre"); }
}
`;

export const lesson: Lesson = {
  topicId: "be-concorrencia-e-virtual-threads",
  opening:
    "Uma conta tem 100. Dois saques de 80 chegam no mesmo segundo, um pelo aplicativo e outro pelo caixa. O código confere o saldo antes de debitar, o teste passa, e mesmo assim os dois são aprovados. Saíram 160, e o saldo mostra 20. Você lê o método dez vezes, e ele está certo. Onde o dinheiro sumiu?",
  goal: "No fim você escreve a ordem de passos que quebra um código, diz o que `volatile` resolve, faz um saque seguro sem trava, transfere entre duas contas sem deadlock, calcula a vazão de um pool, acha o que trava uma composição de chamadas, limita virtual threads com um semáforo, escolhe a ferramenta para cada caso e lê um despejo de threads.",
  chapters: [
    {
      id: "tres-passos-que-parecem-um",
      title: "Três passos que parecem um",
      covers: ["be-concorrencia-e-virtual-threads--condicao-de-corrida"],
      blocks: [
        {
          k: "texto",
          text: "Thread é uma linha de execução. Um servidor tem várias ao mesmo tempo, todas mexendo nos mesmos objetos, e o sistema pode parar qualquer uma no meio de uma linha. Até `visitas++` são três passos: ler o valor, somar, gravar. Se duas threads leem 7, as duas gravam 8, e uma visita desaparece. Aqui, quatro threads somam 100 mil cada, e o certo seria 400 mil:",
        },
        {
          k: "terminal",
          title: "O mesmo programa, três vezes: `visitas++` e um `AtomicInteger`",
          lines: [
            { cmd: "java Contador" },
            { out: "287049 e 400000" },
            { cmd: "java Contador" },
            { out: "248346 e 400000" },
            { cmd: "java Contador" },
            { out: "324851 e 400000" },
          ],
        },
        {
          k: "texto",
          text: "Isso é uma condição de corrida: o resultado depende de quem chega primeiro. O número muda a cada execução, e com menos tráfego o erro some. Por isso um teste verde prova pouco. A prova é outra: escreva os passos de cada thread, um embaixo do outro, e procure uma ordem que dê errado. Se existe, um dia ela acontece. O jcstress, do OpenJDK, faz essa busca à força, repetindo o mesmo trecho milhões de vezes com as threads coladas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "a-ordem-que-quebra",
            title: "A ordem que aprova os dois",
            level: "aquecimento",
            prompt:
              "Os saques A e B querem 80 de uma conta com 100. Cada um faz três passos: `lê` o saldo, `confere` se o que leu basta e `grava` o que leu menos 80.\n\nReordene os seis passos em `ordem()` para que os dois sejam aprovados. Dentro de cada saque, a sequência não muda.",
            runtime: "java",
            setup: DOIS_SAQUES,
            starter: `static List<String> ordem() {
    return List.of(
            "A lê",
            "A confere",
            "A grava",
            "B lê",
            "B confere",
            "B grava");
}

public static void main(String[] args) {
    Conta conta = Conta.executa(ordem());
    System.out.println("aprovados: " + conta.aprovados);
    System.out.println("saiu " + conta.saiu + ", saldo " + conta.saldo);
}
`,
            solution: `static List<String> ordem() {
    return List.of(
            "A lê",
            "A confere",
            "B lê",
            "B confere",
            "A grava",
            "B grava");
}

public static void main(String[] args) {
    Conta conta = Conta.executa(ordem());
    System.out.println("aprovados: " + conta.aprovados);
    System.out.println("saiu " + conta.saiu + ", saldo " + conta.saldo);
}
`,
            tests: [
              {
                name: "usa os seis passos, cada saque na própria sequência",
                expr: '{ try { Conta.executa(ordem()); return "ok"; } catch (IllegalArgumentException e) { return e.getMessage(); } }',
                expect: "ok",
              },
              {
                name: "os dois saques são aprovados",
                hint: "O segundo precisa ler o saldo antes que o primeiro grave.",
                expr: "new TreeSet<>(Conta.executa(ordem()).aprovados)",
                expect: "[A, B]",
              },
              {
                name: "saíram 160 de uma conta com 100",
                expr: '{ Conta c = Conta.executa(ordem()); return c.saiu + " " + c.saldo; }',
                expect: "160 20",
              },
            ],
            hints: [
              "Na ordem original, B lê 20 e é recusado. O que ele precisaria ler para passar?",
              "Coloque a leitura de B em qualquer ponto antes de `A grava`.",
            ],
            explain:
              "Cada saque está certo sozinho. O defeito mora no intervalo entre ler e gravar, onde a decisão já ficou velha. Há várias ordens que quebram, e basta uma. A correção tem de fazer os três passos valerem como um só.",
          },
        },
        {
          k: "texto",
          text: "Antes de proteger, tente não dividir. Dado que só uma thread usa não tem corrida, e objeto imutável pode ser lido por todas: um `record` ou uma `List.copyOf` dispensam trava. O que sobra, o estado que precisa mesmo ser alterado por várias, é o assunto dos próximos capítulos.",
        },
      ],
    },
    {
      id: "o-que-uma-thread-ve-da-outra",
      title: "O que uma thread vê da outra",
      covers: ["be-concorrencia-e-virtual-threads--visibilidade-e-memoria"],
      blocks: [
        {
          k: "texto",
          text: "Há um segundo problema, mais estranho. O compilador e o processador guardam valores perto e reorganizam leituras, porque para uma thread só isso não faz diferença. Para a outra, faz: ela pode nunca ver o que você escreveu.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Parada.java (rode no seu computador)",
          code: `public class Parada {
    static boolean parar = false;

    public static void main(String[] args) throws InterruptedException {
        Thread robo = new Thread(() -> {
            long voltas = 0;
            while (!parar) voltas++;
            System.out.println("parou");
        });
        robo.start();
        Thread.sleep(1000);
        parar = true;
        System.out.println("pedi para parar");
    }
}`,
          notes: [
            {
              from: 7,
              text: "No JDK 21, o laço ainda girava quatro segundos depois do pedido: a thread seguia com o `false` que já tinha.",
            },
            {
              from: 2,
              text: "Com `static volatile boolean`, o mesmo programa imprime `parou` e termina.",
            },
          ],
        },
        {
          k: "texto",
          text: "O Java só promete que uma thread vê a escrita da outra quando existe uma ordem entre as duas, chamada de happens-before. Soltar uma trava vem antes de pegar a mesma trava. Escrever num campo `volatile` vem antes de ler esse campo. Enviar uma tarefa a um executor vem antes de ela começar. Sem uma dessas ligações, não há garantia, mesmo que funcione na sua máquina.",
        },
        {
          k: "texto",
          text: "E `volatile` para por aí. Ele garante que a leitura traga o último valor escrito, mas não junta passos: com `volatile`, `visitas++` continua sendo ler, somar e gravar, e continua perdendo visitas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "para-quem-volatile-basta",
            title: "Para quem `volatile` basta",
            level: "pratica",
            prompt:
              "Quatro campos são usados por várias threads. Qual deles fica correto só com `volatile`, sem trava e sem classe atômica?",
            options: [
              {
                text: "`boolean encerrando`, que uma thread liga uma única vez e as outras consultam a cada volta.",
                correct: true,
                feedback:
                  "Uma escreve, as outras leem, e a escrita não depende do valor anterior. Só faltava a visibilidade.",
              },
              {
                text: "`int visitas`, que cada requisição aumenta em um e que o painel lê de vez em quando.",
                correct: false,
                feedback:
                  "O valor novo depende do antigo. Entre ler e gravar, outra requisição pode entrar.",
              },
              {
                text: "`Map<String, Integer> estoque`, um `HashMap` que as threads de venda alteram com `put`.",
                correct: false,
                feedback:
                  "`volatile` cobre a referência, e não o que há dentro do mapa. Várias threads alterando um `HashMap` podem corrompê-lo.",
              },
              {
                text: "`int saldo`, que cada saque compara com o valor pedido antes de fazer a subtração.",
                correct: false,
                feedback:
                  "É o caso da abertura: ler, decidir e gravar. Ver o valor mais novo não impede que ele envelheça no passo seguinte.",
              },
            ],
            hints: [
              "Procure o campo cuja escrita não depende do que estava lá antes.",
              "Conte quantas threads escrevem em cada um.",
            ],
            explain:
              "`volatile` serve de aviso: alguém publica um valor pronto e os outros leem. Quando o valor novo nasce do antigo, ou quando a decisão depende dele, é preciso juntar os passos.",
          },
        },
      ],
    },
    {
      id: "junte-os-passos",
      title: "Junte os passos",
      covers: ["be-concorrencia-e-virtual-threads--locks-e-atomicos"],
      blocks: [
        {
          k: "texto",
          text: "`synchronized` põe uma trava em volta de um trecho: enquanto uma thread está dentro, as outras que pedem a mesma trava esperam. Vale para qualquer número de linhas e de campos, desde que todos os que mexem neles usem a mesma trava, inclusive quem só lê. `ReentrantLock` faz o mesmo com dois extras: você pode desistir de esperar e escolhe onde soltar, sempre num `finally`.",
        },
        {
          k: "tabela",
          caption: "Para um valor só, há ferramentas prontas",
          head: ["Ferramenta", "Quando"],
          rows: [
            ["`AtomicInteger`, `AtomicLong`", "Um número que várias threads alteram e leem"],
            ["`LongAdder`", "Contador muito disputado, lido de vez em quando"],
            [
              "`ConcurrentHashMap` com `merge` e `compute`",
              "Um valor por chave, alterado por muitas threads",
            ],
            ["`synchronized`, `ReentrantLock`", "Dois ou mais dados que mudam juntos"],
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Coleção segura, uso inseguro",
          text: "Num `ConcurrentHashMap`, cada operação sobre uma chave é atômica. Duas seguidas não são: em `if (!mapa.containsKey(k)) mapa.put(k, v)`, outra thread entra no meio, e a corrida da abertura volta. Use `putIfAbsent`, `computeIfAbsent` ou `merge`, que conferem e gravam numa chamada só.",
        },
        {
          k: "texto",
          text: 'Por baixo dos atômicos há uma ideia que vale conhecer, a de comparar e trocar: "se o valor ainda é 100, grave 20; senão, me avise". Ninguém espera em fila. Quem perde a disputa lê de novo, decide de novo e tenta outra vez. Em Java, o método é `compareAndSet(esperado, novo)`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-saque-sem-trava",
            title: "O saque sem trava",
            level: "pratica",
            prompt:
              "Já existe a classe `Celula`, que imita um `AtomicInteger` disputado:\n- `le()` devolve o valor atual.\n- `troca(esperado, novo)` grava e devolve `true` se o valor ainda é o esperado. Se outra thread mexeu, não grava e devolve `false`.\n\nEscreva `saca(saldo, valor)`: debita e devolve `true` se há saldo, ou devolve `false` sem alterar nada. O saldo nunca fica negativo, nem quando outra thread saca no meio.",
            runtime: "java",
            setup: CELULA,
            starter: `static boolean saca(Celula saldo, int valor) {
    int atual = saldo.le();
    if (atual < valor) return false;
    saldo.troca(atual, atual - valor);
    return true;
}

public static void main(String[] args) {
    Celula tranquila = new Celula(100);
    System.out.println(saca(tranquila, 80) + " " + tranquila.le());

    // outra thread saca 10 logo antes da primeira troca
    Celula disputada = new Celula(100, -10);
    System.out.println(saca(disputada, 80) + " " + disputada.le());
}
`,
            solution: `static boolean saca(Celula saldo, int valor) {
    while (true) {
        int atual = saldo.le();
        if (atual < valor) return false;
        if (saldo.troca(atual, atual - valor)) return true;
    }
}

public static void main(String[] args) {
    Celula tranquila = new Celula(100);
    System.out.println(saca(tranquila, 80) + " " + tranquila.le());

    // outra thread saca 10 logo antes da primeira troca
    Celula disputada = new Celula(100, -10);
    System.out.println(saca(disputada, 80) + " " + disputada.le());
}
`,
            tests: [
              {
                name: "sem disputa, debita",
                expr: '{ Celula c = new Celula(100); return saca(c, 80) + " " + c.le(); }',
                expect: "true 20",
              },
              {
                name: "saca até o último centavo",
                expr: '{ Celula c = new Celula(80); return saca(c, 80) + " " + c.le(); }',
                expect: "true 0",
              },
              {
                name: "sem saldo, recusa e não altera",
                expr: '{ Celula c = new Celula(50); return saca(c, 80) + " " + c.le(); }',
                expect: "false 50",
              },
              {
                name: "outra thread sacou 10 no meio: tenta de novo e consegue",
                hint: "`troca` devolveu `false`, e o débito não aconteceu. Leia o saldo de novo e repita.",
                expr: '{ Celula c = new Celula(100, -10); return saca(c, 80) + " " + c.le(); }',
                expect: "true 10",
              },
              {
                name: "outra thread sacou 50 no meio: agora não há saldo",
                hint: "Depois de ler de novo, a conferência também precisa ser refeita.",
                expr: '{ Celula c = new Celula(100, -50); return saca(c, 80) + " " + c.le(); }',
                expect: "false 50",
              },
              {
                name: "três mexidas seguidas",
                hint: "Uma segunda tentativa não basta. Repita até a troca acontecer ou o saldo não dar.",
                expr: '{ Celula c = new Celula(100, 5, 5, -20); return saca(c, 80) + " " + c.le(); }',
                expect: "true 10",
              },
              {
                name: "quinhentas mexidas seguidas, e o saldo continua dando",
                hint: "Não há número certo de tentativas. Só dois resultados encerram o laço: a troca aconteceu ou o saldo não dá.",
                expr: '{ int[] m = new int[500]; for (int i = 0; i < 500; i++) m[i] = i % 2 == 0 ? 1 : -1; Celula c = new Celula(100, m); return saca(c, 80) + " " + c.le(); }',
                expect: "true 20",
              },
            ],
            hints: [
              "O valor devolvido por `troca` está sendo ignorado. O que ele conta?",
              "Os três passos, ler, conferir e trocar, precisam se repetir juntos dentro de um laço.",
            ],
            explain:
              "A decisão só vale se nada mudou desde a leitura, e é isso que a troca confere. Com `AtomicInteger`, o laço é igual, com `get` e `compareAndSet`. No banco de dados a mesma ideia aparece como `update ... where saldo >= 80`.",
          },
        },
      ],
    },
    {
      id: "duas-travas-duas-ordens",
      title: "Duas travas, duas ordens",
      covers: ["be-concorrencia-e-virtual-threads--deadlock"],
      blocks: [
        {
          k: "texto",
          text: "Transferir mexe em duas contas, então pede duas travas. Ana transfere para Rui: a thread pega a trava de Ana e quer a de Rui. No mesmo instante, Rui transfere para Ana: a outra pega a de Rui e quer a de Ana. Cada uma segura o que a outra espera, e nenhuma solta. Isso é deadlock. Não há exceção nem mensagem, só requisições que nunca voltam.",
        },
        {
          k: "diagrama",
          caption: "O círculo que nunca se desfaz: cada seta é uma espera",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "p1", label: "pix-1", hint: "segura a trava de Ana" },
              { id: "p2", label: "pix-2", hint: "segura a trava de Rui" },
            ],
            edges: [
              { from: "p1", to: "p2", label: "quer a de Rui" },
              { from: "p2", to: "p1", label: "quer a de Ana" },
            ],
          },
        },
        {
          k: "texto",
          text: "A saída clássica é combinar uma ordem fixa: todo mundo pega primeiro a trava da conta de menor número, não importa quem paga. Sem ordens opostas, não há círculo. Quando não dá para combinar, `ReentrantLock.tryLock(2, TimeUnit.SECONDS)` desiste depois do prazo, e o código solta o que tem e responde com erro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "transfira-sem-travar",
            title: "Transfira sem travar",
            level: "pratica",
            prompt:
              "Já existe `Conta`, com `numero`, `saldo()`, `soma(centavos)` e uma `trava` com `lock()` e `unlock()`. Mexer no saldo sem a trava da conta é erro.\n\nCorrija `transfere(de, para, valor)`:\n1. Pega as duas travas sempre na mesma ordem: a da conta de menor número primeiro.\n2. Sem saldo, lança `IllegalStateException` e não move nada.\n3. Solta as duas em qualquer caso, inclusive quando lança a exceção.",
            runtime: "java",
            setup: TRAVAS,
            starter: `static void transfere(Conta de, Conta para, int valor) {
    de.trava.lock();
    para.trava.lock();
    if (de.saldo() < valor) {
        throw new IllegalStateException("saldo insuficiente");
    }
    de.soma(-valor);
    para.soma(valor);
    para.trava.unlock();
    de.trava.unlock();
}

public static void main(String[] args) {
    List<String> diario = new ArrayList<>();
    Conta ana = new Conta(1, 1000, diario);
    Conta rui = new Conta(2, 1000, diario);
    transfere(ana, rui, 100);
    transfere(rui, ana, 50);
    System.out.println(diario);
    System.out.println(ana.resumo() + " | " + rui.resumo());
}
`,
            solution: `static void transfere(Conta de, Conta para, int valor) {
    Conta primeira = de.numero < para.numero ? de : para;
    Conta segunda = primeira == de ? para : de;

    primeira.trava.lock();
    try {
        segunda.trava.lock();
        try {
            if (de.saldo() < valor) {
                throw new IllegalStateException("saldo insuficiente");
            }
            de.soma(-valor);
            para.soma(valor);
        } finally {
            segunda.trava.unlock();
        }
    } finally {
        primeira.trava.unlock();
    }
}

public static void main(String[] args) {
    List<String> diario = new ArrayList<>();
    Conta ana = new Conta(1, 1000, diario);
    Conta rui = new Conta(2, 1000, diario);
    transfere(ana, rui, 100);
    transfere(rui, ana, 50);
    System.out.println(diario);
    System.out.println(ana.resumo() + " | " + rui.resumo());
}
`,
            tests: [
              {
                name: "move o valor e solta as travas",
                expr: '{ List<String> d = new ArrayList<>(); Conta a = new Conta(1, 1000, d); Conta b = new Conta(2, 500, d); transfere(a, b, 1000); return a.resumo() + " | " + b.resumo(); }',
                expect: "1:0 livre | 2:1500 livre",
              },
              {
                name: "da conta 1 para a 2, pega a 1 primeiro",
                expr: "{ List<String> d = new ArrayList<>(); transfere(new Conta(1, 10, d), new Conta(2, 10, d), 5); return d.subList(0, 2); }",
                expect: "[pega 1, pega 2]",
              },
              {
                name: "da conta 2 para a 1, pega a 1 primeiro também",
                hint: "A ordem não pode depender de quem paga. Compare os números das contas antes do primeiro `lock`.",
                expr: "{ List<String> d = new ArrayList<>(); transfere(new Conta(2, 10, d), new Conta(1, 10, d), 5); return d.subList(0, 2); }",
                expect: "[pega 1, pega 2]",
              },
              {
                name: "sem saldo: exceção, nada se move e as duas ficam livres",
                hint: "A exceção pula os `unlock` do fim do método. O lugar deles é um `finally`.",
                expr: '{ List<String> d = new ArrayList<>(); Conta a = new Conta(7, 10, d); Conta b = new Conta(3, 20, d); String r; try { transfere(a, b, 11); r = "moveu"; } catch (IllegalStateException e) { r = "recusou"; } return r + " " + a.resumo() + " | " + b.resumo(); }',
                expect: "recusou 7:10 livre | 3:20 livre",
              },
            ],
            hints: [
              "Descubra qual é a primeira e qual é a segunda antes de travar. Depois, `de` e `para` só importam na hora de somar.",
              "Um `try` com `finally` para cada trava, um dentro do outro, garante a soltura até se o segundo `lock` falhar.",
            ],
            explain:
              "Com a ordem fixa, quem chega depois espera na primeira trava sem segurar nada. O `finally` cobre o outro jeito de parar tudo: uma trava esquecida depois de um erro prende a próxima requisição para sempre.",
          },
        },
        {
          k: "texto",
          text: "Em produção, você descobre um deadlock pelo despejo de threads: `jcmd <pid> Thread.print` mostra o que cada uma faz e qual trava segura ou espera. Ele não derruba o processo, mas o pausa por instantes, conforme o número de threads. Você vai ler um no desafio.",
        },
      ],
    },
    {
      id: "quem-executa-e-onde-espera",
      title: "Quem executa e onde espera",
      covers: ["be-concorrencia-e-virtual-threads--executores"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém cria uma `Thread` por requisição na mão. Um `ExecutorService` tem uma fila de tarefas e um grupo de threads que as consome, o pool. Você entrega a tarefa com `submit` e recebe um `Future`, que guarda o resultado para depois. Num `try` com recurso, o `close` espera as tarefas terminarem e encerra o pool. Sem isso, o programa não termina: as threads do pool continuam vivas, esperando trabalho.",
        },
        {
          k: "texto",
          text: "O tamanho depende do que a tarefa faz. Se ela calcula, mais threads que núcleos só trocam de lugar: comece com o número de núcleos. Se ela espera por rede ou banco, a thread fica parada, e cabem muito mais. A conta é simples: um pool de 50, com tarefas que esperam 100 ms, faz no máximo 500 por segundo.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A fila sem fim",
          text: "`Executors.newFixedThreadPool` limita as threads e deixa a fila sem limite. Se as tarefas chegam mais rápido do que saem, a fila cresce até a memória acabar, e todo mundo espera cada vez mais. Com `ThreadPoolExecutor` você escolhe uma fila com tamanho, como `new ArrayBlockingQueue<>(1000)`, e o que acontece quando ela enche. Recusar cedo é melhor que cair tarde.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-tempo-o-pool-leva",
            title: "Quanto tempo o pool leva",
            level: "pratica",
            prompt:
              "Você precisa enviar 3.000 avisos. Cada envio espera 200 ms pela resposta de outro serviço, quase sem usar processador. O pool tem 40 threads, e os 3.000 envios entram na fila de uma vez. Em quantos segundos, mais ou menos, o último termina?",
            answer: 15,
            tolerance: 0.5,
            unit: "s",
            hints: [
              "Em cada rodada de 200 ms, quantos envios terminam?",
              "Divida os envios pelas threads para achar o número de rodadas.",
            ],
            explain:
              "São 75 rodadas de 200 ms. Uma medição real da mesma conta, com 2.000 tarefas de 100 ms num pool de 50, deu 4.055 ms contra os 4.000 calculados. O processador fica parado o tempo todo, e o que falta é thread para esperar.",
          },
        },
      ],
    },
    {
      id: "chamadas-que-se-juntam",
      title: "Chamadas que se juntam",
      covers: ["be-concorrencia-e-virtual-threads--completablefuture"],
      blocks: [
        {
          k: "texto",
          text: "Uma página precisa de preço, estoque e nota, de três serviços que não dependem um do outro. Em fila, os tempos somam. Juntas, a página leva o tempo da mais lenta. `CompletableFuture` dispara cada uma e descreve o que fazer com os resultados.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Trecho (rode no seu computador)",
          code: `var preco = CompletableFuture.supplyAsync(() -> precos.busca(id), executor);
var frete = CompletableFuture.supplyAsync(() -> fretes.busca(id), executor);

var total = preco.thenCombine(frete, Integer::sum);

var nota = CompletableFuture.supplyAsync(() -> notas.busca(id), executor)
        .orTimeout(500, TimeUnit.MILLISECONDS)
        .exceptionally(erro -> "sem nota");

return new Pagina(total.join(), nota.join());`,
          notes: [
            { from: 1, to: 2, text: "As duas já estão correndo. Nenhuma linha esperou até aqui." },
            { from: 7, to: 8, text: "Passou do prazo ou falhou? A página sai sem a nota." },
            { from: 10, text: "O `join` fica no fim, depois de tudo disparado." },
          ],
        },
        {
          k: "texto",
          text: "Com preço em 300 ms e frete em 400 ms, a soma ficou pronta em cerca de 413 ms numa medição real, e não em 700. O `executor` explícito também conta. Sem ele, a tarefa vai para um pool comum, dividido por todo o processo e com mais ou menos uma thread por núcleo. Umas poucas chamadas lentas ali param quem não tem nada a ver com a sua página.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-pagina-em-fila",
            title: "Por que a página continua lenta?",
            level: "pratica",
            prompt:
              "A página deveria levar o tempo da chamada mais lenta. Duas linhas atrapalham: uma faz as chamadas voltarem a ser em fila, e outra manda a espera para o pool comum. Marque as duas.",
            lang: "java",
            code: `Pagina monta(long id) {
    var preco = CompletableFuture
            .supplyAsync(() -> precos.busca(id), executor)
            .orTimeout(300, TimeUnit.MILLISECONDS);

    var estoque = CompletableFuture
            .supplyAsync(() -> estoques.busca(id))
            .orTimeout(300, TimeUnit.MILLISECONDS);
    int emEstoque = estoque.join();

    var nota = CompletableFuture
            .supplyAsync(() -> notas.busca(id), executor)
            .orTimeout(300, TimeUnit.MILLISECONDS)
            .exceptionally(erro -> SEM_NOTA);

    return new Pagina(preco.join(), emEstoque, nota.join());
}`,
            lines: [7, 9],
            hints: [
              "Compare as três chamadas a `supplyAsync`, argumento por argumento.",
              "Quando a busca da nota começa? Procure o que precisa terminar antes dela.",
            ],
            explain:
              "Na linha 9, o `join` para o método até o estoque responder, e só depois a nota é disparada: o tempo dela soma no fim. Na 7, falta o `executor`. Os dois `join` da linha 16 estão certos, porque a essa altura tudo já corre.",
          },
        },
      ],
    },
    {
      id: "uma-thread-por-tarefa",
      title: "Uma thread por tarefa",
      covers: [
        "be-concorrencia-e-virtual-threads--virtual-threads",
        "be-concorrencia-e-virtual-threads--limites-das-virtual-threads",
      ],
      blocks: [
        {
          k: "texto",
          text: "A thread comum é do sistema operacional e custa caro, por isso existe pool. A virtual thread, definitiva desde o Java 21, é da JVM. Quando ela espera por rede, a JVM a tira da thread do sistema, chamada de portadora, e põe outra no lugar. Milhares esperam ao mesmo tempo sem ocupar milhares de threads caras. Então mude o hábito: uma virtual thread por tarefa, e nada de pool.",
        },
        {
          k: "terminal",
          title: "2.000 tarefas que esperam 100 ms, JDK 21, máquina de 8 núcleos",
          lines: [
            { cmd: "java Vt.java" },
            {
              out: "pool de 50 2000 tarefas de 100 ms: 4055 ms\nvirtual 2000 tarefas de 100 ms: 190 ms\nvirtual com Semaphore(50): 4026 ms",
            },
          ],
        },
        {
          k: "texto",
          text: "Cada tarefa continuou levando 100 ms. O que mudou foi quantas esperam juntas. Se a tarefa calcula em vez de esperar, não há ganho: o limite volta a ser o número de núcleos.",
        },
        {
          k: "texto",
          text: "A terceira linha mostra o que vem depois. Sem o pool, 2.000 chamadas chegam ao banco de uma vez, e ele não tem 2.000 conexões. A espera muda de lugar. Limite o recurso, e não as threads: o pool de conexões já faz isso, e para uma API de terceiros use um `Semaphore`, que entrega um número fixo de vagas.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Quando a portadora fica presa",
          text: "No Java 21, uma virtual thread que espera dentro de um bloco `synchronized` segura a portadora junto. A partir do Java 24 isso acabou, e o que ainda prende é código nativo. No 21, troque por `ReentrantLock` nos trechos que fazem entrada e saída.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "vinte-vagas-no-parceiro",
            title: "Vinte vagas no parceiro",
            level: "pratica",
            prompt:
              "O parceiro aceita no máximo 20 consultas ao mesmo tempo. Complete o código: uma virtual thread por pedido, nunca mais de 20 dentro do parceiro, e a vaga volta mesmo se a consulta falhar.",
            lang: "java",
            template: `static final Semaphore VAGAS = new Semaphore({{1}});

Resposta consulta(Pedido pedido) throws InterruptedException {
    VAGAS.{{2}}();
    try {
        return parceiro.consulta(pedido);
    } finally {
        VAGAS.{{3}}();
    }
}

List<Resposta> consultaTodos(List<Pedido> pedidos)
        throws InterruptedException, ExecutionException {
    try (var executor = Executors.{{4}}()) {
        List<Future<Resposta>> futuros = new ArrayList<>();
        for (Pedido pedido : pedidos) {
            futuros.add(executor.submit(() -> consulta(pedido)));
        }
        List<Resposta> respostas = new ArrayList<>();
        for (Future<Resposta> futuro : futuros) {
            respostas.add(futuro.get());
        }
        return respostas;
    }
}`,
            blanks: [
              { accept: ["20"] },
              { accept: ["acquire", "acquire()"] },
              { accept: ["release", "release()"] },
              { accept: ["newVirtualThreadPerTaskExecutor", "newVirtualThreadPerTaskExecutor()"] },
            ],
            hints: [
              "O semáforo tem dois verbos: um pega a vaga, esperando se não houver, e o outro a devolve. Em inglês, adquirir e liberar.",
              "O nome do executor descreve o que ele faz: nova thread virtual por tarefa.",
            ],
            explain:
              "Com 5 mil pedidos, nascem 5 mil virtual threads, e 4.980 esperam a vaga sem custo relevante. O `acquire` fica antes do `try`: se ele for interrompido, não há vaga para devolver. O `get` no fim importa: a exceção de uma tarefa fica guardada no `Future`, e quem nunca o lê não fica sabendo da falha. Um pool de 20 virtual threads daria o mesmo limite, mas amarraria todas as tarefas a ele, e não só as do parceiro.",
          },
        },
      ],
    },
    {
      id: "um-grupo-que-termina-junto",
      title: "Um grupo que termina junto",
      covers: ["be-concorrencia-e-virtual-threads--concorrencia-estruturada"],
      blocks: [
        {
          k: "texto",
          text: "Com chamadas soltas, uma falha e as outras continuam gastando recurso para uma página que já deu erro. Na concorrência estruturada, as subtarefas pertencem a um bloco. O bloco só termina quando todas terminam, e a falha de uma cancela as demais.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Trecho com a API em prévia do Java 27",
          code: `try (var grupo = StructuredTaskScope.open()) {
    var preco = grupo.fork(() -> precos.busca(id));
    var estoque = grupo.fork(() -> estoques.busca(id));

    grupo.join();

    return new Pagina(preco.get(), estoque.get());
}`,
          notes: [
            { from: 2, to: 3, text: "Cada `fork` roda em uma virtual thread." },
            { from: 5, text: "Espera todas. Se uma falhar, cancela as outras e lança exceção." },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Ainda em prévia",
          text: "Até o Java 27, `StructuredTaskScope` exige `--enable-preview`, e os métodos mudaram entre as versões: o que você lê num artigo do Java 21 não compila hoje. Aprenda a ideia, e confira o estado na documentação da sua versão antes de levar para produção.",
        },
        {
          k: "texto",
          text: "O parente dela já é definitivo desde o Java 25. `ScopedValue` compartilha um dado com tudo o que roda dentro de um bloco, sem passá-lo de parâmetro em parâmetro. É a escolha para o usuário da requisição, no lugar do antigo `ThreadLocal`: o valor não muda no meio e some sozinho no fim do bloco.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "a-ferramenta-certa",
            title: "A ferramenta certa",
            level: "pratica",
            prompt: "Ligue cada situação à ferramenta mais simples que a resolve.",
            pairs: [
              {
                left: "Milhares de threads somam visitas, e o painel lê o total uma vez por minuto",
                right: "`LongAdder`",
              },
              {
                left: "Contar vendas por produto, com várias threads gravando na mesma tabela em memória",
                right: "`ConcurrentHashMap.merge`",
              },
              {
                left: "Um aviso de encerramento que uma única thread liga e as outras só consultam",
                right: "Campo `volatile`",
              },
              {
                left: "Dois campos do mesmo objeto que precisam mudar juntos",
                right: "`synchronized`",
              },
              {
                left: "No máximo 10 chamadas simultâneas a uma API paga",
                right: "`Semaphore`",
              },
              {
                left: "Três consultas em que a falha de uma torna as outras inúteis",
                right: "`StructuredTaskScope`",
              },
            ],
            hints: [
              "Comece pelas que falam de um valor só, e deixe para o fim as que falam de um grupo de tarefas.",
              "Duas delas são contadores. Uma tem uma chave, e a outra não.",
            ],
            explain:
              "A ordem para escolher é quase sempre esta: dá para não compartilhar? Se não dá, é um valor só? Então atômico, somador ou mapa. São vários que mudam juntos? Então trava. Limitar acesso e agrupar tarefas são outros problemas, com outras ferramentas.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "o-despejo-das-tres-da-manha",
    title: "O despejo das três da manhã",
    level: "desafio",
    prompt:
      "O serviço de contas parou de responder às transferências. Este é um trecho do `jcmd <pid> Thread.print`, sem o resumo do fim e com cabeçalhos e pilhas encurtados. Há três threads em `BLOCKED`, mas só duas formam o deadlock: a terceira está apenas na fila de uma trava ocupada.\n\nMarque as quatro linhas que provam o círculo: nas duas threads presas, a trava que cada uma espera e a que cada uma segura.",
    lang: "texto",
    code: `"pix-1" #20 [44841] prio=5 waiting for monitor entry
   java.lang.Thread.State: BLOCKED (on object monitor)
	at Banco.transfere(Banco.java:12)
	- waiting to lock <0x00000006a1c14748> (a Banco$Conta)
	- locked <0x00000006a1c14738> (a Banco$Conta)
	at Banco.lambda$main$0(Banco.java:31)

"extrato" #21 [44842] prio=5 waiting for monitor entry
   java.lang.Thread.State: BLOCKED (on object monitor)
	at Banco.extrato(Banco.java:20)
	- waiting to lock <0x00000006a1c14738> (a Banco$Conta)
	at Banco.lambda$main$1(Banco.java:32)

"relatorio" #22 [44843] prio=5 waiting on condition
   java.lang.Thread.State: TIMED_WAITING (sleeping)
	at java.lang.Thread.sleep(java.base@21.0.13.1/Thread.java:509)
	at Banco.pausa(Banco.java:25)
	at Banco.lambda$main$2(Banco.java:33)

"pix-2" #23 [44844] prio=5 waiting for monitor entry
   java.lang.Thread.State: BLOCKED (on object monitor)
	at Banco.transfere(Banco.java:12)
	- waiting to lock <0x00000006a1c14738> (a Banco$Conta)
	- locked <0x00000006a1c14748> (a Banco$Conta)
	at Banco.lambda$main$3(Banco.java:34)`,
    lines: [4, 5, 23, 24],
    hints: [
      "Cada trava tem um endereço entre `<` e `>`. Aqui são só dois, e eles diferem apenas no penúltimo algarismo: um termina em `748`, e o outro em `738`.",
      "Quem está no círculo espera uma trava e segura outra. Quem só espera não prende ninguém.",
      "Siga o endereço que `pix-1` espera e procure quem escreveu `locked` ao lado dele.",
    ],
    explain:
      "`pix-1` segura a `738` e espera a `748`; `pix-2` segura a `748` e espera a `738`. A `extrato` espera a `738`, e vai andar assim que o círculo se desfizer. As duas presas estão na mesma linha, `Banco.java:12`, com as contas em papéis trocados: é a transferência sem ordem fixa. O comando completo ainda escreve `Found one Java-level deadlock` no fim, mas saber ler a pilha vale também para fila e lentidão, que ele não aponta.",
  },
  recap: [
    "Corrida é decidir com um valor que já envelheceu. Prove com a ordem de passos, e não com o teste verde.",
    "Primeiro tente não dividir: dado de uma thread só, ou imutável, dispensa trava.",
    "`volatile` garante ver o último valor. Para ler, decidir e gravar de uma vez, use atômico ou trava.",
    "Duas travas, sempre na mesma ordem, soltas no `finally`.",
    "Pool para cálculo tem o tamanho dos núcleos, e a fila precisa de limite.",
    "Virtual thread é uma por tarefa, para espera. Quem limita é o `Semaphore` ou o pool de conexões.",
  ],
};
