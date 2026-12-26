# Motor Java: manual de quem escreve aula

O motor compila e executa um subconjunto de Java 21 dentro do navegador, com verificação de tipos de verdade. Código em `src/engines/java/`; contrato em `src/application/practice/runner.ts`; formato do exercício em `src/domain/lesson.ts`.

- [O que ele garante](#o-que-ele-garante)
- [Formas de código aceitas](#formas-de-código-aceitas)
- [Testes](#testes)
- [Armadilhas de quem escreve exercício](#armadilhas-de-quem-escreve-exercício)
- [Erros que você pode mostrar na aula](#erros-que-você-pode-mostrar-na-aula)
- [Três exercícios prontos](#três-exercícios-prontos)
- [O que funciona](#o-que-funciona)
- [O que não é simulado](#o-que-não-é-simulado)
- [Onde ele difere do JDK](#onde-ele-difere-do-jdk)
- [Como conferir](#como-conferir)

## O que ele garante

- **Mesma saída do JDK 21** no que está em [O que funciona](#o-que-funciona): estouro de `int`, divisão inteira, `float` e `double`, ordem de iteração do `HashMap`, sorteio com semente, texto de `toString`.
- **Código que não compila não roda.** Tipo incompatível, variável sem valor, `return` faltando, exceção verificada sem tratamento, `final` alterado, genérico errado, interface incompleta. A linha é a do `javac`.
- **Exceção como na JVM:** tipo, mensagem e linha, com `Caused by`.
- **O que ele não conhece vira `nao-suportado`,** dizendo o quê. Isso nunca conta como erro da pessoa. Se um exercício seu cair nisso, mude o exercício.
- **Nada trava a página.** O programa para em 60 milhões de passos (uma volta de laço ou uma chamada é um passo), 10 segundos, 6 milhões de objetos ou 200 mil caracteres impressos. Recursão sem fim é `StackOverflowError`.

Toda resposta traz a explicação em português e, em `original`, o texto que o `javac` ou a JVM daria.

### Avisos

O código que compila mas tem cara de engano recebe um aviso, que não reprova:

| Caso | Quem mais avisa |
|---|---|
| `if (x > 5);` | `javac -Xlint:empty` |
| `case` que continua no seguinte por falta de `break` | `javac -Xlint:fallthrough` |
| `for (...);` e `while (...);` | IDEs |
| `==` entre dois `String`, ou entre dois `Integer`, `Double` e parecidos | IDEs |
| `double media = soma / n;` com dois inteiros | IDEs |

Se o seu exercício é justamente achar um desses, o aviso entrega a resposta depois do primeiro "Verificar". Para isso, use `achar-linha` ou `prever`, que não passam pelo editor.

## Formas de código aceitas

| Forma | "Executar" | `expr` nos testes |
|---|---|---|
| `public class Main` com `main` | roda o `main` | enxerga tudo o que a `Main` tem, até o que é `private` |
| Várias classes no arquivo, com `main` em qualquer uma | roda o `main` da `Main` ou, sem ela, o da primeira que tiver | cria objetos e chama o que não é `private` |
| Arquivo compacto: `void main()` e métodos soltos, sem classe | roda o `main` | chama os métodos soltos |
| Só métodos, com ou sem `static` | avisa que não há `main` | chama os métodos |
| Só classes, `record`, `enum` ou interfaces | avisa que não há `main` | cria objetos |

Escolha pela aula. Para praticar um método, "só métodos" tira o ruído de `public static void main`. Para praticar classes, "só classes" deixa a pessoa escrever o tipo inteiro. Para um programa que lê e imprime, use a `Main`.

- `main` pode ter ou não `String[] args`, ser ou não `static`.
- No arquivo compacto as coleções e afins já vêm importadas e `IO.println` existe, como no Java 25. **No Java 21 isso ainda não existia:** lá, o arquivo compacto precisa de `--enable-preview` e dos `import`. Se a aula manda a pessoa repetir no computador dela, prefira a `Main`.
- Nas outras formas, falta de `import` é erro, como no `javac`. Deixe os `import` no `starter`, para a pessoa ver que existem.
- `package` no começo é aceito e ignorado. Só existe um arquivo: não dá para ensinar visibilidade entre pacotes aqui.
- Métodos soltos sem classe não compilam no computador da pessoa. Diga isso uma vez na aula, em uma frase.

### `setup`

Código escondido, que vem antes do código da pessoa e não desloca o número das linhas dela. Bom para `record` de apoio, interface a cumprir ou classe pronta.

- Diga no enunciado o que existe ali: `O registro já existe: record Pedido(int numero, String cliente)`.
- `import` no `setup` também vale para o código da pessoa, e o `import` dela pode vir depois.
- Não repita no `setup` um nome que o `starter` declara: duas classes iguais são erro de compilação.

## Testes

Cada teste usa **um** entre `expr` e `stdout`. Os dois tipos podem conviver no mesmo exercício. Todo teste roda num programa novo, com os campos `static` do zero.

### `expr`

Avaliada depois do código da pessoa. **O `main` não roda.** O resultado vira texto com `String.valueOf`, e o texto precisa ser igual a `expect`, letra por letra.

| Tipo do resultado | Vira texto como |
|---|---|
| `int`, `long`, `boolean`, `char` | `42`, `42`, `true`, `c` (sem aspas e sem `L`) |
| `double` | `5.0`, `0.1`, `1.0E7` a partir de 10 milhões |
| `String` | o texto, sem aspas |
| `null` | `null` |
| lista, conjunto, mapa | `[1, 2]`, `{a=1, b=2}` |
| `record` | `Ponto[x=1, y=2]` |
| array | `[I@1b2c3d`: use `Arrays.toString(...)` |
| objeto sem `toString` | `Conta@1b2c3d`: compare um campo ou um método |

`void` não tem valor, então `expr: "deposita(10)"` não funciona. Para mais de um passo, abra chaves e termine com `return`:

```java
{ Conta c = new Conta(100); c.deposita(50); return c.saldo(); }
```

Dentro do bloco vale tudo o que vale num método. Exceção esperada:

```java
{ try { new Conta(100).saca(200); return "aceitou"; } catch (IllegalArgumentException e) { return "recusou"; } }
```

As coleções, `Collectors`, `BigDecimal` e o resto da biblioteca já estão importados dentro de `expr`, mesmo que a pessoa não tenha importado.

Se a expressão não combina com o código (método com outro nome, parâmetro de outro tipo), só aquele teste falha, com a explicação "o teste não encaixou no seu código". Isso é útil para cobrar assinatura.

A expressão passa por todas as conferências do compilador, como o código da pessoa: variável sem valor, `return` faltando, `catch` de exceção verificada que ninguém lança. Use isso para cobrar o que só o compilador vê. Este teste só passa se `Forma` for `sealed` com essas duas formas, porque o `switch` não tem `default`:

```java
{ Forma f = new Circulo(1); return switch (f) { case Circulo c -> "circulo"; case Quadrado q -> "quadrado"; }; }
```

### `stdout` e `stdin`

`stdout` roda o `main` e compara a saída inteira, sem contar espaço no fim da linha nem linha vazia no fim. `stdin` do teste alimenta `Scanner`, `BufferedReader` ou `System.in`.

```ts
{ name: "duas notas", stdin: "7\n8.5\n", stdout: "Média: 7.75" }
```

O que vai para `System.err` não conta nos testes. É o caso de `e.printStackTrace()`. Em "Executar" ele aparece no mesmo quadro da saída, na ordem em que o programa escreveu; no terminal, os dois canais também saem na mesma tela, mas `java Main > saida.txt` só grava a saída. `System.exit(0)` termina bem. Outro código é erro de execução.

## Armadilhas de quem escreve exercício

1. **Não compare a ordem de um `HashMap` ou `HashSet`.** O motor imprime na ordem do JDK, mas quem usou `TreeMap` também acertou. Compare com `equals`: `conta(l).equals(Map.of("a", 2, "b", 1))` e `expect: "true"`. Ou leia uma chave por vez, que dá mensagem melhor quando falha.
2. **Nunca dependa da ordem de `Set.of` e `Map.of`.** No JDK ela muda a cada execução. No motor, é a ordem em que você escreveu.
3. **Lista passada pelo teste:** `List.of(...)` não aceita alteração. Se o método pode ordenar a lista recebida, passe `new ArrayList<>(List.of(...))`. Se não pode, `List.of` já cobra isso.
4. **`double` em `expect`:** 0.1 + 0.2 é `0.30000000000000004`. Escolha valores exatos em binário (0.5, 1.25), use centavos em `int` ou compare com folga: `Math.abs(media(l) - 7.33) < 0.01`.
5. **`String.format("%.2f", x)` usa ponto,** porque o motor roda em inglês. Num computador em português sai vírgula. Se a aula mostra formatação, passe o idioma: `String.format(Locale.of("pt", "BR"), "%,.2f", 1234.5)` dá `1.234,50` nos dois. A leitura tem o mesmo problema: `Scanner.nextDouble()` aceita `8.5` aqui e lança `InputMismatchException` num computador em português. Use `new Scanner(System.in).useLocale(Locale.US)` ou leia centavos em `int`.
6. **Data de hoje, hora e `new Random()` sem semente mudam** a cada execução. Receba a data por parâmetro (`LocalDate.of(2026, 3, 1)`) e use `new Random(42)`, que sorteia igual ao JDK.
7. **O `starter` precisa compilar.** Método que devolve valor começa com um `return` errado e plausível, não vazio. Variável declarada sem valor e lida depois não compila.
8. **Exercício de corrigir erro de compilação é a exceção:** ali o `starter` não compila de propósito, e isso é válido. A pessoa vê a mensagem do `javac` e a explicação.
9. **Teste o jeito alternativo de acertar.** Se dá para resolver com laço ou com `Stream`, os dois precisam passar. Não teste o nome de variável local nem o jeito de escrever.
10. **Rode o `starter` e leia quais testes ele já passa.** Cada um precisa ser verdade para aquele código. Um teste de "não altera a lista recebida" com a lista já em ordem aprova quem a altera: use uma lista que mude de ordem em qualquer ordenação.
11. **Tamanho:** até uns 20 milhões de voltas de laço simples terminam em cerca de 1 segundo num computador comum, e num celular leva algumas vezes mais. Para mostrar custo, conte operações em vez de medir tempo. Uma operação única e enorme não cede a vez no meio: ordenar 300 mil itens segura a página por cerca de meio segundo. Fique em até 50 mil.

12. **`Comparator.naturalOrder()` e `reverseOrder()` dentro de outra chamada genérica** muitas vezes não compilam, e o motor recusa igual ao `javac` 21. Exemplos: `collectingAndThen(maxBy(naturalOrder()), Optional::get)`, `toCollection(() -> new TreeSet<>(reverseOrder()))`, `teeing(minBy(naturalOrder()), maxBy(naturalOrder()), ...)`. Escreva o tipo (`Comparator.<Integer>naturalOrder()`, `new TreeSet<Integer>(...)`) ou use `Integer::compare`.
13. **`_` no lugar de um nome** (`catch (NumberFormatException _)`, `(a, _) -> a`, `case Ponto(int x, _)`) é do Java 22 em diante. O motor recusa, como o `javac` 21, e só aceita no arquivo compacto, que segue o Java 25.

## Erros que você pode mostrar na aula

O bloco `codigo` com `output` aceita um programa que falha de propósito. O juiz das aulas procura o `output` dentro da saída somada ao texto original do erro. Copie do motor, com `node scripts/run-java.mjs`, e não de memória.

Erro de compilação, com a linha e o acento circunflexo do `javac`:

```text
Main.java:3: error: incompatible types: String cannot be converted to int
        int idade = "30";
                    ^
```

Exceção. O programa pode ter impresso algo antes:

```text
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 2 out of bounds for length 2
	at Main.main(Main.java:5)
```

Só aparecem as linhas do código da pessoa. Na JVM vêm também as de dentro do Java (`at java.base/...`). Vale contar isso uma vez, para ela não estranhar.

Se há vários erros de compilação, `original` traz todos e a mensagem em português explica o primeiro. Depois de erro de digitação (chave, ponto e vírgula), o `javac` costuma soltar erros em cascata que o motor não repete: mostre só o primeiro.

## Três exercícios prontos

Os três rodam em `src/engines/java/manual.test.ts`: a solução passa e o ponto de partida reprova.

### 1. Só um método

Os testes miram os erros comuns: divisão inteira e lista vazia. O valor de `expect` é exato em binário.

```ts
{
  kind: "codigo",
  runtime: "java",
  id: "media-das-notas",
  level: "pratica",
  title: "A média que perde a metade",
  prompt:
    "Corrija `media`: ela deve devolver a média das notas, com as casas decimais. Lista vazia devolve 0.",
  starter: `import java.util.*;

static double media(List<Integer> notas) {
    int soma = 0;
    for (int n : notas) {
        soma += n;
    }
    return soma / notas.size();
}
`,
  solution: `import java.util.*;

static double media(List<Integer> notas) {
    if (notas.isEmpty()) {
        return 0;
    }
    int soma = 0;
    for (int n : notas) {
        soma += n;
    }
    return (double) soma / notas.size();
}
`,
  tests: [
    { name: "8 e 6 dão 7", expr: "media(List.of(8, 6))", expect: "7.0" },
    {
      name: "7 e 8 dão 7,5",
      expr: "media(List.of(7, 8))",
      expect: "7.5",
      hint: "De que tipo são os dois lados da divisão?",
    },
    {
      name: "lista vazia devolve 0",
      expr: "media(List.of())",
      expect: "0.0",
      hint: "Quanto é a soma dividida por zero notas?",
    },
  ],
  hints: [
    "`int` dividido por `int` dá `int`, e só depois vira `double`.",
    "Converta antes de dividir: `(double) soma / notas.size()`. E trate a lista vazia na primeira linha.",
  ],
  explain:
    "A conversão para `double` acontecia tarde demais, com a metade já perdida. Com a lista vazia, a divisão inteira por zero lançava `ArithmeticException`. Se você só convertesse, sairia `NaN`, que passa adiante calado e estraga a conta seguinte.",
}
```

### 2. Uma classe, conferida por bloco

O `setup` traz a interface, e o enunciado diz isso. Cada teste monta o próprio objeto e devolve um valor.

```ts
{
  kind: "codigo",
  runtime: "java",
  id: "conta-com-limite",
  level: "pratica",
  title: "Conta que não deixa passar do limite",
  prompt:
    "A interface já existe: `interface Conta { int saldo(); void saca(int centavos); }`. Escreva a classe `ContaComLimite`, que implementa `Conta`. O construtor recebe o saldo inicial e o limite, os dois em centavos. `saca` desconta do saldo, que pode ficar negativo até o limite. Um saque que passaria disso lança `IllegalArgumentException` e não muda o saldo.",
  setup: "interface Conta { int saldo(); void saca(int centavos); }",
  starter: `class ContaComLimite implements Conta {
    private int saldo;

    ContaComLimite(int saldo, int limite) {
        this.saldo = saldo;
    }

    @Override
    public int saldo() {
        return saldo;
    }

    @Override
    public void saca(int centavos) {
        saldo -= centavos;
    }
}
`,
  solution: `class ContaComLimite implements Conta {
    private int saldo;
    private final int limite;

    ContaComLimite(int saldo, int limite) {
        this.saldo = saldo;
        this.limite = limite;
    }

    @Override
    public int saldo() {
        return saldo;
    }

    @Override
    public void saca(int centavos) {
        if (saldo - centavos < -limite) {
            throw new IllegalArgumentException("passa do limite");
        }
        saldo -= centavos;
    }
}
`,
  tests: [
    {
      name: "saque dentro do saldo",
      expr: "{ Conta c = new ContaComLimite(10000, 5000); c.saca(3000); return c.saldo(); }",
      expect: "7000",
    },
    {
      name: "pode usar o limite inteiro",
      expr: "{ Conta c = new ContaComLimite(10000, 5000); c.saca(15000); return c.saldo(); }",
      expect: "-5000",
      hint: "Chegar exatamente ao limite é permitido.",
    },
    {
      name: "um centavo além do limite é recusado",
      expr: '{ Conta c = new ContaComLimite(10000, 5000); try { c.saca(15001); return "aceitou"; } catch (IllegalArgumentException e) { return "recusou"; } }',
      expect: "recusou",
      hint: "Compare antes de descontar.",
    },
    {
      name: "saque recusado não muda o saldo",
      expr: "{ Conta c = new ContaComLimite(100, 0); try { c.saca(500); } catch (IllegalArgumentException e) { } return c.saldo(); }",
      expect: "100",
      hint: "Se a exceção sai depois do desconto, o objeto fica estragado.",
    },
  ],
  hints: [
    "Falta guardar o limite: crie um campo `final` para ele.",
    "Calcule como o saldo ficaria, `saldo - centavos`, e compare com `-limite` antes de mudar o campo.",
  ],
  explain:
    "Validar antes de alterar deixa o objeto sempre num estado válido, mesmo quando alguém captura a exceção e segue usando a conta. O último teste existe por isso: é o defeito que mais escapa em revisão.",
}
```

### 3. Programa que lê e imprime

Dois testes com entradas diferentes impedem a resposta escrita à mão. A forma da saída está inteira no enunciado.

```ts
{
  kind: "codigo",
  runtime: "java",
  id: "fechamento-do-caixa",
  level: "desafio",
  title: "Fechamento do caixa",
  prompt:
    "O programa lê a quantidade de vendas e, em cada linha seguinte, a forma de pagamento e o valor em centavos. Imprima uma linha por forma de pagamento, em ordem alfabética, no formato `cartao: 3500`, e por último `total: ` com a soma. Exemplo de entrada: `3`, `pix 1000`, `cartao 3500`, `pix 250`.",
  starter: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner entrada = new Scanner(System.in);
        int vendas = entrada.nextInt();
        int total = 0;
        for (int i = 0; i < vendas; i++) {
            String forma = entrada.next();
            int centavos = entrada.nextInt();
            total += centavos;
        }
        System.out.println("total: " + total);
    }
}
`,
  solution: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner entrada = new Scanner(System.in);
        int vendas = entrada.nextInt();
        int total = 0;
        Map<String, Integer> porForma = new TreeMap<>();
        for (int i = 0; i < vendas; i++) {
            String forma = entrada.next();
            int centavos = entrada.nextInt();
            total += centavos;
            porForma.merge(forma, centavos, (antes, novo) -> antes + novo);
        }
        for (Map.Entry<String, Integer> e : porForma.entrySet()) {
            System.out.println(e.getKey() + ": " + e.getValue());
        }
        System.out.println("total: " + total);
    }
}
`,
  tests: [
    {
      name: "o exemplo do enunciado",
      stdin: "3\npix 1000\ncartao 3500\npix 250\n",
      stdout: "cartao: 3500\npix: 1250\ntotal: 4750",
      hint: "Qual mapa mantém as chaves em ordem alfabética?",
    },
    {
      name: "uma forma só",
      stdin: "1\ndinheiro 90\n",
      stdout: "dinheiro: 90\ntotal: 90",
    },
    { name: "dia sem vendas", stdin: "0\n", stdout: "total: 0" },
  ],
  hints: [
    "Você precisa somar por chave. O valor antigo de cada forma tem de sobreviver à próxima venda.",
    "Use um `TreeMap<String, Integer>` e `merge(forma, centavos, (antes, novo) -> antes + novo)`.",
    "Depois do laço, percorra `porForma.entrySet()` e imprima `getKey()` e `getValue()`.",
  ],
  explain:
    "O `TreeMap` ordena pela chave a cada inclusão, então a impressão já sai pronta. Com um `HashMap` a soma estaria certa e o relatório mudaria de ordem sem aviso.",
}
```

## O que funciona

**Linguagem:** a das fases 1 a 3 de Back-end. Primitivos, arrays de várias dimensões, `switch` antigo e com seta, `yield`, `for` com rótulo, `var`, blocos de texto, classes, classes internas, locais e anônimas, construtores, herança, `abstract`, interfaces com `default` e `static`, `record`, `enum` com corpo, `sealed`, `instanceof` e `switch` com padrões, inclusive de `record`, genéricos com limites e curingas, lambdas, referências a método, exceções, `try` com recursos, `synchronized` (roda, sem concorrência).

**Biblioteca:**

| Pacote | O que tem |
|---|---|
| `java.lang` | `String`, `StringBuilder`, `Math`, `Integer` e as outras caixas, `Object`, `Enum`, `Record`, `System.out`, `System.in`, `System.err`, `nanoTime`, exceções comuns |
| `java.util` | `ArrayList`, `LinkedList`, `HashMap`, `LinkedHashMap`, `TreeMap`, `HashSet`, `LinkedHashSet`, `TreeSet`, `EnumMap`, `EnumSet`, `ArrayDeque`, `PriorityQueue`, `Stack`, `Arrays`, `Collections`, `Comparator`, `Iterator`, `Objects`, `Optional`, `OptionalInt`, `Random`, `Scanner`, `StringJoiner`, `Locale` |
| `java.util.function` | as 43 interfaces |
| `java.util.stream` | `Stream`, `IntStream`, `LongStream`, `DoubleStream`, `Collectors` |
| `java.math` | `BigDecimal`, `BigInteger`, `RoundingMode`, `MathContext` |
| `java.time` | `LocalDate`, `LocalDateTime`, `LocalTime`, `Duration`, `Period`, `DayOfWeek`, `Month`, `ChronoUnit`, `DateTimeFormatter.ofPattern` |
| `java.util.regex` | `Pattern`, `Matcher` |
| `java.io` | `BufferedReader` e `InputStreamReader` sobre `System.in`, `IOException`, `UncheckedIOException`, `Serializable` |
| `java.util.concurrent.atomic` | `AtomicInteger`, `AtomicLong` |

Quase todo método público dessas classes existe. Os que faltam estão listados em `src/engines/java/lib/jdk.ts` e respondem `nao-suportado`.

## O que não é simulado

- **Concorrência:** `Thread`, `Runnable` em outra thread, `ExecutorService`, `CompletableFuture`, `ConcurrentHashMap`, `wait` e `notify`.
- **Mundo externo:** arquivos (`java.nio.file`, `java.io.File`), rede (`java.net`), banco (`java.sql`, com exceção da `SQLException`), variáveis de ambiente e propriedades do sistema.
- **Bibliotecas:** Spring, JUnit, Hibernate, Jackson, SLF4J e qualquer pacote que não venha no JDK. Para ensinar teste, escreva os casos em `tests` e mostre o equivalente em JUnit num bloco de código.
- **Reflexão e anotações próprias:** `getMethods`, `@interface`. `@Override`, `@FunctionalInterface`, `@SuppressWarnings`, `@Deprecated` e `@SafeVarargs` funcionam.
- **Datas com fuso:** `Instant`, `ZonedDateTime`, `ZoneId`. Também `Date` e `Calendar`.
- **Formatação:** `DecimalFormat`, `NumberFormat`, `%h` e `%t` em `String.format`.
- **Outros:** `UUID`, `Base64`, `Scanner.useDelimiter`, `Spliterator`, módulos, métodos `native`.

## Onde ele difere do JDK

- **`HashMap` com chave sem `hashCode` próprio,** o que inclui `enum`: no JDK a ordem muda a cada execução. No motor é fixa. Para `enum`, ensine `EnumMap`.
- **Pilha:** o motor aguenta 20 mil chamadas encadeadas. Na JVM o número varia. Recursão de até uns 5 mil níveis é segura nos dois; não peça mais que isso.
- **`assert` fica desligado,** como na JVM sem `-ea`.
- **Arquivo compacto** segue o Java 25, como dito acima. Isso inclui o `_` no lugar de um nome.
- **`mapping` com lambda por cima de `maxBy(naturalOrder())`:** o `javac` 21 recusa `mapping(p -> p.idade(), maxBy(Comparator.naturalOrder()))` dentro de `collect` ou `groupingBy`, e o mesmo vale para `flatMapping`. O motor aceita, porque a recusa depende da ordem interna em que o `javac` resolve os tipos. Com `mapping(Pessoa::idade, ...)` os dois aceitam.
- **`printStackTrace()`** sai no quadro da saída, em "Executar". O motor já separa `System.err` por dentro, mas a tela tem um quadro só.
- **Uma classe `public` com qualquer nome** é aceita, porque o arquivo não tem nome. Duas `public` no mesmo arquivo são erro.
- **Regex** muito pesada para no limite de passos, com aviso, em vez de rodar por minutos.

## Como conferir

```bash
# um programa seu: saída, erro e avisos do motor, e se o JDK 21 concorda
node scripts/run-java.mjs Main.java --jdk
node scripts/run-java.mjs Main.java -t 'soma(2, 3)=>5'
printf '3\n4\n' | node scripts/run-java.mjs Main.java

# sua aula
TOPIC=<id> npx vitest run src/content/lessons/backend.test.ts

# o motor inteiro contra o JDK 21 (323 programas; alguns minutos)
node scripts/compare-java.mjs
node scripts/java-jdk-index.mjs

npx vitest run src/engines/java
```

Encontrou um programa em que o motor e o JDK discordam? Acrescente em `src/engines/java/casos/`, rode `node scripts/compare-java.mjs --grava nome-do-caso` e relate: o caso gravado vira teste.
