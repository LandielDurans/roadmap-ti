import type { Lesson } from "@/domain/lesson";

const FILTROS = `import java.util.*;

interface Destino { String atende(String pedido); }

interface Filtro { String passa(String pedido, Destino proximo); }

/** Anota quem trabalhou, na ida e na volta. */
class Anota implements Filtro {
    private final String nome;
    private final List<String> diario;

    Anota(String nome, List<String> diario) {
        this.nome = nome;
        this.diario = diario;
    }

    public String passa(String pedido, Destino proximo) {
        diario.add("entra " + nome);
        String resposta = proximo.atende(pedido);
        diario.add("sai " + nome);
        return resposta;
    }
}

class ExigeLogin implements Filtro {
    public String passa(String pedido, Destino proximo) {
        return pedido.startsWith("anonimo") ? "401" : proximo.atende(pedido);
    }
}
`;

const FORMAS = `import java.time.*;
import java.util.*;

interface Forma {
    String codigo();
    int taxa(int centavos);
    LocalDate recebeEm(LocalDate venda);
    String naNota();
}

class Vale implements Forma {
    public String codigo() { return "vale"; }
    public int taxa(int centavos) { return centavos * 6 / 100; }
    public LocalDate recebeEm(LocalDate venda) { return venda.plusDays(15); }
    public String naNota() { return "Vale-presente"; }
}
`;

export const lesson: Lesson = {
  topicId: "be-codigo-limpo-solid-e-padroes",
  opening:
    'A loja vai aceitar vale-presente. Parece trabalho de uma tarde, até você procurar por `"boleto"` no projeto: a taxa tem um `switch`, o prazo de recebimento tem outro, o texto da nota tem um terceiro, e ainda há o estorno e o relatório. Você muda quatro e publica. O quinto continua compilando, sem aviso nenhum. Como esse código precisaria estar para a forma nova caber em um arquivo só?',
  goal: "No fim você aponta o comentário que sobra e o que mente, reconhece quem pede cada mudança numa classe, põe a dependência na direção certa, monta um Builder e uma cadeia de filtros, dá nome ao mau cheiro e à refatoração, e troca três `switch` por um objeto para cada forma de pagamento sem mudar nenhum resultado.",
  chapters: [
    {
      id: "o-nome-conta-a-intencao",
      title: "O nome conta a intenção",
      covers: ["be-codigo-limpo-solid-e-padroes--nomes-e-funcoes"],
      blocks: [
        {
          k: "texto",
          text: "Quem abre o seu método daqui a seis meses quer saber o que ele faz antes de saber como. O nome responde à primeira pergunta. Se você precisa ler o corpo para entender a chamada, o nome falhou.",
        },
        {
          k: "comparacao",
          left: {
            title: "O leitor decifra",
            verdict: "evite",
            text: "O que é 2? O que o `true` liga? A regra e a conta aparecem misturadas na mesma linha.",
            code: {
              lang: "java",
              code: `int calc(Pedido p, boolean f) {
    if (p.s == 2 && p.d > 7 && !f)
        return p.v + p.v * 3 / 100;
    return p.v;
}

calc(pedido, true);`,
            },
          },
          right: {
            title: "O leitor lê",
            verdict: "prefira",
            text: "Cada método fica em um nível só: este diz a regra, e os de baixo dizem como se calcula.",
            code: {
              lang: "java",
              code: `int totalComMulta(Pedido pedido) {
    if (!estaVencido(pedido)) return pedido.valor();
    return pedido.valor() + multa(pedido);
}

totalComMulta(pedido);`,
            },
          },
        },
        {
          k: "texto",
          text: "Repare no parâmetro booleano que sumiu. `calc(pedido, true)` obriga quem lê a abrir o método para saber o que o `true` faz. Dois métodos com nome resolvem melhor. A mesma dúvida nasce com quatro parâmetros do mesmo tipo em fila: trocar a ordem compila e erra em silêncio. Agrupe os que andam juntos em um `record`.",
        },
        {
          k: "texto",
          text: "Comentário bom conta o que o código não consegue dizer: o motivo, a restrição de fora, a armadilha. O que repete a linha de baixo só dá trabalho. E como o compilador não confere comentário, ele envelhece calado e passa a mentir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "os-comentarios-que-sobram",
            title: "Dois sobram, um mente",
            level: "aquecimento",
            prompt:
              "Três comentários desta classe devem sair: dois repetem o que a linha de baixo já diz, e um afirma algo que o código desmente. Marque os três.",
            lang: "java",
            code: `class Multa {
    // dias de tolerância
    static final int DIAS_DE_TOLERANCIA = 3;

    // O banco confirma o boleto só no dia útil seguinte.
    // Sem a folga, quem pagou em dia levaria multa.
    boolean perdoa(long diasDeAtraso) {
        return diasDeAtraso <= DIAS_DE_TOLERANCIA;
    }

    // cobra 2% do valor
    int centavos(int valor, long diasDeAtraso) {
        if (perdoa(diasDeAtraso)) return 0;
        // soma a multa fixa com a multa por dia
        return multaFixa(valor) + multaPorDia(valor, diasDeAtraso);
    }

    // Arredonda para baixo: o contrato dá a fração de centavo ao cliente.
    int multaFixa(int valor) {
        return valor * 3 / 100;
    }

    int multaPorDia(int valor, long diasDeAtraso) {
        return (int) (valor * diasDeAtraso / 3000);
    }
}`,
            lines: [2, 11, 14],
            hints: [
              "Leia cada comentário e depois a linha de baixo. Você aprendeu alguma coisa com o comentário?",
              "Confira os números: a porcentagem do comentário aparece na conta?",
            ],
            explain:
              "As linhas 2 e 14 repetem o nome logo abaixo. A 11 diz 2%, e o código cobra 3% mais uma parte por dia: alguém mudou a conta e esqueceu o texto. As linhas 5, 6 e 18 ficam, porque contam um motivo que nenhum nome de método diria.",
          },
        },
      ],
    },
    {
      id: "o-que-muda-junto-mora-junto",
      title: "O que muda junto mora junto",
      covers: ["be-codigo-limpo-solid-e-padroes--responsabilidade-e-coesao"],
      blocks: [
        {
          k: "texto",
          text: 'Responsabilidade única costuma ser lida como "a classe faz uma coisa só", e aí ninguém concorda sobre o tamanho da coisa. Há uma pergunta mais útil: quem pede para mudar esta classe? Se o financeiro, o marketing e a equipe do banco de dados abrem o mesmo arquivo por motivos diferentes, há três responsabilidades ali. O ajuste no rodapé do PDF pode quebrar a conta do imposto.',
        },
        {
          k: "texto",
          text: "O nome dessa qualidade é coesão: as partes de uma classe servem ao mesmo propósito e mudam pelo mesmo motivo. O contrário também estraga. Uma regra picada em seis classes obriga você a abrir seis arquivos para entender uma frase do negócio.",
        },
        {
          k: "lista",
          items: [
            "O nome termina em `Manager`, `Util` ou `Helper`, porque nenhuma palavra do negócio cabia.",
            "Metade dos métodos usa metade dos campos, e a outra metade usa o resto.",
            "Para testar uma conta, você precisa montar um banco e um servidor de e-mail.",
            "O construtor recebe oito dependências, e cada método usa duas.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quem-pede-a-mudanca",
            title: "Quem abre este arquivo?",
            level: "aquecimento",
            prompt:
              "A classe `Fatura` tem 900 linhas e estes cinco métodos. Ligue cada um ao pedido que obrigaria alguém a alterá-lo.",
            pairs: [
              {
                left: "`totalComMulta()`",
                right: "O financeiro mudou a regra de atraso",
              },
              {
                left: "`montaPdf()`",
                right: "O marketing trocou a cor e o logotipo",
              },
              {
                left: "`salva(Connection banco)`",
                right: "Uma coluna da tabela mudou de nome",
              },
              {
                left: "`enviaPorEmail()`",
                right: "A empresa contratou outro provedor de mensagens",
              },
              {
                left: "`codigoDeBarras()`",
                right: "O padrão nacional de cobrança ganhou uma versão nova",
              },
            ],
            hints: [
              "Esqueça a tecnologia por um instante e pense em quem mandaria a mensagem pedindo a mudança.",
              "Uma das respostas fala de aparência, e outra de onde o dado fica guardado.",
            ],
            explain:
              "Cinco pessoas diferentes mexem no mesmo arquivo. A separação natural segue essa lista: a regra do total fica na `Fatura`, e o PDF, a gravação, o envio e o código de barras viram classes próprias, que recebem a fatura pronta.",
          },
        },
      ],
    },
    {
      id: "a-direcao-da-dependencia",
      title: "A direção da dependência",
      covers: ["be-codigo-limpo-solid-e-padroes--solid-na-pratica"],
      blocks: [
        {
          k: "texto",
          text: "A responsabilidade única é o S de SOLID. As outras quatro letras falam de como as classes se encaixam, e cada uma nasce de uma dor conhecida.",
        },
        {
          k: "tabela",
          caption: "As quatro letras que faltam, pela dor que elas evitam",
          head: ["Letra", "A dor", "O que fazer"],
          rows: [
            [
              "O: aberto para extensão",
              "Cada regra nova reabre código que já funcionava",
              "A regra nova entra como implementação nova de uma interface",
            ],
            [
              "L: substituição",
              "`Cofre` herda de `Conta`, mas `saca` lança exceção",
              "Só herda quem cumpre tudo o que o tipo de cima promete",
            ],
            [
              "I: interfaces pequenas",
              "Para listar produtos, a classe precisa implementar `apaga` e `exporta`",
              "Quebre o contrato pelo que cada cliente usa",
            ],
            [
              "D: inversão de dependência",
              "A regra do desconto importa a biblioteca do banco",
              "A regra declara a interface, e o detalhe a implementa",
            ],
          ],
        },
        {
          k: "texto",
          text: "A última é a que mais muda o desenho de um back-end. Em execução, o caixa chama o serviço de pagamento de qualquer jeito. O que se inverte é o `import`: o pacote das vendas define a interface `Pagamentos` com as palavras dele, e o pacote de infraestrutura é que conhece as vendas. Trocar de provedor deixa de tocar na regra, e no teste entra um dublê de três linhas.",
        },
        {
          k: "diagrama",
          caption: "As setas são `import`: as duas chegam no pacote das vendas, e nenhuma sai dele",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "caixa", label: "Caixa", hint: "loja.vendas" },
              { id: "porta", label: "Pagamentos", hint: "interface, loja.vendas", accent: true },
              { id: "http", label: "Cliente HTTP", hint: "loja.infra" },
            ],
            edges: [
              { from: "caixa", to: "porta", label: "usa" },
              { from: "http", to: "porta", label: "implementa" },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "inverta-o-import",
            title: "Quem importa quem",
            level: "pratica",
            prompt:
              "A regra fica em `loja.vendas` e não pode conhecer o provedor de pagamento. Complete os três arquivos: o tipo do contrato, o tipo que o `Caixa` guarda, o pacote que a infraestrutura importa e a ligação entre as duas pontas.",
            lang: "java",
            template: `// Pagamentos.java
package loja.vendas;

public {{1}} Pagamentos {
    Recibo cobra(int centavos);
}

// Caixa.java
package loja.vendas;

public class Caixa {
    private final {{2}} pagamentos;
    // …
}

// PagamentosPorHttp.java
package loja.infra;

import loja.{{3}}.Pagamentos;

public class PagamentosPorHttp {{4}} Pagamentos {
    // …
}`,
            blanks: [
              { accept: ["interface"] },
              { accept: ["Pagamentos"] },
              { accept: ["vendas"] },
              { accept: ["implements"] },
            ],
            hints: [
              "O `Caixa` não pode citar HTTP nem no tipo do campo.",
              "A interface mora no pacote de quem precisa dela, e o detalhe a importa de lá.",
            ],
            explain:
              "Procure `infra` no pacote `loja.vendas`: não aparece. Se a interface morasse em `loja.infra`, o `Caixa` teria de importar a infraestrutura, e a dependência continuaria apontando para o detalhe, só que com uma interface no meio.",
          },
        },
      ],
    },
    {
      id: "quem-cria-o-objeto",
      title: "Quem cria o objeto",
      covers: ["be-codigo-limpo-solid-e-padroes--padroes-de-criacao"],
      blocks: [
        {
          k: "texto",
          text: 'Padrão de projeto é uma solução com nome para um problema que se repete. O nome vale tanto quanto a solução: "põe um Builder aí" economiza dez minutos de conversa. Os primeiros cuidam de criar objetos.',
        },
        {
          k: "texto",
          text: "Construtor não tem nome próprio, e isso pesa quando há duas maneiras de criar a mesma coisa. O método de fábrica é estático, tem nome e devolve o objeto pronto: `Periodo.doMes(2026, 2)` e `Periodo.ultimosDias(7, hoje)` dizem o que `new Periodo(inicio, fim)` não diz. Você já usa vários: `List.of`, `LocalDate.of`, `Duration.ofMinutes`.",
        },
        {
          k: "texto",
          text: "O Builder resolve outro problema: muitos campos, quase todos opcionais. Cada chamada preenche um campo e devolve o próprio Builder, e a última confere o conjunto e entrega um objeto imutável. O `HttpClient.newBuilder()` do Java funciona assim. Com dois ou três campos obrigatórios, um `record` basta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "monte-o-email",
            title: "Um e-mail por partes",
            level: "pratica",
            prompt:
              "Complete o `Builder` do `Email`:\n1. `assunto`, `urgente` e `anexa` guardam o que receberam e devolvem o próprio Builder. `anexa` pode ser chamado várias vezes.\n2. `monta` lança `IllegalStateException` se o e-mail é urgente e ninguém chamou `assunto`. Sem urgência, o assunto fica `(sem assunto)`.\n3. Um `Email` pronto não muda se alguém continuar usando o mesmo Builder.",
            runtime: "java",
            starter: `import java.util.*;

record Email(String para, String assunto, boolean urgente, List<String> anexos) {

    static Builder para(String endereco) {
        return new Builder(endereco);
    }

    static class Builder {
        private final String para;
        private String assunto = "(sem assunto)";
        private boolean urgente = false;
        private final List<String> anexos = new ArrayList<>();

        Builder(String para) {
            this.para = para;
        }

        Builder assunto(String texto) {
            return new Builder(para);
        }

        Builder urgente() {
            return new Builder(para);
        }

        Builder anexa(String arquivo) {
            return new Builder(para);
        }

        Email monta() {
            return new Email(para, assunto, urgente, anexos);
        }
    }
}

class Main {
    public static void main(String[] args) {
        Email email = Email.para("ana@loja.com")
                .assunto("Pedido 7")
                .anexa("nota.pdf")
                .monta();
        System.out.println(email);
    }
}
`,
            solution: `import java.util.*;

record Email(String para, String assunto, boolean urgente, List<String> anexos) {

    static Builder para(String endereco) {
        return new Builder(endereco);
    }

    static class Builder {
        private static final String SEM_ASSUNTO = "(sem assunto)";

        private final String para;
        private String assunto;
        private boolean urgente = false;
        private final List<String> anexos = new ArrayList<>();

        Builder(String para) {
            this.para = para;
        }

        Builder assunto(String texto) {
            this.assunto = texto;
            return this;
        }

        Builder urgente() {
            this.urgente = true;
            return this;
        }

        Builder anexa(String arquivo) {
            anexos.add(arquivo);
            return this;
        }

        Email monta() {
            if (urgente && assunto == null) {
                throw new IllegalStateException("e-mail urgente precisa de assunto");
            }
            String titulo = assunto == null ? SEM_ASSUNTO : assunto;
            return new Email(para, titulo, urgente, List.copyOf(anexos));
        }
    }
}

class Main {
    public static void main(String[] args) {
        Email email = Email.para("ana@loja.com")
                .assunto("Pedido 7")
                .anexa("nota.pdf")
                .monta();
        System.out.println(email);
    }
}
`,
            tests: [
              {
                name: "guarda assunto, urgência e dois anexos",
                hint: "Cada método altera o campo do Builder e termina com `return this;`.",
                expr: 'Email.para("ana@loja.com").assunto("Pedido 7").urgente().anexa("nota.pdf").anexa("foto.png").monta()',
                expect:
                  "Email[para=ana@loja.com, assunto=Pedido 7, urgente=true, anexos=[nota.pdf, foto.png]]",
              },
              {
                name: "a ordem das chamadas não importa",
                expr: 'Email.para("rui@loja.com").anexa("a.txt").urgente().assunto("Oi").monta()',
                expect: "Email[para=rui@loja.com, assunto=Oi, urgente=true, anexos=[a.txt]]",
              },
              {
                name: "sem urgência, o assunto que falta vira (sem assunto)",
                expr: 'Email.para("bia@loja.com").monta()',
                expect: "Email[para=bia@loja.com, assunto=(sem assunto), urgente=false, anexos=[]]",
              },
              {
                name: "urgente sem assunto é recusado em monta",
                hint: "A conferência fica em `monta`, porque o assunto pode chegar depois da urgência.",
                expr: '{ Email.Builder b = Email.para("ana@loja.com").urgente(); try { b.monta(); return "montou"; } catch (IllegalStateException e) { return "recusou"; } }',
                expect: "recusou",
              },
              {
                name: "o e-mail pronto não ganha o anexo de outro",
                hint: "O `Email` está guardando a mesma lista que o Builder continua alterando. Entregue uma cópia.",
                expr: '{ Email.Builder b = Email.para("ana@loja.com").anexa("um.pdf"); Email primeiro = b.monta(); Email segundo = b.anexa("dois.pdf").monta(); return primeiro.anexos() + " " + segundo.anexos(); }',
                expect: "[um.pdf] [um.pdf, dois.pdf]",
              },
            ],
            hints: [
              "`return this;` devolve o próprio objeto, e é ele que permite emendar uma chamada na outra.",
              "Para saber se alguém chamou `assunto`, o campo pode começar como `null` e ganhar o texto padrão só em `monta`.",
              "`List.copyOf(anexos)` entrega uma lista nova, que o Builder não alcança.",
            ],
            explain:
              "`monta` é o único lugar que enxerga o conjunto, por isso a regra entre dois campos mora lá. A cópia da lista fecha o último vazamento: sem ela, o `record` parece imutável e muda pelas costas de quem o recebeu.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Singleton escrito à mão",
          text: "Uma classe que guarda a própria instância em um campo `static` e a entrega por `Config.get()` esconde uma dependência: a assinatura não conta que o método lê a configuração. No teste, não há como passar outra, e o que um teste altera vaza para o seguinte. Se o programa só precisa de uma instância, crie uma na partida e passe-a pelo construtor. É o que o Spring faz por padrão com cada componente.",
        },
      ],
    },
    {
      id: "a-regra-vira-objeto",
      title: "A regra vira objeto",
      covers: ["be-codigo-limpo-solid-e-padroes--padroes-de-comportamento"],
      blocks: [
        {
          k: "texto",
          text: "Estes padrões têm um movimento em comum: o pedaço que varia sai do meio do código e vira um objeto que se passa, se guarda em lista e se troca. No Strategy, varia a conta inteira. É o que resolve a abertura desta aula, e você vai construí-lo no desafio.",
        },
        {
          k: "tabela",
          caption: "O que cada um deixa variar, e onde você já o encontrou",
          head: ["Padrão", "O que varia", "Exemplo conhecido"],
          rows: [
            ["Strategy", "O algoritmo inteiro", "O `Comparator` que você passa para `sort`"],
            [
              "Template Method",
              "Um passo; o roteiro fica na classe de cima",
              "`AbstractList`: você escreve `get` e `size` e ganha a lista",
            ],
            [
              "Observer",
              "Quem reage a um acontecimento",
              "`@EventListener` no Spring: quem publica não conhece quem ouve",
            ],
            [
              "Chain of Responsibility",
              "Quem trata, e quem deixa passar",
              "Os filtros por onde passa cada requisição web",
            ],
          ],
        },
        {
          k: "texto",
          text: "Quando a parte que varia é um método só, uma lambda já serve de Strategy, sem classe nova. No Observer, quem fecha o pedido publica `PedidoPago`, e o e-mail, o estoque e a nota escutam. Entra um ouvinte novo e ninguém mexe no pedido. Só lembre que, no Spring, o ouvinte roda por padrão na mesma thread: se ele demora, quem publicou espera.",
        },
        {
          k: "texto",
          text: "A cadeia merece atenção, porque toda aplicação web tem uma. Cada filtro recebe o pedido e o próximo da fila. Ele pode agir antes, chamar o próximo e agir depois. Também pode responder sozinho, e aí ninguém mais abaixo é chamado: é assim que uma requisição sem login para antes de chegar ao seu código.",
        },
        {
          k: "diagrama",
          caption: "O filtro de registro abraça tudo: vê o pedido na ida e a resposta na volta",
          diagram: {
            type: "sequencia",
            actors: ["Navegador", "Registro", "Login", "Seu código"],
            messages: [
              { from: 0, to: 1, label: "GET /pedidos" },
              { from: 1, to: 2, label: "próximo" },
              { from: 2, to: 3, label: "próximo" },
              { from: 3, to: 2, label: "200", dashed: true },
              { from: 2, to: 1, label: "200", dashed: true },
              { from: 1, to: 0, label: "200", dashed: true },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "monte-a-cadeia",
            title: "Monte a cadeia de filtros",
            level: "pratica",
            prompt:
              "Já existem `interface Destino { String atende(String pedido); }` e `interface Filtro { String passa(String pedido, Destino proximo); }`, além dos filtros `Anota` e `ExigeLogin`.\n\nEscreva `monta(filtros, destino)`: devolve um único `Destino`. O primeiro filtro da lista recebe o pedido primeiro, e o último chama o `destino`. Sem filtros, o pedido vai direto. O resultado pode ser usado várias vezes.",
            runtime: "java",
            setup: FILTROS,
            starter: `static Destino monta(List<Filtro> filtros, Destino destino) {
    return destino;
}

public static void main(String[] args) {
    List<String> diario = new ArrayList<>();
    Destino site = monta(
            List.of(new Anota("registro", diario), new ExigeLogin()),
            pedido -> "200 " + pedido);

    System.out.println(site.atende("ana /pedidos"));
    System.out.println(site.atende("anonimo /pedidos"));
    System.out.println(diario);
}
`,
            solution: `static Destino monta(List<Filtro> filtros, Destino destino) {
    Destino cadeia = destino;
    for (Filtro filtro : filtros.reversed()) {
        Destino proximo = cadeia;
        cadeia = pedido -> filtro.passa(pedido, proximo);
    }
    return cadeia;
}

public static void main(String[] args) {
    List<String> diario = new ArrayList<>();
    Destino site = monta(
            List.of(new Anota("registro", diario), new ExigeLogin()),
            pedido -> "200 " + pedido);

    System.out.println(site.atende("ana /pedidos"));
    System.out.println(site.atende("anonimo /pedidos"));
    System.out.println(diario);
}
`,
            tests: [
              {
                name: "sem filtros, o pedido chega ao destino",
                expr: 'monta(List.of(), p -> "200 " + p).atende("ana /")',
                expect: "200 ana /",
              },
              {
                name: "o primeiro da lista entra primeiro e sai por último",
                hint: "Quem você embrulha por último fica do lado de fora. Comece pelo fim da lista.",
                expr: '{ List<String> d = new ArrayList<>(); monta(List.of(new Anota("A", d), new Anota("B", d), new Anota("C", d)), p -> { d.add("destino"); return "200"; }).atende("ana /"); return d; }',
                expect: "[entra A, entra B, entra C, destino, sai C, sai B, sai A]",
              },
              {
                name: "um filtro que responde sozinho para a cadeia",
                hint: "Só quem decide chamar o próximo é o filtro. A montagem não chama ninguém por conta própria.",
                expr: '{ List<String> d = new ArrayList<>(); String r = monta(List.of(new Anota("A", d), new ExigeLogin(), new Anota("B", d)), p -> { d.add("destino"); return "200"; }).atende("anonimo /"); return r + " " + d; }',
                expect: "401 [entra A, sai A]",
              },
              {
                name: "o filtro pode trocar o pedido e a resposta",
                hint: "O próximo recebe o pedido que o filtro passou, e a resposta volta por dentro dos filtros.",
                expr: '{ Filtro limpa = (p, prox) -> prox.atende(p.trim()); Filtro marca = (p, prox) -> prox.atende(p) + "!"; return monta(List.of(limpa, marca), p -> "[" + p + "]").atende("  ana /  "); }',
                expect: "[ana /]!",
              },
              {
                name: "a mesma cadeia atende dois pedidos",
                hint: "Se a posição atual fica guardada num campo ou contador, o segundo pedido começa de onde o primeiro parou.",
                expr: '{ List<String> d = new ArrayList<>(); Destino s = monta(List.of(new Anota("A", d)), p -> "200 " + p); return s.atende("ana /1") + " " + s.atende("rui /2") + " " + d; }',
                expect: "200 ana /1 200 rui /2 [entra A, sai A, entra A, sai A]",
              },
            ],
            hints: [
              "Com um filtro só, a resposta seria `pedido -> filtro.passa(pedido, destino)`. Isso já é um `Destino`.",
              "Esse `Destino` novo serve de próximo para o filtro anterior. Percorra a lista do fim para o começo, embrulhando.",
              "A lambda não aceita uma variável que muda no laço. Copie o elo atual para uma variável nova a cada volta.",
            ],
            explain:
              "Cada volta embrulha a cadeia em mais um filtro, por isso se começa pelo último. A ordem da lista vira regra de segurança: um filtro só alcança o que está abaixo dele, então o login precisa vir antes de quem confere permissão.",
          },
        },
      ],
    },
    {
      id: "a-mesma-porta-por-fora",
      title: "A mesma porta por fora",
      covers: ["be-codigo-limpo-solid-e-padroes--padroes-estruturais"],
      blocks: [
        {
          k: "texto",
          text: "Três padrões embrulham um objeto em outro, com intenções diferentes. O Adapter troca a tomada: a biblioteca de pagamento fala `createCharge(Map)`, a sua regra fala `cobra(int)`, e uma classe só traduz. Quando o fornecedor muda, é essa classe que muda.",
        },
        {
          k: "texto",
          text: "O Decorator mantém a mesma interface e acrescenta algo: registro, cache, nova tentativa. Como o embrulhado e o embrulho têm o mesmo tipo, dá para empilhar. E a ordem da pilha muda o resultado, como mostram as duas montagens abaixo, com um correio que falha na primeira vez.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Main.java",
          code: `interface Correio { void envia(String para); }

class ComRegistro implements Correio {
    private final Correio dentro;
    ComRegistro(Correio dentro) { this.dentro = dentro; }

    public void envia(String para) {
        System.out.println("enviando para " + para);
        dentro.envia(para);
        System.out.println("enviado");
    }
}

class ComNovaTentativa implements Correio {
    private final Correio dentro;
    ComNovaTentativa(Correio dentro) { this.dentro = dentro; }

    public void envia(String para) {
        try { dentro.envia(para); }
        catch (IllegalStateException e) { dentro.envia(para); }
    }
}

/** Falha na primeira vez e funciona na segunda. */
class CorreioInstavel implements Correio {
    private int chamadas = 0;

    public void envia(String para) {
        if (++chamadas == 1) throw new IllegalStateException("fora do ar");
    }
}

public class Main {
    public static void main(String[] args) {
        new ComNovaTentativa(new ComRegistro(new CorreioInstavel())).envia("ana");
        System.out.println("---");
        new ComRegistro(new ComNovaTentativa(new CorreioInstavel())).envia("ana");
    }
}`,
          notes: [
            {
              from: 34,
              text: "A nova tentativa está por fora: ela repete o registro, e você vê as duas tentativas.",
            },
            {
              from: 36,
              text: "O registro está por fora: ele vê um envio só, e a falha do meio some do diário.",
            },
          ],
          output: `enviando para ana
enviando para ana
enviado
---
enviando para ana
enviado`,
        },
        {
          k: "texto",
          text: "O Proxy tem a mesma forma, mas quem o escreve é o framework. Quando você anota um método com `@Transactional` ou `@Cacheable`, o Spring entrega aos outros um objeto que fica na frente do seu, abre a transação e só então chama o método. Quem conhece o desenho entende a armadilha clássica: uma chamada de dentro da própria classe não passa pela frente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quantas-transacoes-abriu",
            title: "Por fora e por dentro",
            level: "pratica",
            prompt:
              "`EstoqueComTransacao` faz o papel do Proxy do Spring e conta quantas transações abriu. O que o programa imprime?",
            lang: "java",
            code: `interface Estoque {
    void importa();
    void grava(String item);
}

class EstoqueReal implements Estoque {
    public void importa() {
        grava("caneta");
        grava("caderno");
    }

    public void grava(String item) { }
}

class EstoqueComTransacao implements Estoque {
    private final Estoque real;
    int abertas = 0;

    EstoqueComTransacao(Estoque real) { this.real = real; }

    public void importa() { real.importa(); }

    public void grava(String item) {
        abertas++;
        real.grava(item);
    }
}

public class Main {
    public static void main(String[] args) {
        EstoqueComTransacao estoque = new EstoqueComTransacao(new EstoqueReal());
        estoque.importa();
        estoque.grava("borracha");
        System.out.println(estoque.abertas);
    }
}`,
            accept: ["1"],
            hints: [
              'Dentro de `EstoqueReal`, `grava("caneta")` é o mesmo que `this.grava("caneta")`. Quem é o `this`?',
              "O objeto real não sabe que existe alguém na frente dele. Quais chamadas passam pelo contador?",
            ],
            explain:
              "Só a borracha passou pela frente. As duas gravações de `importa` saíram do objeto real para ele mesmo, sem transação. No Spring, com o Proxy padrão, é igual: anote o método que é chamado de fora, ou mova `grava` para outra classe.",
          },
        },
      ],
    },
    {
      id: "passos-pequenos-testes-verdes",
      title: "Passos pequenos, testes verdes",
      covers: ["be-codigo-limpo-solid-e-padroes--refatoracao"],
      blocks: [
        {
          k: "texto",
          text: "Refatorar é mudar a estrutura sem mudar o que o programa faz. Quem garante a segunda metade são os testes. Se o trecho não tem nenhum, comece por eles, e escreva o que o código faz hoje, mesmo que pareça errado. Achou um defeito? Anote e corrija em outro commit. Misturados, quem revisa não sabe qual diferença é de propósito.",
        },
        {
          k: "diagrama",
          caption:
            "Uma volta leva minutos: se ficou vermelho, desfaça o último passo em vez de depurar",
          diagram: {
            type: "ciclo",
            steps: [
              { label: "Testes verdes", text: "o ponto de partida é seguro" },
              { label: "Um passo", text: "renomear, extrair, mover" },
              { label: "Rode os testes", text: "nada pode ter mudado" },
              { label: "Commit", text: "com o nome da refatoração" },
            ],
          },
        },
        {
          k: "texto",
          text: '"Está feio" não ajuda ninguém a consertar. Mau cheiro é um sinal visível de que pode haver um problema de desenho, e os mais comuns têm nome e remédio no catálogo de Martin Fowler. Com o nome, a revisão de código vira conversa: "este `switch` está repetido em três classes, cabe polimorfismo". A sua IDE faz sozinha os passos mais usados, como renomear, extrair e mover, e atualiza todas as chamadas.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "do-cheiro-ao-remedio",
            title: "Do cheiro ao remédio",
            level: "pratica",
            prompt: "Ligue cada sinal à refatoração que o resolve.",
            pairs: [
              {
                left: "Um método de 80 linhas, com comentários separando quatro blocos",
                right: "Extrair função",
              },
              {
                left: "`exporta(true, false)`: ninguém lembra o que cada valor liga",
                right: "Remover argumento sinalizador",
              },
              {
                left: "O mesmo `switch` sobre o tipo do cliente, copiado em cinco classes",
                right: "Trocar condicional por polimorfismo",
              },
              {
                left: "Um cálculo que mora em `Nota` e só lê campos de `Endereco`",
                right: "Mover função",
              },
              {
                left: "Rua, número, cidade e CEP passam juntos em seis assinaturas",
                right: "Introduzir objeto de parâmetro",
              },
              {
                left: "Uma camada de uma linha, que só repassa a chamada e não acrescenta nada",
                right: "Embutir função",
              },
            ],
            hints: [
              "Pergunte o que incomoda em cada um: tamanho, lugar errado, repetição ou excesso.",
              "Dois deles tratam de parâmetros. Um é sobre valores que andam em grupo, e o outro é sobre `true` e `false`.",
            ],
            explain:
              "Repare que a lista tem remédio para os dois lados: extrair quando há coisa demais, embutir quando há camada demais. No catálogo em inglês os nomes são Extract Function, Remove Flag Argument, Replace Conditional with Polymorphism, Move Function, Introduce Parameter Object e Inline Function.",
          },
        },
      ],
    },
    {
      id: "a-abstracao-que-voce-nao-cria",
      title: "A abstração que você não cria",
      covers: ["be-codigo-limpo-solid-e-padroes--simplicidade"],
      blocks: [
        {
          k: "texto",
          text: "Quem acaba de aprender padrões vê padrão em tudo, e o resultado é um projeto em que somar dois números atravessa cinco classes. Toda abstração tem custo: mais um arquivo para abrir, mais um salto até achar onde a conta acontece. Ela se paga quando absorve uma mudança que existe, e não uma que alguém imaginou.",
        },
        {
          k: "texto",
          text: "Com repetição, espere. Dois trechos iguais podem ser a mesma regra ou uma coincidência. Se são coincidência, juntá-los amarra dois assuntos, e o método comum vai ganhando parâmetro para atender aos dois. Uma régua conhecida é deixar passar a segunda cópia e extrair na terceira, quando já dá para ver o que é igual de verdade. A exceção é a regra de negócio: o cálculo do imposto tem um lugar só desde o primeiro dia.",
        },
        {
          k: "texto",
          text: "Kent Beck resume o desenho simples em quatro regras, por ordem de importância: passa nos testes, revela a intenção, não tem duplicação e tem o menor número de elementos. A última é a que os padrões fazem esquecer.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-abstracao-se-paga",
            title: "Qual destas se paga hoje?",
            level: "pratica",
            prompt:
              "Numa revisão aparecem quatro abstrações novas. Só uma absorve uma variação que já existe. Qual?",
            options: [
              {
                text: "A interface `Frete` com uma única classe, `FreteImpl`, para o dia em que surgir outra regra de cálculo.",
                correct: false,
                feedback:
                  "Esse dia pode não chegar, e até lá cada leitura dá um salto a mais. Extrair a interface depois é um comando da IDE.",
              },
              {
                text: "A interface `Mapas`, no pacote das entregas, com o cliente HTTP do serviço externo e um dublê nos testes.",
                correct: true,
                feedback:
                  "Já são dois usos reais, e ela separa a regra de um serviço que você não controla.",
              },
              {
                text: "A classe `ServicoBase`, da qual todos os serviços herdam, porque dois deles tinham três linhas iguais.",
                correct: false,
                feedback:
                  "Três linhas parecidas não justificam prender todos os serviços à mesma classe. A próxima mudança em um deles mexe nos outros.",
              },
              {
                text: "A fábrica que escolhe o banco de dados por um arquivo de configuração, embora só exista PostgreSQL no projeto.",
                correct: false,
                feedback:
                  "É código para um futuro imaginado. Se a troca vier, ela traz diferenças de SQL que essa fábrica não previu.",
              },
            ],
            hints: [
              "Para cada uma, pergunte qual mudança concreta ela torna mais barata.",
              "Conte as implementações que existem agora, incluindo as dos testes.",
            ],
            explain:
              "O número de implementações é um bom primeiro sinal, e a fronteira é o segundo: vale isolar o que está fora do seu controle. As outras três cobram leitura todo dia por um ganho que ninguém pediu.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "a-forma-nova-em-um-arquivo",
    title: "A forma nova em um arquivo",
    level: "desafio",
    prompt:
      "Este é o caixa da abertura, com três `switch` sobre a mesma palavra. As taxas são inventadas. Já existe a interface que o time combinou:\n`interface Forma { String codigo(); int taxa(int centavos); LocalDate recebeEm(LocalDate venda); String naNota(); }`\n\nRefatore:\n1. Cada forma de pagamento vira um objeto que implementa `Forma`. Devolva os três em `formas()`.\n2. O `Caixa` consulta a lista que recebeu no construtor. Um `Caixa` criado só com a classe `Vale`, que já existe, atende `vale` e não conhece `pix`.\n3. Nenhum resultado muda, nem o de um código que ninguém conhece.",
    runtime: "java",
    setup: FORMAS,
    starter: `class Caixa {
    Caixa(List<Forma> formas) {
    }

    int taxa(String codigo, int centavos) {
        switch (codigo) {
            case "pix": return centavos / 100;
            case "boleto": return 250;
            case "cartao": return centavos * 4 / 100 + 40;
            default: throw new IllegalArgumentException("forma desconhecida: " + codigo);
        }
    }

    LocalDate recebeEm(String codigo, LocalDate venda) {
        switch (codigo) {
            case "pix": return venda;
            case "boleto": return venda.plusDays(2);
            case "cartao": return venda.plusMonths(1);
            default: throw new IllegalArgumentException("forma desconhecida: " + codigo);
        }
    }

    String naNota(String codigo) {
        switch (codigo) {
            case "pix": return "Pix";
            case "boleto": return "Boleto bancário";
            case "cartao": return "Cartão de crédito";
            default: return "Outros";
        }
    }
}

class Main {
    static List<Forma> formas() {
        return List.of();
    }

    public static void main(String[] args) {
        Caixa caixa = new Caixa(formas());
        System.out.println(caixa.taxa("cartao", 10000));
        System.out.println(caixa.recebeEm("boleto", LocalDate.of(2026, 12, 30)));
        System.out.println(caixa.naNota("pix"));
    }
}
`,
    solution: `class Pix implements Forma {
    public String codigo() { return "pix"; }
    public int taxa(int centavos) { return centavos / 100; }
    public LocalDate recebeEm(LocalDate venda) { return venda; }
    public String naNota() { return "Pix"; }
}

class Boleto implements Forma {
    public String codigo() { return "boleto"; }
    public int taxa(int centavos) { return 250; }
    public LocalDate recebeEm(LocalDate venda) { return venda.plusDays(2); }
    public String naNota() { return "Boleto bancário"; }
}

class Cartao implements Forma {
    public String codigo() { return "cartao"; }
    public int taxa(int centavos) { return centavos * 4 / 100 + 40; }
    public LocalDate recebeEm(LocalDate venda) { return venda.plusMonths(1); }
    public String naNota() { return "Cartão de crédito"; }
}

class Caixa {
    private final Map<String, Forma> porCodigo = new HashMap<>();

    Caixa(List<Forma> formas) {
        for (Forma forma : formas) porCodigo.put(forma.codigo(), forma);
    }

    int taxa(String codigo, int centavos) {
        return exige(codigo).taxa(centavos);
    }

    LocalDate recebeEm(String codigo, LocalDate venda) {
        return exige(codigo).recebeEm(venda);
    }

    String naNota(String codigo) {
        Forma forma = porCodigo.get(codigo);
        return forma == null ? "Outros" : forma.naNota();
    }

    private Forma exige(String codigo) {
        Forma forma = porCodigo.get(codigo);
        if (forma == null) throw new IllegalArgumentException("forma desconhecida: " + codigo);
        return forma;
    }
}

class Main {
    static List<Forma> formas() {
        return List.of(new Pix(), new Boleto(), new Cartao());
    }

    public static void main(String[] args) {
        Caixa caixa = new Caixa(formas());
        System.out.println(caixa.taxa("cartao", 10000));
        System.out.println(caixa.recebeEm("boleto", LocalDate.of(2026, 12, 30)));
        System.out.println(caixa.naNota("pix"));
    }
}
`,
    tests: [
      {
        name: "as taxas continuam as mesmas",
        hint: "Compare cada conta com a do `switch` original, inclusive a parte fixa.",
        expr: '{ Caixa c = new Caixa(formas()); return c.taxa("pix", 10099) + " " + c.taxa("boleto", 10099) + " " + c.taxa("cartao", 10099) + " " + c.taxa("pix", 0) + " " + c.taxa("boleto", 0) + " " + c.taxa("cartao", 0); }',
        expect: "100 250 443 0 250 40",
      },
      {
        name: "as datas de recebimento continuam as mesmas",
        hint: "Um mês depois de 31 de janeiro não é o mesmo que 30 dias depois.",
        expr: '{ Caixa c = new Caixa(formas()); LocalDate d = LocalDate.of(2026, 1, 31); return c.recebeEm("pix", d) + " " + c.recebeEm("boleto", d) + " " + c.recebeEm("cartao", d); }',
        expect: "2026-01-31 2026-02-02 2026-02-28",
      },
      {
        name: "o texto da nota continua o mesmo",
        expr: '{ Caixa c = new Caixa(formas()); return c.naNota("pix") + ", " + c.naNota("boleto") + ", " + c.naNota("cartao"); }',
        expect: "Pix, Boleto bancário, Cartão de crédito",
      },
      {
        name: "código desconhecido: taxa e data recusam com a mesma mensagem",
        hint: "`Map.get` devolve `null` quando a chave não existe. Transforme isso na exceção de antes.",
        expr: '{ Caixa c = new Caixa(formas()); String r = ""; try { r += c.taxa("fiado", 100); } catch (IllegalArgumentException e) { r += e.getMessage(); } try { r += c.recebeEm("cheque", LocalDate.of(2026, 1, 1)); } catch (IllegalArgumentException e) { r += " | " + e.getMessage(); } return r; }',
        expect: "forma desconhecida: fiado | forma desconhecida: cheque",
      },
      {
        name: "código desconhecido: a nota continua dizendo Outros",
        hint: "O terceiro `switch` tinha um `default` diferente dos outros dois. Refatorar não corrige isso, preserva.",
        expr: 'new Caixa(formas()).naNota("fiado")',
        expect: "Outros",
      },
      {
        name: "formas() entrega as três",
        expr: "formas().stream().map(Forma::codigo).sorted().toList()",
        expect: "[boleto, cartao, pix]",
      },
      {
        name: "o Vale entra sem ninguém mexer no Caixa",
        hint: "O `Caixa` precisa guardar a lista do construtor e procurar nela pelo `codigo()`.",
        expr: '{ Caixa c = new Caixa(List.of(new Vale())); return c.taxa("vale", 5000) + " " + c.recebeEm("vale", LocalDate.of(2026, 3, 1)) + " " + c.naNota("vale"); }',
        expect: "300 2026-03-16 Vale-presente",
      },
      {
        name: "um Caixa só com o Vale não conhece pix",
        hint: "Ainda há um caso escrito dentro do `Caixa`, ou ele ignora a lista que recebeu.",
        expr: '{ Caixa c = new Caixa(List.of(new Vale())); try { return "taxa " + c.taxa("pix", 100); } catch (IllegalArgumentException e) { return e.getMessage() + ", nota " + c.naNota("pix"); } }',
        expect: "forma desconhecida: pix, nota Outros",
      },
    ],
    hints: [
      "Cada classe junta uma linha de cada `switch`. Comece pelo `Pix` e copie as três contas dele.",
      "No construtor, guarde as formas num `Map<String, Forma>` pela chave `codigo()`. Os métodos viram uma busca e uma chamada.",
      "Compare os três `default` antes de criar um método comum para a busca: eles não fazem a mesma coisa.",
    ],
    explain:
      "Antes, o vale-presente tocava três métodos, e o que ficasse para trás compilava calado. Agora ele é uma classe e um item na lista, e o compilador cobra os quatro métodos da interface. Os testes não pegam um atalho: uma classe só, com os três `switch` dentro e o código no construtor. Ela passa e não resolve, porque a próxima forma volta a mexer em três lugares. No Spring a lista chega pronta: um construtor que pede `List<Forma>` recebe todos os componentes desse tipo.",
  },
  recap: [
    "O nome diz o que faz; o comentário diz o motivo, e só quando o código não consegue.",
    "Separe pelo motivo da mudança: quem pede para alterar esta classe?",
    "A regra declara a interface de que precisa, e a infraestrutura implementa. O `import` aponta para a regra.",
    "Strategy varia a conta, Chain decide quem segue, Decorator acrescenta, Adapter traduz e Proxy fica na frente, sem ver as chamadas internas.",
    "Refatorar não muda resultado: testes verdes, um passo, testes de novo, commit. Correção de defeito vai separada.",
    "Abstração se paga com uma mudança que já existe. Com repetição, espere até ver o que é igual de verdade.",
  ],
};
