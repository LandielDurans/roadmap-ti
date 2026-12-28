import type { Lesson } from "@/domain/lesson";

const ESTANTE = `import java.util.*;

record Fatia(List<String> itens, boolean temMais) { }

/** Faz o papel da tabela de livros e anota o que pediram a ela. */
class Estante {
    private final List<String> linhas = new ArrayList<>();
    int idas = 0, lidas = 0, contagens = 0;

    Estante(int quantos) {
        for (int i = 1; i <= quantos; i++) linhas.add("L" + i);
    }

    List<String> busca(int pular, int limite) {
        idas++;
        int de = Math.min(pular, linhas.size());
        List<String> achadas = List.copyOf(linhas.subList(de, Math.min(de + limite, linhas.size())));
        lidas += achadas.size();
        return achadas;
    }

    int conta() {
        contagens++;
        return linhas.size();
    }
}
`;

const BANCO = `import java.util.*;

record Livro(int estoque, int versao) { }

/** Uma linha da tabela. Nas primeiras disputas, outra pessoa compra antes da sua gravação. */
class Banco {
    private Livro livro;
    private int disputas;
    int leituras = 0, gravacoes = 0;

    Banco(int estoque, int disputas) {
        livro = new Livro(estoque, 0);
        this.disputas = disputas;
    }

    Livro le() {
        leituras++;
        return livro;
    }

    boolean grava(int versaoLida, int novoEstoque) {
        gravacoes++;
        if (disputas > 0) {
            disputas--;
            livro = new Livro(livro.estoque() - 1, livro.versao() + 1);
        }
        if (livro.versao() != versaoLida) return false;
        livro = new Livro(novoEstoque, versaoLida + 1);
        return true;
    }

    public String toString() {
        return "estoque " + livro.estoque() + ", versão " + livro.versao();
    }
}
`;

const FATIAS = (quantos: number, numeros: number[], tamanho: number) =>
  `{ Estante e = new Estante(${quantos}); return ${numeros.map((n) => `pagina(e, ${n}, ${tamanho}).toString()`).join(' + " " + ')}; }`;

export const lesson: Lesson = {
  topicId: "be-spring-data",
  opening:
    "A livraria on-line recebeu uma reclamação estranha. O cartão foi recusado, o método lançou `PagamentoRecusado`, e a tela mostrou o erro. Mesmo assim, o livro saiu do estoque e o cliente recebeu um e-mail de pedido confirmado. O método inteiro está dentro de `@Transactional`. Uma transação não era tudo ou nada?",
  goal: "No fim você traduz e escreve consultas de repositório, pagina sem contar à toa, prevê o que o `@Transactional` grava quando algo falha, calcula conexões para não travar o pool, refaz uma gravação que perdeu a disputa e reconhece o que impede uma tarefa agendada de repetir o efeito.",
  chapters: [
    {
      id: "a-consulta-esta-no-nome",
      title: "A consulta está no nome",
      covers: ["be-spring-data--repositorios-e-consultas-derivadas"],
      blocks: [
        {
          k: "texto",
          text: "Você declara uma interface que estende `JpaRepository<Livro, Long>`, e o Spring Data escreve a classe. Vêm prontos `findById`, `save`, `delete`. O resto você pede pelo nome do método: `findByAtivoTrueAndEstoqueGreaterThan(int minimo)` vira um `select` com duas condições. O nome é lido quando a aplicação sobe. Um campo digitado errado derruba a partida com a correção pronta:",
        },
        {
          k: "terminal",
          title: "`findByAtivvo`, na partida",
          lines: [{ out: "No property 'ativvo' found for type 'Livro'; Did you mean 'ativo'" }],
        },
        {
          k: "texto",
          text: "É ótimo até a segunda condição. Com quatro, o nome vira uma frase que ninguém lê em voz alta. Aí troque por `@Query`, com um nome curto e a consulta à vista. O texto é JPQL, que fala de classes e campos. SQL do próprio banco também cabe, com `nativeQuery = true`, quando você precisa de algo que só o PostgreSQL tem. Os valores entram como parâmetros, `:editora`, nunca colados no texto: a injeção de SQL existe aqui também.",
        },
        {
          k: "texto",
          text: "Repare ainda no `save`. Numa entidade sem `@Version`, ele olha o `id`: vazio, insere; preenchido, trata como registro existente. Se é você quem dá o número, como num pedido que já chega numerado, sai um `select` antes de cada `insert`, para descobrir se ele existe. E uma entidade buscada na mesma transação nem precisa de `save`: a alteração é gravada na confirmação.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "leia-o-nome-como-o-spring",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Leia o nome como o Spring",
            prompt:
              "O Spring Data não roda nesta página. Escreva uma miniatura do leitor de nomes: `consulta(nome)` devolve a condição em texto.\n- O nome começa com `findBy`. As condições são separadas por `And`, e no resultado por ` and `.\n- Cada condição é um campo seguido, ou não, de um sufixo: `GreaterThan` vira `campo > ?`, `LessThan` vira `campo < ?`, `True` vira `campo = true`, e sem sufixo vira `campo = ?`.\n- No resultado, o campo começa com letra minúscula: `AnoDeEdicao` vira `anoDeEdicao`.\n- No fim pode haver `OrderBy` com um campo e `Asc` ou `Desc`: `OrderByTituloAsc` vira ` order by titulo asc`.\nSó é separador o `And` seguido de letra maiúscula: `Andar` é um campo.",
            starter: `static String consulta(String nome) {
    String resto = nome.substring("findBy".length());
    return resto.toLowerCase() + " = ?";
}

public static void main(String[] args) {
    System.out.println(consulta("findByTitulo"));
    System.out.println(consulta("findByAtivoTrueAndEstoqueGreaterThanOrderByTituloAsc"));
}
`,
            solution: `static String campo(String s) {
    return Character.toLowerCase(s.charAt(0)) + s.substring(1);
}

static String semFim(String s, String fim) {
    return campo(s.substring(0, s.length() - fim.length()));
}

static String condicao(String c) {
    if (c.endsWith("GreaterThan")) return semFim(c, "GreaterThan") + " > ?";
    if (c.endsWith("LessThan")) return semFim(c, "LessThan") + " < ?";
    if (c.endsWith("True")) return semFim(c, "True") + " = true";
    return campo(c) + " = ?";
}

static String consulta(String nome) {
    String resto = nome.substring("findBy".length());
    String ordem = "";
    int i = resto.indexOf("OrderBy");
    if (i >= 0) {
        String o = resto.substring(i + "OrderBy".length());
        ordem = o.endsWith("Desc") ? semFim(o, "Desc") + " desc" : semFim(o, "Asc") + " asc";
        ordem = " order by " + ordem;
        resto = resto.substring(0, i);
    }
    List<String> condicoes = new ArrayList<>();
    for (String c : resto.split("And(?=[A-Z])")) condicoes.add(condicao(c));
    return String.join(" and ", condicoes) + ordem;
}

public static void main(String[] args) {
    System.out.println(consulta("findByTitulo"));
    System.out.println(consulta("findByAtivoTrueAndEstoqueGreaterThanOrderByTituloAsc"));
}
`,
            setup: "import java.util.*;\n",
            tests: [
              {
                name: "um campo, com o resto do nome intacto",
                hint: "Só a primeira letra vira minúscula.",
                expr: 'consulta("findByTitulo") + " | " + consulta("findByAnoDeEdicao")',
                expect: "titulo = ? | anoDeEdicao = ?",
              },
              {
                name: "os três sufixos",
                expr: 'consulta("findByEstoqueGreaterThan") + " | " + consulta("findByEstoqueLessThan") + " | " + consulta("findByAtivoTrue")',
                expect: "estoque > ? | estoque < ? | ativo = true",
              },
              {
                name: "duas e três condições, na ordem do nome",
                expr: 'consulta("findByEditoraAndAtivoTrue") + " | " + consulta("findByAtivoTrueAndEstoqueGreaterThanAndPaginasLessThan")',
                expect:
                  "editora = ? and ativo = true | ativo = true and estoque > ? and paginas < ?",
              },
              {
                name: "ordem crescente e decrescente",
                expr: 'consulta("findByEditoraOrderByTituloAsc") + " | " + consulta("findByAtivoTrueAndEditoraOrderByAnoDeEdicaoDesc")',
                expect:
                  "editora = ? order by titulo asc | ativo = true and editora = ? order by anoDeEdicao desc",
              },
              {
                name: "`Andar` é um campo, e não um separador",
                hint: "`split` aceita uma expressão que olha adiante sem consumir: `And(?=[A-Z])`.",
                expr: 'consulta("findByAndarAndEstante") + " | " + consulta("findByAndarGreaterThanOrderByAndarAsc")',
                expect: "andar = ? and estante = ? | andar > ? order by andar asc",
              },
            ],
            hints: [
              "Trabalhe em etapas: tire o `findBy`, separe o `OrderBy`, quebre o que sobrou em condições.",
              "Faça um método para uma condição só, com `endsWith` para cada sufixo.",
              'Para quebrar, `resto.split("And(?=[A-Z])")` exige uma maiúscula logo depois.',
            ],
            explain:
              "O leitor de verdade confere cada campo na entidade e conhece dezenas de sufixos. A ideia é esta. E o limite também aparece: o nome é a consulta, então renomear o método muda o que ele busca.",
          },
        },
      ],
    },
    {
      id: "so-o-que-a-tela-mostra",
      title: "Só o que a tela mostra",
      covers: ["be-spring-data--projecoes", "be-spring-data--grafos-e-n-mais-1"],
      blocks: [
        {
          k: "texto",
          text: "A vitrine mostra título e autor. Buscar a entidade traz também a sinopse inteira, a foto do estado para comparar depois e o risco de alguém alterar sem querer. Para leitura, peça uma projeção: um record com as colunas da tela. O Spring Data liga cada coluna ao componente, na ordem, e o SQL só pede aquilo.",
        },
        {
          k: "texto",
          text: "Uma interface com `getTitulo()` também serve de projeção. Cuidado com duas variações. Se um método devolve outra interface, como `getAutor()`, o SQL traz todas as colunas do autor. Se um método usa `@Value` com expressão, ele traz a entidade inteira. O record simples não tem essas surpresas. Ele também não é acompanhado pelo Hibernate: alterar uma projeção não altera o banco.",
        },
        {
          k: "texto",
          text: "Quando você precisa da entidade e de uma associação `LAZY`, diga na consulta o que vem junto, com `join fetch` ou `@EntityGraph`. Esquecer dá N+1, que você já conhece. No Spring Boot, há um agravante: `spring.jpa.open-in-view` vem ligado e mantém a sessão aberta até a resposta sair. O N+1 acontece calado, durante a montagem do JSON, longe do serviço. Desligue. O que faltar aparece na hora, como `LazyInitializationException`, e você conserta no lugar certo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-repositorio-da-vitrine",
            kind: "lacunas",
            level: "pratica",
            title: "O repositório da vitrine",
            prompt:
              "Complete o repositório e a propriedade:\n- `vitrine` busca só três colunas e devolve o record, com a consulta escrita à mão;\n- `findByEditora` devolve entidades com o autor já carregado, sem `join fetch` escrito;\n- a última linha é do `application.properties`, para a sessão não ficar aberta até o JSON sair.",
            lang: "java",
            template: `record LivroNaVitrine(Long id, String titulo, String autor) { }

interface Livros extends {{1}}<Livro, Long> {
    @{{2}}("select l.id, l.titulo, a.nome from Livro l join l.autor a where l.ativo")
    List<{{3}}> vitrine();

    @{{4}}(attributePaths = "{{5}}")
    List<Livro> findByEditora(String editora);
}

// application.properties
// spring.jpa.open-in-view={{6}}`,
            blanks: [
              { accept: ["JpaRepository"] },
              { accept: ["Query"] },
              { accept: ["LivroNaVitrine"] },
              { accept: ["EntityGraph"] },
              { accept: ["autor"] },
              { accept: ["false"] },
            ],
            hints: [
              "A lacuna 5 é o nome do campo de `Livro` que aponta para o autor. A consulta de cima o usa.",
              "`EntityGraph` recebe em `attributePaths` as associações que devem vir junto.",
            ],
            explain:
              "Conferido no log com o Spring Boot 4.2: `vitrine` pediu `id`, `titulo` e `nome`, e mais nada. `findByEditora` saiu com um `left join` no autor. Uma consulta em cada caso.",
          },
        },
      ],
    },
    {
      id: "contar-custa",
      title: "Contar custa",
      covers: ["be-spring-data--paginacao"],
      blocks: [
        {
          k: "texto",
          text: "Acrescente um `Pageable` ao método, e o Spring Data pagina. O tipo do retorno decide o custo. Com `Page`, você recebe o total de itens e de páginas, e quase sempre sai um segundo comando, um `select count`. Ele só é dispensado quando dá para deduzir: a página veio incompleta, então aquela é a última.",
        },
        {
          k: "texto",
          text: "Com `Slice` não há contagem. O truque é pedir um item a mais. Se você quer 20 e pediu 21, a chegada do vigésimo primeiro prova que existe próxima página. Você o descarta e segue. Para rolagem infinita, basta.",
        },
        {
          k: "texto",
          text: "Os dois usam `OFFSET`, que fica lento em página funda. O tamanho também precisa de teto: um `Pageable` vindo da requisição aceita até 2.000 itens no padrão, e `spring.data.web.pageable.max-page-size` baixa esse limite. Para lista muito longa, o Spring Data faz a paginação por chave: o método recebe um `ScrollPosition` e devolve um `Window`, e o SQL sai com `where titulo > ?` no lugar do salto. Inclua o `id` na ordenação, para desempatar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-a-mais",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Um a mais",
            prompt:
              "Já existem `record Fatia(List<String> itens, boolean temMais)` e a classe `Estante`, que faz o papel da tabela: `busca(pular, limite)` devolve as linhas, e `conta()` devolve o total. As duas anotam quanto foram usadas. Escreva `pagina(estante, numero, tamanho)`, com as páginas numeradas a partir de 0:\n- `itens` tem no máximo `tamanho` linhas;\n- `temMais` diz se existe alguma linha depois delas;\n- faça uma busca só, sem contar, e leia no máximo uma linha além do tamanho.\nPágina depois do fim devolve lista vazia e `false`.",
            setup: ESTANTE,
            starter: `static Fatia pagina(Estante estante, int numero, int tamanho) {
    List<String> itens = estante.busca(numero * tamanho, tamanho);
    boolean temMais = (numero + 1) * tamanho < estante.conta();
    return new Fatia(itens, temMais);
}

public static void main(String[] args) {
    Estante estante = new Estante(7);
    System.out.println(pagina(estante, 0, 3));
    System.out.println(pagina(estante, 2, 3));
    System.out.println("contagens: " + estante.contagens);
}
`,
            solution: `static Fatia pagina(Estante estante, int numero, int tamanho) {
    List<String> lidas = estante.busca(numero * tamanho, tamanho + 1);
    boolean temMais = lidas.size() > tamanho;
    return new Fatia(temMais ? lidas.subList(0, tamanho) : lidas, temMais);
}

public static void main(String[] args) {
    Estante estante = new Estante(7);
    System.out.println(pagina(estante, 0, 3));
    System.out.println(pagina(estante, 2, 3));
    System.out.println("contagens: " + estante.contagens);
}
`,
            tests: [
              {
                name: "sete livros, de três em três",
                hint: "O pulo é calculado com o tamanho da página, e não com o limite que você pediu a mais.",
                expr: FATIAS(7, [0, 1, 2], 3),
                expect:
                  "Fatia[itens=[L1, L2, L3], temMais=true] Fatia[itens=[L4, L5, L6], temMais=true] Fatia[itens=[L7], temMais=false]",
              },
              {
                name: "a última página completa não promete outra",
                hint: "Página cheia não quer dizer que há mais. O item extra é que diz.",
                expr: FATIAS(6, [1], 3),
                expect: "Fatia[itens=[L4, L5, L6], temMais=false]",
              },
              {
                name: "estante vazia e página depois do fim",
                expr: '{ return pagina(new Estante(0), 0, 3) + " " + pagina(new Estante(4), 5, 2); }',
                expect: "Fatia[itens=[], temMais=false] Fatia[itens=[], temMais=false]",
              },
              {
                name: "uma busca, nenhuma contagem, no máximo uma linha a mais",
                hint: "O item extra responde à pergunta do `temMais`. Não precisa de outra ida.",
                expr: '{ Estante e = new Estante(500); pagina(e, 2, 20); return e.idas + " " + e.contagens + " " + e.lidas; }',
                expect: "1 0 21",
              },
            ],
            hints: [
              "Peça `tamanho + 1` linhas e olhe quantas chegaram.",
              "Se chegou uma a mais, corte com `subList(0, tamanho)`. O pulo continua sendo `numero * tamanho`.",
            ],
            explain:
              "É o que o Spring Data faz com `Slice`. No log do Boot 4.2, a primeira página de um `Page` com sete livros gerou dois comandos, e a mesma página como `Slice` gerou um. Pergunte a quem desenha a tela se alguém usa o total.",
          },
        },
      ],
    },
    {
      id: "o-que-a-transacao-desfaz",
      title: "O que a transação desfaz",
      covers: ["be-spring-data--transactional", "be-spring-data--reversao"],
      blocks: [
        {
          k: "texto",
          text: "`@Transactional` vai no método público do serviço, um caso de uso por transação. Ele funciona pelo proxy, então a chamada de um método a outro da mesma classe não abre nada. Em leitura, use `readOnly = true`. E dentro dela só cabe banco. Uma cobrança por HTTP que leva três segundos segura uma conexão e as linhas alteradas por três segundos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "fora-da-transacao",
            kind: "achar-linha",
            level: "aquecimento",
            title: "O que não devia estar aí",
            prompt:
              "`pagamentos` fala com a operadora do cartão, por HTTP. `correio` fala com o servidor de e-mail. Os outros são repositórios. Marque as duas linhas que não deviam rodar com a transação aberta.",
            lang: "java",
            code: `@Transactional
public Comprovante fecha(long pedidoId) {
    Pedido pedido = pedidos.findById(pedidoId).orElseThrow();
    Livro livro = livros.findById(pedido.livroId()).orElseThrow();
    livro.baixaEstoque();
    String recibo = pagamentos.cobra(pedido);
    pedido.fecha(recibo);
    historico.save(new Mudanca(pedidoId, "FECHADO"));
    correio.confirma(pedido);
    return new Comprovante(pedidoId, recibo);
}`,
            lines: [6, 9],
            hints: ["Quais chamadas dependem de um servidor que não é o seu banco?"],
            explain:
              "Além da espera, há o descompasso: se a gravação falhar no fim, o cartão já foi cobrado e o e-mail já saiu. O caminho são duas transações curtas. A primeira reserva o livro e deixa o pedido como `PAGANDO`. A cobrança acontece fora. A segunda registra o resultado e, se foi recusado, devolve o livro.",
          },
        },
        {
          k: "texto",
          text: "Agora o mistério da abertura. Por padrão, o Spring desfaz a transação quando o método termina com `RuntimeException` ou `Error`. Se termina com uma exceção verificada, das que o compilador obriga a declarar, ele confirma. `PagamentoRecusado extends Exception` é verificada: a baixa foi gravada, e tudo que dependia da confirmação aconteceu.",
        },
        {
          k: "tabela",
          caption: "Testado no Spring Boot 4.2: baixa no estoque, e depois algo dá errado",
          head: ["O que aconteceu", "A baixa"],
          rows: [
            ["Saiu `IllegalStateException`", "Desfeita"],
            ["Saiu exceção verificada", "Gravada"],
            ["Saiu exceção verificada, com `rollbackFor = Exception.class`", "Desfeita"],
            ["A exceção foi capturada dentro do próprio método", "Gravada"],
          ],
        },
        {
          k: "texto",
          text: "A quarta linha engana mais, porque parece cuidado. Você capturou a exceção para mostrar uma mensagem bonita, o método terminou normalmente, e o Spring confirmou o que já estava feito: estoque baixado, pedido por fazer. Capture do lado de fora, no controller ou em quem chamou, depois que a transação acabou. Se precisar capturar por dentro, lance outra não verificada no lugar.",
        },
        {
          k: "texto",
          text: "O jeito simples de não cair no caso da exceção verificada é fazer as exceções do domínio estenderem `RuntimeException`. Para mudar a regra na aplicação toda, existe `@EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)`, desde o Spring Framework 6.2.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-excecao-que-voce-segurou",
            kind: "quiz",
            level: "pratica",
            title: "A exceção que você segurou",
            prompt:
              "`fecha` é `@Transactional` e baixa o estoque. Depois chama `fidelidade.pontua(pedido)`, um método de outro bean, também `@Transactional` comum. Ele lança `IllegalStateException`. Você pôs um `try/catch` em volta da chamada, registrou no log e deixou `fecha` terminar normalmente. O que acontece?",
            options: [
              {
                text: "A baixa é gravada, e só os pontos se perdem",
                correct: false,
                feedback:
                  "Era a intenção. Só que os dois métodos dividem a mesma transação, e a exceção atravessou o proxy de `pontua` antes de chegar ao seu `catch`.",
              },
              {
                text: "Tudo é desfeito, e quem chamou recebe um erro",
                correct: true,
                feedback:
                  "O proxy de `pontua` marcou a transação comum como condenada. No fim de `fecha`, o Spring tenta confirmar, não pode, e lança `UnexpectedRollbackException`.",
              },
              {
                text: "Tudo é desfeito, e ninguém fica sabendo",
                correct: false,
                feedback:
                  "O Spring não deixa isso passar calado: `fecha` parecia ter dado certo, então ele lança uma exceção para avisar que não deu.",
              },
              {
                text: "A baixa e os pontos são gravados, porque houve `catch`",
                correct: false,
                feedback:
                  "O `catch` segura a exceção no Java. A marca na transação foi feita antes, na saída de `pontua`.",
              },
            ],
            hints: [
              "Quantas transações existem? O padrão de `@Transactional` é entrar na que já está aberta.",
              "A exceção sai de `pontua` passando pelo proxy dele. O que o proxy faz com exceção não verificada?",
            ],
            explain:
              "A mensagem é `Transaction silently rolled back because it has been marked as rollback-only`. Se pontuar pode falhar sem derrubar a venda, não divida a transação: faça depois da confirmação, com o evento do próximo capítulo.",
          },
        },
      ],
    },
    {
      id: "depois-de-confirmar",
      title: "Depois de confirmar",
      covers: ["be-spring-data--propagacao-e-eventos"],
      blocks: [
        {
          k: "texto",
          text: "A propagação diz o que fazer quando já existe uma transação. `REQUIRED`, o padrão, entra nela. `REQUIRES_NEW` a suspende e abre outra, independente. Serve para o registro que precisa sobreviver ao fracasso, como a auditoria da tentativa. O preço está na conexão: a suspensa continua com a dela, e a nova pede mais uma ao pool.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "conexoes-para-nao-travar",
            kind: "numero",
            level: "pratica",
            title: "Conexões para não travar",
            prompt:
              "O servidor fecha até 20 pedidos ao mesmo tempo. Cada fechamento usa uma conexão e, no meio, chama uma auditoria com `REQUIRES_NEW`, que pede uma segunda. Com 20 conexões no pool, os 20 pegam a primeira e ficam esperando a segunda, que ninguém solta. Qual é o menor tamanho de pool em que pelo menos um sempre consegue terminar?",
            answer: 21,
            tolerance: 0,
            unit: "conexões",
            hints: [
              "Imagine o pior instante: todos já seguram a primeira, e ninguém tem a segunda.",
              "Nesse instante há 20 presas. Quantas livres bastam para um fechamento terminar e soltar as duas dele?",
            ],
            explain:
              "Com 21, um termina, solta duas, e a fila anda. É o mínimo para não travar, e não o ideal para ser rápido. Testado com pool de 2 e dois fechamentos simultâneos: os dois falharam com `Connection is not available, request timed out`. A saída melhor costuma ser não precisar da segunda.",
          },
        },
        {
          k: "texto",
          text: "Para agir só se deu certo, publique um evento e escute com `@TransactionalEventListener`. O método que escuta roda depois da confirmação. Se a transação for desfeita, o evento é descartado. E se não havia transação nenhuma, também.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O e-mail espera a confirmação",
          code: `// no serviço, dentro da transação
eventos.publishEvent(new PedidoFechado(pedido.id()));

@Component
class AvisoDePedido {
    @TransactionalEventListener
    void confirma(PedidoFechado evento) {
        correio.enviaConfirmacao(evento.pedidoId());
    }
}`,
          notes: [
            {
              from: 2,
              text: "`eventos` é um `ApplicationEventPublisher`, injetado pelo construtor. Mande o número, e não a entidade: a sessão dela já vai ter acabado.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Gravar no ouvinte não grava",
          text: "Nessa hora a transação já foi confirmada. Um `save` feito ali some sem erro: testado, a linha não apareceu na tabela. Se o ouvinte precisa gravar, anote-o também com `@Transactional(propagation = Propagation.REQUIRES_NEW)`. E se ele lança exceção, ela vai para o log, e quem fechou o pedido não fica sabendo.",
        },
        {
          k: "texto",
          text: "O ouvinte roda na mesma thread de quem fechou o pedido, que continua esperando. Se o servidor de e-mail leva cinco segundos, a tela leva cinco segundos, mesmo com a venda já garantida. Para soltar a pessoa antes, some `@Async` ao ouvinte, com um executor de tamanho limitado.",
        },
        {
          k: "texto",
          text: "Resta uma fresta: se o processo morrer entre a confirmação e o envio, o e-mail se perde. Quando isso não pode acontecer, grave a intenção de enviar numa tabela, na mesma transação do pedido, e deixe uma tarefa mandar. Esse padrão se chama outbox, e você o constrói na fase de mensageria.",
        },
      ],
    },
    {
      id: "quem-chegou-antes",
      title: "Quem chegou antes",
      covers: ["be-spring-data--escrita-em-massa-e-versao"],
      blocks: [
        {
          k: "texto",
          text: "Para mudar mil linhas, não carregue mil entidades: escreva o `update` numa `@Query` com `@Modifying`, chamado dentro de uma transação. Ele passa por fora do contexto de persistência. Testado: depois do comando, o livro já carregado seguia como ativo, e buscar de novo pelo `id` devolveu o mesmo objeto velho. Com `@Modifying(flushAutomatically = true, clearAutomatically = true)`, o pendente é gravado antes, o contexto é limpo depois, e a nova busca traz o valor certo.",
        },
        {
          k: "texto",
          text: "Já dois clientes no último exemplar é caso para `@Version`. Quem grava em segundo recebe `ObjectOptimisticLockingFailureException`, e a transação dele é desfeita. Se faz sentido tentar outra vez, a tentativa começa do zero: transação nova, leitura nova, decisão nova. O laço fica por fora da transação, nunca dentro. O Spring Framework 7 já traz `@Retryable`, ligado por `@EnableResilientMethods`, e ele sempre envolve o `@Transactional` do mesmo método.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tente-de-novo-com-limite",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Tente de novo, com limite",
            prompt:
              "`Banco` imita a linha de um livro com versão. `le()` devolve `record Livro(int estoque, int versao)`. `grava(versaoLida, novoEstoque)` devolve `false`, sem mudar nada, se outra pessoa gravou depois da sua leitura. Escreva `fecha(banco, tentativas)`, que vende um exemplar:\n1. Cada tentativa lê o livro de novo.\n2. Estoque zero: devolve `ESGOTADO`, sem gravar.\n3. Gravou: devolve `FECHADO`.\n4. Perdeu a disputa em todas as tentativas: devolve `TENTE DE NOVO`. São no máximo `tentativas` gravações, contando a primeira.",
            setup: BANCO,
            starter: `static String fecha(Banco banco, int tentativas) {
    Livro livro = banco.le();
    banco.grava(livro.versao(), livro.estoque() - 1);
    return "FECHADO";
}

public static void main(String[] args) {
    Banco disputado = new Banco(5, 1);
    System.out.println(fecha(disputado, 3) + ": " + disputado);
}
`,
            solution: `static String fecha(Banco banco, int tentativas) {
    for (int t = 1; t <= tentativas; t++) {
        Livro livro = banco.le();
        if (livro.estoque() == 0) return "ESGOTADO";
        if (banco.grava(livro.versao(), livro.estoque() - 1)) return "FECHADO";
    }
    return "TENTE DE NOVO";
}

public static void main(String[] args) {
    Banco disputado = new Banco(5, 1);
    System.out.println(fecha(disputado, 3) + ": " + disputado);
}
`,
            tests: [
              {
                name: "sem disputa, grava de primeira",
                expr: '{ Banco b = new Banco(5, 0); return fecha(b, 3) + ": " + b + ", gravações " + b.gravacoes; }',
                expect: "FECHADO: estoque 4, versão 1, gravações 1",
              },
              {
                name: "perdeu uma vez, leu de novo e fechou: saem dois exemplares",
                hint: "A leitura precisa ficar dentro do laço, e o estoque novo parte do que foi lido agora.",
                expr: '{ Banco b = new Banco(5, 1); return fecha(b, 3) + ": " + b; }',
                expect: "FECHADO: estoque 3, versão 2",
              },
              {
                name: "o último exemplar foi para o outro",
                hint: "Depois de perder a disputa, o estoque pode ter acabado. Confira a cada volta.",
                expr: '{ Banco b = new Banco(1, 1); return fecha(b, 3) + ": " + b + ", gravações " + b.gravacoes; }',
                expect: "ESGOTADO: estoque 0, versão 1, gravações 1",
              },
              {
                name: "estoque zero nem tenta gravar",
                expr: '{ Banco b = new Banco(0, 0); return fecha(b, 3) + ": " + b + ", gravações " + b.gravacoes; }',
                expect: "ESGOTADO: estoque 0, versão 0, gravações 0",
              },
              {
                name: "disputa sem fim: desiste no limite",
                hint: "Conte as gravações: com limite 3, são três ao todo.",
                expr: '{ Banco b = new Banco(50, 9); return fecha(b, 3) + ", gravações " + b.gravacoes; }',
                expect: "TENTE DE NOVO, gravações 3",
              },
              {
                name: "o limite é o que foi pedido",
                hint: "Use o parâmetro `tentativas`, e não um número fixo.",
                expr: '{ Banco b = new Banco(50, 9); String um = fecha(b, 1) + " " + b.gravacoes; Banco c = new Banco(50, 4); return um + ", " + fecha(c, 5) + " " + c.gravacoes; }',
                expect: "TENTE DE NOVO 1, FECHADO 5",
              },
              {
                name: "vence na última tentativa permitida",
                expr: '{ Banco b = new Banco(50, 2); return fecha(b, 3) + ": " + b; }',
                expect: "FECHADO: estoque 47, versão 3",
              },
            ],
            hints: [
              "Um `for` de 1 até `tentativas`, e dentro dele tudo: ler, decidir, gravar.",
              "Os dois finais felizes saem com `return` de dentro do laço. Quem passa do laço perdeu todas.",
            ],
            explain:
              "Testado no Spring com `@Retryable` e dois compradores: com cinco exemplares, os dois fecharam. Com um, o segundo leu de novo, viu zero e recebeu a recusa certa. Sem o limite, uma linha muito disputada viraria um laço eterno. Vale também esperar um pouco entre as tentativas.",
          },
        },
      ],
    },
    {
      id: "tres-da-manha-em-dobro",
      title: "Três da manhã, em dobro",
      covers: ["be-spring-data--tarefas-agendadas"],
      blocks: [
        {
          k: "texto",
          text: "Com `@EnableScheduling` numa configuração, um método com `@Scheduled` roda no horário. Só que cada instância da aplicação tem o próprio relógio. Duas instâncias, duas execuções. A saída é disputar uma trava no lugar que todas enxergam, o banco:",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Quem pegar a trava trabalha",
          code: `@Scheduled(cron = "0 0 3 * * *", zone = "America/Fortaleza")
@Transactional
public void cancelaVencidos() {
    if (!travas.pega(4201)) return;
    pedidos.cancelaAbertosAntesDe(Instant.now().minus(2, ChronoUnit.DAYS));
}

// no repositório
@Query(value = "select pg_try_advisory_xact_lock(:tarefa)", nativeQuery = true)
boolean pega(long tarefa);`,
          notes: [
            {
              from: 1,
              text: "São seis campos, e o primeiro é o segundo. Declare o fuso: o do servidor costuma ser UTC.",
            },
            {
              from: 9,
              text: "Devolve na hora: verdadeiro para um, falso para os outros. O PostgreSQL solta a trava sozinho no fim da transação, mesmo se o processo morrer.",
            },
          ],
        },
        {
          k: "texto",
          text: "Dentro de uma instância há outra surpresa: no padrão do Spring Boot, todas as tarefas agendadas dividem uma thread só. Um relatório que demora vinte minutos atrasa a limpeza que devia rodar a cada um. Aumente `spring.task.scheduling.pool.size`, e registre no log o começo, o fim e quantas linhas mudaram. Tarefa agendada quebra sem ninguém olhando, então meça também a que deixou de rodar.",
        },
        {
          k: "texto",
          text: "Se a tarefa percorre uma fila de linhas, `FOR UPDATE SKIP LOCKED` deixa cada instância pegar um punhado diferente, e o trabalho se divide. Se você não quer escrever a trava, a biblioteca ShedLock faz isso com uma anotação e uma tabela. E quando o volume é de milhões e é preciso retomar de onde parou, o assunto passa a ser Spring Batch.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-trava-nao-bastou",
            kind: "quiz",
            level: "pratica",
            title: "A trava não bastou",
            prompt:
              "Uma tarefa dá pontos de aniversário às 3h, protegida por essa trava. A instância A rodou em um segundo. O relógio da B está quatro segundos atrasado. No dia seguinte, os aniversariantes tinham o dobro de pontos. O que resolve?",
            options: [
              {
                text: "Gravar os pontos com cliente e ano numa chave única",
                correct: true,
                feedback:
                  "A segunda execução tenta a mesma linha e não consegue. O resultado é igual com uma ou com dez execuções: a tarefa ficou idempotente.",
              },
              {
                text: "Trocar a trava por `FOR UPDATE SKIP LOCKED` nos clientes",
                correct: false,
                feedback:
                  "Isso divide trabalho simultâneo. Quando B chegou, A já tinha soltado tudo, e nenhuma linha estava travada.",
              },
              {
                text: "Usar `pg_advisory_xact_lock`, que espera a vez dele",
                correct: false,
                feedback:
                  "B esperaria a A terminar e rodaria em seguida, o que torna a repetição certa em vez de provável.",
              },
              {
                text: "Pôr `REQUIRES_NEW` para a trava durar mais tempo",
                correct: false,
                feedback:
                  "A trava continua presa ao fim da transação que a pegou. Abrir outra não a prolonga até a B acordar.",
              },
            ],
            hints: [
              "Quando a B acordou, a trava estava livre ou ocupada?",
              "A trava impede ao mesmo tempo. O que impediria de novo?",
            ],
            explain:
              "Cancelar pedidos vencidos já nasce idempotente, porque o segundo comando não acha mais nenhum aberto. Somar pontos não. Antes de agendar qualquer coisa, pergunte o que acontece se ela rodar duas vezes seguidas, porque um dia vai.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-que-sobrou-nas-tabelas",
    kind: "prever",
    level: "desafio",
    title: "O que sobrou nas tabelas",
    prompt:
      "O estoque começa em 5. O teste faz quatro chamadas, segura qualquer exceção e, depois de cada uma, imprime três números separados por espaço: o estoque gravado, as linhas da auditoria e os e-mails enviados. Escreva as quatro linhas. Cada classe é um bean separado, e a saída foi conferida num projeto com Spring Boot 4.2.",
    lang: "texto",
    code: `class PagamentoRecusado extends Exception { }

class Estoque {      @Transactional
                     void baixa()          { /* update: quantidade - 1 */ } }
class Auditoria {    @Transactional(propagation = Propagation.REQUIRES_NEW)
                     void anota(long id)   { /* insert de uma linha */ } }
class Correio {      @TransactionalEventListener
                     void avisa(PedidoFechado e) { enviados++; } }
class Pagamento {    void cobra(long id) throws PagamentoRecusado {
                         if (id == 2) throw new PagamentoRecusado();
                         if (id == 3) throw new IllegalStateException("sem resposta");
                     } }

@Service
class Fechamento {
    @Transactional
    public void fecha(long id) throws PagamentoRecusado {
        estoque.baixa();
        auditoria.anota(id);
        eventos.publishEvent(new PedidoFechado(id));
        pagamento.cobra(id);
    }

    public void refaz(long id) throws PagamentoRecusado {
        fecha(id);
    }
}

// o teste, com o bean injetado
fechamento.fecha(1);
fechamento.fecha(2);
fechamento.fecha(3);
fechamento.refaz(3);`,
    accept: ["4 1 1\n3 2 2\n3 3 2\n2 4 2"],
    hints: [
      "Para cada chamada, decida primeiro se a transação de `fecha` confirma ou desfaz. A auditoria tem a própria, e o e-mail depende da confirmação.",
      "`PagamentoRecusado` estende `Exception`. `IllegalStateException` é uma `RuntimeException`. O padrão trata as duas de modo diferente.",
      "Em `refaz`, a chamada a `fecha` é interna. Quantas transações existem ali? `baixa` abre a dela e confirma sozinha, e o evento não tem transação para esperar.",
    ],
    explain:
      "Linha 2, o caso da abertura: exceção verificada confirma, com baixa e e-mail. Linha 3: tudo desfeito, menos a auditoria. Linha 4: sem passar pelo proxy, `fecha` não abriu transação. A baixa se confirmou sozinha, o erro veio depois, e o evento foi descartado. O mesmo método, com o mesmo pedido, deixou duas marcas diferentes.",
  },
  recap: [
    "Consulta pelo nome até duas condições. Depois disso, `@Query` com um nome curto.",
    "Para mostrar, projete num record. Para carregar junto, `@EntityGraph`. Desligue o `open-in-view`.",
    "`Page` conta, `Slice` pede um a mais.",
    "Exceção verificada confirma a transação. Capturar a de outro bean não salva a sua.",
    "E-mail e cobrança ficam fora da transação. `@TransactionalEventListener` espera a confirmação.",
    "Nova tentativa é por fora da transação, com leitura nova e limite. Tarefa agendada precisa poder rodar duas vezes.",
  ],
};
