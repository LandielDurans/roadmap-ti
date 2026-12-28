import type { Lesson } from "@/domain/lesson";

/**
 * Imita `assertEquals` e `assertThrows` do JUnit: mesma ordem de argumentos, mesma mensagem.
 * O de verdade tem uma versão para cada tipo primitivo, e `int` com `long` se comparam pelo valor.
 */
const MINI_JUNIT = `import java.time.*;
import java.util.*;

interface Acao { void executa() throws Throwable; }

static void assertEquals(Object esperado, Object obtido) {
    assertEquals(esperado, obtido, null);
}

static void assertEquals(Object esperado, Object obtido, String mensagem) {
    if (!iguais(esperado, obtido)) {
        throw new AssertionError(antes(mensagem) + "expected: <" + esperado + "> but was: <" + obtido + ">");
    }
}

static boolean iguais(Object a, Object b) {
    if (inteiro(a) && inteiro(b)) return ((Number) a).longValue() == ((Number) b).longValue();
    return Objects.equals(a, b);
}

static boolean inteiro(Object o) { return o instanceof Integer || o instanceof Long; }

static String antes(String mensagem) { return mensagem == null ? "" : mensagem + " ==> "; }

static <T extends Throwable> T assertThrows(Class<T> tipo, Acao acao) {
    return assertThrows(tipo, acao, null);
}

static <T extends Throwable> T assertThrows(Class<T> tipo, Acao acao, String mensagem) {
    try {
        acao.executa();
    } catch (Throwable e) {
        if (tipo.isInstance(e)) return tipo.cast(e);
        throw new AssertionError(antes(mensagem) + "Unexpected exception type thrown, expected: <" + tipo.getName() + "> but was: <" + e.getClass().getName() + ">");
    }
    throw new AssertionError(antes(mensagem) + "Expected " + tipo.getName() + " to be thrown, but nothing was thrown.");
}
`;

const FRETES = `${MINI_JUNIT}
interface Frete { int centavos(int gramas); }

static int recusa(int gramas) {
    if (gramas <= 0) throw new IllegalArgumentException("peso inválido: " + gramas);
    return gramas;
}

static Frete freteCerto() {
    return g -> recusa(g) <= 1000 ? 1500 : g <= 5000 ? 2500 : 4000;
}

static Frete freteComDefeito(int n) {
    return switch (n) {
        case 1 -> g -> recusa(g) < 1000 ? 1500 : g <= 5000 ? 2500 : 4000;
        case 2 -> g -> recusa(g) <= 1001 ? 1500 : g <= 5000 ? 2500 : 4000;
        case 3 -> g -> recusa(g) <= 1000 ? 1500 : g < 5000 ? 2500 : 4000;
        case 4 -> g -> recusa(g) <= 1000 ? 1500 : g <= 5001 ? 2500 : 4000;
        case 5 -> g -> g == 0 ? 0 : recusa(g) <= 1000 ? 1500 : g <= 5000 ? 2500 : 4000;
        case 6 -> g -> g < 0 ? 1500 : recusa(g) <= 1000 ? 1500 : g <= 5000 ? 2500 : 4000;
        default -> g -> recusa(g) <= 1000 ? 1500 : 2500;
    };
}
`;

const DESCONTOS = `${MINI_JUNIT}
interface Desconto { int total(int centavos, String cupom, LocalDate hoje); }

static int calcula(int defeito, int centavos, String cupom, LocalDate hoje) {
    if (defeito == 8 ? false : centavos < 0) throw new IllegalArgumentException("valor negativo");
    LocalDate fim = LocalDate.of(2026, 12, 25);
    if (defeito == 6 && cupom.isEmpty()) return centavos;
    if ("NATAL10".equals(cupom) || (defeito == 7 && cupom != null && !cupom.equals("MENOS20"))) {
        if (defeito != 1 && hoje.isAfter(fim)) return centavos;
        if (defeito == 2 && hoje.equals(fim)) return centavos;
        return defeito == 5 ? centavos * 90 / 100 : centavos - centavos / 10;
    }
    if ("MENOS20".equals(cupom)) {
        if (defeito == 3) return Math.max(0, centavos - 2000);
        if (defeito == 4 ? centavos <= 10000 : centavos < 10000) return centavos;
        return centavos - 2000;
    }
    return centavos;
}

static Desconto descontoCerto() {
    return (centavos, cupom, hoje) -> calcula(0, centavos, cupom, hoje);
}

static Desconto descontoComDefeito(int n) {
    return (centavos, cupom, hoje) -> calcula(n, centavos, cupom, hoje);
}
`;

/** Um defeito plantado: a suíte da pessoa precisa falhar com ele, por verificação ou por exceção. */
const reprova = (metodo: string, fabrica: string, n: number) =>
  `{ try { ${metodo}(${fabrica}(${n})); return "passou"; } catch (Throwable e) { return "reprovou"; } }`;

export const lesson: Lesson = {
  topicId: "be-testes-unitarios",
  opening:
    "Quem compra exatamente 1 quilo paga o frete de 5 quilos há duas semanas. O código do frete tem 100% de cobertura, a suíte está verde, e o teste das três faixas de peso existe. Alguém trocou `<=` por `<`, rodou os testes, viu tudo passar e publicou. Os testes executaram a linha errada e não reclamaram. O que faltou neles?",
  goal: "No fim você escreve testes que reprovam um código com defeito, cobre os limites de uma regra com uma tabela de casos, testa o que depende da data sem tocar no relógio da máquina, constrói um dublê para o que fica fora da sua aplicação e acha a verificação que não verifica nada.",
  chapters: [
    {
      id: "tres-tempos",
      title: "Um comportamento, três tempos",
      covers: ["be-testes-unitarios--anatomia"],
      blocks: [
        {
          k: "texto",
          text: "Um teste é um programa pequeno que faz uma afirmação e quebra se ela for falsa. Ele tem três tempos: prepara a situação, executa uma coisa só e verifica o resultado. Quando o teste quebra às seis da tarde, quem lê só tem o nome dele e a mensagem. Por isso o nome conta a regra.",
        },
        {
          k: "texto",
          text: "Unitário quer dizer pequeno e isolado: sem rede, sem banco, sem depender de outro teste nem da hora em que roda. Mil deles terminam em segundos, então você os roda a cada mudança. A classe fica em `src/test/java`, no mesmo pacote da classe testada, com `Test` no fim do nome: é assim que o Maven a encontra.",
        },
        {
          k: "comparacao",
          left: {
            title: "Diz o que foi chamado",
            verdict: "evite",
            text: "Falhou. E agora? O nome repete o método, e três regras dividem o mesmo teste: a primeira que quebra esconde as outras.",
            code: {
              lang: "java",
              code: `@Test
void testCentavos() {
    // 500 g, 3 kg, peso negativo…
}`,
            },
          },
          right: {
            title: "Diz a regra",
            verdict: "prefira",
            text: "A falha já é um relatório: a regra do limite de 1 quilo deixou de valer.",
            code: {
              lang: "java",
              code: `@Test
void umQuiloExatoPagaAPrimeiraFaixa() {
    assertEquals(1500, frete.centavos(1000));
}`,
            },
          },
        },
        {
          k: "texto",
          text: 'Um comportamento por teste não quer dizer uma linha de verificação. Recusar um preço negativo e manter o total são duas verificações da mesma regra. O sinal de que há regras demais é o nome: se ele precisa de um "e" ligando dois assuntos, são dois testes.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "tres-tempos-em-ordem",
            title: "Prepare, execute, verifique",
            level: "aquecimento",
            prompt:
              "As linhas deste teste saíram embaralhadas. Ele prova que o cupom de 10% desconta do total do carrinho. Ponha em ordem.",
            code: true,
            items: [
              "@Test",
              "void cupomDe10PorCentoDescontaDoTotal() {",
              "    Carrinho carrinho = new Carrinho();",
              '    carrinho.adiciona("caderno", 1500);',
              "    int total = carrinho.totalCom(Cupom.DEZ_POR_CENTO);",
              "    assertEquals(1350, total);",
              "}",
            ],
            hints: [
              "A etiqueta `@Test` fica logo acima do método que ela marca.",
              "O carrinho precisa existir e ter um item antes de alguém pedir o total. A verificação usa o que a execução devolveu.",
            ],
            explain:
              'No `assertEquals`, o esperado vem primeiro. Trocar os dois não muda se o teste passa, só faz a mensagem mentir: "expected: <1500> but was: <1350>" manda procurar o defeito no lugar errado.',
          },
        },
      ],
    },
    {
      id: "um-teste-que-sabe-reprovar",
      title: "Um teste que sabe reprovar",
      covers: ["be-testes-unitarios--junit"],
      blocks: [
        {
          k: "texto",
          text: "O JUnit acha os métodos com `@Test`, executa cada um e conta o que quebrou. Ele cria um objeto novo da classe de teste para cada método, então o que um teste deixa num campo não chega ao outro. O que todos precisam ter pronto vai num método com `@BeforeEach`, que roda antes de cada um.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "CarrinhoTest.java (roda no seu projeto, com o JUnit)",
          code: `@DisplayName("Carrinho")
class CarrinhoTest {
    Carrinho carrinho;

    @BeforeEach
    void preparaCarrinho() { carrinho = new Carrinho(); }

    @Test
    @DisplayName("vazio custa zero")
    void vazio() { assertEquals(0, carrinho.total()); }

    @Nested
    @DisplayName("com um item")
    class ComUmItem {
        @BeforeEach
        void adiciona() { carrinho.adiciona(1500); }

        @Test
        @DisplayName("recusa preço negativo e mantém o total")
        void recusa() {
            var erro = assertThrows(IllegalArgumentException.class,
                    () -> carrinho.adiciona(-5));
            assertEquals("preço inválido: -5", erro.getMessage());
            assertEquals(1500, carrinho.total());
        }
    }
}`,
          notes: [
            {
              from: 12,
              to: 16,
              text: "`@Nested` agrupa os testes de uma mesma situação. Antes de cada um rodam os dois preparos: o de fora, depois o de dentro.",
            },
            {
              from: 21,
              text: "`assertThrows` recebe a ação como lambda, porque é ele quem precisa chamá-la e capturar a exceção. Se nada for lançado, o teste quebra.",
            },
            {
              from: 24,
              text: "Recusar é metade da regra. A outra metade é não estragar o que já estava lá.",
            },
          ],
        },
        {
          k: "texto",
          text: "A ordem em que os métodos rodam é decisão do JUnit, e não sua. Se um teste só passa depois de outro, os dois estão ligados por algo que ficou de pé: um campo `static`, um arquivo, uma linha no banco. Rode o suspeito sozinho, com `./mvnw test -Dtest='CarrinhoTest#nomeDoTeste'`, e ele quebra na hora.",
        },
        {
          k: "texto",
          text: "O JUnit de verdade não roda nesta página. Nos exercícios existe uma cópia pequena de `assertEquals` e `assertThrows`, com a mesma ordem de argumentos e a mesma mensagem de falha. Ela só recebe mensagem em texto e compara números do mesmo tipo. O que você escrever aqui funciona dentro de um `@Test`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "reprove-os-fretes-errados",
            title: "Reprove os sete fretes errados",
            level: "pratica",
            prompt:
              "Desta vez o seu código é o teste. Existe `interface Frete { int centavos(int gramas); }`, e a regra é:\n- até 1.000 g, 1500 centavos;\n- acima disso e até 5.000 g, 2500 centavos;\n- acima de 5.000 g, 4000 centavos;\n- peso zero ou negativo lança `IllegalArgumentException`.\nComplete `testaFrete` com `assertEquals(esperado, obtido)` e `assertThrows(Tipo.class, () -> ...)`. Ele recebe um frete por vez: precisa terminar em paz com o certo e quebrar com cada um dos sete que têm defeito.",
            setup: FRETES,
            starter: `static void testaFrete(Frete frete) {
    assertEquals(1500, frete.centavos(500));
    assertEquals(2500, frete.centavos(3000));
    assertEquals(4000, frete.centavos(9000));
}
`,
            solution: `static void testaFrete(Frete frete) {
    assertEquals(1500, frete.centavos(1));
    assertEquals(1500, frete.centavos(1000));
    assertEquals(2500, frete.centavos(1001));
    assertEquals(2500, frete.centavos(5000));
    assertEquals(4000, frete.centavos(5001));
    assertThrows(IllegalArgumentException.class, () -> frete.centavos(0));
    assertThrows(IllegalArgumentException.class, () -> frete.centavos(-1));
}
`,
            tests: [
              {
                name: "aprova o frete certo",
                expr: '{ testaFrete(freteCerto()); return "passou"; }',
                expect: "passou",
                hint: "Um dos valores esperados não segue a regra. Releia as faixas: o limite pertence à faixa de baixo.",
              },
              {
                name: "reprova quem cobra 1.000 g na segunda faixa",
                expr: reprova("testaFrete", "freteComDefeito", 1),
                expect: "reprovou",
                hint: "É o defeito da abertura, `<` no lugar de `<=`. Com 500 g ninguém nota.",
              },
              {
                name: "reprova quem estica a primeira faixa até 1.001 g",
                expr: reprova("testaFrete", "freteComDefeito", 2),
                expect: "reprovou",
                hint: "Um limite tem dois lados. Teste também o primeiro valor da faixa seguinte.",
              },
              {
                name: "reprova quem cobra 5.000 g na terceira faixa",
                expr: reprova("testaFrete", "freteComDefeito", 3),
                expect: "reprovou",
              },
              {
                name: "reprova quem estica a segunda faixa até 5.001 g",
                expr: reprova("testaFrete", "freteComDefeito", 4),
                expect: "reprovou",
              },
              {
                name: "reprova quem aceita peso zero",
                expr: reprova("testaFrete", "freteComDefeito", 5),
                expect: "reprovou",
                hint: "`assertThrows(IllegalArgumentException.class, () -> frete.centavos(...))`.",
              },
              {
                name: "reprova quem aceita peso negativo",
                expr: reprova("testaFrete", "freteComDefeito", 6),
                expect: "reprovou",
                hint: "Zero e negativo são dois casos: um código pode acertar um e errar o outro.",
              },
              {
                name: "reprova quem esqueceu a terceira faixa",
                expr: reprova("testaFrete", "freteComDefeito", 7),
                expect: "reprovou",
              },
            ],
            hints: [
              "Os defeitos moram na borda. Para cada limite, teste o próprio valor e o vizinho.",
              "São quatro pesos em torno dos limites (1000, 1001, 5000 e 5001) e dois inválidos (0 e -1).",
              "Para os inválidos: `assertThrows(IllegalArgumentException.class, () -> frete.centavos(0));` e outra igual com `-1`.",
            ],
            explain:
              "Os três casos do ponto de partida passam pelas três faixas e só reprovam um dos cinco defeitos de faixa. O meio da faixa não prova quase nada. Num projeto, cada verificação dessas vira um teste com nome próprio, ou uma linha da tabela do próximo capítulo.",
          },
        },
      ],
    },
    {
      id: "uma-linha-por-caso",
      title: "Uma linha por caso",
      covers: ["be-testes-unitarios--parametrizados"],
      blocks: [
        {
          k: "texto",
          text: "Seis testes iguais, em que só mudam dois números, pedem uma tabela. Com `@ParameterizedTest`, o método roda uma vez por linha de dados e cada linha aparece no relatório como um teste. Se a quarta quebra, as outras continuam rodando. Dentro de um laço comum, a primeira falha esconderia o resto.",
        },
        {
          k: "texto",
          text: "Se o dado cabe em texto e número, `@CsvSource` resolve. Para passar objetos prontos, use `@MethodSource`, que aponta para um método `static` da própria classe:",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Casos que são objetos",
          code: `static Stream<Arguments> pedidos() {
    return Stream.of(
            Arguments.of(new Pedido(1, "ana@loja.com", 500), "miúdo"),
            Arguments.of(new Pedido(2, "bia@loja.com", 90000), "graúdo"));
}

@ParameterizedTest
@MethodSource("pedidos")
void classificaPeloValor(Pedido pedido, String esperado) {
    assertEquals(esperado, classifica(pedido));
}`,
          notes: [
            { from: 8, text: "O texto é o nome do método que fornece os casos." },
            { from: 9, text: "Cada `Arguments.of` preenche os parâmetros, na ordem." },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Um `if` dentro do teste",
          text: "Quando a tabela ganha uma coluna `deveFalhar` e o corpo ganha um `if`, são dois comportamentos espremidos num método. Separe: uma tabela para o que é aceito, outra para o que é recusado. Teste com lógica precisa de teste.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-tabela-dos-limites",
            title: "A tabela dos limites",
            level: "pratica",
            prompt:
              "Este teste cobre a mesma regra do frete: 1500 centavos até 1.000 g, 2500 até 5.000 g, 4000 acima. Complete a anotação que traz as linhas de dados, o valor cobrado no limite da primeira faixa e o menor peso, em gramas inteiras, que paga a terceira.",
            lang: "java",
            template: `@ParameterizedTest(name = "{0} g custam {1} centavos")
@{{1}}({
    "1,    1500",
    "1000, {{2}}",
    "1001, 2500",
    "5000, 2500",
    "{{3}}, 4000",
})
void cobraPelaFaixa(int gramas, int centavos) {
    assertEquals(centavos, new Frete().centavos(gramas));
}`,
            blanks: [
              { accept: ["CsvSource", "@CsvSource"] },
              { accept: ["1500"] },
              { accept: ["5001"] },
            ],
            hints: [
              "Os dados estão no formato de um arquivo CSV, e o nome da anotação diz de onde (source) eles vêm.",
              "O limite pertence à faixa de baixo. A terceira faixa começa na grama seguinte a 5.000.",
            ],
            explain:
              "Quando uma linha quebra, o relatório do Maven aponta qual foi: `cobraPelaFaixa(int, int)[5]` é a quinta. Acrescentar um caso passou a custar uma linha, e quem entende da regra, mesmo sem programar, consegue ler a tabela e dizer o que falta.",
          },
        },
      ],
    },
    {
      id: "a-mensagem-de-falha",
      title: "A mensagem que dispensa o depurador",
      covers: ["be-testes-unitarios--assertj"],
      blocks: [
        {
          k: "texto",
          text: "Um teste vai quebrar poucas vezes, e nessa hora vale o que ele diz. Os dois abaixo conferem os clientes avisados. A mensagem é a que saiu de cada um:",
        },
        {
          k: "comparacao",
          left: {
            title: "`assertTrue` com uma conta dentro",
            verdict: "evite",
            text: "Você sabe que algo é falso. Falta descobrir o quê, com o depurador aberto.",
            code: {
              lang: "texto",
              code: `assertTrue(pedidos.size() == 3);

expected: <true> but was: <false>`,
            },
          },
          right: {
            title: "AssertJ",
            verdict: "prefira",
            text: "A mensagem mostra o que veio, o que faltou e o que sobrou.",
            code: {
              lang: "texto",
              code: `assertThat(pedidos)
    .extracting(Pedido::cliente)
    .containsExactly("ana@loja.com",
                     "caio@loja.com");

Expecting actual:
  ["ana@loja.com", "bia@loja.com"]
to contain exactly (and in same order):
  ["ana@loja.com", "caio@loja.com"]
but some elements were not found:
  ["caio@loja.com"]
and others were not expected:
  ["bia@loja.com"]`,
            },
          },
        },
        {
          k: "texto",
          text: "O AssertJ é uma biblioteca de verificações encadeadas. `assertThat(x)` abre, e a IDE completa com o que faz sentido para aquele tipo. `extracting` tira um campo de cada item da lista. `assertThatThrownBy(() -> ...)` verifica tipo e mensagem da exceção na mesma frase. E `usingRecursiveComparison()` compara dois objetos campo a campo quando a classe não tem `equals`: a falha diz qual campo difere, com o valor de cada lado.",
        },
        {
          k: "pense",
          question:
            "A ordem dos clientes não importa para a regra, e o teste usa `containsExactly`. O que acontece no dia em que alguém trocar a lista por outra coleção?",
          answer:
            "O teste quebra sem que a regra tenha mudado, porque `containsExactly` cobra a ordem. Use `containsExactlyInAnyOrder`. Verificar mais do que a regra promete também é defeito: faz o time perder tempo e, aos poucos, parar de acreditar no vermelho.",
        },
      ],
    },
    {
      id: "o-relogio-de-fora",
      title: "Traga o relógio de fora",
      covers: ["be-testes-unitarios--codigo-testavel"],
      blocks: [
        {
          k: "texto",
          text: "Como testar um cupom que vence no Natal? Se o código chama `LocalDate.now()`, o teste passa hoje e quebra em 26 de dezembro. O defeito está no desenho: a data é um dado de entrada que entrou escondido. Receba pelo construtor quem sabe a hora, e o teste entrega um relógio parado.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Com o `Clock` do Java",
          code: `class Cupom {
    private final LocalDate ultimoDia;
    private final Clock relogio;

    Cupom(LocalDate ultimoDia, Clock relogio) {
        this.ultimoDia = ultimoDia;
        this.relogio = relogio;
    }

    boolean valido() {
        return !LocalDate.now(relogio).isAfter(ultimoDia);
    }
}

@Test
void valeAteOFimDoUltimoDia() {
    ZoneId fuso = ZoneId.of("America/Sao_Paulo");
    Instant quaseMeiaNoite = LocalDateTime.of(2026, 12, 25, 23, 59).atZone(fuso).toInstant();
    Clock parado = Clock.fixed(quaseMeiaNoite, fuso);

    assertTrue(new Cupom(LocalDate.of(2026, 12, 25), parado).valido());
}`,
          notes: [
            {
              from: 11,
              text: "`LocalDate.now(relogio)` pergunta ao relógio recebido. Em produção ele é `Clock.system(fuso)`.",
            },
            {
              from: 19,
              text: "O último minuto do último dia, para sempre. Nada de `Thread.sleep` nem de mudar a hora da máquina.",
            },
          ],
        },
        {
          k: "texto",
          text: "A mesma ideia serve para sorteio, variável de ambiente e qualquer valor que venha de fora: receba, não busque. E separe a conta da entrada e saída. Um método que recebe números e devolve número se testa em uma linha. O mesmo cálculo no meio de uma consulta ao banco exige um banco.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O teste que falha de vez em quando",
          text: "Relógio, ordem de execução, sorteio e estado dividido são as causas mais comuns do teste que passa na segunda tentativa. Não aceite rodar de novo até ficar verde: o time aprende a ignorar o vermelho, e o próximo defeito de verdade passa junto. Ache o que vem de fora e receba pelo construtor, ou apague o teste.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-cupom-com-relogio",
            title: "Tire o relógio de dentro",
            level: "pratica",
            prompt:
              "Esta `Cupom` recebe o relógio e não o usa. O `Clock` não existe nesta página, então o exercício tem um parecido: `interface Relogio { LocalDate hoje(); }`. Conserte a classe:\n- `valido()` é verdadeiro até o último dia, contando com ele.\n- `diasRestantes()` diz quantos dias faltam para o último: 0 no próprio dia e 0 depois de vencido.\n- Nada na classe lê a data da máquina.\n- O mesmo cupom, perguntado em outro dia, responde por esse outro dia.",
            setup: "import java.time.*;\ninterface Relogio { LocalDate hoje(); }",
            starter: `import java.time.*;
import java.time.temporal.ChronoUnit;

class Cupom {
    private final LocalDate ultimoDia;

    Cupom(LocalDate ultimoDia, Relogio relogio) {
        this.ultimoDia = ultimoDia;
    }

    boolean valido() {
        return LocalDate.now().isBefore(ultimoDia);
    }

    int diasRestantes() {
        return (int) ChronoUnit.DAYS.between(LocalDate.now(), ultimoDia);
    }
}
`,
            solution: `import java.time.*;
import java.time.temporal.ChronoUnit;

class Cupom {
    private final LocalDate ultimoDia;
    private final Relogio relogio;

    Cupom(LocalDate ultimoDia, Relogio relogio) {
        this.ultimoDia = ultimoDia;
        this.relogio = relogio;
    }

    boolean valido() {
        return !relogio.hoje().isAfter(ultimoDia);
    }

    int diasRestantes() {
        long dias = ChronoUnit.DAYS.between(relogio.hoje(), ultimoDia);
        return (int) Math.max(0, dias);
    }
}
`,
            tests: [
              {
                name: "vale na véspera e no último dia",
                expr: '{ LocalDate fim = LocalDate.of(2020, 12, 25); return new Cupom(fim, () -> LocalDate.of(2020, 12, 24)).valido() + " " + new Cupom(fim, () -> fim).valido(); }',
                expect: "true true",
                hint: "`isBefore` deixa o próprio dia de fora. Pergunte se hoje já passou do último.",
              },
              {
                name: "não vale no dia seguinte",
                expr: "new Cupom(LocalDate.of(3020, 12, 25), () -> LocalDate.of(3020, 12, 26)).valido()",
                expect: "false",
                hint: "A data tem de vir de `relogio.hoje()`, e não da máquina.",
              },
              {
                name: "faltam 7 dias uma semana antes",
                expr: "new Cupom(LocalDate.of(2020, 12, 25), () -> LocalDate.of(2020, 12, 18)).diasRestantes()",
                expect: "7",
              },
              {
                name: "faltam 71 dias, com duas viradas de mês no meio",
                hint: "`Period.getDays()` devolve só os dias que sobram depois dos meses: aqui, 10. E mês não tem sempre 30 dias. Conte tudo em dias, com `ChronoUnit.DAYS`.",
                expr: "new Cupom(LocalDate.of(2021, 1, 25), () -> LocalDate.of(2020, 11, 15)).diasRestantes()",
                expect: "71",
              },
              {
                name: "0 no último dia e 0 depois de vencido",
                expr: '{ LocalDate fim = LocalDate.of(2020, 12, 25); return new Cupom(fim, () -> fim).diasRestantes() + " " + new Cupom(fim, () -> LocalDate.of(2021, 1, 10)).diasRestantes(); }',
                expect: "0 0",
                hint: "Depois de vencido a conta dá negativo. Limite com `Math.max`.",
              },
              {
                name: "o mesmo cupom acompanha a virada do dia",
                expr: '{ LocalDate[] hoje = { LocalDate.of(2020, 12, 25) }; Cupom c = new Cupom(hoje[0], () -> hoje[0]); boolean antes = c.valido(); hoje[0] = LocalDate.of(2020, 12, 26); return antes + " " + c.valido(); }',
                expect: "true false",
                hint: "Guarde o relógio no campo, e não a data que ele deu na criação.",
              },
            ],
            hints: [
              "Crie o campo `relogio` e guarde nele o que o construtor recebe.",
              "Troque cada `LocalDate.now()` por `relogio.hoje()`. No `valido`, use `!hoje.isAfter(ultimoDia)`.",
              "Em `diasRestantes`, `Math.max(0, dias)` resolve o cupom vencido.",
            ],
            explain:
              "Os testes viajaram para 2020 e para 3020 sem mexer na máquina. O último deles pega um defeito comum: ler a data uma vez no construtor. Num servidor que fica semanas no ar, esse cupom valeria para sempre.",
          },
        },
      ],
    },
    {
      id: "dubles-na-fronteira",
      title: "Dublês, só na fronteira",
      covers: ["be-testes-unitarios--dubles", "be-testes-unitarios--mockito"],
      blocks: [
        {
          k: "texto",
          text: "O relógio parado é um dublê: um objeto que ocupa o lugar do verdadeiro no teste. Troque por dublês o que é lento, sai pela rede ou muda sozinho: banco, e-mail, relógio. Não troque o que é barato e previsível. Trocar um `record` por um dublê só acrescenta um jeito de o teste mentir. E nunca troque a classe que está sendo testada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-duble",
            title: "Que dublê esta situação pede?",
            level: "aquecimento",
            prompt:
              "Você está testando a cobrança de pedidos vencidos. Ligue cada situação ao substituto mais simples que resolve.",
            pairs: [
              {
                left: "A consulta tem de responder com dois pedidos, e nada além disso",
                right: "Stub: resposta pronta",
              },
              {
                left: "O efeito que importa é o e-mail sair, e o método não devolve nada",
                right: "Mock: confere se a chamada aconteceu",
              },
              {
                left: "Dez testes gravam e depois leem, e subir um banco levaria minutos",
                right: "Fake: versão simplificada, em memória, que funciona",
              },
              {
                left: "Um `record` com número, cliente e valor",
                right: "O objeto de verdade",
              },
            ],
            hints: [
              "Dois deles existem para dar uma informação ao código testado. Um existe para você perguntar a ele depois.",
              "Guardar e devolver o que foi guardado já é um comportamento, e não uma resposta fixa.",
            ],
            explain:
              "O stub alimenta, o mock é interrogado, o fake trabalha. Comece pelo objeto de verdade e só desça a lista quando ele atrapalhar. Os nomes se misturam nas conversas; a pergunta útil é o que o teste vai verificar, o resultado ou a chamada.",
          },
        },
        {
          k: "texto",
          text: "O Mockito cria stubs e mocks a partir de uma interface. `when(...).thenReturn(...)` programa a resposta, `verify(...)` confere a chamada, e um `ArgumentCaptor` guarda o argumento para você examinar. Para provar que algo não aconteceu, `verify(correio, never()).envia(any(), any())`: quem está em dia não pode receber cobrança.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "CobrancaTest.java",
          code: `@ExtendWith(MockitoExtension.class)
class CobrancaTest {
    @Mock Pedidos pedidos;
    @Mock Correio correio;
    @Captor ArgumentCaptor<String> texto;

    @Test
    void avisaCadaClienteComPedidoVencido() {
        when(pedidos.vencidos()).thenReturn(
                List.of(new Pedido(7, "ana@loja.com", 1500)));

        new Cobranca(pedidos, correio).cobraVencidos();

        verify(correio).envia(eq("ana@loja.com"), texto.capture());
        assertEquals("O pedido 7 venceu", texto.getValue());
    }
}`,
          notes: [
            {
              from: 1,
              text: "A extensão liga o modo estrito: resposta programada e nunca usada quebra o teste com `UnnecessaryStubbingException`. Ela costuma revelar que o código deixou de passar por onde você pensa.",
            },
            {
              from: 14,
              text: "Se a chamada não acontece, a falha diz `Wanted but not invoked` e mostra os argumentos esperados.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Quando o preparo é maior que a verificação",
          text: "Seis `when` para um `assertEquals` é o teste avisando que a classe conversa com gente demais, ou que você está ensaiando a implementação. Divida a classe, ou troque os mocks por um fake que vários testes usem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-verificacao-que-nao-verifica",
            title: "Verde demais e frágil demais",
            level: "pratica",
            prompt:
              "Este teste está verde. Marque as duas linhas ruins:\n- uma confere o envio do e-mail e aprovaria qualquer destinatário e qualquer texto;\n- a outra quebraria se alguém reorganizasse a busca dos pedidos, mesmo com os mesmos avisos saindo.",
            lang: "java",
            code: `@ExtendWith(MockitoExtension.class)
class CobrancaTest {
    @Mock Pedidos pedidos;
    @Mock Correio correio;

    @Test
    void avisaCadaClienteComPedidoVencido() {
        when(pedidos.vencidos()).thenReturn(
                List.of(new Pedido(7, "ana@loja.com", 1500)));

        int avisos = new Cobranca(pedidos, correio).cobraVencidos();

        assertEquals(1, avisos);
        verify(pedidos, times(1)).vencidos();
        verify(correio).envia(anyString(), anyString());
    }
}`,
            lines: [14, 15],
            hints: [
              "O que `anyString()` aceita?",
              "Uma das verificações pergunta quantas vezes o código consultou os pedidos. Isso é o que ele entrega, ou como ele trabalha?",
            ],
            explain:
              'A linha 15 confere que algum e-mail saiu, qualquer um. Ela deveria dizer `envia("ana@loja.com", "O pedido 7 venceu")`. A linha 14 repete o que o `when` já garante, porque sem a consulta não haveria aviso. Verifique a chamada só quando ela é o efeito: um e-mail, um evento, uma cobrança.',
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "um-correio-de-mentira",
            title: "Um correio que não manda nada",
            level: "pratica",
            prompt:
              "Escreva um fake para `interface Correio { void envia(String para, String texto); }`. A classe `CorreioFalso`:\n- guarda cada envio, na ordem;\n- `enviados()` devolve uma `List<String>` com um item por envio, no formato `ana@loja.com: O pedido 7 venceu`;\n- `quebraPara(String endereco)` faz os próximos envios para esse endereço lançarem `IllegalStateException`, sem guardar nada. Os outros continuam funcionando.\nOs testes usam o seu fake com uma `Cobranca` pronta, que avisa cada cliente e segue adiante quando um envio falha.",
            setup: `import java.util.*;
interface Correio { void envia(String para, String texto); }
record Pedido(int numero, String cliente) { }
class Cobranca {
    private final Correio correio;
    Cobranca(Correio correio) { this.correio = correio; }
    int cobra(List<Pedido> vencidos) {
        int avisados = 0;
        for (Pedido p : vencidos) {
            try {
                correio.envia(p.cliente(), "O pedido " + p.numero() + " venceu");
                avisados++;
            } catch (IllegalStateException e) {
                // segue para o próximo cliente
            }
        }
        return avisados;
    }
}`,
            starter: `import java.util.*;

class CorreioFalso implements Correio {
    @Override
    public void envia(String para, String texto) {
        // guarde em vez de mandar
    }

    List<String> enviados() {
        return List.of();
    }

    void quebraPara(String endereco) {
    }
}
`,
            solution: `import java.util.*;

class CorreioFalso implements Correio {
    private final List<String> enviados = new ArrayList<>();
    private final Set<String> quebrados = new HashSet<>();

    @Override
    public void envia(String para, String texto) {
        if (quebrados.contains(para)) {
            throw new IllegalStateException("correio fora do ar para " + para);
        }
        enviados.add(para + ": " + texto);
    }

    List<String> enviados() {
        return List.copyOf(enviados);
    }

    void quebraPara(String endereco) {
        quebrados.add(endereco);
    }
}
`,
            tests: [
              {
                name: "guarda os envios em ordem",
                expr: '{ CorreioFalso c = new CorreioFalso(); new Cobranca(c).cobra(List.of(new Pedido(7, "caio@loja.com"), new Pedido(9, "ana@loja.com"))); return c.enviados(); }',
                expect: "[caio@loja.com: O pedido 7 venceu, ana@loja.com: O pedido 9 venceu]",
                hint: "Monte o texto com o endereço, dois-pontos, um espaço e a mensagem.",
              },
              {
                name: "sem envio, lista vazia",
                expr: "new CorreioFalso().enviados()",
                expect: "[]",
              },
              {
                name: "um endereço quebrado não impede os outros",
                expr: '{ CorreioFalso c = new CorreioFalso(); c.quebraPara("ana@loja.com"); int n = new Cobranca(c).cobra(List.of(new Pedido(1, "ana@loja.com"), new Pedido(2, "bia@loja.com"))); return n + " " + c.enviados(); }',
                expect: "1 [bia@loja.com: O pedido 2 venceu]",
                hint: "Lance a exceção antes de guardar, e só para o endereço marcado.",
              },
              {
                name: "dois endereços quebrados ao mesmo tempo",
                expr: '{ CorreioFalso c = new CorreioFalso(); c.quebraPara("ana@loja.com"); c.quebraPara("bia@loja.com"); return new Cobranca(c).cobra(List.of(new Pedido(1, "ana@loja.com"), new Pedido(2, "bia@loja.com"), new Pedido(3, "caio@loja.com"))); }',
                expect: "1",
                hint: "O segundo endereço não pode apagar o primeiro. Que coleção guarda os dois?",
              },
              {
                name: "o que saiu antes de quebrar continua guardado",
                expr: '{ CorreioFalso c = new CorreioFalso(); c.envia("ana@loja.com", "oi"); c.quebraPara("ana@loja.com"); try { c.envia("ana@loja.com", "de novo"); } catch (IllegalStateException e) { return c.enviados(); } return "não lançou"; }',
                expect: "[ana@loja.com: oi]",
              },
              {
                name: "dois correios não dividem a memória",
                expr: '{ new CorreioFalso().envia("ana@loja.com", "oi"); return new CorreioFalso().enviados().size(); }',
                expect: "0",
                hint: "Campo `static` é um só para todos os objetos, e um teste sujaria o outro.",
              },
            ],
            hints: [
              "São duas memórias: uma lista com o que foi enviado e um conjunto com os endereços quebrados.",
              "Em `envia`, primeiro pergunte se `para` está no conjunto e lance. Só depois guarde na lista.",
              'O texto guardado é `para + ": " + texto`, e `quebraPara` só faz `quebrados.add(endereco)`.',
            ],
            explain:
              "Com vinte linhas você testou o que quase ninguém testa: o correio falhando no meio da lista. Um fake serve a dezenas de testes e não sabe em que ordem o código chama as coisas. Por isso sobrevive às refatorações que quebram os mocks.",
          },
        },
      ],
    },
    {
      id: "quem-testa-os-testes",
      title: "Quem testa os testes?",
      covers: ["be-testes-unitarios--tdd-e-cobertura"],
      blocks: [
        {
          k: "texto",
          text: "Volte ao frete da abertura. Cobertura mede quais linhas foram executadas durante os testes. Ela não sabe se alguém conferiu o resultado: um teste sem nenhum `assert` também cobre. Use-a como mapa do que ninguém visitou. Se vira meta, aparecem testes feitos só para pintar linhas de verde.",
        },
        {
          k: "texto",
          text: "O teste de mutação faz a pergunta certa. A ferramenta, que em Java é o PIT, estraga o seu código de propósito, um pouquinho por vez, e roda os testes. Se algum quebra, o mutante morreu. Se todos passam, ele sobreviveu, e aquele defeito chegaria à produção. Foi o que você fez à mão com os sete fretes.",
        },
        {
          k: "terminal",
          title: "O PIT no frete da abertura, com testes de 500 g, 3 kg, 9 kg e peso negativo",
          lines: [
            { cmd: "mvn test-compile org.pitest:pitest-maven:mutationCoverage" },
            {
              out: ">> Line Coverage (for mutated classes only): 6/6 (100%)\n>> Generated 9 mutations Killed 6 (67%)\n>> Mutations with no coverage 0. Test strength 67%",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "mate-o-sobrevivente",
            title: "Mate o sobrevivente",
            level: "pratica",
            prompt:
              "O relatório aponta um mutante vivo na linha `if (gramas <= 5000) return 2500;`: o `<=` virou `<`. Acima de 5.000 g o frete é 4000. Qual verificação acrescentada faz esse mutante morrer?",
            options: [
              {
                text: "`assertEquals(2500, frete.centavos(5000));`",
                correct: true,
                feedback:
                  "É o único peso em que `<=` e `<` discordam. O mutante responde 4000, e o teste quebra.",
              },
              {
                text: "`assertEquals(4000, frete.centavos(5001));`",
                correct: false,
                feedback:
                  "Com 5.001 g, tanto `<=` quanto `<` dão falso, e os dois códigos respondem 4000. Este caso pega outro defeito, o da faixa esticada.",
              },
              {
                text: "`assertEquals(2500, frete.centavos(4999));`",
                correct: false,
                feedback:
                  "Com 4.999 g, os dois dão verdadeiro. Chegar perto do limite não basta: é preciso pisar nele.",
              },
              {
                text: "`assertTrue(frete.centavos(5000) > 0);`",
                correct: false,
                feedback:
                  "O peso é o certo, e a verificação é fraca: 4000 também é maior que zero. A linha fica coberta e o mutante, vivo.",
              },
            ],
            hints: [
              "Para cada opção, calcule a resposta do código original e a do mutante. Procure onde elas diferem.",
            ],
            explain:
              "Um mutante morre quando o teste usa um dado em que os dois códigos discordam e verifica o valor exato. Nem todo sobrevivente é problema: alguns não mudam o comportamento. Rode o PIT nas classes com regra de negócio, porque ele repete a suíte muitas vezes.",
          },
        },
        {
          k: "texto",
          text: "Dá para começar pelo outro lado. No TDD o teste vem antes, em ciclos de poucos minutos: escreva um que falhe, faça o mínimo para passar, arrume o código com tudo verde. Ver o teste falhar prova que ele sabe falhar. E, como você escreveu a chamada antes do código, já sentiu se ela é boa de usar. O nome do ciclo seguinte sai da regra: agora o limite, agora o peso inválido, agora o cupom vencido. Defeito que veio da produção entra pela mesma porta: primeiro o teste que o reproduz, depois o conserto.",
        },
        {
          k: "diagrama",
          caption: "Um ciclo de TDD leva minutos",
          diagram: {
            type: "ciclo",
            steps: [
              { label: "Falha", text: "um teste novo, pelo motivo certo" },
              { label: "Passa", text: "o código mais simples que resolve" },
              { label: "Arruma", text: "nomes e repetição, com tudo verde" },
            ],
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "java",
    id: "o-teste-antes-do-desconto",
    title: "O desconto, com o teste antes",
    level: "desafio",
    prompt:
      "Escreva o teste e o código do desconto. Existe `interface Desconto { int total(int centavos, String cupom, LocalDate hoje); }`, que devolve quanto a pessoa paga. A regra:\n- Sem cupom (`null`) ou com um cupom que não existe, paga o valor cheio.\n- `NATAL10` tira 10% e vale até 25/12/2026, contando esse dia. O desconto é arredondado para baixo: em 1999 centavos ele é 199, e a pessoa paga 1800.\n- `MENOS20` tira 2000 centavos, só em compras de 10000 ou mais. Não tem data de validade.\n- Valor negativo lança `IllegalArgumentException`.\nEntregue duas partes:\n1. `testaDesconto(Desconto d)`, com `assertEquals` e `assertThrows`. Ele aprova uma versão certa e reprova oito versões com defeito.\n2. A classe `Caixa`, que implementa `Desconto` e passa no seu teste.",
    setup: DESCONTOS,
    starter: `import java.time.LocalDate;

static void testaDesconto(Desconto d) {
    LocalDate dia = LocalDate.of(2026, 12, 10);
    assertEquals(900, d.total(1000, "NATAL10", dia));
    // o que mais a regra promete?
}

class Caixa implements Desconto {
    @Override
    public int total(int centavos, String cupom, LocalDate hoje) {
        return centavos;
    }
}
`,
    solution: `import java.time.LocalDate;

static void testaDesconto(Desconto d) {
    LocalDate ultimoDia = LocalDate.of(2026, 12, 25);
    LocalDate depois = ultimoDia.plusDays(1);

    assertEquals(5000, d.total(5000, null, ultimoDia));
    assertEquals(5000, d.total(5000, "INVENTADO", ultimoDia));

    assertEquals(900, d.total(1000, "NATAL10", ultimoDia));
    assertEquals(1000, d.total(1000, "NATAL10", depois));
    assertEquals(1800, d.total(1999, "NATAL10", ultimoDia));

    assertEquals(8000, d.total(10000, "MENOS20", depois));
    assertEquals(9999, d.total(9999, "MENOS20", depois));

    assertThrows(IllegalArgumentException.class, () -> d.total(-1, null, ultimoDia));
}

class Caixa implements Desconto {
    private static final LocalDate FIM_DO_NATAL10 = LocalDate.of(2026, 12, 25);

    @Override
    public int total(int centavos, String cupom, LocalDate hoje) {
        if (centavos < 0) throw new IllegalArgumentException("valor negativo: " + centavos);
        if ("NATAL10".equals(cupom) && !hoje.isAfter(FIM_DO_NATAL10)) {
            return centavos - centavos / 10;
        }
        if ("MENOS20".equals(cupom) && centavos >= 10000) {
            return centavos - 2000;
        }
        return centavos;
    }
}
`,
    tests: [
      {
        name: "o teste aprova a versão certa",
        expr: '{ testaDesconto(descontoCerto()); return "passou"; }',
        expect: "passou",
        hint: "Algum valor esperado não segue a regra. Confira o arredondamento e o último dia.",
      },
      {
        name: "o teste aprova a sua `Caixa`",
        expr: '{ testaDesconto(new Caixa()); return "passou"; }',
        expect: "passou",
        hint: "A mensagem da falha diz qual afirmação a sua classe não cumpre.",
      },
      {
        name: "reprova quem deixa `NATAL10` valer para sempre",
        expr: reprova("testaDesconto", "descontoComDefeito", 1),
        expect: "reprovou",
      },
      {
        name: "reprova quem encerra `NATAL10` um dia antes",
        expr: reprova("testaDesconto", "descontoComDefeito", 2),
        expect: "reprovou",
        hint: "Teste no próprio dia 25.",
      },
      {
        name: "reprova quem dá `MENOS20` em qualquer compra",
        expr: reprova("testaDesconto", "descontoComDefeito", 3),
        expect: "reprovou",
      },
      {
        name: "reprova quem nega `MENOS20` em 10000 exatos",
        expr: reprova("testaDesconto", "descontoComDefeito", 4),
        expect: "reprovou",
      },
      {
        name: "reprova quem arredonda o desconto para cima",
        expr: reprova("testaDesconto", "descontoComDefeito", 5),
        expect: "reprovou",
        hint: "Com 1000 centavos o desconto é exato. Escolha um valor em que a divisão deixe resto.",
      },
      {
        name: "reprova quem quebra quando não há cupom",
        expr: reprova("testaDesconto", "descontoComDefeito", 6),
        expect: "reprovou",
      },
      {
        name: "reprova quem aceita cupom inventado",
        expr: reprova("testaDesconto", "descontoComDefeito", 7),
        expect: "reprovou",
      },
      {
        name: "reprova quem aceita valor negativo",
        expr: reprova("testaDesconto", "descontoComDefeito", 8),
        expect: "reprovou",
      },
      {
        name: "a `Caixa` concorda com a regra em 11 casos",
        expr: '{ Desconto c = new Caixa(); LocalDate a = LocalDate.of(2026, 12, 25); LocalDate b = LocalDate.of(2026, 12, 26); return c.total(5000, null, a) + " " + c.total(5000, "XYZ", a) + " " + c.total(1000, "NATAL10", a) + " " + c.total(1000, "NATAL10", b) + " " + c.total(1999, "NATAL10", a) + " " + c.total(5, "NATAL10", a) + " " + c.total(20000, "NATAL10", a) + " " + c.total(10000, "MENOS20", b) + " " + c.total(9999, "MENOS20", a) + " " + c.total(25000, "MENOS20", a) + " " + c.total(0, "NATAL10", a); }',
        expect: "5000 5000 900 1000 1800 5 18000 8000 9999 23000 0",
        hint: "A ordem dos casos: sem cupom, inventado, quatro de `NATAL10` em torno da data e do resto, um grande, três de `MENOS20` e uma compra de 0.",
      },
      {
        name: "a `Caixa` recusa valor negativo, com ou sem cupom",
        expr: '{ int recusas = 0; for (String cupom : new String[] { null, "NATAL10", "MENOS20" }) { try { new Caixa().total(-1, cupom, LocalDate.of(2026, 12, 1)); } catch (IllegalArgumentException e) { recusas++; } } return recusas; }',
        expect: "3",
      },
    ],
    hints: [
      "Leia a regra frase por frase e escreva uma verificação para cada uma, sempre no limite: o dia 25 e o 26, 9999 e 10000.",
      "Para o arredondamento, use o exemplo do enunciado: 1999 com `NATAL10` paga 1800. Em código, `centavos - centavos / 10`.",
      'Na `Caixa`, compare com `"NATAL10".equals(cupom)`, que aceita `null`, e recuse o negativo na primeira linha.',
    ],
    explain:
      "Oito verificações derrubaram oito defeitos, e cada uma nasceu de uma frase da regra. O arredondamento é o que mais escapa: `centavos * 90 / 100` parece a mesma conta e cobra um centavo a menos em 1999. No seu projeto, cada linha dessas vira um `@Test` com o nome da regra, e o PIT procura os defeitos que você não imaginou.",
  },
  recap: [
    "Prepare, execute, verifique. O nome do teste diz a regra que deixou de valer.",
    "O defeito mora no limite: teste o valor exato e o vizinho.",
    "Mesma verificação com dados diferentes vira tabela, com `@ParameterizedTest`.",
    "Data, sorteio e rede entram pelo construtor. O teste entrega um relógio parado.",
    "Dublê só na fronteira. Verifique a chamada apenas quando ela é o efeito que importa.",
    "Cobertura mostra o que ninguém visitou. Mutação mostra o que ninguém conferiu.",
  ],
};
