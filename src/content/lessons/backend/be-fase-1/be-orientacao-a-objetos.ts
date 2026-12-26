import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "be-orientacao-a-objetos",
  opening:
    "Sábado, sete da manhã. Dois clientes no balcão da locadora, os dois com reserva da mesma betoneira. No sistema ela aparece como disponível, porque na quinta alguém corrigiu um cadastro e chamou `setDisponivel(true)`. Esse campo muda em 14 lugares do código, e nenhum deles pergunta se já existe uma reserva. Em qual dos 14 você põe a regra?",
  goal: "No fim você escreve classes que recusam o que as deixaria inválidas, troca uma regra por outra sem mexer em quem a usa, protege o que guarda contra alteração de fora e escreve o teste que prova uma recusa.",
  chapters: [
    {
      id: "o-objeto-que-recusa",
      title: "O objeto que sabe recusar",
      covers: [
        "be-orientacao-a-objetos--classe-objeto-e-construtor",
        "be-orientacao-a-objetos--encapsulamento-e-invariantes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Em nenhum dos 14. A regra vai para dentro da betoneira, e os 14 lugares passam a pedir em vez de alterar. Uma classe descreve um tipo de coisa: os dados que ela guarda, os campos, e o que ela sabe fazer, os métodos. Cada coisa concreta criada com `new` é um objeto, com a própria cópia dos campos.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um cartão-presente que se defende",
          code: `public class Main {
    public static void main(String[] args) {
        CartaoPresente cartao = new CartaoPresente("NATAL-7", 5000);
        cartao.gasta(3000);
        System.out.println(cartao.saldo());
        cartao.gasta(3000);
    }
}

class CartaoPresente {
    private final String codigo;
    private int saldo;

    CartaoPresente(String codigo, int saldo) {
        if (saldo < 0) {
            throw new IllegalArgumentException("saldo negativo: " + saldo);
        }
        this.codigo = codigo;
        this.saldo = saldo;
    }

    void gasta(int centavos) {
        if (centavos <= 0) {
            throw new IllegalArgumentException("valor inválido: " + centavos);
        }
        if (centavos > saldo) {
            throw new IllegalStateException("saldo insuficiente em " + codigo);
        }
        saldo -= centavos;
    }

    int saldo() {
        return saldo;
    }
}`,
          notes: [
            {
              from: 11,
              to: 12,
              text: "`private`: só o código desta classe enxerga o campo. `final`: o código do cartão nunca troca.",
            },
            {
              from: 14,
              to: 20,
              text: "O construtor tem o nome da classe e roda no `new`. `this.saldo` é o campo; `saldo` é o parâmetro. Se ele lança, o objeto nem chega a existir.",
            },
            {
              from: 22,
              to: 30,
              text: "Confere tudo primeiro e altera por último. Uma recusa deixa o saldo como estava.",
            },
          ],
          output: `2000
Exception in thread "main" java.lang.IllegalStateException: saldo insuficiente em NATAL-7
	at CartaoPresente.gasta(Main.java:27)
	at Main.main(Main.java:6)`,
        },
        {
          k: "texto",
          text: "O saldo nunca fica negativo. Uma frase assim, verdadeira do nascimento ao fim do objeto, é uma invariante. Encapsular é garantir as invariantes: só operações com nome de negócio mudam o estado, e cada uma confere antes. Campos `private` com `getSaldo` e `setSaldo` abertos não garantem nada, porque qualquer um continua escrevendo o que quiser.",
        },
        {
          k: "comparacao",
          left: {
            title: "Quem chama decide",
            verdict: "evite",
            text: "A regra precisa ser lembrada em cada um dos 14 lugares.",
            code: {
              lang: "java",
              code: 'betoneira.setDisponivel(false);\nbetoneira.setCliente("Ana");',
            },
          },
          right: {
            title: "O objeto decide",
            verdict: "prefira",
            text: "A regra mora num lugar só, e esquecer dela não é possível.",
            code: { lang: "java", code: 'betoneira.aluga("Ana");' },
          },
        },
        {
          k: "texto",
          text: "As duas exceções do exemplo dizem coisas diferentes. `IllegalArgumentException`: o valor que você passou nunca serviria. `IllegalStateException`: o valor até serve, mas o objeto não pode fazer isso agora.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Por onde começar uma classe",
          text: "Antes de listar campos, escreva as frases que nunca podem ser falsas: um equipamento tem no máximo um cliente, a diária é positiva. Depois, os verbos do negócio: aluga, devolve. As frases viram conferências, os verbos viram métodos, e os campos são só o que eles precisam lembrar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "uma-betoneira-um-cliente",
            title: "Uma betoneira, um cliente",
            prompt:
              "Escreva a classe `Equipamento`, sem nenhum `set`:\n- o construtor recebe o código e a diária em centavos. Código `null` ou em branco e diária zero ou negativa lançam `IllegalArgumentException`;\n- `aluga(String cliente)` entrega o equipamento. Se já está com alguém, lança `IllegalStateException`, e quem estava com ele continua;\n- `devolve()` libera. Se não estava alugado, lança `IllegalStateException`;\n- `cliente()` devolve o nome de quem está com ele, ou `null`;\n- `disponivel()` diz se está livre.",
            level: "pratica",
            starter: `class Equipamento {
    private String cliente;

    Equipamento(String codigo, int diaria) {
        // recuse o que não pode existir
    }

    void aluga(String cliente) {
        this.cliente = cliente;
    }

    void devolve() {
        cliente = null;
    }

    String cliente() {
        return cliente;
    }

    boolean disponivel() {
        return cliente == null;
    }
}
`,
            solution: `class Equipamento {
    private final String codigo;
    private final int diaria;
    private String cliente;

    Equipamento(String codigo, int diaria) {
        if (codigo == null || codigo.isBlank()) {
            throw new IllegalArgumentException("código em branco");
        }
        if (diaria <= 0) {
            throw new IllegalArgumentException("diária inválida: " + diaria);
        }
        this.codigo = codigo;
        this.diaria = diaria;
    }

    void aluga(String cliente) {
        if (!disponivel()) {
            throw new IllegalStateException(codigo + " já está com " + this.cliente);
        }
        this.cliente = cliente;
    }

    void devolve() {
        if (disponivel()) {
            throw new IllegalStateException(codigo + " não está alugado");
        }
        cliente = null;
    }

    String cliente() {
        return cliente;
    }

    boolean disponivel() {
        return cliente == null;
    }
}
`,
            tests: [
              {
                name: "aluga, devolve e aluga de novo",
                expr: '{ Equipamento e = new Equipamento("BT-1", 9000); String r = "" + e.disponivel(); e.aluga("Ana"); r += " " + e.disponivel() + " " + e.cliente(); e.devolve(); r += " " + e.disponivel(); e.aluga("Beto"); return r + " " + e.cliente(); }',
                expect: "true false Ana true Beto",
              },
              {
                name: "o segundo cliente é recusado",
                expr: '{ Equipamento e = new Equipamento("BT-1", 9000); e.aluga("Ana"); try { e.aluga("Beto"); return "aceitou"; } catch (IllegalStateException x) { return "recusou"; } }',
                expect: "recusou",
                hint: "Antes de guardar o cliente, pergunte se já há alguém com o equipamento.",
              },
              {
                name: "depois da recusa, continua com o primeiro",
                expr: '{ Equipamento e = new Equipamento("BT-1", 9000); e.aluga("Ana"); try { e.aluga("Beto"); } catch (RuntimeException x) { } return e.cliente(); }',
                expect: "Ana",
                hint: "Confira primeiro e altere por último.",
              },
              {
                name: "devolver o que não saiu é recusado",
                expr: '{ Equipamento e = new Equipamento("BT-1", 9000); try { e.devolve(); return "aceitou"; } catch (IllegalStateException x) { return "recusou"; } }',
                expect: "recusou",
              },
              {
                name: "código em branco ou null não cria equipamento",
                expr: '{ int recusas = 0; for (String c : new String[] {"", "   ", null}) { try { new Equipamento(c, 9000); } catch (IllegalArgumentException x) { recusas++; } } return recusas; }',
                expect: "3",
                hint: "São três casos: vazio, só espaços e `null`. Qual pergunta precisa vir primeiro?",
              },
              {
                name: "diária zero ou negativa não cria equipamento",
                expr: '{ int recusas = 0; for (int d : new int[] {0, -1}) { try { new Equipamento("BT-1", d); } catch (IllegalArgumentException x) { recusas++; } } return recusas; }',
                expect: "2",
                hint: "O zero também é recusado.",
              },
              {
                name: "diária de 1 centavo é válida",
                expr: 'new Equipamento("BT-1", 1).disponivel()',
                expect: "true",
              },
            ],
            hints: [
              "Percorra a lista do enunciado e escreva um `if` com `throw` para cada recusa.",
              'Em `aluga`, a primeira linha é `if (!disponivel()) { throw new IllegalStateException("…"); }`.',
              "No construtor, `codigo == null || codigo.isBlank()`: o `null` precisa ser testado antes de chamar `isBlank`.",
            ],
            explain:
              "Tente deixar este objeto com dois clientes: não há sequência de chamadas que consiga. Essa é a pergunta que resume o capítulo, e serve para qualquer classe sua. Os 14 lugares do sistema agora chamam `aluga`, e quem erra descobre na hora, com o código do equipamento na mensagem. Os testes não procuram um `setCliente` esquecido. Se sobrou um, apague: ele devolve a regra aos 14 lugares.",
          },
        },
      ],
    },
    {
      id: "prove-que-recusa",
      title: "Prove que ele recusa",
      covers: ["be-orientacao-a-objetos--primeiro-teste-na-ide"],
      blocks: [
        {
          k: "texto",
          text: "Testar a recusa à mão, toda vez, ninguém faz. Um teste automático é um método que monta a situação, executa e confere. No IntelliJ IDEA, crie um projeto Java com Gradle, que costuma trazer o JUnit pronto. O código fica em `src/main/java` e os testes em `src/test/java`. Com o cursor no nome da classe, `Alt+Enter` oferece criar o teste, e um ícone ao lado de cada método executa só aquele.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "CartaoPresenteTest.java (roda no seu projeto, não aqui)",
          code: `import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class CartaoPresenteTest {
    @Test
    void gastaDescontaDoSaldo() {
        var cartao = new CartaoPresente("NATAL-7", 5000);
        cartao.gasta(3000);
        assertEquals(2000, cartao.saldo());
    }

    @Test
    void naoGastaMaisQueOSaldo() {
        var cartao = new CartaoPresente("NATAL-7", 5000);
        assertThrows(IllegalStateException.class, () -> cartao.gasta(5001));
        assertEquals(5000, cartao.saldo());
    }
}`,
          notes: [
            {
              from: 9,
              text: "Primeiro o esperado, depois o que veio. Trocado, a mensagem de falha mente.",
            },
            {
              from: 15,
              text: "Depois de `() ->` vai o código que precisa falhar. Se ele não lançar essa exceção, o teste reprova.",
            },
            {
              from: 16,
              text: "A recusa não pode ter estragado o objeto. Essa linha pega o defeito mais escondido.",
            },
          ],
        },
        {
          k: "texto",
          text: "Um teste que você nunca viu falhar ainda não provou nada. Depois do verde, apague de propósito o `if` da recusa e rode outra vez. Se continuar verde, ele não olha para onde você pensa. Desfaça e siga. Teste primeiro as recusas e os limites: exatamente o saldo, um centavo a mais, zero. O caminho feliz você já vê funcionando na tela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "teste-da-recusa",
            title: "O teste do sábado",
            prompt:
              "Complete o teste que teria evitado a confusão do balcão. Ana aluga a betoneira, Beto tenta alugar a mesma e é recusado. No fim, ela continua com Ana. Use a exceção exata que `aluga` lança.",
            level: "pratica",
            lang: "java",
            template: `@{{1}}
void naoAlugaParaDoisClientes() {
    var betoneira = new Equipamento("BT-1", 9000);
    betoneira.aluga("Ana");

    {{2}}({{3}}.class, () -> betoneira.aluga("Beto"));

    assertEquals({{4}}, betoneira.{{5}}());
}`,
            blanks: [
              { accept: ["Test"] },
              { accept: ["assertThrows"] },
              { accept: ["IllegalStateException"] },
              { accept: ['"Ana"'] },
              { accept: ["cliente"] },
            ],
            hints: [
              "O modelo é o segundo teste do cartão. Só muda a situação.",
              "O nome Beto serve; o que não serve é o estado da betoneira. Qual das duas exceções diz isso?",
              "O `assertEquals` recebe primeiro o esperado, entre aspas, e depois a pergunta feita ao objeto.",
            ],
            explain:
              "O nome do teste conta a regra em português, e quem quebrar isso daqui a um ano lê o nome antes do código. Faça um desses para cada recusa da classe `Equipamento`. O porquê do Gradle e o resto do JUnit chegam na próxima fase.",
          },
        },
      ],
    },
    {
      id: "a-mesma-pergunta",
      title: "A mesma pergunta, respostas diferentes",
      covers: ["be-orientacao-a-objetos--interfaces-e-polimorfismo"],
      blocks: [
        {
          k: "texto",
          text: "A locadora cobra multa por atraso. Em uma filial é um valor fixo; em outra, uma parte da diária por dia. A primeira ideia é guardar o tipo num texto e perguntar com `if` em todo lugar que cobra. Cada filial nova obriga a caçar todos esses `if`, e o esquecido cobra errado em silêncio.",
        },
        {
          k: "texto",
          text: "Uma interface resolve isso com um contrato. `interface Multa { int calcula(int diaria, int diasDeAtraso); }` diz o que uma multa sabe responder, sem dizer como. Cada classe que escreve `implements Multa` traz a própria conta. Quem cobra guarda uma `Multa` e chama `calcula`. Qual conta roda depende do objeto que está ali, e isso se chama polimorfismo. O método que cumpre o contrato precisa ser `public`, e o `@Override` em cima dele pede ao compilador que confira: se você errar o nome ou um parâmetro, o código não compila.",
        },
        {
          k: "diagrama",
          caption: "O caixa conhece só o contrato",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "caixa", label: "Caixa", hint: "usa uma Multa" },
              { id: "multa", label: "Multa", hint: "interface", accent: true },
              { id: "fixa", label: "MultaFixa" },
              { id: "dia", label: "MultaPorDia" },
              { id: "nova", label: "a próxima regra", hint: "sem mexer no Caixa" },
            ],
            edges: [
              { from: "caixa", to: "multa", label: "chama" },
              { from: "fixa", to: "multa" },
              { from: "dia", to: "multa" },
              { from: "nova", to: "multa" },
            ],
          },
        },
        {
          k: "texto",
          text: "Repare em quem conhece quem. O `Caixa` depende só da interface, e a escolha da regra fica com quem cria o caixa: `new Caixa(new MultaFixa(2500))`. Essa separação também ajuda no teste, porque você entrega ao caixa uma multa de mentira que devolve sempre 1 e confere só a soma. O Spring, mais adiante, faz essa entrega por você.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "duas-multas-um-caixa",
            title: "Duas multas, um caixa",
            prompt:
              "A interface já existe: `interface Multa { int calcula(int diaria, int diasDeAtraso); }`. Escreva três classes:\n- `MultaFixa(int valor)` cobra sempre o mesmo valor, não importa quantos dias.\n- `MultaPorDia(int porcento)` cobra diária × porcento × dias ÷ 100, com a divisão inteira por último.\n- `Caixa(Multa multa)` tem `total(int diaria, int dias, int atraso)`: diária × dias, mais a multa.\nSem atraso, as duas multas devolvem 0. O caixa precisa funcionar com qualquer `Multa`, até uma que ainda não existe.",
            level: "pratica",
            setup: "interface Multa { int calcula(int diaria, int diasDeAtraso); }",
            starter: `class MultaFixa implements Multa {
    MultaFixa(int valor) {
    }

    @Override
    public int calcula(int diaria, int diasDeAtraso) {
        return 0;
    }
}

class MultaPorDia implements Multa {
    MultaPorDia(int porcento) {
    }

    @Override
    public int calcula(int diaria, int diasDeAtraso) {
        return 0;
    }
}

class Caixa {
    Caixa(Multa multa) {
    }

    int total(int diaria, int dias, int atraso) {
        return diaria * dias;
    }
}
`,
            solution: `class MultaFixa implements Multa {
    private final int valor;

    MultaFixa(int valor) {
        this.valor = valor;
    }

    @Override
    public int calcula(int diaria, int diasDeAtraso) {
        return diasDeAtraso > 0 ? valor : 0;
    }
}

class MultaPorDia implements Multa {
    private final int porcento;

    MultaPorDia(int porcento) {
        this.porcento = porcento;
    }

    @Override
    public int calcula(int diaria, int diasDeAtraso) {
        if (diasDeAtraso <= 0) return 0;
        return diaria * porcento * diasDeAtraso / 100;
    }
}

class Caixa {
    private final Multa multa;

    Caixa(Multa multa) {
        this.multa = multa;
    }

    int total(int diaria, int dias, int atraso) {
        return diaria * dias + multa.calcula(diaria, atraso);
    }
}
`,
            tests: [
              {
                name: "a multa fixa não cresce com os dias",
                expr: '{ Multa m = new MultaFixa(2500); return m.calcula(9000, 1) + " " + m.calcula(9000, 6); }',
                expect: "2500 2500",
              },
              {
                name: "a multa por dia cresce com os dias",
                expr: '{ Multa m = new MultaPorDia(20); return m.calcula(9000, 1) + " " + m.calcula(9000, 3); }',
                expect: "1800 5400",
              },
              {
                name: "a divisão fica por último",
                expr: "new MultaPorDia(5).calcula(150, 3)",
                expect: "22",
                hint: "150 × 5 × 3 dá 2250. Dividir antes corta centavos a cada passo.",
              },
              {
                name: "sem atraso, as duas dão 0",
                expr: "new MultaFixa(2500).calcula(9000, 0) + new MultaPorDia(20).calcula(9000, 0)",
                expect: "0",
                hint: "A multa fixa também precisa olhar os dias.",
              },
              {
                name: "o caixa soma o aluguel e a multa que recebeu",
                expr: 'new Caixa(new MultaFixa(2500)).total(9000, 2, 1) + " " + new Caixa(new MultaPorDia(20)).total(9000, 2, 1)',
                expect: "20500 19800",
                hint: "Guarde a `Multa` do construtor num campo e chame `calcula` nela.",
              },
              {
                name: "o caixa funciona com uma multa que não existia",
                expr: "new Caixa((diaria, dias) -> 7 * dias).total(100, 1, 3)",
                expect: "121",
                hint: "O `Caixa` não pode perguntar qual é a classe da multa. Ele só chama `calcula(diaria, atraso)`.",
              },
              {
                name: "dois caixas não dividem a mesma multa",
                expr: "{ Caixa a = new Caixa(new MultaFixa(10)); Caixa b = new Caixa(new MultaFixa(99)); return a.total(100, 1, 1); }",
                expect: "110",
                hint: "O campo pertence a cada objeto. Sem `static`.",
              },
            ],
            hints: [
              "Cada classe precisa de um campo `private final` preenchido pelo construtor.",
              "Nas duas multas, comece tratando o caso sem atraso.",
              "O caixa faz `diaria * dias + multa.calcula(diaria, atraso)` e não pergunta mais nada.",
            ],
            explain:
              "O sexto teste usou uma multa escrita na hora, e o `Caixa` não precisou de uma linha nova. Esse é o ganho: a mudança provável, uma regra nova, vira uma classe nova. Interface para algo que só tem um jeito de ser feito é peso sem retorno, então espere a segunda regra aparecer.",
          },
        },
      ],
    },
    {
      id: "da-classe-ou-do-objeto",
      title: "Da classe, do objeto e de quem pode ver",
      covers: ["be-orientacao-a-objetos--static-pacotes-e-visibilidade"],
      blocks: [
        {
          k: "texto",
          text: "Um campo comum existe uma vez em cada objeto. Com `static`, existe uma vez só, na classe, e todos dividem. Serve para constante, como `static final int DIAS_DE_TOLERANCIA = 1;`, e para método que só depende dos parâmetros. Um campo `static` que muda é uma variável compartilhada pelo programa inteiro. Evite.",
        },
        {
          k: "texto",
          text: 'Quando os valores possíveis são poucos e conhecidos, use `enum`. Um texto `"PESDO"` compila e falha meses depois; `Porte.PESDO` não compila. Cada valor do `enum` é um objeto único, que pode ter campos e métodos. Como só existe um de cada, aqui o `==` é seguro.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "numeros-de-reserva",
            title: "Quem é de quem?",
            prompt:
              "`Porte` é um `enum` que calcula a caução, o valor deixado como garantia. Escreva as quatro linhas que o programa imprime.",
            level: "pratica",
            lang: "java",
            code: `public class Main {
    public static void main(String[] args) {
        Reserva a = new Reserva();
        Reserva b = new Reserva();
        Reserva c = a;
        System.out.println(a.numero() + " " + b.numero() + " " + c.numero());
        System.out.println(Reserva.criadas());
        System.out.println(Porte.PESADO.caucao(9000));
        System.out.println(Porte.valueOf("LEVE") == Porte.LEVE);
    }
}

class Reserva {
    private static int criadas = 0;
    private final int numero;

    Reserva() {
        criadas++;
        numero = criadas;
    }

    int numero() { return numero; }
    static int criadas() { return criadas; }
}

enum Porte {
    LEVE(1), PESADO(3);

    private final int diarias;

    Porte(int diarias) { this.diarias = diarias; }

    int caucao(int diaria) { return diaria * diarias; }
}`,
            accept: ["1 2 1\n2\n27000\ntrue"],
            hints: [
              "Conte quantas vezes aparece `new Reserva()`. `c = a` cria outro objeto?",
              "`criadas` é um contador só, para a classe toda. `numero` fica guardado em cada reserva.",
            ],
            explain:
              '`c` é outro nome para a mesma reserva, então o número repete e o contador para em 2. No `PESADO`, a caução são 3 diárias. Trocar o `if (porte.equals("pesado"))` por um método no `enum` deixa a conta ao lado do valor a que ela pertence.',
          },
        },
        {
          k: "tabela",
          caption: "Quem enxerga o quê, do mais fechado ao mais aberto",
          head: ["Palavra", "Quem enxerga", "Use para"],
          rows: [
            ["`private`", "só a própria classe", "todo campo, e método de apoio"],
            ["(nenhuma)", "as classes do mesmo pacote", "o que as vizinhas usam"],
            ["`protected`", "o pacote e as subclasses", "raro, e só quando se planeja herança"],
            ["`public`", "todo mundo", "o que você promete manter"],
          ],
        },
        {
          k: "texto",
          text: "Comece pelo mais fechado e abra quando alguém precisar. Abrir é uma palavra; fechar o que outros já usam quebra o código deles.",
        },
      ],
    },
    {
      id: "herdar-ou-conter",
      title: "Herdar ou conter",
      covers: [
        "be-orientacao-a-objetos--heranca-com-cuidado",
        "be-orientacao-a-objetos--composicao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Com `extends`, uma classe recebe tudo da outra e pode refazer partes, marcadas com `@Override`. `super` chama a versão de cima. É tentador usar isso para não repetir código, mas a herança promete outra coisa: onde se espera o tipo de cima, o de baixo serve, sem surpresa. Veja uma promessa quebrada.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Todo quadrado é um retângulo. Será?",
          code: `public class Main {
    static void mede(Retangulo r) {
        r.largura(5);
        r.altura(4);
        System.out.println(r.area());
    }

    public static void main(String[] args) {
        mede(new Retangulo());
        mede(new Quadrado());
    }
}

class Retangulo {
    private int largura, altura;

    void largura(int valor) { largura = valor; }
    void altura(int valor) { altura = valor; }
    int area() { return largura * altura; }
}

class Quadrado extends Retangulo {
    @Override
    void largura(int valor) { super.largura(valor); super.altura(valor); }

    @Override
    void altura(int valor) { super.largura(valor); super.altura(valor); }
}`,
          notes: [
            { from: 3, to: 5, text: "Quem escreveu `mede` espera 20 de qualquer retângulo." },
            {
              from: 21,
              to: 27,
              text: "O quadrado mantém os lados iguais, como deve, e com isso quebra o que `mede` esperava.",
            },
          ],
          output: "20\n16",
        },
        {
          k: "texto",
          text: "Na geometria a frase é verdadeira; no código, com esses métodos, não. O teste é a substituição: troque o objeto de cima pelo de baixo em todo lugar e pergunte se alguém se espanta. Quando a relação é mesmo de tipo e há um passo que cada subtipo faz do seu jeito, uma classe `abstract` serve bem.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A parte comum em cima, a lacuna embaixo",
          code: `public class Main {
    public static void main(String[] args) {
        Recibo recibo = new ReciboDeAluguel("BT-1", 27000);
        System.out.println(recibo.texto());
    }
}

abstract class Recibo {
    private final int total;

    Recibo(int total) { this.total = total; }

    String texto() { return detalhe() + " | total " + total; }

    abstract String detalhe();
}

class ReciboDeAluguel extends Recibo {
    private final String codigo;

    ReciboDeAluguel(String codigo, int total) {
        super(total);
        this.codigo = codigo;
    }

    @Override
    String detalhe() { return "aluguel de " + codigo; }
}`,
          notes: [
            {
              from: 8,
              text: "Uma classe `abstract` não aceita `new`. Ela existe para ser completada.",
            },
            { from: 15, text: "Método sem corpo. O subtipo que não o escrever não compila." },
            {
              from: 22,
              text: "`super(…)` chama o construtor de cima, que preenche o `total`. O campo é `private` até para o subtipo.",
            },
          ],
          output: "aluguel de BT-1 | total 27000",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-heranca-se-sustenta",
            title: "Qual herança se sustenta?",
            prompt:
              "Quatro colegas usaram `extends` na locadora. Aplique o teste da substituição. Qual passa?",
            level: "pratica",
            options: [
              {
                text: "`Aluguel extends Equipamento`, para aproveitar o código e a diária que já estão lá",
                correct: false,
                feedback:
                  "Um aluguel tem um equipamento; ele próprio não se aluga nem se devolve ao estoque. É reaproveitamento, e um campo resolve.",
              },
              {
                text: "`ClienteBloqueado extends Cliente`, para o cliente que ficou devendo",
                correct: false,
                feedback:
                  "O cliente paga e deixa de ser bloqueado, mas um objeto não troca de classe. Situação que muda é estado, e fica num campo.",
              },
              {
                text: "`ReciboDeAluguel extends Recibo`, que preenche o corpo que `Recibo` deixou `abstract`",
                correct: true,
                feedback:
                  "Quem imprime recibos continua imprimindo sem saber qual é. Só varia o passo que o tipo de cima deixou em aberto.",
              },
              {
                text: "`GeradorDeMostruario extends Gerador`, com `aluga` que sempre lança exceção",
                correct: false,
                feedback:
                  "O código que aluga qualquer gerador livre passa a falhar com este. O subtipo aceita menos do que o tipo de cima prometeu.",
              },
            ],
            hints: [
              "Em cada caso, imagine um método que recebe o tipo de cima e entregue a ele o de baixo.",
            ],
            explain:
              "As outras três relações são reais, só que não são de subtipo: ter, estar e recusar. Um campo, uma situação ou uma classe separada diz cada uma melhor. E herdar amarra: qualquer mudança em cima chega em quem está embaixo.",
          },
        },
        {
          k: "texto",
          text: "Composição é montar com partes. O objeto guarda outro num campo e repassa o trabalho, o que se chama delegar. Você já fez isso: o `Caixa` contém uma `Multa`. Dá para ir além e embrulhar uma `Multa` com outra, somando comportamento sem herdar de ninguém.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "multa-com-teto",
            title: "Qualquer multa, com um teto",
            prompt:
              "A diretoria decidiu: a multa nunca passa de um valor máximo, seja qual for a regra da filial. Escreva `MultaComTeto`, que também é uma `Multa`:\n- o construtor recebe a multa original e o teto em centavos;\n- `calcula` devolve o que a original calcular, limitado ao teto;\n- teto negativo lança `IllegalArgumentException`. Teto zero é permitido.\nA interface é a mesma: `interface Multa { int calcula(int diaria, int diasDeAtraso); }`.",
            level: "pratica",
            setup: "interface Multa { int calcula(int diaria, int diasDeAtraso); }",
            starter: `class MultaComTeto implements Multa {
    // guarde a multa original em um campo

    MultaComTeto(Multa original, int teto) {
    }

    @Override
    public int calcula(int diaria, int diasDeAtraso) {
        return diaria * diasDeAtraso;
    }
}
`,
            solution: `class MultaComTeto implements Multa {
    private final Multa original;
    private final int teto;

    MultaComTeto(Multa original, int teto) {
        if (teto < 0) {
            throw new IllegalArgumentException("teto negativo: " + teto);
        }
        this.original = original;
        this.teto = teto;
    }

    @Override
    public int calcula(int diaria, int diasDeAtraso) {
        return Math.min(original.calcula(diaria, diasDeAtraso), teto);
    }
}
`,
            tests: [
              {
                name: "abaixo do teto, vale a original",
                expr: "new MultaComTeto((diaria, dias) -> 300 * dias, 5000).calcula(9000, 2)",
                expect: "600",
                hint: "A conta é da multa original. Repasse a pergunta para ela.",
              },
              {
                name: "acima do teto, vale o teto",
                expr: "new MultaComTeto((diaria, dias) -> 300 * dias, 5000).calcula(9000, 30)",
                expect: "5000",
              },
              {
                name: "a diária também chega na original",
                expr: "new MultaComTeto((diaria, dias) -> diaria + dias, 99999).calcula(9000, 4)",
                expect: "9004",
                hint: "Repasse os dois parâmetros, na mesma ordem.",
              },
              {
                name: "um teto pode embrulhar outro",
                expr: "new MultaComTeto(new MultaComTeto((diaria, dias) -> 8000, 5000), 3000).calcula(1, 1)",
                expect: "3000",
              },
              {
                name: "cada objeto guarda o próprio teto",
                expr: '{ Multa centro = new MultaComTeto((a, b) -> 800, 500); Multa praia = new MultaComTeto((a, b) -> 800, 100); return centro.calcula(1, 1) + " " + praia.calcula(1, 1); }',
                expect: "500 100",
                hint: "Um campo `static` existe uma vez só, na classe. O segundo objeto trocou o teto do primeiro.",
              },
              {
                name: "teto negativo é recusado, zero não",
                expr: '{ String r = "" + new MultaComTeto((a, b) -> 500, 0).calcula(1, 1); try { new MultaComTeto((a, b) -> 500, -1); return r + " aceitou"; } catch (IllegalArgumentException x) { return r + " recusou"; } }',
                expect: "0 recusou",
              },
            ],
            hints: [
              "São dois campos: a multa original e o teto.",
              "`original.calcula(diaria, diasDeAtraso)` devolve a conta da filial. Falta limitar.",
              "`Math.min(a, b)` devolve o menor dos dois.",
            ],
            explain:
              "Com herança você precisaria de `MultaFixaComTeto`, `MultaPorDiaComTeto` e mais uma para cada regra nova. Com composição, uma classe serve a todas, até às que ainda não existem. Como `MultaComTeto` também é uma `Multa`, o `Caixa` a recebe sem notar.",
          },
        },
      ],
    },
    {
      id: "iguais-em-que-sentido",
      title: "Iguais em que sentido?",
      covers: [
        "be-orientacao-a-objetos--objetos-de-valor-e-entidades",
        "be-orientacao-a-objetos--equals-hashcode-tostring",
      ],
      blocks: [
        {
          k: "texto",
          text: "Duas clientes se chamam Ana Lima. São pessoas diferentes, e se uma troca de nome continua sendo ela. Já duas notas de 50 são intercambiáveis: importa o valor. A cliente é uma entidade, com identidade que atravessa as mudanças, em geral um id. A quantia é um objeto de valor, definido pelo conteúdo. Um objeto de valor valida a si mesmo ao nascer e não muda depois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "entidade-ou-valor",
            title: "O que se define pelo conteúdo?",
            prompt:
              "Marque os objetos de valor da locadora: aqueles em que dois com o mesmo conteúdo são o mesmo, e trocar um pelo outro não faz diferença.",
            level: "aquecimento",
            options: [
              {
                text: "O período de 10 a 12 de março",
                correct: true,
                feedback: "Os mesmos dias são o mesmo período, não importa quem escreveu.",
              },
              {
                text: "O aluguel feito por Ana na terça",
                correct: false,
                feedback:
                  "Ana pode fazer outro igual no mesmo dia, e são dois contratos. Ele tem número e muda de situação.",
              },
              {
                text: "Um CPF",
                correct: true,
                feedback:
                  "São os algarismos que importam. É também o lugar certo para conferir os dígitos.",
              },
              {
                text: "A betoneira de código BT-1",
                correct: false,
                feedback:
                  "Outra do mesmo modelo não a substitui: esta tem histórico, manutenção e um cliente agora.",
              },
              {
                text: "A quantia de 45 reais",
                correct: true,
                feedback: "Qualquer 45 reais serve. Trocar uma quantia pela outra não muda nada.",
              },
            ],
            hints: ["Pergunte: se eu trocar este por outro com os mesmos dados, alguém percebe?"],
            explain:
              "A resposta muda o código: entidade compara pelo id, valor compara por todos os campos. Quando um dado solto aparece com regra própria, como o CPF, criar um tipo para ele tira a conferência de todos os outros lugares.",
          },
        },
        {
          k: "texto",
          text: "O Java não sabe qual é o seu caso. Se você não diz nada, o `equals` de um objeto é o `==`: só é igual a si mesmo. Para um objeto de valor, escreva o `equals` comparando os campos, e junto o `hashCode`, um número calculado dos mesmos campos. Algumas coleções usam esse número para saber onde procurar. Daí o contrato: se `a.equals(b)`, os dois `hashCode` são iguais. E escreva o `toString`, que é o que aparece na mensagem de erro. O padrão é algo como `Periodo@1b6d3586`.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Escrito à mão e gerado",
          code: `import java.util.Objects;

public class Main {
    public static void main(String[] args) {
        System.out.println(new Cep("65000-000").equals(new Cep("65000-000")));
        System.out.println(new Dinheiro(4500, "BRL").equals(new Dinheiro(4500, "BRL")));
        System.out.println(new Dinheiro(4500, "BRL"));
    }
}

class Cep {
    private final String numero;

    Cep(String numero) { this.numero = numero; }

    @Override
    public boolean equals(Object outro) {
        return outro instanceof Cep c && c.numero.equals(numero);
    }

    @Override
    public int hashCode() { return Objects.hash(numero); }
}

record Dinheiro(int centavos, String moeda) { }`,
          notes: [
            {
              from: 18,
              text: "`instanceof Cep c` pergunta se é um `Cep` e, se for, já dá o nome `c` a ele. Com `null` a resposta é falso, então nada quebra.",
            },
            {
              from: 25,
              text: "`record` gera construtor, `equals`, `hashCode` e `toString` a partir dos componentes. Para objeto de valor, é o caminho mais curto.",
            },
          ],
          output: "true\ntrue\nDinheiro[centavos=4500, moeda=BRL]",
        },
        {
          k: "pense",
          question:
            "Um objeto entra num `HashSet`, a coleção que evita repetidos. Depois alguém altera um campo usado no `hashCode`. O que acontece quando você procura por ele?",
          answer:
            "O conjunto diz que não está lá, mesmo com o objeto dentro. Ele foi guardado no lugar indicado pelo número antigo, e a busca usa o número novo. Por isso os campos do `equals` e do `hashCode` são `final`. O tópico de coleções mostra o defeito rodando.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "periodo-de-aluguel",
            title: "O período como objeto de valor",
            prompt:
              "Escreva `Periodo`, que recebe `inicio` e `fim` como dias do ano (o dia 60 é 1º de março, por exemplo). Os dois dias contam.\n- `fim` antes de `inicio` lança `IllegalArgumentException`. Um dia só é permitido.\n- `dias()` devolve quantos dias tem. De 10 a 12 são 3.\n- `conflita(Periodo outro)` diz se os dois têm algum dia em comum.\n- Dois períodos com os mesmos dias são iguais em `equals` e no `hashCode`.\n- `toString()` devolve `10 a 12`.",
            level: "pratica",
            starter: `import java.util.*;

class Periodo {
    private final int inicio;
    private final int fim;

    Periodo(int inicio, int fim) {
        this.inicio = inicio;
        this.fim = fim;
    }

    int dias() {
        return fim - inicio;
    }

    boolean conflita(Periodo outro) {
        return inicio == outro.inicio;
    }

    // faltam equals, hashCode e toString
}
`,
            solution: `import java.util.*;

class Periodo {
    private final int inicio;
    private final int fim;

    Periodo(int inicio, int fim) {
        if (fim < inicio) {
            throw new IllegalArgumentException("fim " + fim + " antes do início " + inicio);
        }
        this.inicio = inicio;
        this.fim = fim;
    }

    int dias() {
        return fim - inicio + 1;
    }

    boolean conflita(Periodo outro) {
        return inicio <= outro.fim && outro.inicio <= fim;
    }

    @Override
    public boolean equals(Object outro) {
        return outro instanceof Periodo p && p.inicio == inicio && p.fim == fim;
    }

    @Override
    public int hashCode() {
        return Objects.hash(inicio, fim);
    }

    @Override
    public String toString() {
        return inicio + " a " + fim;
    }
}
`,
            tests: [
              {
                name: "conta os dois extremos",
                expr: 'new Periodo(10, 12).dias() + " " + new Periodo(7, 7).dias()',
                expect: "3 1",
                hint: "10, 11 e 12 são três dias. A subtração dá 2.",
              },
              {
                name: "fim antes do início é recusado",
                expr: '{ try { new Periodo(12, 10); return "aceitou"; } catch (IllegalArgumentException x) { return "recusou"; } }',
                expect: "recusou",
              },
              {
                name: "devolver e retirar no mesmo dia é conflito",
                expr: 'new Periodo(10, 12).conflita(new Periodo(12, 15)) + " " + new Periodo(12, 15).conflita(new Periodo(10, 12))',
                expect: "true true",
                hint: "O dia 12 está nos dois. Teste também na ordem trocada.",
              },
              {
                name: "períodos vizinhos não conflitam",
                expr: 'new Periodo(10, 12).conflita(new Periodo(13, 15)) + " " + new Periodo(13, 15).conflita(new Periodo(10, 12))',
                expect: "false false",
              },
              {
                name: "um dentro do outro é conflito",
                expr: 'new Periodo(1, 30).conflita(new Periodo(10, 12)) + " " + new Periodo(10, 12).conflita(new Periodo(1, 30))',
                expect: "true true",
                hint: "Comparar só as pontas de um lado deixa escapar o período que contém o outro.",
              },
              {
                name: "mesmos dias, períodos iguais",
                expr: "new Periodo(10, 12).equals(new Periodo(10, 12)) && new Periodo(10, 12).hashCode() == new Periodo(10, 12).hashCode()",
                expect: "true",
                hint: "Faltam o `equals` e o `hashCode`, calculados com os mesmos dois campos.",
              },
              {
                name: "dias diferentes, períodos diferentes",
                expr: "new Periodo(10, 12).equals(new Periodo(10, 13)) || new Periodo(10, 12).equals(new Periodo(9, 12))",
                expect: "false",
              },
              {
                name: "comparar com null ou outro tipo dá falso",
                expr: '{ Object texto = "10 a 12"; return new Periodo(10, 12).equals(null) || new Periodo(10, 12).equals(texto); }',
                expect: "false",
                hint: "`equals` recebe `Object`. O `instanceof` resolve os dois casos.",
              },
              { name: "aparece como 10 a 12", expr: '"" + new Periodo(10, 12)', expect: "10 a 12" },
            ],
            hints: [
              "Desenhe dois períodos numa régua. Eles não se tocam em só duas situações: um acaba antes de o outro começar.",
              "O conflito é `inicio <= outro.fim && outro.inicio <= fim`.",
              "Para igualdade, siga o `Cep` do exemplo, com dois campos: `outro instanceof Periodo p && p.inicio == inicio && p.fim == fim`, e `Objects.hash(inicio, fim)`.",
            ],
            explain:
              "Com esse tipo pronto, a reserva em dobro do começo da aula vira uma pergunta de uma linha. Um `record` daria `equals` e `hashCode` de graça, e no tópico de Java moderno você vai pôr a validação dentro dele. Num sistema real, os dias seriam `LocalDate`, da biblioteca.",
          },
        },
      ],
    },
    {
      id: "o-que-entra-e-o-que-sai",
      title: "O que entra e o que sai",
      covers: ["be-orientacao-a-objetos--imutabilidade"],
      blocks: [
        {
          k: "texto",
          text: "Um campo `private final` parece fechado. Se ele guarda um array ou uma coleção, só o endereço está protegido. Quem criou o objeto ainda tem o array na mão, e quem chama um método que o devolve também. Os dois alteram por fora, sem passar por nenhuma conferência.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A porta dos fundos",
          code: `public class Main {
    public static void main(String[] args) {
        int[] valores = {500, 300};
        Pedido pedido = new Pedido(valores);
        System.out.println(pedido.total());

        valores[0] = 0;
        pedido.itens()[1] = 0;
        System.out.println(pedido.total());
    }
}

class Pedido {
    private final int[] itens;

    Pedido(int[] itens) { this.itens = itens; }

    int[] itens() { return itens; }

    int total() {
        int soma = 0;
        for (int item : itens) soma += item;
        return soma;
    }
}`,
          notes: [
            { from: 7, text: "O array de quem criou o pedido é o mesmo que está dentro dele." },
            { from: 8, text: "E o que o pedido devolve também." },
          ],
          output: "800\n0",
        },
        {
          k: "texto",
          text: "A saída é a cópia defensiva: copiar o que entra e o que sai. Para arrays, `itens.clone()` copia tudo, e `Arrays.copyOf(itens, itens.length + 1)` copia deixando uma vaga no fim. E, em vez de um método que altera, ofereça um que devolve um objeto novo com a diferença, como `strip` faz com o texto. Um objeto que nunca muda pode ser guardado, comparado e passado adiante sem medo.",
        },
        {
          k: "texto",
          text: "Isso não quer dizer que nada muda no sistema. O equipamento muda de cliente, e é a natureza dele: uma entidade tem história. A regra prática é começar com todos os campos `final` e tirar a palavra só do campo que o negócio manda mudar. O que sobra sem `final` é a lista do que você precisa vigiar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "orcamento-que-nao-muda",
            title: "O orçamento que o cliente assinou",
            prompt:
              "Depois de criado, um `Orcamento` não pode mudar por nenhum caminho. Complete a classe:\n- o construtor recebe os valores dos itens, em centavos;\n- `total()` devolve a soma;\n- `itens()` devolve os valores, na ordem. Mexer nesse array não altera o orçamento;\n- `com(int item)` devolve outro orçamento, com o item novo no fim. O original continua como estava.",
            level: "pratica",
            starter: `import java.util.*;

class Orcamento {
    private final int[] itens;

    Orcamento(int[] itens) {
        this.itens = itens;
    }

    int total() {
        int soma = 0;
        for (int item : itens) {
            soma += item;
        }
        return soma;
    }

    int[] itens() {
        return itens;
    }

    Orcamento com(int item) {
        return this;
    }
}
`,
            solution: `import java.util.*;

class Orcamento {
    private final int[] itens;

    Orcamento(int[] itens) {
        this.itens = itens.clone();
    }

    int total() {
        int soma = 0;
        for (int item : itens) {
            soma += item;
        }
        return soma;
    }

    int[] itens() {
        return itens.clone();
    }

    Orcamento com(int item) {
        int[] novos = Arrays.copyOf(itens, itens.length + 1);
        novos[itens.length] = item;
        return new Orcamento(novos);
    }
}
`,
            tests: [
              {
                name: "mexer no array original não muda o orçamento",
                expr: "{ int[] v = {500, 300}; Orcamento o = new Orcamento(v); v[0] = 0; return o.total(); }",
                expect: "800",
                hint: "O construtor guardou o endereço de quem chamou. Guarde uma cópia.",
              },
              {
                name: "mexer no array devolvido não muda o orçamento",
                expr: "{ Orcamento o = new Orcamento(new int[] {500, 300}); o.itens()[1] = 0; return o.total(); }",
                expect: "800",
                hint: "O que sai também precisa ser uma cópia.",
              },
              {
                name: "itens() devolve os valores na ordem",
                expr: "Arrays.toString(new Orcamento(new int[] {500, 300}).itens())",
                expect: "[500, 300]",
              },
              {
                name: "com() devolve outro, com o item no fim",
                expr: "Arrays.toString(new Orcamento(new int[] {500, 300}).com(90).itens())",
                expect: "[500, 300, 90]",
                hint: "`Arrays.copyOf` com um a mais abre a vaga. A última posição é `itens.length`.",
              },
              {
                name: "com() não mexe no original",
                expr: '{ Orcamento o = new Orcamento(new int[] {500, 300}); Orcamento p = o.com(90); return o.total() + " " + p.total(); }',
                expect: "800 890",
              },
              {
                name: "funciona a partir de um orçamento vazio",
                expr: "new Orcamento(new int[] {}).com(40).com(2).total()",
                expect: "42",
              },
            ],
            hints: [
              "São duas portas abertas, uma na entrada e outra na saída, e um método por escrever.",
              "`itens.clone()` no construtor e em `itens()` fecha as duas portas.",
              "Em `com`: copie com uma vaga a mais, ponha o item em `novos[itens.length]` e devolva `new Orcamento(novos)`.",
            ],
            explain:
              "O campo já era `private final`, e mesmo assim o orçamento assinado mudava. Com coleções a ideia é a mesma, e a biblioteca ajuda com `List.copyOf`. O custo de copiar é pequeno perto de procurar quem mudou um valor três telas atrás.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "java",
    id: "a-locadora",
    title: "A locadora que não se deixa enganar",
    prompt:
      "Escreva `Cliente` e `Aluguel`, sem nenhum `set`. Já existem `interface Multa { int calcula(int diaria, int diasDeAtraso); }` e `record Periodo(int inicio, int fim)`, com `dias()`, que conta os dois extremos.\n1. `Cliente(String nome)` começa sem dívida. `deve()` devolve a dívida em centavos, e `bloqueado()` é verdadeiro enquanto ela não é zero.\n2. `cobra(int centavos)` aumenta a dívida e `paga(int centavos)` diminui. Zero ou negativo lança `IllegalArgumentException`, e pagar mais que a dívida também. Uma recusa não muda nada.\n3. `Aluguel(Cliente cliente, int diaria, Periodo periodo, Multa multa)` recusa cliente bloqueado com `IllegalStateException`.\n4. `devolve(int dia)` encerra o aluguel e devolve o preço: diária × dias do período, mesmo que a devolução seja antes do fim.\n5. Se `dia` passa do fim, a multa pelos dias de atraso vira dívida do cliente. Ela não entra no preço. Multa de 0 não cobra nada.\n6. Devolver antes do início lança `IllegalArgumentException`, e o aluguel segue aberto. Devolver pela segunda vez lança `IllegalStateException`.",
    level: "desafio",
    setup: `interface Multa { int calcula(int diaria, int diasDeAtraso); }

record Periodo(int inicio, int fim) {
    int dias() { return fim - inicio + 1; }
}
`,
    starter: `class Cliente {
    private final String nome;

    Cliente(String nome) {
        this.nome = nome;
    }

    int deve() {
        return 0;
    }

    boolean bloqueado() {
        return false;
    }

    void cobra(int centavos) {
    }

    void paga(int centavos) {
    }
}

class Aluguel {
    // que frase precisa ser verdadeira do começo ao fim deste objeto?

    Aluguel(Cliente cliente, int diaria, Periodo periodo, Multa multa) {
    }

    int devolve(int dia) {
        return 0;
    }
}
`,
    solution: `class Cliente {
    private final String nome;
    private int divida;

    Cliente(String nome) {
        this.nome = nome;
    }

    int deve() {
        return divida;
    }

    boolean bloqueado() {
        return divida > 0;
    }

    void cobra(int centavos) {
        exigePositivo(centavos);
        divida += centavos;
    }

    void paga(int centavos) {
        exigePositivo(centavos);
        if (centavos > divida) {
            throw new IllegalArgumentException(nome + " deve só " + divida);
        }
        divida -= centavos;
    }

    private static void exigePositivo(int centavos) {
        if (centavos <= 0) {
            throw new IllegalArgumentException("valor inválido: " + centavos);
        }
    }
}

class Aluguel {
    private final Cliente cliente;
    private final int diaria;
    private final Periodo periodo;
    private final Multa multa;
    private boolean encerrado;

    Aluguel(Cliente cliente, int diaria, Periodo periodo, Multa multa) {
        if (cliente.bloqueado()) {
            throw new IllegalStateException("cliente com dívida de " + cliente.deve());
        }
        this.cliente = cliente;
        this.diaria = diaria;
        this.periodo = periodo;
        this.multa = multa;
    }

    int devolve(int dia) {
        if (encerrado) {
            throw new IllegalStateException("aluguel já encerrado");
        }
        if (dia < periodo.inicio()) {
            throw new IllegalArgumentException("devolução antes do início: " + dia);
        }
        int atraso = dia - periodo.fim();
        if (atraso > 0) {
            int valor = multa.calcula(diaria, atraso);
            if (valor > 0) {
                cliente.cobra(valor);
            }
        }
        encerrado = true;
        return diaria * periodo.dias();
    }
}
`,
    tests: [
      {
        name: "devolução em dia: paga o período e não fica devendo",
        expr: '{ Cliente c = new Cliente("Ana"); int p = new Aluguel(c, 9000, new Periodo(10, 12), (d, n) -> 500 * n).devolve(12); return p + " " + c.deve() + " " + c.bloqueado(); }',
        expect: "27000 0 false",
        hint: "De 10 a 12 são 3 dias. `periodo.dias()` já conta os dois extremos.",
      },
      {
        name: "devolver antes do fim paga o período inteiro",
        expr: '{ Cliente c = new Cliente("Ana"); return new Aluguel(c, 9000, new Periodo(10, 12), (d, n) -> 500).devolve(10) + " " + c.deve(); }',
        expect: "27000 0",
      },
      {
        name: "dois dias de atraso viram dívida, fora do preço",
        expr: '{ Cliente c = new Cliente("Ana"); int p = new Aluguel(c, 9000, new Periodo(10, 12), (d, n) -> d * n / 10).devolve(14); return p + " " + c.deve() + " " + c.bloqueado(); }',
        expect: "27000 1800 true",
        hint: "Os dias de atraso são `dia - periodo.fim()`. A `Multa` recebe a diária e esses dias.",
      },
      {
        name: "multa de 0 não cobra e não falha",
        expr: '{ Cliente c = new Cliente("Ana"); int p = new Aluguel(c, 100, new Periodo(1, 1), (d, n) -> n > 3 ? 900 : 0).devolve(2); return p + " " + c.bloqueado(); }',
        expect: "100 false",
        hint: "`cobra(0)` é recusado pelo próprio cliente. Pergunte antes de cobrar.",
      },
      {
        name: "quem deve não aluga, e volta a alugar depois de pagar",
        expr: '{ Cliente c = new Cliente("Ana"); c.cobra(500); String r; try { new Aluguel(c, 100, new Periodo(1, 2), (d, n) -> 0); r = "aceitou"; } catch (IllegalStateException x) { r = "recusou"; } c.paga(200); try { new Aluguel(c, 100, new Periodo(1, 2), (d, n) -> 0); r += " aceitou"; } catch (IllegalStateException x) { r += " recusou"; } c.paga(300); return r + " " + new Aluguel(c, 100, new Periodo(1, 2), (d, n) -> 0).devolve(2); }',
        expect: "recusou recusou 200",
        hint: "Pagar uma parte não libera. O bloqueio acompanha a dívida, sem um campo à parte.",
      },
      {
        name: "a segunda devolução é recusada e não cobra de novo",
        expr: '{ Cliente c = new Cliente("Ana"); Aluguel a = new Aluguel(c, 100, new Periodo(1, 2), (d, n) -> 700); a.devolve(5); try { a.devolve(6); return "aceitou"; } catch (IllegalStateException x) { return "recusou " + c.deve(); } }',
        expect: "recusou 700",
        hint: "O aluguel precisa lembrar que já foi encerrado, e conferir isso antes de qualquer outra coisa.",
      },
      {
        name: "devolver antes do início é recusado, e o aluguel segue aberto",
        expr: '{ Cliente c = new Cliente("Ana"); Aluguel a = new Aluguel(c, 100, new Periodo(10, 12), (d, n) -> 700); try { a.devolve(9); return "aceitou"; } catch (IllegalArgumentException x) { return "recusou " + a.devolve(12); } }',
        expect: "recusou 300",
        hint: "Só marque como encerrado depois de todas as conferências.",
      },
      {
        name: "cobrar ou pagar zero e negativo é recusado",
        expr: '{ Cliente c = new Cliente("Ana"); c.cobra(100); int r = 0; for (int v : new int[] {0, -5}) { try { c.cobra(v); } catch (IllegalArgumentException x) { r++; } try { c.paga(v); } catch (IllegalArgumentException x) { r++; } } return r + " " + c.deve(); }',
        expect: "4 100",
      },
      {
        name: "pagar mais que a dívida é recusado e não muda nada",
        expr: '{ Cliente c = new Cliente("Ana"); c.cobra(100); try { c.paga(101); return "aceitou"; } catch (IllegalArgumentException x) { return "recusou " + c.deve(); } }',
        expect: "recusou 100",
        hint: "Compare antes de descontar.",
      },
      {
        name: "a dívida de um cliente não aparece em outro",
        expr: '{ Cliente a = new Cliente("Ana"); Cliente b = new Cliente("Beto"); a.cobra(100); a.cobra(50); return a.deve() + " " + b.deve(); }',
        expect: "150 0",
        hint: "A dívida é um campo de cada objeto, sem `static`.",
      },
    ],
    hints: [
      "Comece pelo `Cliente`, que não depende de ninguém: um campo `divida`, e `bloqueado()` calculado a partir dele.",
      "Em `devolve`, a ordem é: já encerrou? o dia vale? calcula e cobra a multa, marca como encerrado, devolve o preço.",
      "O atraso é `dia - periodo.fim()`. Só cobre quando ele é maior que zero e quando a multa calculada também é.",
    ],
    explain:
      "`bloqueado()` é calculado, e por isso nunca discorda da dívida: dois campos que precisam combinar são um convite ao defeito do começo da aula. No seu projeto, complete a locadora com `Equipamento`, um `enum` de porte e um teste por recusa. Depois escreva num parágrafo uma herança que você pensou em usar e por que desistiu.",
  },
  recap: [
    "O construtor recusa o que não pode existir, e cada operação confere antes de alterar.",
    "Pergunta que resume a revisão: existe alguma sequência de chamadas que deixe este objeto inválido?",
    "Interface para o que varia. Quem usa conhece o contrato e nunca pergunta a classe.",
    "Herde só se o subtipo substitui o de cima sem espantar ninguém. No resto, componha.",
    "Valor compara pelo conteúdo e não muda; entidade compara pela identidade. `equals` e `hashCode` andam juntos.",
    "`final` protege o endereço. Para proteger o conteúdo, copie na entrada e na saída.",
  ],
};
