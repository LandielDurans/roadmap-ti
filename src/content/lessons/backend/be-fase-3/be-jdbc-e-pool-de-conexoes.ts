import type { Lesson } from "@/domain/lesson";

const POOL_DE_DOIS = `import java.util.*;

/** Miniatura de um pool: dois lugares, e quem pega precisa devolver. */
class Pool {
    private int emUso = 0;

    Conexao pega() {
        if (emUso == 2) throw new IllegalStateException("sem conexão livre: 2 em uso");
        emUso++;
        return new Conexao(this);
    }

    void devolve() { emUso--; }
    int emUso() { return emUso; }
}

class Conexao implements AutoCloseable {
    private final Pool pool;
    private boolean fechada = false;

    Conexao(Pool pool) { this.pool = pool; }

    int conta(String deposito) {
        if (fechada) throw new IllegalStateException("conexão já devolvida");
        Integer total = Map.of("Norte", 12, "Sul", 5).get(deposito);
        if (total == null) throw new IllegalArgumentException("depósito desconhecido: " + deposito);
        return total;
    }

    @Override
    public void close() {
        if (!fechada) {
            fechada = true;
            pool.devolve();
        }
    }
}
`;

const CONEXAO_COM_TRANSACAO = `import java.sql.SQLException;
import java.util.*;

/** Miniatura de uma conexão: imita o modo automático, o commit e o rollback do JDBC. */
class Conexao {
    private final TreeMap<String, Integer> confirmado;
    private TreeMap<String, Integer> atual;
    private boolean automatico = true;
    private int comandos = 0;
    private final int caiNo;

    /** caiNo: número do comando em que a rede cai. 0 = nunca. */
    Conexao(int norte, int sul, int caiNo) {
        confirmado = new TreeMap<>(Map.of("Norte", norte, "Sul", sul));
        atual = new TreeMap<>(confirmado);
        this.caiNo = caiNo;
    }

    boolean getAutoCommit() { return automatico; }

    void setAutoCommit(boolean ligado) {
        if (ligado != automatico) commit();
        automatico = ligado;
    }

    void commit() { confirmado.clear(); confirmado.putAll(atual); }
    void rollback() { atual = new TreeMap<>(confirmado); }

    /** Como o UPDATE: devolve quantas linhas mudaram. Zero se o depósito não existe ou ficaria negativo. */
    int soma(String deposito, int quantas) throws SQLException {
        if (++comandos == caiNo) throw new SQLException("a rede caiu");
        Integer antes = atual.get(deposito);
        if (antes == null || antes + quantas < 0) return 0;
        atual.put(deposito, antes + quantas);
        if (automatico) commit();
        return 1;
    }

    /** O que outra conexão enxerga: só o confirmado. */
    String visto() { return confirmado.toString(); }
}
`;

const TESTA = (norte: number, sul: number, cai: number, para: string, qtd: number) =>
  `{ Conexao c = new Conexao(${norte}, ${sul}, ${cai}); String r; try { transfere(c, "Norte", "${para}", ${qtd}); r = "ok"; } catch (SQLException e) { r = "SQLException: " + e.getMessage(); } catch (IllegalStateException e) { r = "recusou"; } return r + " " + c.visto() + " automático=" + c.getAutoCommit(); }`;

export const lesson: Lesson = {
  topicId: "be-jdbc-e-pool-de-conexoes",
  opening:
    "Sexta, 10h. A tela de transferência entre depósitos demora trinta segundos exatos e falha. No log, a mesma linha: `Connection is not available, request timed out after 30000ms (total=10, active=10, idle=0, waiting=37)`. Você olha o banco, e ele está parado, sem nenhuma consulta rodando. Alguém propõe subir o pool de 10 para 200. Vai funcionar por quanto tempo?",
  goal: "No fim você devolve toda conexão que pega, mantém texto de fora longe do comando SQL, escreve uma transação que reverte em qualquer falha, calcula o tamanho do pool, diz por que ele esgotou e revisa uma classe de acesso a dados.",
  chapters: [
    {
      id: "pegar-e-devolver",
      title: "Pegar e devolver",
      covers: ["be-jdbc-e-pool-de-conexoes--conexao-e-recursos"],
      blocks: [
        {
          k: "texto",
          text: "JDBC é a parte do Java que conversa com bancos relacionais. JPA e Spring passam por ela, então o que você aprender aqui explica os erros deles. São quatro peças: o `DataSource` entrega conexões, a `Connection` é a conversa com o banco, o `PreparedStatement` é um comando pronto para receber valores e o `ResultSet` percorre as linhas que voltaram.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Uma leitura completa",
          code: `Optional<Integer> quantidade(DataSource banco, long pecaId) throws SQLException {
    String sql = "SELECT quantidade FROM peca WHERE id = ?";
    try (Connection c = banco.getConnection();
         PreparedStatement ps = c.prepareStatement(sql)) {
        ps.setLong(1, pecaId);
        try (ResultSet rs = ps.executeQuery()) {
            return rs.next() ? Optional.of(rs.getInt("quantidade")) : Optional.empty();
        }
    }
}`,
          notes: [
            {
              from: 3,
              to: 4,
              text: "Tudo que abre fica entre os parênteses do `try`. O Java fecha na ordem inversa, inclusive quando há exceção ou `return` no meio.",
            },
            { from: 5, text: "Os parâmetros começam em 1, e não em 0." },
            { from: 7, text: "`next` avança uma linha. A primeira leitura também precisa dele." },
          ],
        },
        {
          k: "texto",
          text: "Quem usa um pool não abre nem fecha conexões de verdade: `getConnection` empresta uma já aberta, e `close` a devolve. Se o seu código esquece o `close` num caminho de erro, ninguém avisa. A conexão fica marcada como em uso para sempre. Depois do décimo erro, as dez vagas acabaram, e a tela para com o banco parado. Foi a sexta-feira da abertura.",
        },
        {
          k: "pense",
          question:
            "Um método pega uma conexão e, com ela aberta, chama outro método, que pega a dele. Com pool de 2, dois pedidos chegam juntos. O que acontece?",
          answer:
            "Cada pedido segura uma conexão e espera a segunda, que está com o outro. Ninguém devolve, e os dois morrem no tempo limite. Testado com o HikariCP, o log mostra `active=2, idle=0` e nenhum vazamento. Uma tarefa usa uma conexão por vez: passe a sua adiante, como parâmetro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "sempre-devolva",
            kind: "codigo",
            runtime: "java",
            level: "aquecimento",
            title: "Devolva, dê certo ou não",
            prompt:
              "Já existe uma miniatura de `Pool` com dois lugares: `pool.pega()` empresta uma `Conexao`, que é `AutoCloseable`, e `conexao.conta(deposito)` lê o total ou lança `IllegalArgumentException` se o depósito não existe.\nCorrija `total(pool, deposito)`:\n- devolve o que `conta` leu;\n- quando `conta` falha, a mesma exceção chega a quem chamou;\n- nos dois casos, a conexão volta ao pool.",
            setup: POOL_DE_DOIS,
            starter: `static int total(Pool pool, String deposito) {
    Conexao c = pool.pega();
    int total = c.conta(deposito);
    c.close();
    return total;
}

public static void main(String[] args) {
    Pool pool = new Pool();
    System.out.println(total(pool, "Norte") + ", em uso: " + pool.emUso());
    try {
        total(pool, "Leste");
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage() + ", em uso: " + pool.emUso());
    }
}
`,
            solution: `static int total(Pool pool, String deposito) {
    try (Conexao c = pool.pega()) {
        return c.conta(deposito);
    }
}

public static void main(String[] args) {
    Pool pool = new Pool();
    System.out.println(total(pool, "Norte") + ", em uso: " + pool.emUso());
    try {
        total(pool, "Leste");
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage() + ", em uso: " + pool.emUso());
    }
}
`,
            tests: [
              {
                name: "lê os dois depósitos",
                expr: '{ Pool p = new Pool(); return total(p, "Norte") + " " + total(p, "Sul"); }',
                expect: "12 5",
              },
              {
                name: "cem leituras seguidas cabem em dois lugares",
                hint: "Se faltou conexão, alguma não voltou.",
                expr: '{ Pool p = new Pool(); int s = 0; for (int i = 0; i < 100; i++) s += total(p, "Sul"); return s + " " + p.emUso(); }',
                expect: "500 0",
              },
              {
                name: "a exceção de `conta` chega a quem chamou",
                hint: "Fechar é uma coisa, engolir o erro é outra. Quem chamou precisa saber.",
                expr: '{ try { return "devolveu " + total(new Pool(), "Leste"); } catch (IllegalArgumentException e) { return e.getMessage(); } }',
                expect: "depósito desconhecido: Leste",
              },
              {
                name: "cinco falhas não esgotam o pool",
                hint: "Quando `conta` lança a exceção, a linha do `close` nunca roda.",
                expr: '{ Pool p = new Pool(); for (int i = 0; i < 5; i++) { try { total(p, "Leste"); } catch (IllegalArgumentException e) { } } return p.emUso() + " " + total(p, "Norte"); }',
                expect: "0 12",
              },
            ],
            hints: [
              "Siga o caminho do erro: qual linha roda depois que `conta` lança a exceção?",
              "Declare a conexão entre os parênteses de um `try`: `try (Conexao c = pool.pega()) { … }`.",
            ],
            explain:
              "O caminho feliz sempre esteve certo, e por isso o defeito passou nos testes. Um teste bom para isso usa um pool pequeno, provoca o erro mais vezes que o número de vagas e confere se ainda dá para pegar uma conexão.",
          },
        },
      ],
    },
    {
      id: "o-valor-nao-vira-comando",
      title: "O valor nunca vira comando",
      covers: ["be-jdbc-e-pool-de-conexoes--parametros-e-injecao"],
      blocks: [
        {
          k: "texto",
          text: "O jeito mais curto de montar uma busca é somar textos. Antes de ver por que não se faz isso, leia o comando que sai quando alguém digita algo que você não esperava.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-comando-que-saiu",
            kind: "prever",
            level: "aquecimento",
            title: "O comando que chega ao banco",
            prompt:
              "A caixa de busca recebeu o texto da primeira linha. Que comando o programa imprime?",
            lang: "java",
            code: `public class Main {
    public static void main(String[] args) {
        String busca = "x' OR '1'='1";
        String sql = "SELECT id FROM peca WHERE nome = '" + busca + "'";
        System.out.println(sql);
    }
}`,
            accept: ["SELECT id FROM peca WHERE nome = 'x' OR '1'='1'"],
            hints: [
              "Copie o começo do comando, cole o texto da busca no lugar da variável e feche com a última aspa.",
              "A aspa que a pessoa digitou depois do `x` fecha o texto que o seu código abriu.",
            ],
            explain:
              "O nome virou só `x`, e o resto passou a ser SQL. Como `'1'='1'` é sempre verdadeiro, a consulta devolve a tabela inteira. Rodado num PostgreSQL com três peças, o comando concatenado trouxe as três, e a versão com parâmetro trouxe zero. Isso é injeção de SQL.",
          },
        },
        {
          k: "texto",
          text: "Com `WHERE nome = ?`, o comando e o valor viajam separados. O banco analisa o comando com um buraco e recebe o texto já como dado, com aspas e tudo. Não é preciso limpar nada. A proteção só some se você concatenar antes de preparar.",
        },
        {
          k: "texto",
          text: 'Dois casos costumam levar gente de volta à concatenação. Para uma lista de códigos, não monte `IN (1, 3, 8)` na mão: no PostgreSQL, `WHERE id = ANY (?)` recebe a lista inteira num parâmetro só, com `ps.setArray(1, c.createArrayOf("bigint", codigos))`. Para busca por pedaço de nome, o `%` vai no valor, e não no comando: `ps.setString(1, busca + "%")`.',
        },
        {
          k: "texto",
          text: "O `?` só substitui valores. Nome de tabela, de coluna e o sentido da ordenação fazem parte do comando. O pior é que `ORDER BY ?` não dá erro: o PostgreSQL ordena por um texto constante, igual em todas as linhas, e a lista sai em qualquer ordem. Quando a tela escolhe a ordenação, use uma lista permitida: o texto de fora escolhe uma opção sua, e só a sua entra no comando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ordenacao-permitida",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "A ordenação que vem da URL",
            prompt:
              "Escreva `ordenacao(pedida)`, que recebe o texto da URL e devolve o trecho do comando:\n- `nome` vira `ORDER BY nome`\n- `estoque` vira `ORDER BY quantidade`\n- `data` vira `ORDER BY atualizada_em`\n- com `-` na frente, como `-estoque`, acrescenta ` DESC` no fim\n- qualquer outra coisa, inclusive `null`, vira `ORDER BY nome`\nOs nomes são exatos, em minúsculas.",
            starter: `import java.util.*;

static String ordenacao(String pedida) {
    return "ORDER BY " + pedida;
}

public static void main(String[] args) {
    System.out.println(ordenacao("-estoque"));
    System.out.println(ordenacao("nome; DROP TABLE peca"));
}
`,
            solution: `import java.util.*;

static final Map<String, String> COLUNAS =
        Map.of("nome", "nome", "estoque", "quantidade", "data", "atualizada_em");

static String ordenacao(String pedida) {
    if (pedida == null) return "ORDER BY nome";
    boolean inverte = pedida.startsWith("-");
    String coluna = COLUNAS.get(inverte ? pedida.substring(1) : pedida);
    if (coluna == null) return "ORDER BY nome";
    return "ORDER BY " + coluna + (inverte ? " DESC" : "");
}

public static void main(String[] args) {
    System.out.println(ordenacao("-estoque"));
    System.out.println(ordenacao("nome; DROP TABLE peca"));
}
`,
            tests: [
              {
                name: "os três nomes viram as colunas certas",
                hint: "`estoque` e `data` são nomes da tela. No banco, as colunas têm outro nome.",
                expr: 'ordenacao("nome") + " | " + ordenacao("estoque") + " | " + ordenacao("data")',
                expect: "ORDER BY nome | ORDER BY quantidade | ORDER BY atualizada_em",
              },
              {
                name: "o sinal de menos inverte",
                expr: 'ordenacao("-nome") + " | " + ordenacao("-estoque") + " | " + ordenacao("-data")',
                expect:
                  "ORDER BY nome DESC | ORDER BY quantidade DESC | ORDER BY atualizada_em DESC",
              },
              {
                name: "comando escondido no texto é descartado",
                hint: "O texto de fora só pode escolher uma opção da lista. Ele nunca é copiado para o comando, nem um pedaço.",
                expr: 'ordenacao("nome; DROP TABLE peca") + " | " + ordenacao("estoque DESC") + " | " + ordenacao("-data, id")',
                expect: "ORDER BY nome | ORDER BY nome | ORDER BY nome",
              },
              {
                name: "nome desconhecido cai no padrão, com ou sem o menos",
                hint: "`-senha` não está na lista, então o resultado é o padrão inteiro, sem ` DESC`.",
                expr: 'ordenacao("senha") + " | " + ordenacao("-senha") + " | " + ordenacao("quantidade") + " | " + ordenacao("ESTOQUE")',
                expect: "ORDER BY nome | ORDER BY nome | ORDER BY nome | ORDER BY nome",
              },
              {
                name: "espaço ou menos fora do lugar também cai no padrão",
                hint: "Só o `-` da frente tem significado. O resto precisa ser igual a um nome da lista.",
                expr: 'ordenacao(" estoque") + " | " + ordenacao("estoque-")',
                expect: "ORDER BY nome | ORDER BY nome",
              },
              {
                name: "vazio, só o menos e `null` caem no padrão",
                expr: 'ordenacao("") + " | " + ordenacao("-") + " | " + ordenacao(null)',
                expect: "ORDER BY nome | ORDER BY nome | ORDER BY nome",
              },
            ],
            hints: [
              "Um `Map` do nome da tela para o nome da coluna é a lista permitida inteira.",
              "Separe as duas perguntas: começa com `-`? E o resto está no mapa?",
              "`COLUNAS.get(…)` devolve `null` para o que não conhece. `Map.of` não aceita procurar `null`, então trate esse caso antes.",
            ],
            explain:
              "Procurar palavras perigosas no texto é uma corrida que você perde. A lista permitida inverte o jogo: o que não foi previsto não entra. De quebra, a tela não fica sabendo como as colunas se chamam no banco.",
          },
        },
      ],
    },
    {
      id: "os-dois-ou-nenhum",
      title: "Os dois ou nenhum",
      covers: ["be-jdbc-e-pool-de-conexoes--transacao-manual"],
      blocks: [
        {
          k: "texto",
          text: "Uma conexão JDBC nasce no modo automático: cada comando é confirmado sozinho, na hora. Transferir peças são dois `UPDATE`. Se a rede cai entre eles, as peças saíram do Norte e não chegaram ao Sul. Para tratar os dois como um só, desligue o modo automático, confirme no fim com `commit` e desfaça com `rollback` se algo falhar.",
        },
        {
          k: "diagrama",
          caption:
            "O caminho da falha: o `rollback` precisa vir antes de religar o modo automático",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "abre", label: "setAutoCommit(false)" },
              { id: "sql", label: "Os dois UPDATE", hint: "confere as linhas mudadas" },
              { id: "commit", label: "commit()", hint: "os dois valem" },
              { id: "rollback", label: "rollback()", hint: "nenhum vale", accent: true },
              { id: "volta", label: "setAutoCommit(antes)", hint: "no finally" },
            ],
            edges: [
              { from: "abre", to: "sql" },
              { from: "sql", to: "commit", label: "deu certo" },
              { from: "sql", to: "rollback", label: "falhou" },
              { from: "commit", to: "volta" },
              { from: "rollback", to: "volta" },
            ],
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Religar também confirma",
          text: "É comum ver `setAutoCommit(true)` no `finally`, para devolver a conexão como veio. A documentação do Java avisa: mudar esse modo no meio de uma transação confirma a transação. Sem um `rollback` antes, o `finally` grava a metade que você queria desfazer.",
        },
        {
          k: "texto",
          text: "Falha também não é só exceção. Um `UPDATE` que não acha a linha termina bem e devolve 0. Se o destino foi digitado errado, a contagem é o único sinal. E mantenha a transação curta: enquanto ela dura, você segura uma conexão do pool e as linhas alteradas no banco. Leia arquivos, valide e chame outros sistemas antes de começar ou depois do `commit`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "transfere-ou-desfaz",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Transfere ou desfaz",
            prompt:
              "Já existe uma miniatura de `Conexao` com `getAutoCommit`, `setAutoCommit`, `commit`, `rollback` e `soma(deposito, quantas)`. Como um `UPDATE`, `soma` devolve quantas linhas mudaram: 0 se o depósito não existe ou se ficaria negativo.\nCorrija `transfere(c, de, para, quantas)`:\n1. As duas somas valem juntas, ou nenhuma vale.\n2. Se qualquer uma mudar 0 linhas, desfaz e lança `IllegalStateException`.\n3. Se vier `SQLException`, desfaz e a mesma exceção segue para quem chamou.\n4. No fim, com ou sem erro, o modo automático volta a ser o que era antes da chamada.",
            setup: CONEXAO_COM_TRANSACAO,
            starter: `static void transfere(Conexao c, String de, String para, int quantas) throws SQLException {
    c.setAutoCommit(false);
    try {
        c.soma(de, -quantas);
        c.soma(para, quantas);
        c.commit();
    } finally {
        c.setAutoCommit(true);
    }
}

public static void main(String[] args) throws SQLException {
    Conexao boa = new Conexao(10, 0, 0);
    transfere(boa, "Norte", "Sul", 3);
    System.out.println(boa.visto());

    Conexao ruim = new Conexao(10, 0, 2); // a rede cai no segundo comando
    try {
        transfere(ruim, "Norte", "Sul", 3);
    } catch (SQLException e) {
        System.out.println(e.getMessage() + ": " + ruim.visto());
    }
}
`,
            solution: `static void transfere(Conexao c, String de, String para, int quantas) throws SQLException {
    boolean antes = c.getAutoCommit();
    c.setAutoCommit(false);
    try {
        if (c.soma(de, -quantas) != 1) {
            throw new IllegalStateException("sem saldo ou sem depósito: " + de);
        }
        if (c.soma(para, quantas) != 1) {
            throw new IllegalStateException("depósito desconhecido: " + para);
        }
        c.commit();
    } catch (SQLException | RuntimeException e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(antes);
    }
}

public static void main(String[] args) throws SQLException {
    Conexao boa = new Conexao(10, 0, 0);
    transfere(boa, "Norte", "Sul", 3);
    System.out.println(boa.visto());

    Conexao ruim = new Conexao(10, 0, 2); // a rede cai no segundo comando
    try {
        transfere(ruim, "Norte", "Sul", 3);
    } catch (SQLException e) {
        System.out.println(e.getMessage() + ": " + ruim.visto());
    }
}
`,
            tests: [
              {
                name: "move as peças e confirma",
                expr: TESTA(10, 0, 0, "Sul", 3),
                expect: "ok {Norte=7, Sul=3} automático=true",
              },
              {
                name: "pode levar tudo o que há",
                expr: TESTA(10, 1, 0, "Sul", 10),
                expect: "ok {Norte=0, Sul=11} automático=true",
              },
              {
                name: "a rede cai no segundo comando: nada mudou, e o erro é o mesmo",
                hint: "Religar o modo automático confirma o que estava pendente. O `rollback` precisa vir antes.",
                expr: TESTA(10, 0, 2, "Sul", 3),
                expect: "SQLException: a rede caiu {Norte=10, Sul=0} automático=true",
              },
              {
                name: "a rede cai no primeiro comando",
                expr: TESTA(10, 0, 1, "Sul", 3),
                expect: "SQLException: a rede caiu {Norte=10, Sul=0} automático=true",
              },
              {
                name: "destino que não existe: recusa e devolve as peças ao Norte",
                hint: "`soma` não lança exceção nesse caso, devolve 0. E a sua `IllegalStateException` também precisa passar pelo `rollback`.",
                expr: TESTA(10, 0, 0, "Leste", 3),
                expect: "recusou {Norte=10, Sul=0} automático=true",
              },
              {
                name: "sem peças suficientes: recusa e o Sul não ganha nada",
                hint: "Confira também o retorno da primeira soma.",
                expr: TESTA(2, 0, 0, "Sul", 3),
                expect: "recusou {Norte=2, Sul=0} automático=true",
              },
              {
                name: "se o modo automático já estava desligado, continua desligado",
                hint: "Guarde `getAutoCommit()` antes de mexer e restaure esse valor.",
                expr: '{ Conexao c = new Conexao(10, 0, 0); c.setAutoCommit(false); try { transfere(c, "Norte", "Sul", 3); } catch (SQLException e) { return "falhou"; } return c.visto() + " " + c.getAutoCommit(); }',
                expect: "{Norte=7, Sul=3} false",
              },
              {
                name: "o modo antigo volta também depois de uma recusa",
                expr: '{ Conexao c = new Conexao(1, 0, 0); c.setAutoCommit(false); try { transfere(c, "Norte", "Sul", 3); } catch (IllegalStateException e) { } catch (SQLException e) { return "falhou"; } return c.visto() + " " + c.getAutoCommit(); }',
                expect: "{Norte=1, Sul=0} false",
              },
            ],
            hints: [
              "Compare o retorno de cada `soma` com 1 e lance a exceção ali mesmo, dentro do `try`.",
              "Falta um `catch` que chame `rollback` e relance. Ele precisa pegar os dois tipos de exceção.",
              "`catch (SQLException | RuntimeException e) { c.rollback(); throw e; }`, e no `finally` o valor que você guardou de `getAutoCommit()`.",
            ],
            explain:
              "Este é o esqueleto que o `@Transactional` do Spring escreve por você. Numa conexão real, `rollback` também pode falhar. Nesse caso, guarde o segundo erro com `e.addSuppressed(outro)`, para o motivo original não sumir. O HikariCP ainda reverte o que ficou pendente quando a conexão volta ao pool, mas isso é rede de segurança dele, e o JDBC não garante.",
          },
        },
      ],
    },
    {
      id: "muitas-linhas-de-uma-vez",
      title: "Muitas linhas de uma vez",
      covers: ["be-jdbc-e-pool-de-conexoes--lotes-e-leitura-em-fluxo"],
      blocks: [
        {
          k: "texto",
          text: "Gravar 20 mil linhas uma a uma são 20 mil idas ao banco e, no modo automático, 20 mil confirmações em disco. `addBatch` acumula os comandos, e `executeBatch` manda todos juntos. A diferença não é sutil:",
        },
        {
          k: "tabela",
          caption: "20 mil inserções num PostgreSQL 17 em contêiner local",
          head: ["Como", "Tempo"],
          rows: [
            ["Uma a uma, modo automático", "39,7 s"],
            ["Uma a uma, numa transação só", "1,3 s"],
            ["Lotes de 1.000, modo automático", "0,40 s"],
            ["Lotes de 1.000, numa transação só", "0,21 s"],
          ],
        },
        {
          k: "texto",
          text: 'Execute o lote a cada mil linhas ou perto disso: acumular 200 mil de uma vez só muda o problema para a memória. Se você precisa do `id` que o banco gerou, prepare com `prepareStatement(sql, new String[] {"id"})` e leia `getGeneratedKeys()`. E conte com a linha ruim: no PostgreSQL, uma chave repetida interrompe o lote com `BatchUpdateException`, e a mensagem diz a posição dela, contada do zero, como em `Batch entry 2`. No modo automático, parte do lote pode já estar gravada. Só dentro de uma transação, com `rollback`, nada fica.',
        },
        {
          k: "texto",
          text: "Na leitura, o risco é o contrário. O driver do PostgreSQL, por padrão, traz todas as linhas antes de entregar a primeira. `setFetchSize(500)` pede de 500 em 500, desde que o modo automático esteja desligado e o comando seja um só. Se faltar uma condição, o driver ignora o pedido sem avisar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-tamanho-que-ninguem-obedeceu",
            kind: "quiz",
            level: "pratica",
            title: "O tamanho que ninguém obedeceu",
            prompt:
              "Um relatório lê dois milhões de leituras e grava cada uma num arquivo, sem guardar nada em lista. A conexão acabou de sair do pool, e o código chama `ps.setFetchSize(500)` antes de `executeQuery()`. Em produção, a memória estoura antes da primeira linha. Qual é a causa?",
            options: [
              {
                text: "A conexão está no modo automático, e nele o driver busca tudo de uma vez.",
                correct: true,
                feedback:
                  "Num teste com dois milhões de linhas, a primeira demorou 922 ms e ocupou 213 MB. Com `setAutoCommit(false)`, 16 ms e quase nada.",
              },
              {
                text: "O valor 500 é alto demais para dois milhões de linhas, e o certo seria 50 ou menos.",
                correct: false,
                feedback:
                  "Quinhentas linhas são poucos kilobytes. O tamanho está bom, o que falta é ele valer.",
              },
              {
                text: "Falta fechar o `ResultSet` a cada 500 linhas, para o driver liberar as já lidas.",
                correct: false,
                feedback:
                  "Fechar encerra a leitura. Em fluxo, o próprio driver descarta o grupo anterior quando busca o seguinte.",
              },
              {
                text: "O `setFetchSize` precisa ser chamado no `ResultSet`, depois do `executeQuery()`.",
                correct: false,
                feedback:
                  "Depois do `executeQuery` tudo já chegou. O lugar está certo, falta a outra condição.",
              },
            ],
            hints: [
              "A memória acabou antes da primeira linha. O que o driver fez enquanto isso?",
              "Que modo uma conexão recém-saída do pool costuma ter?",
            ],
            explain:
              "O banco só mantém a leitura aberta, o cursor, durante uma transação. No modo automático ela acaba junto com o comando, e o driver não tem de onde continuar. Por isso ele traz tudo.",
          },
        },
      ],
    },
    {
      id: "dez-vagas",
      title: "Dez vagas para quarenta",
      covers: [
        "be-jdbc-e-pool-de-conexoes--pool-hikaricp",
        "be-jdbc-e-pool-de-conexoes--dimensionamento",
      ],
      blocks: [
        {
          k: "texto",
          text: "Abrir uma conexão custa rede, autenticação e um processo novo no servidor do PostgreSQL. No mesmo teste local, abrir e fazer um `SELECT 1` levou 8 ms, e o mesmo `SELECT` com a conexão do pool, 0,2 ms. O HikariCP, que o Spring Boot usa por padrão, guarda as abertas e as empresta. Quatro ajustes explicam quase todo problema:",
        },
        {
          k: "tabela",
          caption: "HikariCP: o ajuste, o padrão e o que ele decide",
          head: ["Ajuste", "Padrão", "Decide"],
          rows: [
            ["`maximumPoolSize`", "10", "Quantas conexões existem no máximo"],
            ["`connectionTimeout`", "30 s", "Quanto quem pede espera antes do erro da abertura"],
            [
              "`maxLifetime`",
              "30 min",
              "Quando aposentar uma conexão. Deixe alguns segundos menor que o limite do banco ou da rede",
            ],
            [
              "`leakDetectionThreshold`",
              "desligado",
              "Depois de quanto tempo em uso avisar no log, com a linha que pegou a conexão",
            ],
          ],
        },
        {
          k: "texto",
          text: "Por que não 200 de uma vez? O banco executa ao mesmo tempo mais ou menos o que os núcleos dele aguentam. O resto disputa processador, disco e trava. A equipe do HikariCP sugere começar por `núcleos do banco × 2 + discos` e medir: um pool pequeno, com gente esperando na porta, costuma entregar mais que um enorme.",
        },
        {
          k: "texto",
          text: "Dá para estimar quanto você precisa antes de medir. Multiplique os pedidos por segundo pelo tempo que cada um segura a conexão: 200 por segundo, com 20 ms cada, ocupam em média 4 conexões. Se a transação passa a esperar 500 ms por outro sistema, os mesmos 200 pedidos querem 100. Encurtar o tempo de uso quase sempre rende mais que aumentar o pool. Em produção, acompanhe três números: ativas, ociosas e pedidos em espera. Espera que nunca volta a zero é o aviso que chega antes do erro.",
        },
        {
          k: "texto",
          text: "Virtual threads não mudam essa conta. Com elas, dez mil pedidos podem esperar sem custo de thread, mas continuam passando pelas mesmas dez conexões. O pool é o limite que protege o banco.",
        },
        {
          k: "texto",
          text: "Existe também um teto duro. O PostgreSQL aceita 100 conexões por padrão e guarda 3 para o administrador. Cada instância da aplicação tem o próprio pool, e numa publicação gradual a versão velha e a nova ficam no ar juntas. Passou do limite, a aplicação recebe `FATAL: remaining connection slots are reserved for roles with the SUPERUSER attribute`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quanto-cabe-em-cada-uma",
            kind: "numero",
            level: "pratica",
            title: "Quanto cabe em cada instância",
            prompt:
              "O banco aceita 100 conexões e reserva 3 para o administrador. Do que sobra:\n- 4 ficam livres para quem precisa entrar com o `psql`;\n- um processo de relatórios usa um pool de 5;\n- a aplicação roda em 6 instâncias, e na publicação sobem até 2 a mais, com o mesmo pool.\nQual é o maior `maximumPoolSize` da aplicação que nunca passa do limite?",
            answer: 11,
            tolerance: 0,
            unit: "conexões",
            hints: [
              "Desconte primeiro o que não é da aplicação.",
              "Divida pelo pior momento, e não pelo dia comum: quantas instâncias existem durante a publicação?",
            ],
            explain:
              "São 100 menos 3, 4 e 5, que dá 88, divididos por 8 instâncias. Esse é o teto, não a recomendação. Se o banco tem 8 núcleos, 88 consultas ativas já seriam demais. Quando a conta não fecha, entra um intermediário como o PgBouncer, que divide poucas conexões entre muitas instâncias.",
          },
        },
        {
          k: "texto",
          text: "De volta à sexta-feira. `active=10, idle=0` só diz que as dez estão emprestadas, não por quê. Olhe o outro lado, em `pg_stat_activity`, e veja o que as dez sessões estão fazendo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-que-esgotou",
            kind: "associar",
            level: "pratica",
            title: "Por que o pool esgotou?",
            prompt:
              "A aplicação dá erro ao pedir conexão nos quatro casos. Ligue o que você vê à causa.",
            pairs: [
              {
                left: "Dez sessões `idle`, e o último comando de cada uma foi há vinte minutos",
                right: "Alguém pega a conexão e não devolve quando dá erro",
              },
              {
                left: "Dez sessões `active`, todas no mesmo `SELECT` há oito segundos",
                right: "Consulta lenta: olhe o plano e o índice",
              },
              {
                left: "Dez sessões `idle in transaction`, e o serviço de frete está fora do ar",
                right: "O código chama outro sistema entre o primeiro `UPDATE` e o `commit`",
              },
              {
                left: "Nenhum pool está cheio, e o banco recusa a entrada de novas sessões",
                right: "A soma das instâncias passou do limite do servidor",
              },
            ],
            hints: [
              "`idle` e `idle in transaction` são diferentes: na segunda há um trabalho aberto, esperando algo de fora do banco.",
              "Em qual dos casos o problema nem é o tamanho de um pool, mas a quantidade deles?",
            ],
            explain:
              "Nos três primeiros, um pool de 200 só adia a falha, e no segundo piora. No vazamento, ligue `leakDetectionThreshold` com 10 segundos: o log mostra `Apparent connection leak detected` e a linha do `getConnection` que ninguém fechou.",
          },
        },
      ],
    },
    {
      id: "menos-cerimonia",
      title: "O mesmo SQL, sem a cerimônia",
      covers: ["be-jdbc-e-pool-de-conexoes--jdbcclient"],
      blocks: [
        {
          k: "texto",
          text: "Agora que você sabe o que precisa acontecer, pode deixar alguém fazer. O `JdbcClient`, do Spring, pega a conexão, prepara, preenche, lê e devolve. O SQL continua à vista, os parâmetros ganham nome e cada linha vira um `record`, casando a coluna com o componente. `quantidade_minima` encontra `quantidadeMinima`.",
        },
        {
          k: "texto",
          text: "Os erros também mudam de forma. No lugar da `SQLException`, que todo mundo é obrigado a tratar e que só se distingue por um código, chegam exceções não verificadas com nome próprio: `DuplicateKeyException` quando a chave se repete, `EmptyResultDataAccessException` quando `single()` não acha linha. Você captura a que sabe resolver e deixa as outras subirem.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Uma leitura e uma gravação com `JdbcClient`",
          code: `record Deposito(long id, String nome, int vagas) { }

Optional<Deposito> peloNome(String nome) {
    return db.sql("SELECT id, nome, vagas FROM deposito WHERE nome = :nome")
            .param("nome", nome)
            .query(Deposito.class)
            .optional();
}

int renomeia(long id, String novo) {
    return db.sql("UPDATE deposito SET nome = :novo WHERE id = :id")
            .param("novo", novo).param("id", id)
            .update();
}`,
          notes: [
            {
              from: 6,
              to: 7,
              text: "`query` diz em que classe cada linha se transforma. O final diz quantas você espera: `list()` para várias, `single()` para exatamente uma, `optional()` para uma ou nenhuma. Existe também `stream()`, que você precisa fechar.",
            },
            { from: 13, text: "`update()` executa e devolve quantas linhas mudaram." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-leitura-em-uma-frase",
            kind: "lacunas",
            level: "pratica",
            title: "A leitura em uma frase",
            prompt:
              "Complete os dois métodos. O `db` é um `JdbcClient` e o registro é `record Peca(long id, String nome, int quantidade)`. O primeiro devolve um `Optional`, porque a peça pode não existir. O segundo só baixa se houver peças suficientes e devolve quantas linhas mudaram.",
            lang: "java",
            template: `Optional<Peca> busca(long id) {
    return db.sql("SELECT id, nome, quantidade FROM peca WHERE id = {{1}}")
            .param("id", id)
            .query({{2}})
            .{{3}};
}

int baixa(long id, int quantas) {
    return db.sql("UPDATE peca SET quantidade = quantidade - :quantas "
                    + "WHERE id = :id AND quantidade >= :quantas")
            .param("id", id)
            .param({{4}}, quantas)
            .{{5}};
}`,
            blanks: [
              { accept: [":id"] },
              { accept: ["Peca.class"] },
              { accept: ["optional()", "list().stream().findFirst()"] },
              { accept: ['"quantas"'] },
              { accept: ["update()"] },
            ],
            hints: [
              "No SQL, o parâmetro com nome começa com dois-pontos. No `param`, o nome vai entre aspas e sem eles.",
              "`query` recebe a classe do registro. O final da frase diz quantas linhas você espera: `list()`, `single()` ou `optional()`.",
              "Comando que altera termina com `update()`, e ele devolve a contagem.",
            ],
            explain:
              "`single()` lança exceção quando não acha nada, e por isso `optional()` combina com busca por `id`. Repare no `UPDATE`: a conferência foi para dentro do comando, e o retorno 0 avisa que faltou peça. Para duas gravações juntas, você ainda precisa de uma transação, que no Spring é o `@Transactional` da próxima fase.",
          },
        },
        {
          k: "texto",
          text: 'Quando voltar para cá? Relatório, carga em lote e consulta que usa recursos do banco ficam mais claros com SQL à mão. Na sua máquina, repita a tabela de tempos com HikariCP e um PostgreSQL em contêiner. Leia a senha de uma variável de ambiente, com `System.getenv("DB_SENHA")`, e nunca a escreva no código.',
        },
      ],
    },
  ],
  challenge: {
    id: "revise-o-repositorio",
    kind: "achar-linha",
    level: "desafio",
    title: "Revise o repositório",
    prompt:
      "Esta classe está em produção com HikariCP (o construtor foi omitido). O método `soma` faz um `UPDATE` com parâmetros e lança exceção se nenhuma linha mudou. Quatro queixas chegaram, cada uma causada por uma linha. Marque as quatro:\n1. Um texto na URL consegue alterar o comando enviado ao banco.\n2. Se o serviço de frete fica lento, o pool esgota com o banco parado.\n3. Se a segunda soma falha, as peças saem de um depósito e não chegam ao outro.\n4. Cada carga deixa o pool com uma conexão a menos.",
    lang: "java",
    code: `class EstoqueRepositorio {
    private final DataSource banco;
    private final Frete frete;

    List<Peca> lista(String ordem) throws SQLException {
        String sql = "SELECT id, nome FROM peca WHERE ativa = ? ORDER BY " + ordem;
        try (var c = banco.getConnection(); var ps = c.prepareStatement(sql)) {
            ps.setBoolean(1, true);
            try (var rs = ps.executeQuery()) {
                return leTodas(rs);
            }
        }
    }

    void transfere(long peca, String de, String para, int quantas) throws SQLException {
        try (var c = banco.getConnection()) {
            c.setAutoCommit(false);
            try {
                soma(c, peca, de, -quantas);
                frete.agenda(de, para); // HTTP, pode levar 5 s
                soma(c, peca, para, quantas);
                c.commit();
            } finally {
                c.setAutoCommit(true);
            }
        }
    }

    void carrega(List<Peca> pecas) throws SQLException {
        var c = banco.getConnection();
        try (var ps = c.prepareStatement("INSERT INTO peca (nome) VALUES (?)")) {
            int n = 0;
            for (Peca p : pecas) {
                ps.setString(1, p.nome());
                ps.addBatch();
                if (++n % 1000 == 0) ps.executeBatch();
            }
            ps.executeBatch();
        }
    }
}`,
    lines: [6, 20, 24, 30],
    hints: [
      "Uma queixa por método, menos em `transfere`, que tem duas.",
      "Procure o que é aberto fora dos parênteses de um `try`, e o que é somado a um texto de SQL.",
      "Na queixa 3, siga o caminho do erro: não há `rollback`. Que linha acaba confirmando a metade?",
    ],
    explain:
      "A ordenação pede a lista permitida. O frete sai da transação: agende depois do `commit`, com a conexão já devolvida. No `transfere`, um `catch` com `rollback` antes de religar o modo automático. Em `carrega`, a conexão entra no `try`. Nenhum dos quatro defeitos aparece num teste do caminho feliz, e todos aparecem com um pool de tamanho 2 e uma falha provocada. Peça os dois na próxima revisão.",
  },
  recap: [
    "Tudo que abre vai entre os parênteses do `try`. Conexão que não volta no caminho do erro esgota o pool em silêncio.",
    "Valor vai em `?`. Nome de coluna e sentido da ordem saem de uma lista permitida sua.",
    "Transação: desligar o modo automático, conferir as linhas mudadas, `commit`, e `rollback` antes de religar.",
    "Lotes de cerca de mil linhas numa transação só. Para ler em fluxo no PostgreSQL, `setFetchSize` com o modo automático desligado.",
    "Pool esgotado é sintoma. Veja o que as sessões fazem no banco antes de mexer no tamanho, e some todas as instâncias.",
  ],
};
