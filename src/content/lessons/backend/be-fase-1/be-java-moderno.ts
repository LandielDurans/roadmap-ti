import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "be-java-moderno",
  opening:
    "Sexta, 18h. A empresa que processa os cartões passou a responder uma coisa nova: em análise. O seu código conhecia duas respostas, recusado e o resto. O resto era aprovado. Até segunda de manhã, a loja despachou 40 pedidos que ninguém pagou. Nada quebrou: o `else` fez exatamente o que mandaram. Quem deveria ter avisado?",
  goal: "No fim você cria tipos de dados que se validam em poucas linhas, modela um conjunto fechado de respostas em que o compilador aponta a que você esqueceu, trata a ausência sem espalhar `null` e sabe conferir se um recurso do Java já pode ir para produção.",
  chapters: [
    {
      id: "dados-em-uma-linha",
      title: "Dados em uma linha",
      covers: ["be-java-moderno--records", "be-java-moderno--construtor-compacto"],
      blocks: [
        {
          k: "texto",
          text: "Você já escreveu um objeto de valor à mão: campos `final`, construtor, `equals`, `hashCode`, `toString`. Desde o Java 16, `record Ponto(int x, int y) {}` gera tudo isso. Os nomes entre parênteses são os componentes, e cada um ganha um método de leitura com o mesmo nome: `ponto.x()`, sem `get`. Não existe jeito de trocar um componente depois.",
        },
        {
          k: "texto",
          text: "É a escolha natural para o que entra e sai de uma API, para chave de mapa e para um método que precisa devolver dois valores. Ele aceita métodos seus, métodos `static` e interfaces. Só não herda de outra classe. Para conferir os dados na criação há o construtor compacto, que leva o nome do record e não repete os parâmetros. Dentro dele você valida e, se quiser, troca o valor do parâmetro. Quando o bloco termina, o Java guarda o que estiver nos parâmetros.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um record que se defende",
          code: `import java.util.*;

public class Main {
    record Turma(String nome, List<String> alunos) {
        Turma {
            nome = nome.strip();
            if (nome.isEmpty()) {
                throw new IllegalArgumentException("turma sem nome");
            }
            alunos = List.copyOf(alunos);
        }

        int vagas(int limite) {
            return limite - alunos.size();
        }
    }

    public static void main(String[] args) {
        List<String> lista = new ArrayList<>(List.of("Ana", "Beto"));
        Turma turma = new Turma("  3A ", lista);
        lista.add("Caio");
        System.out.println(turma);
        System.out.println(turma.vagas(30));
        System.out.println(turma.equals(new Turma("3A", List.of("Ana", "Beto"))));
    }
}`,
          notes: [
            {
              from: 6,
              text: "Muda o parâmetro, e é esse valor que vai para o campo. Nada de `this.nome =` aqui.",
            },
            {
              from: 10,
              text: "Um record é raso: ele impede trocar a lista por outra, mas não impede mexer nela. `List.copyOf` guarda uma cópia que ninguém altera.",
            },
          ],
          output: "Turma[nome=3A, alunos=[Ana, Beto]]\n28\ntrue",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Quando um record não serve",
          text: "Uma conta bancária muda de saldo e continua sendo a mesma conta: é entidade, e record não troca valor. Uma senha não deveria aparecer no `toString` nem ter leitura pública, e o record publica todos os componentes. Também não serve para as entidades do JPA, que a biblioteca cria vazias e preenche depois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "cupom-que-se-valida",
            title: "O cupom que chega de qualquer jeito",
            prompt:
              "Complete o `Cupom`, que vem de um formulário:\n- o código é guardado sem espaços nas pontas e em maiúsculas. `null` ou em branco lança `IllegalArgumentException`;\n- `porcento` vai de 1 a 100; fora disso, `IllegalArgumentException`;\n- `categorias` vira uma cópia que ninguém altera, e `null` vira lista vazia;\n- `desconto(String categoria, int total)` devolve total × porcento ÷ 100, sem casas, se a categoria está na lista ou se a lista é vazia. Senão, 0.",
            level: "pratica",
            starter: `import java.util.*;

record Cupom(String codigo, int porcento, List<String> categorias) {
    // o construtor compacto começa com: Cupom {

    int desconto(String categoria, int total) {
        return total * porcento / 100;
    }
}
`,
            solution: `import java.util.*;

record Cupom(String codigo, int porcento, List<String> categorias) {
    Cupom {
        if (codigo == null || codigo.isBlank()) {
            throw new IllegalArgumentException("cupom sem código");
        }
        if (porcento < 1 || porcento > 100) {
            throw new IllegalArgumentException("porcento fora de 1 a 100: " + porcento);
        }
        codigo = codigo.strip().toUpperCase();
        categorias = categorias == null ? List.of() : List.copyOf(categorias);
    }

    int desconto(String categoria, int total) {
        if (categorias.isEmpty() || categorias.contains(categoria)) {
            return total * porcento / 100;
        }
        return 0;
    }
}
`,
            tests: [
              {
                name: "o código fica limpo",
                expr: 'new Cupom(" natal10 ", 10, List.of("livro"))',
                expect: "Cupom[codigo=NATAL10, porcento=10, categorias=[livro]]",
                hint: "No construtor compacto, `codigo = …` troca o que vai ser guardado.",
              },
              {
                name: "o mesmo cupom, digitado de dois jeitos, é igual",
                expr: 'new Cupom("natal10", 10, List.of()).equals(new Cupom("NATAL10 ", 10, List.of()))',
                expect: "true",
              },
              {
                name: "código ausente ou em branco é recusado",
                expr: '{ int r = 0; for (String c : new String[] {null, "", "  "}) { try { new Cupom(c, 10, List.of()); } catch (IllegalArgumentException e) { r++; } } return r; }',
                expect: "3",
                hint: "Pergunte pelo `null` antes de chamar um método do texto.",
              },
              {
                name: "porcento só de 1 a 100",
                expr: '{ String r = ""; for (int p : new int[] {0, 1, 100, 101}) { try { new Cupom("A", p, List.of()); r += "s"; } catch (IllegalArgumentException e) { r += "n"; } } return r; }',
                expect: "nssn",
              },
              {
                name: "mexer na lista original não muda o cupom",
                expr: '{ List<String> l = new ArrayList<>(List.of("livro")); Cupom c = new Cupom("A", 10, l); l.add("jogo"); return c.categorias(); }',
                expect: "[livro]",
                hint: "O record guardou a lista de quem chamou. Copie com `List.copyOf`.",
              },
              {
                name: "ninguém altera a lista do cupom",
                expr: '{ Cupom c = new Cupom("A", 10, new ArrayList<>(List.of("livro"))); try { c.categorias().add("jogo"); return "alterou"; } catch (UnsupportedOperationException e) { return c.categorias(); } }',
                expect: "[livro]",
                hint: "`new ArrayList<>(…)` copia, mas a cópia ainda aceita `add`.",
              },
              {
                name: "categorias null vira vazia",
                expr: 'new Cupom("A", 10, null).categorias()',
                expect: "[]",
              },
              {
                name: "desconto só na categoria certa",
                expr: '{ Cupom c = new Cupom("A", 15, List.of("livro")); return c.desconto("livro", 990) + " " + c.desconto("jogo", 990) + " " + new Cupom("B", 15, List.of()).desconto("jogo", 990); }',
                expect: "148 0 148",
                hint: "Lista vazia quer dizer que o cupom vale para tudo.",
              },
            ],
            hints: [
              "O construtor compacto fica dentro do record: `Cupom { … }`, sem parênteses.",
              "Recuse primeiro, depois arrume: `codigo = codigo.strip().toUpperCase();`.",
              "Para a lista, `categorias = categorias == null ? List.of() : List.copyOf(categorias);`.",
            ],
            explain:
              "Depois do construtor, nenhum outro método precisa conferir nada: se o objeto existe, o código está limpo, a porcentagem vale e a lista nunca é `null`. O resto do sistema fica com menos `if`, e o motivo está num lugar só.",
          },
        },
      ],
    },
    {
      id: "o-caso-que-o-compilador-acha",
      title: "O caso que o compilador acha",
      covers: ["be-java-moderno--tipos-selados", "be-java-moderno--switch-exaustivo"],
      blocks: [
        {
          k: "texto",
          text: "Uma interface comum aceita que qualquer classe a implemente, hoje ou daqui a três anos. Quem a usa nunca sabe se viu todas. Uma interface `sealed`, disponível desde o Java 17, traz a lista fechada: `permits` diz exatamente quem pode. Com isso o compilador conhece todas as possibilidades, e um `switch` sobre ela dispensa o `default`.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Sexta-feira, 18h, com tipo selado",
          code: `public class Main {
    sealed interface Pagamento permits Aprovado, Recusado, EmAnalise {}
    record Aprovado(String codigo) implements Pagamento {}
    record Recusado(String motivo) implements Pagamento {}
    record EmAnalise(int horas) implements Pagamento {}

    static boolean podeEnviar(Pagamento pagamento) {
        return switch (pagamento) {
            case Aprovado a -> true;
            case Recusado r -> false;
        };
    }

    public static void main(String[] args) {
        System.out.println(podeEnviar(new EmAnalise(24)));
    }
}`,
          notes: [
            {
              from: 2,
              text: "Alguém acrescentou `EmAnalise` na lista. É a única mudança que ele precisou lembrar de fazer.",
            },
            {
              from: 8,
              text: "O programa nem chega a rodar. O compilador parou aqui e em cada `switch` igual a este.",
            },
          ],
          output:
            "Main.java:8: error: the switch expression does not cover all possible input values",
        },
        {
          k: "texto",
          text: "Era esse o aviso que faltou. Com `default`, ou com um `else`, o caso novo cai calado no tratamento genérico. Sem ele, cada ponto do sistema que decide algo por tipo vira um erro de compilação, com arquivo e linha. A lista de tudo que precisa mudar chega pronta. Por isso a regra: em tipo selado, não escreva `default`.",
        },
        {
          k: "texto",
          text: "Quem entra na lista precisa dizer se ela continua aberta dali para baixo: `final`, `sealed` ou `non-sealed`. Um record já é `final`, e por isso os dois recursos combinam tão bem. Se todos estão no mesmo arquivo, o `permits` pode até ser omitido, porque o compilador vê quem são. Escrevê-lo ajuda quem lê.",
        },
        {
          k: "tabela",
          caption: "Três formas de dizer que são só estas opções",
          head: ["Use", "Quando", "Exemplo"],
          rows: [
            ["`enum`", "as opções são nomes fixos, com os mesmos dados", "dia da semana, porte"],
            [
              "`sealed` com records",
              "cada opção carrega dados diferentes",
              "aprovado tem código; recusado, motivo",
            ],
            [
              "interface comum",
              "outras pessoas podem criar mais",
              "regras de multa, formatos de exportação",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "tire-o-default",
            title: "Tire o `default` e escute",
            prompt:
              "`Pagamento` é selado e tem quatro formas: `Aprovado(String codigo)`, `Recusado(String motivo)`, `EmAnalise(int horas)` e `Estornado(String codigo)`. Os dois métodos abaixo foram escritos quando só havia duas. Apague os dois `default`, verifique, leia o que o compilador diz e complete:\n- `podeEnviar` só é verdadeiro para `Aprovado`;\n- `mensagem` devolve `Pago`, `Recusado: ` com o motivo, `Em análise por até 24 h` com as horas do próprio pagamento, ou `Valor devolvido`.\nOs testes olham só as respostas: se um `default` ficar, eles não avisam.",
            level: "pratica",
            setup: `sealed interface Pagamento permits Aprovado, Recusado, EmAnalise, Estornado {}
record Aprovado(String codigo) implements Pagamento {}
record Recusado(String motivo) implements Pagamento {}
record EmAnalise(int horas) implements Pagamento {}
record Estornado(String codigo) implements Pagamento {}
`,
            starter: `static boolean podeEnviar(Pagamento pagamento) {
    return switch (pagamento) {
        case Recusado r -> false;
        default -> true;
    };
}

static String mensagem(Pagamento pagamento) {
    return switch (pagamento) {
        case Recusado r -> "Recusado: " + r.motivo();
        default -> "Pago";
    };
}
`,
            solution: `static boolean podeEnviar(Pagamento pagamento) {
    return switch (pagamento) {
        case Aprovado a -> true;
        case Recusado r -> false;
        case EmAnalise e -> false;
        case Estornado e -> false;
    };
}

static String mensagem(Pagamento pagamento) {
    return switch (pagamento) {
        case Aprovado a -> "Pago";
        case Recusado r -> "Recusado: " + r.motivo();
        case EmAnalise e -> "Em análise por até " + e.horas() + " h";
        case Estornado e -> "Valor devolvido";
    };
}
`,
            tests: [
              {
                name: "aprovado pode ser enviado",
                expr: 'podeEnviar(new Aprovado("X1"))',
                expect: "true",
              },
              {
                name: "em análise não pode ser enviado",
                expr: "podeEnviar(new EmAnalise(24))",
                expect: "false",
                hint: "É o caso dos 40 pedidos. O `default` está respondendo por ele.",
              },
              {
                name: "nem recusado, nem estornado",
                expr: 'podeEnviar(new Recusado("limite")) || podeEnviar(new Estornado("X1"))',
                expect: "false",
              },
              {
                name: "a mensagem de cada um",
                expr: 'mensagem(new Aprovado("X1")) + "|" + mensagem(new Recusado("limite")) + "|" + mensagem(new Estornado("X1"))',
                expect: "Pago|Recusado: limite|Valor devolvido",
              },
              {
                name: "em análise mostra as horas do pagamento",
                expr: 'mensagem(new EmAnalise(6)) + "|" + mensagem(new EmAnalise(48))',
                expect: "Em análise por até 6 h|Em análise por até 48 h",
                hint: "Depois de `case EmAnalise e`, o `e` já é do tipo certo: `e.horas()`.",
              },
            ],
            hints: [
              "Apague uma linha de `default` e verifique. A mensagem traz o nome dos casos que faltam.",
              "Escreva um `case` por forma, mesmo que três deles devolvam `false`.",
              '`case EmAnalise e -> "Em análise por até " + e.horas() + " h";`',
            ],
            explain:
              "Escrever três linhas que devolvem `false` parece repetição, e é o que compra o aviso. Quando surgir uma quinta forma, os dois métodos param de compilar, e alguém vai decidir o que fazer com ela antes de publicar. Com o `default`, quem decide é o acaso. Se um dos seus passou nos testes e ainda está aí, apague agora.",
          },
        },
      ],
    },
    {
      id: "perguntar-e-abrir",
      title: "Perguntar e abrir ao mesmo tempo",
      covers: ["be-java-moderno--pattern-matching"],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "O jeito antigo",
            verdict: "evite",
            text: "Pergunta o tipo, converte com o mesmo tipo escrito de novo, e só então usa.",
            code: {
              lang: "java",
              code: `if (valor instanceof String) {
    String texto = (String) valor;
    if (!texto.isBlank()) {
        return texto.length();
    }
}`,
            },
          },
          right: {
            title: "Com padrão",
            verdict: "prefira",
            text: "A pergunta já cria a variável, que vale ali mesmo na condição.",
            code: {
              lang: "java",
              code: `if (valor instanceof String texto
        && !texto.isBlank()) {
    return texto.length();
}`,
            },
          },
        },
        {
          k: "texto",
          text: "O `instanceof` com variável vale desde o Java 16. Desde o 21, o `switch` faz o mesmo em cada `case`, e um record pode ser aberto em pedaços ali na hora: `case Entrega(String cep, int gramas)` confere o tipo e já entrega os dois valores com nome. Se um componente também é record, abra um dentro do outro.",
        },
        {
          k: "texto",
          text: "Quando o tipo não basta, `when` acrescenta uma condição. Os casos são testados de cima para baixo e o primeiro que serve ganha, então o mais específico vem antes. Se você inverter e o de cima já cobrir tudo, o compilador recusa. Dois detalhes: um caso com `when` não conta para cobrir o tipo, e um valor `null` lança `NullPointerException`, a menos que exista `case null`.",
        },
        {
          k: "pense",
          question:
            "No tópico de orientação a objetos você trocou uma cadeia de `if` por tipo por um método na interface. Agora há um `switch` por tipo. Qual dos dois usar?",
          answer:
            "Pergunte o que vai crescer. Se surgem tipos novos e a operação é uma só, como regras de multa, ponha o método na interface: o tipo novo já traz a sua conta. Se os tipos são fixos e surgem operações novas, como mensagem, ícone, linha de relatório, use tipo selado com `switch`. Assim o record do pagamento não precisa saber nada de tela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "qual-caso-ganha",
            title: "Qual caso ganha?",
            prompt:
              "O prazo depende do tipo de envio, do peso e do começo do CEP. Escreva as quatro linhas que o programa imprime.",
            level: "pratica",
            lang: "java",
            code: `public class Main {
    sealed interface Envio permits Entrega, Retirada {}
    record Entrega(String cep, int gramas) implements Envio {}
    record Retirada(String loja) implements Envio {}

    static String prazo(Envio envio) {
        return switch (envio) {
            case Entrega(String cep, int gramas) when gramas > 30_000 -> "transportadora";
            case Entrega(String cep, int gramas) when cep.startsWith("65") -> "1 dia";
            case Entrega(String cep, int gramas) -> "5 dias, " + gramas + " g";
            case Retirada r -> "hoje, na " + r.loja();
        };
    }

    public static void main(String[] args) {
        System.out.println(prazo(new Entrega("65010-000", 45_000)));
        System.out.println(prazo(new Entrega("65010-000", 30_000)));
        System.out.println(prazo(new Entrega("01001-000", 800)));

        Object valor = "   ";
        System.out.println(valor instanceof String texto && !texto.isBlank());
    }
}`,
            accept: ["transportadora\n1 dia\n5 dias, 800 g\nfalse"],
            hints: [
              "A primeira entrega serve em três casos. Vale o que está mais acima.",
              "30.000 é maior que 30.000?",
              "Na última linha as duas partes precisam ser verdadeiras. O texto existe, mas está em branco.",
            ],
            explain:
              "O terceiro caso, sem `when`, é o que garante a cobertura de `Entrega`. Se você o apagasse, o compilador reclamaria, mesmo com dois casos de `Entrega` escritos: ele não tenta adivinhar se as condições juntas cobrem tudo.",
          },
        },
      ],
    },
    {
      id: "o-que-pode-faltar",
      title: "O que pode faltar",
      covers: ["be-java-moderno--optional", "be-java-moderno--nulos-sob-controle"],
      blocks: [
        {
          k: "texto",
          text: "Um método que devolve `Cliente` e às vezes `null` mente na assinatura. Quem chama descobre em produção. `Optional<Cliente>` diz a verdade: é uma caixa com um cliente ou vazia, e para usar o conteúdo você passa por ela. `map` transforma o que há dentro, se houver, e a caixa vazia segue vazia. `filter` esvazia a caixa se o conteúdo não servir. No fim, `orElse` dá um valor reserva e `orElseThrow` lança a exceção que você escolher. Para criar uma caixa há `Optional.of`, que não aceita `null`, e `Optional.ofNullable`, que o transforma em caixa vazia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-consulta-desnecessaria",
            title: "Quantas consultas ao banco?",
            prompt:
              "O cache tem o cliente 7 e não tem o 8. Lembre que um argumento é calculado antes de o método ser chamado. Escreva as cinco linhas impressas.",
            level: "pratica",
            lang: "java",
            code: `import java.util.*;

public class Main {
    static Optional<String> cache(String id) {
        return id.equals("7") ? Optional.of("Ana") : Optional.empty();
    }

    static String banco(String id) {
        System.out.println("consulta o banco");
        return "cliente " + id;
    }

    public static void main(String[] args) {
        System.out.println(cache("7").orElse(banco("7")));
        System.out.println(cache("7").orElseGet(() -> banco("7")));
        System.out.println(cache("8").map(String::toUpperCase).orElseGet(() -> banco("8")));
    }
}`,
            accept: ["consulta o banco\nAna\nAna\nconsulta o banco\ncliente 8"],
            hints: [
              'Na primeira linha, `banco("7")` é um argumento comum. Ele roda mesmo que o `orElse` não precise dele.',
              "Na segunda, o que se passa é uma lambda. Quem decide se ela roda é o `orElseGet`.",
              "O `map` na caixa vazia não faz nada, e o texto que vem do `banco` não passa por ele.",
            ],
            explain:
              "A primeira linha foi ao banco para jogar o resultado fora. Use `orElse` com um valor que já existe, como um texto fixo, e `orElseGet` quando ele custa algo para obter. Se a alternativa grava ou envia algo, a diferença vira defeito.",
          },
        },
        {
          k: "tabela",
          caption: "Onde o `Optional` ajuda e onde atrapalha",
          head: ["Lugar", "Uso", "No lugar dele"],
          rows: [
            ["retorno de busca", "sim, foi feito para isso", "é ele mesmo"],
            [
              "campo de classe ou de record",
              "não",
              "campo comum, e o método de leitura devolve o `Optional`",
            ],
            [
              "parâmetro",
              "não: quem chama precisa embrulhar",
              "dois métodos, um deles sem o parâmetro",
            ],
            ["lista que pode estar vazia", "não", "a própria lista vazia"],
            [
              "`get()` sem conferir",
              "não: lança se estiver vazia",
              "`orElseThrow` com uma mensagem útil",
            ],
          ],
        },
        {
          k: "texto",
          text: "Para o resto, a estratégia é não deixar o `null` passar da porta. Confira o que vem de fora na entrada, como você fez no `Cupom`. Devolva coleção vazia, nunca `null`: quem recebe percorre sem perguntar. E, onde o `null` é mesmo possível, escreva isso no código. As anotações do JSpecify servem para isso: `@NullMarked` numa classe ou num pacote diz que nada ali é nulo, e `@Nullable` marca as exceções. Ferramentas que entendem essas anotações avisam do esquecimento antes de o programa rodar. O Spring adota essas anotações na própria API.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "a-cidade-do-cliente",
            title: "Três níveis que podem faltar",
            prompt:
              "Já existem `record Endereco(String rua, String cidade)` e `record Cliente(String nome, Endereco endereco)`. O endereço pode ser `null`, e a cidade também. Escreva três métodos que recebem `Map<String, Cliente> clientes` e `String id`:\n- `busca` devolve `Optional<Cliente>`, vazio quando o id não existe;\n- `cidade` devolve a cidade, ou `não informada` se faltar o cliente, o endereço ou a cidade, ou se ela estiver em branco;\n- `exige` devolve o cliente, ou lança `NoSuchElementException` com a mensagem `cliente 99 não existe`.",
            level: "pratica",
            setup: `import java.util.*;

record Endereco(String rua, String cidade) {}
record Cliente(String nome, Endereco endereco) {}

class Dados {
    static final Map<String, Cliente> CLIENTES = Map.of(
        "1", new Cliente("Ana", new Endereco("Rua A", "Recife")),
        "2", new Cliente("Beto", null),
        "3", new Cliente("Caio", new Endereco("Rua C", null)),
        "4", new Cliente("Duda", new Endereco("Rua D", "  ")));
}
`,
            starter: `import java.util.*;

static Optional<Cliente> busca(Map<String, Cliente> clientes, String id) {
    return Optional.of(clientes.get(id));
}

static String cidade(Map<String, Cliente> clientes, String id) {
    return clientes.get(id).endereco().cidade();
}

static Cliente exige(Map<String, Cliente> clientes, String id) {
    return busca(clientes, id).get();
}
`,
            solution: `import java.util.*;

static Optional<Cliente> busca(Map<String, Cliente> clientes, String id) {
    return Optional.ofNullable(clientes.get(id));
}

static String cidade(Map<String, Cliente> clientes, String id) {
    return busca(clientes, id)
        .map(Cliente::endereco)
        .map(Endereco::cidade)
        .filter(cidade -> !cidade.isBlank())
        .orElse("não informada");
}

static Cliente exige(Map<String, Cliente> clientes, String id) {
    return busca(clientes, id)
        .orElseThrow(() -> new NoSuchElementException("cliente " + id + " não existe"));
}
`,
            tests: [
              {
                name: "acha quem existe",
                expr: 'busca(Dados.CLIENTES, "2").get().nome()',
                expect: "Beto",
              },
              {
                name: "quem não existe vem vazio, sem exceção",
                expr: 'busca(Dados.CLIENTES, "99").isEmpty()',
                expect: "true",
                hint: "`Optional.of(null)` lança. Para um valor que pode ser nulo existe outro método de criação.",
              },
              { name: "a cidade completa", expr: 'cidade(Dados.CLIENTES, "1")', expect: "Recife" },
              {
                name: "sem cliente, sem endereço, sem cidade, em branco",
                expr: 'cidade(Dados.CLIENTES, "99") + "|" + cidade(Dados.CLIENTES, "2") + "|" + cidade(Dados.CLIENTES, "3") + "|" + cidade(Dados.CLIENTES, "4")',
                expect: "não informada|não informada|não informada|não informada",
                hint: "Se a função do `map` devolve `null`, a caixa fica vazia. Para o texto em branco, `filter`.",
              },
              {
                name: "exige devolve o cliente",
                expr: 'exige(Dados.CLIENTES, "1").nome()',
                expect: "Ana",
              },
              {
                name: "exige diz qual cliente faltou",
                expr: '{ try { exige(Dados.CLIENTES, "99"); return "devolveu"; } catch (NoSuchElementException e) { return e.getMessage(); } }',
                expect: "cliente 99 não existe",
                hint: "`get()` lança com uma mensagem que não ajuda ninguém. Troque por `orElseThrow`.",
              },
            ],
            hints: [
              "`Optional.ofNullable(…)` aceita `null` e devolve a caixa vazia.",
              "`cidade` é uma sequência: busca, `map` para o endereço, `map` para a cidade, `filter`, `orElse`.",
              '`orElseThrow(() -> new NoSuchElementException("cliente " + id + " não existe"))`.',
            ],
            explain:
              "Três `if` aninhados viraram uma descida em linha reta, porque cada `map` cuida sozinho da ausência. Repare que os records guardam campo comum, e o `Optional` só aparece no retorno. Se a cidade fosse obrigatória, o lugar de cobrar seria o construtor do `Endereco`.",
          },
        },
      ],
    },
    {
      id: "menos-ruido-no-texto",
      title: "Menos ruído no código",
      covers: ["be-java-moderno--blocos-de-texto-e-var"],
      blocks: [
        {
          k: "texto",
          text: "SQL e JSON dentro de uma `String` comum viram uma sopa de aspas e `\\n`. O bloco de texto, desde o Java 15, começa com três aspas e quebra de linha, e aceita aspas sem barra. A margem que todas as linhas têm em comum é retirada, contando a linha das aspas de fechamento. Então você alinha com o seu código, e o texto sai encostado à esquerda.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A margem que some e a que fica",
          code: `public class Main {
    public static void main(String[] args) {
        String sql = """
            SELECT id, nome
              FROM cliente
             WHERE cidade = ?
            """;
        System.out.print(sql);

        String json = """
            {"nome": "%s", "ativo": true}""".formatted("Ana");
        System.out.println(json);
    }
}`,
          notes: [
            {
              from: 4,
              to: 7,
              text: "Saem os 12 espaços comuns. Os recuos a mais do `FROM` e do `WHERE` continuam.",
            },
            {
              from: 6,
              text: "O valor entra pelo `?`, quando a consulta executa. Montar SQL com `formatted` e dado digitado abre a porta para injeção.",
            },
            { from: 11, text: "Aspas de fechamento na mesma linha: o texto termina sem quebra." },
          ],
          output:
            'SELECT id, nome\n  FROM cliente\n WHERE cidade = ?\n{"nome": "Ana", "ativo": true}',
        },
        {
          k: "texto",
          text: "Desde o Java 22, uma variável que você é obrigado a declarar e não vai usar pode se chamar `_`. Vale no `catch`, na lambda, no for-each e dentro de um padrão: `case Entrega(String cep, _)`. Quem lê sabe que o valor foi ignorado de propósito. Sobre `var`, vale o que você decidiu no segundo tópico: use quando o lado direito já mostra o tipo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "sem-barra-e-sem-nome",
            title: "Sem barras e sem nomes inúteis",
            prompt:
              "O projeto usa Java 25. Complete o código:\n- a consulta vira um bloco de texto;\n- a exceção capturada não é usada, e o nome dela deve mostrar isso;\n- o prazo só precisa do CEP, e o peso é ignorado.",
            level: "pratica",
            lang: "java",
            template: `static final String CONSULTA = {{1}}
        SELECT id, nome
          FROM cliente
         WHERE cidade = {{2}}
        """;

static int quantidade(String digitado) {
    try {
        return Integer.parseInt(digitado);
    } catch (NumberFormatException {{3}}) {
        return 0;
    }
}

static String regiao(Envio envio) {
    return switch (envio) {
        case Entrega(String cep, {{4}}) -> cep.substring(0, 2);
        case Retirada r -> "loja";
    };
}`,
            blanks: [{ accept: ['"""'] }, { accept: ["?"] }, { accept: ["_"] }, { accept: ["_"] }],
            hints: [
              "O bloco abre do mesmo jeito que fecha.",
              "A cidade é um dado que vem de fora. Na consulta fica só a marca do lugar dela.",
              "O sinal para algo ignorado é o mesmo nos dois lugares, e é um caractere só.",
            ],
            explain:
              "Com o Java 21 instalado, o `_` ainda não compila, porque lá o recurso estava em prévia. É um bom lembrete para conferir a versão antes de copiar um exemplo, e o último capítulo mostra como. O `catch` que devolve 0 só é aceitável porque o método promete isso no nome e na documentação.",
          },
        },
      ],
    },
    {
      id: "como-o-spring-acha-seu-codigo",
      title: "Como o Spring acha o seu código",
      covers: ["be-java-moderno--anotacoes-e-reflexao"],
      blocks: [
        {
          k: "texto",
          text: "Você escreve `@Test` em cima de um método e o JUnit o executa. Ninguém chamou esse método no seu código. São duas peças. A anotação é uma etiqueta: sozinha, não faz nada. A reflexão é a parte do Java que deixa um programa examinar classes enquanto roda, listar métodos, ler etiquetas e criar objetos de um tipo que ele não conhecia quando foi compilado.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um JUnit de vinte linhas (rode no seu computador)",
          code: `@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Caso {
    String value();
}

class CarrinhoTeste {
    @Caso("soma os itens")
    void soma() { if (2 + 2 != 4) throw new AssertionError("soma errada"); }

    @Caso("aplica o cupom")
    void cupom() { throw new AssertionError("esperava 90, veio 100"); }

    void ajuda() { }
}

public class Main {
    public static void main(String[] args) throws Exception {
        Class<?> tipo = Class.forName(args[0]);
        Object teste = tipo.getDeclaredConstructor().newInstance();
        for (Method metodo : tipo.getDeclaredMethods()) {
            Caso caso = metodo.getAnnotation(Caso.class);
            if (caso == null) continue;
            try {
                metodo.invoke(teste);
                System.out.println("passou  " + caso.value());
            } catch (InvocationTargetException e) {
                System.out.println("falhou  " + caso.value() + ": " + e.getCause().getMessage());
            }
        }
    }
}`,
          notes: [
            {
              from: 1,
              to: 2,
              text: "`RUNTIME` mantém a etiqueta visível com o programa rodando. Sem essa linha, `getAnnotation` devolve `null`. `Target` diz onde ela pode ser colada.",
            },
            {
              from: 19,
              text: "O nome da classe chega como texto. Este programa nunca ouviu falar de `CarrinhoTeste`.",
            },
            {
              from: 20,
              text: "Cria um objeto pelo construtor sem parâmetros, sem escrever `new`.",
            },
            { from: 23, text: "`ajuda` não tem etiqueta e é ignorado." },
            {
              from: 27,
              text: "O que o método lançou chega embrulhado. A falha de verdade está em `getCause()`, como no tópico de exceções.",
            },
          ],
        },
        {
          k: "terminal",
          title: "O programa recebe o nome da classe de teste (os imports foram omitidos acima)",
          lines: [
            { cmd: "javac Main.java" },
            { cmd: "java Main CarrinhoTeste" },
            { out: "passou  soma os itens\nfalhou  aplica o cupom: esperava 90, veio 100" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-spring-por-dentro",
            title: "O que o Spring faz ao iniciar",
            prompt:
              "Troque `@Caso` por `@Service` e o caminho é parecido. A sua classe `Pedidos` pede um `Estoque` no construtor. Ponha em ordem o que acontece até o objeto ficar pronto.",
            level: "pratica",
            items: [
              "O Spring procura classes nos pacotes do projeto",
              "Encontra `@Service` em `Estoque` e em `Pedidos`, e registra as duas",
              "Olha por reflexão o construtor de `Pedidos` e vê que ele pede um `Estoque`",
              "Cria primeiro esse `Estoque` que faltava, porque ele não pede nada a ninguém",
              "Cria o `Pedidos`, entregando o `Estoque` já pronto",
              "Uma requisição chega e usa o `Pedidos` que está guardado",
            ],
            hints: [
              "Primeiro ele descobre quem existe. Só depois cria alguém.",
              "Um objeto que precisa de outro não pode nascer antes dele, e só dá para saber disso depois de olhar o construtor.",
            ],
            explain:
              "Nada disso é mágica: é leitura de etiqueta e chamada de construtor, em ordem. Saber disso ajuda no dia em que o Spring disser que não achou a sua classe. As perguntas são sempre as mesmas: ela tem a etiqueta? está num pacote que ele procura? o que o construtor pede existe?",
          },
        },
        {
          k: "texto",
          text: "No dia a dia você usa anotações o tempo todo e escreve reflexão quase nunca. Ela é mais lenta que uma chamada direta, e o compilador não confere nada: um nome errado só aparece rodando. Criar uma anotação sua faz sentido quando várias classes precisam de um mesmo tratamento, e quem as lê é um programa.",
        },
      ],
    },
    {
      id: "ja-pode-usar",
      title: "Já pode usar?",
      covers: ["be-java-moderno--recursos-em-previa"],
      blocks: [
        {
          k: "texto",
          text: "Sai um Java novo a cada seis meses, e parte das novidades vem em prévia: completa, funcionando, mas ainda sujeita a mudar ou sumir na versão seguinte. Por isso ela vem desligada. Para experimentar, você precisa pedir duas vezes, ao compilar e ao executar.",
        },
        {
          k: "terminal",
          title: "Um recurso em prévia no Java 21 (só o começo de cada mensagem)",
          lines: [
            { cmd: "javac Previa.java" },
            {
              out: "Previa.java:4: error: unnamed variables are a preview feature and are disabled by default.\n  (use --enable-preview to enable unnamed variables)",
            },
            { cmd: "javac --release 21 --enable-preview Previa.java" },
            { out: "Note: Previa.java uses preview features of Java SE 21." },
            { cmd: "java --enable-preview Previa" },
            { out: "sim" },
          ],
        },
        {
          k: "texto",
          text: "O arquivo compilado assim fica preso àquela versão. Outra versão do Java se recusa a carregá-lo, mesmo com a opção ligada. É o motivo prático para não levar prévia a produção: a próxima atualização do servidor derruba o sistema. Em estudo e em projeto pessoal, experimente à vontade.",
        },
        {
          k: "tabela",
          caption: "Desde quando cada recurso é definitivo",
          head: ["Recurso", "Versão", "No Java 21 (LTS)?"],
          rows: [
            ["bloco de texto", "15", "sim"],
            ["record, `instanceof` com variável", "16", "sim"],
            ["`sealed`", "17", "sim"],
            ["`switch` com padrões, record aberto no `case`", "21", "sim"],
            ["variável sem nome, `_`", "22", "não"],
            ["`gather` nas streams", "24", "não"],
          ],
        },
        {
          k: "texto",
          text: "Cada recurso tem um documento oficial, o JEP, publicado em openjdk.org. Três partes bastam: o título, que diz se é prévia; a versão em que foi entregue; e a motivação, que explica o problema antes da solução. Um recurso pode passar por vários JEPs, um por prévia. Vale o mais recente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-video-que-nao-compila",
            title: "O vídeo compila, o seu não",
            prompt:
              "Um vídeo mostra um `switch` com `case int i when i > 100` sobre um número, rodando em Java 25. No seu projeto, também em Java 25, o compilador diz que é um recurso em prévia. O código vai para produção na semana que vem. O que você faz?",
            level: "aquecimento",
            options: [
              {
                text: "Liga `--enable-preview` no build e no servidor, já que o vídeo prova que funciona",
                correct: false,
                feedback:
                  "Funciona nesta versão. O arquivo compilado não carrega na próxima, e o recurso ainda pode mudar.",
              },
              {
                text: "Escreve a mesma decisão com `if` e confere no JEP em que estado o recurso está",
                correct: true,
                feedback:
                  "A regra sai no prazo com o que já é definitivo, e você sabe quando poderá trocar.",
              },
              {
                text: "Volta o projeto para o Java 21, que é LTS e por isso já traz tudo definitivo",
                correct: false,
                feedback:
                  "LTS diz por quanto tempo há correções. Um recurso que é prévia no 25 não está pronto no 21.",
              },
              {
                text: "Espera a próxima versão, porque toda prévia vira definitiva na versão seguinte",
                correct: false,
                feedback:
                  "Muitas passam por várias prévias, com mudanças entre elas, e algumas são retiradas.",
              },
            ],
            hints: [
              "O que acontece com um arquivo compilado com prévia quando o servidor é atualizado?",
            ],
            explain:
              "Nem todo vídeo avisa que a opção estava ligada. Quando um exemplo não compilar, confira nesta ordem: a versão do JDK no terminal, o nível da linguagem na IDE e o estado do recurso. As três respostas levam um minuto.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "java",
    id: "a-resposta-do-cartao",
    title: "A resposta do cartão, sem `else`",
    prompt:
      "Reescreva o trecho que despachou os 40 pedidos.\n1. Crie `Resultado`, uma interface selada que só aceita três records: `Aprovado(String codigo, int centavos)`, `Recusado(String motivo)` e `Pendente(int horas)`. Escreva os três fora dela, no mesmo nível.\n2. Código `null` ou em branco, `centavos` menor que 1 e `horas` menor que 1 lançam `IllegalArgumentException`. Motivo `null` ou em branco vira `não informado`.\n3. `interpreta(String situacao, String detalhe, int centavos)` devolve um `Resultado`: `aprovado` usa o detalhe como código, `recusado` como motivo, `em_analise` como número de horas. Qualquer outra situação lança `IllegalStateException` com a mensagem `situação desconhecida: ` e o que veio.\n4. `mensagem(Resultado resultado)` devolve `Aprovado, código AB12`, `Recusado: ` com o motivo ou, para pendente, `Em análise: até 24 h`. Acima de 24 horas, em dias arredondados para cima: 49 horas dão `Em análise: até 3 dias`.\n5. `codigoDe(Resultado resultado)` devolve um `Optional<String>`, preenchido só quando foi aprovado.",
    level: "desafio",
    starter: `import java.util.*;

interface Resultado {}

static Resultado interpreta(String situacao, String detalhe, int centavos) {
    throw new RuntimeException("escreva aqui");
}

static String mensagem(Resultado resultado) {
    return "";
}

static Optional<String> codigoDe(Resultado resultado) {
    return Optional.empty();
}
`,
    solution: `import java.util.*;

sealed interface Resultado permits Aprovado, Recusado, Pendente {}

record Aprovado(String codigo, int centavos) implements Resultado {
    Aprovado {
        if (codigo == null || codigo.isBlank()) {
            throw new IllegalArgumentException("aprovado sem código");
        }
        if (centavos < 1) {
            throw new IllegalArgumentException("valor inválido: " + centavos);
        }
    }
}

record Recusado(String motivo) implements Resultado {
    Recusado {
        if (motivo == null || motivo.isBlank()) {
            motivo = "não informado";
        }
    }
}

record Pendente(int horas) implements Resultado {
    Pendente {
        if (horas < 1) {
            throw new IllegalArgumentException("prazo inválido: " + horas);
        }
    }
}

static Resultado interpreta(String situacao, String detalhe, int centavos) {
    return switch (situacao) {
        case "aprovado" -> new Aprovado(detalhe, centavos);
        case "recusado" -> new Recusado(detalhe);
        case "em_analise" -> new Pendente(Integer.parseInt(detalhe));
        default -> throw new IllegalStateException("situação desconhecida: " + situacao);
    };
}

static String mensagem(Resultado resultado) {
    return switch (resultado) {
        case Aprovado a -> "Aprovado, código " + a.codigo();
        case Recusado r -> "Recusado: " + r.motivo();
        case Pendente p when p.horas() > 24 -> "Em análise: até " + (p.horas() + 23) / 24 + " dias";
        case Pendente p -> "Em análise: até " + p.horas() + " h";
    };
}

static Optional<String> codigoDe(Resultado resultado) {
    return switch (resultado) {
        case Aprovado a -> Optional.of(a.codigo());
        case Recusado r -> Optional.empty();
        case Pendente p -> Optional.empty();
    };
}
`,
    tests: [
      {
        name: "cada situação vira o seu tipo",
        expr: '"" + interpreta("aprovado", "AB12", 4590) + interpreta("recusado", "limite", 4590) + interpreta("em_analise", "24", 4590)',
        expect: "Aprovado[codigo=AB12, centavos=4590]Recusado[motivo=limite]Pendente[horas=24]",
        hint: "Três records que implementam `Resultado`, com os componentes na ordem do enunciado.",
      },
      {
        name: "o compilador sabe que são só três",
        expr: '{ Resultado r = interpreta("recusado", "limite", 10); return switch (r) { case Aprovado a -> "aprovado"; case Recusado x -> "recusado"; case Pendente p -> "pendente"; }; }',
        expect: "recusado",
        hint: "Este teste é um `switch` sem `default`. Ele só compila se `Resultado` for `sealed` e se os três records estiverem fora dela.",
      },
      {
        name: "situação nova não vira aprovado",
        expr: '{ try { return "" + interpreta("contestado", "x", 10); } catch (IllegalStateException e) { return e.getMessage(); } }',
        expect: "situação desconhecida: contestado",
        hint: "O texto vem de fora, então aqui o `default` é obrigatório. O que ele deve fazer?",
      },
      {
        name: "aprovado sem código ou sem valor é recusado",
        expr: '{ int r = 0; for (String c : new String[] {null, " "}) { try { interpreta("aprovado", c, 10); } catch (IllegalArgumentException e) { r++; } } for (int v : new int[] {0, -1}) { try { interpreta("aprovado", "A", v); } catch (IllegalArgumentException e) { r++; } } return r; }',
        expect: "4",
        hint: "A conferência fica no construtor compacto do `Aprovado`.",
      },
      {
        name: "valores no limite são aceitos",
        expr: '"" + interpreta("aprovado", "A", 1) + interpreta("em_analise", "1", 1)',
        expect: "Aprovado[codigo=A, centavos=1]Pendente[horas=1]",
      },
      {
        name: "prazo de zero horas é recusado",
        expr: '{ try { interpreta("em_analise", "0", 10); return "aceitou"; } catch (IllegalArgumentException e) { return "recusou"; } }',
        expect: "recusou",
      },
      {
        name: "motivo ausente vira não informado",
        expr: 'mensagem(new Recusado(null)) + "|" + mensagem(new Recusado("  ")) + "|" + mensagem(new Recusado("limite"))',
        expect: "Recusado: não informado|Recusado: não informado|Recusado: limite",
        hint: "No construtor compacto, troque o valor do parâmetro.",
      },
      {
        name: "mensagem de aprovado e de pendente curto",
        expr: 'mensagem(new Aprovado("AB12", 4590)) + "|" + mensagem(new Pendente(2)) + "|" + mensagem(new Pendente(24))',
        expect: "Aprovado, código AB12|Em análise: até 2 h|Em análise: até 24 h",
      },
      {
        name: "acima de 24 horas, em dias e para cima",
        expr: 'mensagem(new Pendente(25)) + "|" + mensagem(new Pendente(48)) + "|" + mensagem(new Pendente(49))',
        expect: "Em análise: até 2 dias|Em análise: até 2 dias|Em análise: até 3 dias",
        hint: "A divisão inteira corta. Some 23 antes de dividir por 24.",
      },
      {
        name: "só aprovado tem código",
        expr: 'codigoDe(new Aprovado("AB12", 1)) + " " + codigoDe(new Recusado("x")) + " " + codigoDe(new Pendente(3))',
        expect: "Optional[AB12] Optional.empty Optional.empty",
      },
    ],
    hints: [
      "Comece pelos tipos: `sealed interface Resultado permits Aprovado, Recusado, Pendente {}` e um record para cada um, com `implements Resultado`.",
      "Em `interpreta`, um `switch` sobre o texto, com `default -> throw …`. Em `mensagem`, um `switch` sobre o tipo, sem `default`.",
      "Para os dias, ponha antes o caso mais específico: `case Pendente p when p.horas() > 24`. A conta é `(p.horas() + 23) / 24`.",
    ],
    explain:
      "Os dois `switch` são diferentes de propósito. O que lê texto de fora precisa de `default`, e ele recusa. O que olha o tipo selado não deve ter, para o compilador cobrar. Os testes conferem que `Resultado` é selado, e não enxergam um `default` que tenha sobrado no seu `switch`. Faça a prova: acrescente um quarto record, `Estornado`, e conte quantos erros de compilação aparecem. Cada um é um lugar que teria falhado calado.",
  },
  recap: [
    "`record` para dado que não muda. Valide, limpe e copie coleções no construtor compacto.",
    "`sealed` fecha a lista de possibilidades. Sem `default`, o caso novo vira erro de compilação.",
    "No `case`, abra o record e use `when`. O mais específico vem primeiro.",
    "`Optional` é para retorno. `orElseGet` quando a alternativa custa algo, `orElseThrow` no lugar de `get`.",
    "Anotação é etiqueta; quem faz algo é o programa que a lê por reflexão.",
    "Prévia fica presa a uma versão. Antes de copiar um exemplo, confira o JEP e a sua versão.",
  ],
};
