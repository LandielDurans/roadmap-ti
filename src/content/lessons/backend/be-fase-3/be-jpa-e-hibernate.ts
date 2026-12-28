import type { Lesson } from "@/domain/lesson";

const MINI_BANCO = `import java.util.*;

/** Uma linha da tabela receita, como o banco a guarda. */
record Linha(long id, String titulo, int porcoes) { }

/** Banco de mentira: guarda as linhas e anota cada comando que recebe. */
class Banco {
    private final Map<Long, Linha> tabela = new TreeMap<>();
    final List<String> comandos = new ArrayList<>();

    Banco() {
        tabela.put(1L, new Linha(1, "Bolo", 8));
        tabela.put(2L, new Linha(2, "Sopa", 4));
        tabela.put(3L, new Linha(3, "Torta", 6));
    }

    Linha seleciona(long id) {
        comandos.add("select " + id);
        return tabela.get(id);
    }

    void atualiza(Linha linha) {
        comandos.add("update " + linha.id());
        tabela.put(linha.id(), linha);
    }
}

class Receita {
    final long id;
    String titulo;
    int porcoes;

    Receita(Linha linha) {
        id = linha.id();
        titulo = linha.titulo();
        porcoes = linha.porcoes();
    }

    /** O estado de agora, pronto para comparar ou gravar. */
    Linha foto() { return new Linha(id, titulo, porcoes); }
}
`;

const LISTAGEM = `import java.util.*;

record Cabecalho(long id, String titulo, String autor) { }
record Item(long receitaId, String ingrediente) { }
record Cartao(String titulo, String autor, List<String> ingredientes) { }

/** Cada método público é uma consulta. A lista de ids vira um IN (...), que não aceita lista vazia. */
class Consultas {
    private final List<Cabecalho> receitas = new ArrayList<>();
    private final List<Item> itens = new ArrayList<>();
    private int feitas = 0;

    Consultas com(long id, String titulo, String autor, String... ingredientes) {
        receitas.add(new Cabecalho(id, titulo, autor));
        for (String i : ingredientes) itens.add(new Item(id, i));
        return this;
    }

    int feitas() { return feitas; }

    /** Os ids de uma página, na ordem do título. A primeira página é a 0. */
    List<Long> ids(int pagina, int tamanho) {
        feitas++;
        return receitas.stream()
                .sorted(Comparator.comparing(Cabecalho::titulo))
                .skip((long) pagina * tamanho).limit(tamanho)
                .map(Cabecalho::id).toList();
    }

    /** Título e autor das receitas pedidas, na ordem que o banco quiser. */
    List<Cabecalho> cabecalhos(List<Long> ids) {
        confere(ids);
        return receitas.stream().filter(r -> ids.contains(r.id())).toList();
    }

    /** Os ingredientes de todas as receitas pedidas, misturados. */
    List<Item> itens(List<Long> ids) {
        confere(ids);
        return itens.stream().filter(i -> ids.contains(i.receitaId())).toList();
    }

    private void confere(List<Long> ids) {
        feitas++;
        if (ids.isEmpty()) throw new IllegalArgumentException("IN () não é SQL válido");
    }
}
`;

const CADERNO =
  'new Consultas().com(1, "Torta", "Rui", "farinha", "ovo").com(2, "Bolo", "Ana", "ovo", "leite").com(3, "Sopa", "Rui").com(4, "Arroz", "Bia", "alho")';

const RECEITAS_SEM_BANCO = `/** O que as duas classes dividem: o id chega depois, quando o banco responde. */
class Base {
    protected Long id;
    Long getId() { return id; }
    void banco(long novo) { id = novo; }
}
`;

/** Imita o procurador do Hibernate: subclasse com o campo vazio, que só responde pelo getter. */
const PROXY =
  "class Procurador extends Receita { final long real; Procurador(long r) { super(null); real = r; } @Override Long getId() { return real; } }";

export const lesson: Lesson = {
  topicId: "be-jpa-e-hibernate",
  opening:
    "A página inicial mostra vinte receitas. No log do banco, uma única visita gera dezenas de consultas, e ninguém do time escreveu nenhuma. No dia seguinte aparece outro mistério: um método que só calculava as porções para um jantar de doze pessoas alterou a receita original, sem uma única chamada a `save`. Quem está escrevendo esse SQL?",
  goal: "No fim você prevê quando o Hibernate consulta e quando grava, mapeia uma ligação de dois lados, acaba com o N+1 numa lista paginada, escreve `equals` e `hashCode` que sobrevivem ao banco e revisa uma entidade antes que ela dê problema.",
  chapters: [
    {
      id: "quem-escreveu-o-update",
      title: "Quem escreveu este `UPDATE`?",
      covers: [
        "be-jpa-e-hibernate--jpa-e-hibernate",
        "be-jpa-e-hibernate--contexto-de-persistencia",
      ],
      blocks: [
        {
          k: "texto",
          text: "JPA, hoje Jakarta Persistence, é uma especificação: diz quais anotações existem e como elas se comportam. O Hibernate é quem faz o trabalho, e é a implementação que o Spring Boot traz. Você mapeia uma classe com `@Entity`, e ele gera o SQL. O pacote atual é `jakarta.persistence`. Código com `javax.persistence` é da época anterior ao Jakarta EE 9, e os dois não se misturam.",
        },
        {
          k: "texto",
          text: "A peça que explica quase tudo é o contexto de persistência. É um mapa que vive durante a transação e guarda cada entidade que passou por ele, por classe e `id`. Buscou a receita 1 duas vezes? A segunda vem do mapa, sem SQL, e é o mesmo objeto. E, ao guardar, o Hibernate também anota uma foto do estado original. No fim, compara cada entidade com a foto e grava o que mudou.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O jantar para doze",
          code: `@Transactional
public String ingredientesPara(long receitaId, int pessoas) {
    Receita receita = em.find(Receita.class, receitaId);
    receita.setPorcoes(pessoas);
    return calculadora.lista(receita);
}`,
          notes: [
            { from: 3, text: "A receita entra no contexto. A partir daqui ela é gerenciada." },
            {
              from: 4,
              text: "Parece uma variável local, e é uma alteração. O `UPDATE` sai no fim do método, sem ninguém pedir.",
            },
          ],
        },
        {
          k: "tabela",
          caption: "Os quatro estados de uma entidade",
          head: ["Estado", "Como chega lá", "Alterar o objeto grava?"],
          rows: [
            ["Nova", "`new Receita()`", "Não: o Hibernate nem sabe que ela existe"],
            ["Gerenciada", "`find`, consulta ou `persist`", "Sim, no próximo `flush`"],
            ["Desanexada", "O contexto fechou", "Não. `merge` devolve uma cópia gerenciada"],
            ["Removida", "`remove`", "Vira `DELETE` no `flush`"],
          ],
        },
        {
          k: "texto",
          text: "`merge` engana pelo nome. Ele não adota o objeto que você passou: copia os valores para uma entidade gerenciada e devolve essa. Mudanças feitas depois no objeto antigo se perdem. Use o retorno, ou, mais simples, busque a entidade na transação e altere os campos que mudaram.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-contexto-em-miniatura",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Um contexto em miniatura",
            prompt:
              "Construa a ideia para nunca mais esquecê-la. Já existem `Banco`, com `seleciona(id)` e `atualiza(linha)`, e `Receita`, em que `foto()` devolve o estado atual como um `record Linha`. Complete a classe `Contexto`:\n- `busca(id)`: o mesmo `id` devolve sempre o mesmo objeto, com um `select` só.\n- `flush()`: um `update` para cada receita que está diferente do que o banco tem, e nenhum para as outras.\n- Um segundo `flush()` sem mudança nova não envia nada.\nOs testes só buscam receitas que existem.",
            setup: MINI_BANCO,
            starter: `class Contexto {
    private final Banco banco;

    Contexto(Banco banco) { this.banco = banco; }

    Receita busca(long id) {
        return new Receita(banco.seleciona(id));
    }

    void flush() {
        // compare cada receita gerenciada com a foto que você guardou
    }
}

public class Main {
    public static void main(String[] args) {
        Banco banco = new Banco();
        Contexto contexto = new Contexto(banco);
        Receita bolo = contexto.busca(1);
        contexto.busca(2);
        bolo.porcoes = 12;
        contexto.flush();
        System.out.println(banco.comandos);
    }
}
`,
            solution: `class Contexto {
    private final Banco banco;
    private final Map<Long, Receita> gerenciadas = new LinkedHashMap<>();
    private final Map<Long, Linha> fotos = new HashMap<>();

    Contexto(Banco banco) { this.banco = banco; }

    Receita busca(long id) {
        Receita receita = gerenciadas.get(id);
        if (receita == null) {
            receita = new Receita(banco.seleciona(id));
            gerenciadas.put(id, receita);
            fotos.put(id, receita.foto());
        }
        return receita;
    }

    void flush() {
        for (Receita receita : gerenciadas.values()) {
            Linha agora = receita.foto();
            if (!agora.equals(fotos.get(receita.id))) {
                banco.atualiza(agora);
                fotos.put(receita.id, agora);
            }
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Banco banco = new Banco();
        Contexto contexto = new Contexto(banco);
        Receita bolo = contexto.busca(1);
        contexto.busca(2);
        bolo.porcoes = 12;
        contexto.flush();
        System.out.println(banco.comandos);
    }
}
`,
            tests: [
              {
                name: "buscar duas vezes dá o mesmo objeto e um `select`",
                hint: "Antes de ir ao banco, veja se a receita já está no mapa.",
                expr: '{ Banco b = new Banco(); Contexto c = new Contexto(b); Receita x = c.busca(1); Receita y = c.busca(1); return (x == y) + " " + b.comandos; }',
                expect: "true [select 1]",
              },
              {
                name: "ids diferentes dão receitas diferentes",
                expr: '{ Banco b = new Banco(); Contexto c = new Contexto(b); return c.busca(1).titulo + " " + c.busca(2).titulo + " " + b.comandos; }',
                expect: "Bolo Sopa [select 1, select 2]",
              },
              {
                name: "só a que mudou é gravada",
                hint: "Compare o estado de agora com a foto tirada na busca.",
                expr: "{ Banco b = new Banco(); Contexto c = new Contexto(b); c.busca(1); Receita s = c.busca(2); s.porcoes = 12; c.flush(); return b.comandos; }",
                expect: "[select 1, select 2, update 2]",
              },
              {
                name: "duas que mudaram são duas gravações",
                hint: "O `flush` percorre todas as receitas, e não para na primeira diferença.",
                expr: "{ Banco b = new Banco(); Contexto c = new Contexto(b); c.busca(1).porcoes = 12; c.busca(2).porcoes = 6; c.flush(); return b.comandos.stream().sorted().toList(); }",
                expect: "[select 1, select 2, update 1, update 2]",
              },
              {
                name: "mudar o título também conta",
                expr: '{ Banco b = new Banco(); Contexto c = new Contexto(b); c.busca(3).titulo = "Torta fria"; c.flush(); return new Contexto(b).busca(3).titulo + " " + b.comandos; }',
                expect: "Torta fria [select 3, update 3, select 3]",
              },
              {
                name: "mudar e voltar atrás não grava nada",
                hint: "O que importa é a diferença para a foto, e não quantas vezes alguém mexeu.",
                expr: "{ Banco b = new Banco(); Contexto c = new Contexto(b); Receita r = c.busca(1); r.porcoes = 12; r.porcoes = 8; c.flush(); return b.comandos; }",
                expect: "[select 1]",
              },
              {
                name: "o segundo `flush` não repete o `update`",
                hint: "Depois de gravar, a foto antiga ficou velha. Tire outra.",
                expr: "{ Banco b = new Banco(); Contexto c = new Contexto(b); c.busca(1).porcoes = 12; c.flush(); c.flush(); return b.comandos; }",
                expect: "[select 1, update 1]",
              },
              {
                name: "uma mudança depois do `flush` sai no próximo, mesmo voltando ao valor antigo",
                hint: "A comparação é com o que o banco tem agora, e não com o primeiro valor lido.",
                expr: "{ Banco b = new Banco(); Contexto c = new Contexto(b); Receita r = c.busca(1); r.porcoes = 12; c.flush(); r.porcoes = 8; c.flush(); return b.comandos; }",
                expect: "[select 1, update 1, update 1]",
              },
            ],
            hints: [
              "Dois mapas por `id` resolvem: um com as receitas, outro com as fotos.",
              "No `flush`, percorra as receitas e compare `receita.foto()` com a foto guardada. `record` já compara campo a campo com `equals`.",
              "Depois de `banco.atualiza(agora)`, guarde `agora` como a nova foto.",
            ],
            explain:
              "Isto é o coração do Hibernate, sem as anotações. Ele explica o `UPDATE` do jantar, explica por que `find` repetido é barato e avisa de um custo: num processo que carrega 50 mil entidades, são 50 mil fotos na memória e 50 mil comparações a cada `flush`. Para isso, use SQL direto ou limpe o contexto com `em.clear()` a cada lote.",
          },
        },
      ],
    },
    {
      id: "quando-o-sql-sai",
      title: "Quando o SQL sai",
      covers: ["be-jpa-e-hibernate--flush-e-transacao"],
      blocks: [
        {
          k: "texto",
          text: "O `flush` é o momento em que as mudanças viram SQL. Ele acontece antes do `commit` e também antes de uma consulta JPQL que possa depender do que está pendente. JPQL é a linguagem de consulta do JPA: parece SQL, mas fala de classes e campos. Por isso o log fora de ordem confunde: o `persist` está na linha 10, e o `INSERT` só sai na linha 30.",
        },
        {
          k: "texto",
          text: "Há uma exceção. Com `GenerationType.IDENTITY`, quem numera é a própria tabela, e o Hibernate só descobre o `id` inserindo. Então o `INSERT` sai na hora do `persist`. Com `SEQUENCE`, ele pede os números antes e deixa a gravação para o `flush`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "siga-o-log",
            kind: "ordenar",
            level: "pratica",
            title: "Siga o log",
            prompt:
              "`Receita` usa `IDENTITY`, e `Item` usa `SEQUENCE`. O método, dentro de uma transação, faz nesta ordem:\n1. `em.persist(receita)`\n2. `em.persist(item)`, na hora em que o bloco de números acabou\n3. uma consulta JPQL que conta os itens\n4. `receita.setPorcoes(8)`\nPonha em ordem o que chega ao banco.",
            code: true,
            items: [
              "insert into Receita (…) values (…)",
              "select nextval('Item_SEQ')",
              "insert into Item (…) values (…)",
              "select count(…) from Item",
              "update Receita set porcoes=? …",
              "commit",
            ],
            hints: [
              "A receita não tem como esperar: sem inserir, ela não tem `id`.",
              "A contagem precisa enxergar o item novo. O que o Hibernate faz antes de consultar?",
            ],
            explain:
              "A ordem veio de uma execução com Hibernate 7.4 e PostgreSQL. O item esperou até a consulta obrigar o `flush`. A mudança das porções esperou o `commit`. Se a transação falha no fim, tudo é desfeito, inclusive o `INSERT` que saiu cedo.",
          },
        },
        {
          k: "pense",
          question:
            "Um método `@Transactional` muda o título da receita, depois percebe que o título é inválido e devolve `false`, sem lançar exceção. O título novo vai para o banco?",
          answer:
            "Vai. A entidade está gerenciada, e o método terminou bem: o `commit` acontece, e o `flush` leva a mudança junto. Valide antes de tocar na entidade, ou lance uma exceção não verificada, que faz o Spring reverter.",
        },
        {
          k: "texto",
          text: "Em método que só lê, escreva `@Transactional(readOnly = true)`. Com o Hibernate, o Spring desliga o `flush` automático, e a comparação com as fotos nem acontece. O cálculo do jantar, marcado assim, não teria alterado nada. É uma dica para a ferramenta, e não uma proibição do banco: a solução limpa continua sendo calcular sem alterar a entidade.",
        },
        {
          k: "texto",
          text: "Uma alteração em massa passa por fora do contexto. `update Receita r set r.porcoes = r.porcoes * 2`, em JPQL, vai direto ao banco, e as receitas que você já tinha carregado continuam com o valor antigo no objeto. Rode esse tipo de comando no começo da transação, ou limpe o contexto depois com `em.clear()`.",
        },
        {
          k: "texto",
          text: "A transação pertence ao caso de uso inteiro, então `@Transactional` fica no método de serviço, e não em cada acesso ao banco. E ela não abraça chamada a outro sistema. Enquanto o serviço de e-mail pensa, você segura uma conexão do pool e as linhas alteradas. Leia e grave numa transação curta, e avise depois que ela confirmar.",
        },
      ],
    },
    {
      id: "quem-manda-na-ligacao",
      title: "Quem manda na ligação",
      covers: ["be-jpa-e-hibernate--relacionamentos"],
      blocks: [
        {
          k: "texto",
          text: "No banco, a ligação entre receita e item é uma coluna só, `receita_id`, na tabela do item. No Java há dois lados: `item.receita` e `receita.itens`. Só um deles escreve a coluna, e ele se chama lado dono: é o que tem a chave, o do `@ManyToOne`. O outro diz `mappedBy`, que quer dizer: eu sou o espelho daquele campo.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Mexer só no espelho",
          text: "`receita.getItens().add(item)` sem `item.setReceita(receita)` não dá erro. Com `cascade`, o item até é inserido, e com `receita_id` nulo. A receita aparece sem ele na próxima leitura. Um método que acerta os dois lados, dentro da própria `Receita`, acaba com o esquecimento.",
        },
        {
          k: "texto",
          text: "Dois ajustes completam o mapeamento. No `@OneToMany`, `orphanRemoval = true` apaga a linha do item que saiu da lista. No `@ManyToOne`, `fetch = FetchType.LAZY` deixa a receita para quando alguém a usar, porque o padrão é buscá-la junto com o item.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "os-dois-lados",
            kind: "lacunas",
            level: "pratica",
            title: "Os dois lados da mesma coluna",
            prompt:
              "Complete o mapeamento. A receita manda na vida dos itens: gravar a receita grava os itens, e tirar um item da lista apaga a linha dele. Nenhum lado deve ser carregado sem necessidade.",
            lang: "java",
            template: `@Entity
public class Receita {
    @OneToMany({{1}} = "receita", cascade = CascadeType.ALL, {{2}} = true)
    private List<Item> itens = new ArrayList<>();

    public void adiciona(Item item) {
        itens.add(item);
        item.setReceita({{3}});
    }
}

@Entity
public class Item {
    @ManyToOne(fetch = {{4}})
    private Receita receita;
}`,
            blanks: [
              { accept: ["mappedBy"] },
              { accept: ["orphanRemoval"] },
              { accept: ["this"] },
              { accept: ["FetchType.LAZY", "LAZY"] },
            ],
            hints: [
              "A primeira aponta para o campo do outro lado que é o dono da coluna.",
              "Um item fora da lista ficou órfão. A segunda lacuna manda remover o órfão.",
              "`@ManyToOne` carrega na hora por padrão. A quarta troca isso por carregar só quando alguém usar.",
            ],
            explain:
              "`cascade` leva a operação do pai para o filho, e só faz sentido quando o filho não vive sem ele. Colocado no sentido contrário, do item para a receita, apagar um item apagaria a receita. Pelo mesmo motivo, ele não entra na ligação com o autor.",
          },
        },
        {
          k: "texto",
          text: "Entre receita e ingrediente, os dois lados têm muitos, e existe `@ManyToMany`. Ele cria a tabela de associação sozinho e serve até alguém pedir a quantidade: duas xícaras de farinha é um dado da ligação, e a ligação não tem classe. Comece pela entidade de associação, o `Item`, com um `@ManyToOne` para cada lado.",
        },
      ],
    },
    {
      id: "uma-lista-dezenas-de-consultas",
      title: "Uma lista, dezenas de consultas",
      covers: ["be-jpa-e-hibernate--lazy-e-eager", "be-jpa-e-hibernate--problema-n-mais-1"],
      blocks: [
        {
          k: "texto",
          text: "Com `LAZY`, o campo recebe um procurador, um objeto no lugar do verdadeiro, que vai ao banco na primeira vez que alguém pergunta algo. Com `EAGER`, a associação vem junto, sempre. Pela especificação, `@ManyToOne` e `@OneToOne` nascem `EAGER`, e as coleções nascem `LAZY`. Declare `LAZY` em tudo e escolha, em cada consulta, o que trazer.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Três receitas e o nome do autor de cada uma: o log",
          code: `select r1_0.id,r1_0.autor_id,r1_0.porcoes,r1_0.titulo,r1_0.versao from Receita r1_0 where r1_0.id<=3 order by r1_0.id
select a1_0.id,a1_0.nome from Autor a1_0 where a1_0.id=?
select a1_0.id,a1_0.nome from Autor a1_0 where a1_0.id=?
select a1_0.id,a1_0.nome from Autor a1_0 where a1_0.id=?`,
          notes: [
            { from: 1, text: "Uma consulta para a lista." },
            {
              from: 2,
              to: 4,
              text: "E uma por item, disparada por `getAutor().getNome()` dentro do laço. É o N+1.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "conte-antes-do-log",
            kind: "numero",
            level: "pratica",
            title: "Conte antes de abrir o log",
            prompt:
              "Numa transação, uma consulta JPQL traz 20 receitas. O laço mostra, de cada uma, o nome do autor e `getItens().size()`. As 20 receitas são de 5 autores, 4 de cada um. Tudo está mapeado como `LAZY`, sem nenhum ajuste de lote. Quantas consultas chegam ao banco?",
            answer: 26,
            tolerance: 0,
            unit: "consultas",
            hints: [
              "Conte separado: a lista, os autores, as coleções.",
              "O contexto guarda cada autor por `id`. O que acontece quando a segunda receita é do mesmo autor?",
            ],
            explain:
              "Uma da lista, 5 de autores e 20 de coleções. O contexto economiza os autores repetidos, mas não as coleções, que são uma por receita. O número foi conferido com Hibernate 7.4. Se cada uma leva 1 ms, ninguém percebe até a lista ter 200 linhas.",
          },
        },
        {
          k: "texto",
          text: "Trocar para `EAGER` não resolve. Uma consulta JPQL executa o que você escreveu e, depois, busca cada associação `EAGER` com uma consulta a mais. Testado com três fotos de três autores, foram as mesmas quatro consultas, agora em qualquer lugar que use a entidade. As saídas são estas:",
        },
        {
          k: "tabela",
          caption: "Quatro formas de acabar com o N+1",
          head: ["Forma", "Quando"],
          rows: [
            ["`join fetch r.autor` na JPQL", "Ligação para um: a linha só fica mais larga"],
            ["`EntityGraph`", "O mesmo efeito, descrito fora da consulta"],
            [
              "Busca em lote, `hibernate.default_batch_fetch_size`",
              "Coleções: carrega as de várias receitas num `where … in`. No caso acima, com lotes de 10, sobraram 4 consultas",
            ],
            [
              "Projeção: `select new CartaoDto(r.titulo, a.nome) …`",
              "Tela só de leitura: vêm só as colunas usadas, e nada fica gerenciado",
            ],
          ],
        },
        {
          k: "texto",
          text: "Para enxergar, ligue o log em desenvolvimento: `logging.level.org.hibernate.SQL=debug` mostra os comandos, e `logging.level.org.hibernate.orm.jdbc.bind=trace` mostra os valores. Para não deixar voltar, conte num teste: com as estatísticas ligadas, `getStatistics().getPrepareStatementCount()` diz quantos comandos saíram. Um teste que exige no máximo três quebra no dia em que alguém puser um `getAutor().getNome()` dentro do laço.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`LazyInitializationException`",
          text: "Se o contexto já fechou, o procurador não tem a quem perguntar: `Cannot lazily initialize collection … (no session)`. O conserto é buscar o que a tela precisa dentro da transação e devolver um DTO, um `record` só com os dados da resposta. O Spring Boot traz `spring.jpa.open-in-view` ligado, que mantém o contexto aberto até a resposta sair. O erro some, e o N+1 passa a acontecer escondido, na hora de montar o JSON. Desligue.",
        },
      ],
    },
    {
      id: "quando-juntar-nao-serve",
      title: "Quando juntar não serve",
      covers: ["be-jpa-e-hibernate--limites-do-join-fetch"],
      blocks: [
        {
          k: "texto",
          text: "`join fetch` numa coleção multiplica linhas: uma receita com 12 itens volta em 12 linhas. Aí pedir as 20 primeiras fica ambíguo: 20 linhas ou 20 receitas? A especificação diz que o efeito de `setMaxResults` com coleção é indefinido. No Hibernate 7.0 a 7.3, ele lê a tabela inteira, corta na memória e avisa no log:",
        },
        {
          k: "terminal",
          title: "Hibernate 7.3 com PostgreSQL: a página que leu tudo",
          lines: [
            {
              out: "HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory",
            },
          ],
        },
        {
          k: "texto",
          text: "A partir do 7.4, o mesmo código pagina no banco, com uma subconsulta, nos bancos que aceitam limite dentro dela. A mudança é documentada, e a dica de consulta `org.hibernate.limitInMemory` traz o corte na memória de volta. Confira a sua versão antes de contar com isso: nas anteriores, a página ainda lê tudo. Há ainda um limite que nenhuma versão testada removeu. Buscar duas listas de uma vez, itens e passos, lança `MultipleBagFetchException: cannot simultaneously fetch multiple bags`, porque 12 itens vezes 8 passos dariam 96 linhas por receita.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Duas consultas: quais são, e o que cada uma tem",
          code: `List<Long> ids = em.createQuery(
        "select r.id from Receita r order by r.titulo, r.id", Long.class)
    .setFirstResult(40).setMaxResults(20)
    .getResultList();

List<Receita> receitas = em.createQuery("""
        select distinct r from Receita r
        join fetch r.autor left join fetch r.itens
        where r.id in :ids""", Receita.class)
    .setParameter("ids", ids)
    .getResultList();`,
          notes: [
            {
              from: 1,
              to: 4,
              text: "A página é decidida só com ids, sem coleção: o limite vale no banco.",
            },
            {
              from: 8,
              text: "`left join fetch` mantém as receitas sem item. Com `join fetch`, elas sumiriam.",
            },
            {
              from: 9,
              text: "O `in` não preserva a ordem da primeira consulta. Reordene no Java ou repita o `order by`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-paginada",
            kind: "quiz",
            level: "pratica",
            title: "Vinte por página, com os itens",
            prompt:
              "A tela mostra 20 receitas por página, com o autor e os itens de cada uma. O sistema roda com Hibernate 7.2 e tem 80 mil receitas. Que consulta você escreve?",
            options: [
              {
                text: "Pagino com `join fetch` só no autor, e os itens das 20 vêm numa busca em lote.",
                correct: true,
                feedback:
                  "O autor não multiplica linhas, então o limite vale no banco. Os itens chegam em mais uma consulta, com `in`.",
              },
              {
                text: "Faço `join fetch` no autor e nos itens e chamo `setMaxResults(20)` na mesma consulta.",
                correct: false,
                feedback:
                  "Nessa versão, as 80 mil receitas com todos os itens vêm para a memória, e o corte acontece lá.",
              },
              {
                text: "Mapeio autor e itens como `EAGER`, e aí a consulta simples já traz tudo o que a tela usa.",
                correct: false,
                feedback:
                  "O N+1 continua, e passa a acontecer também nas telas que nem mostram os itens.",
              },
              {
                text: "Deixo `LAZY` e mantenho o contexto aberto até o JSON sair, com `open-in-view`.",
                correct: false,
                feedback: "São as mesmas consultas de antes, só que fora do seu código.",
              },
            ],
            hints: [
              "Qual das duas ligações aumenta o número de linhas do resultado?",
              "Separe as perguntas: quais são as 20? O que cada uma tem?",
            ],
            explain:
              "Regra que vale em qualquer versão: ligações para um entram na consulta paginada, e coleções vêm depois, em lote, só para as receitas da página. Quando nem a busca em lote serve, faça as duas consultas à mão: primeiro os ids da página, depois os dados deles. É o que você vai escrever no desafio.",
          },
        },
      ],
    },
    {
      id: "a-mesma-receita",
      title: "Quando duas receitas são a mesma",
      covers: ["be-jpa-e-hibernate--equals-e-hashcode"],
      blocks: [
        {
          k: "texto",
          text: "Dentro de um contexto, a receita 1 é um objeto só. Fora dele, você pode ter duas cópias da mesma linha, e aí precisa de `equals`. O instinto é comparar o `id`, e ele esconde uma armadilha: antes do `persist` o `id` é nulo. Se o `hashCode` depende dele, o valor muda quando o banco responde, e um objeto que já estava num `HashSet` não é mais encontrado.",
        },
        {
          k: "texto",
          text: "Se existe uma chave de negócio que nunca muda, como um código de barras, compare por ela. Sem isso, compare por `id` com três cuidados. Duas entidades sem `id` só são iguais se forem o mesmo objeto. O `hashCode` é constante por classe. E a comparação usa `instanceof` e `getId()`, porque o outro lado pode ser um procurador: uma subclasse criada pelo Hibernate, com os campos vazios, que só responde pelos métodos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "igualdade-que-sobrevive",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Igualdade que sobrevive ao banco",
            prompt:
              "`Receita` herda de `Base` o campo `Long id`, nulo até o banco responder, e o método `getId()`. Corrija `equals` e `hashCode`:\n1. Dois objetos com o mesmo `id` são iguais, mesmo com títulos diferentes.\n2. Sem `id`, cada objeto só é igual a si mesmo.\n3. Uma receita guardada num `HashSet` continua sendo achada depois de receber o `id`.\n4. Funciona nos dois sentidos com um procurador, uma subclasse de `Receita` em que o campo `id` é nulo e `getId()` responde certo.\n5. Outro tipo de objeto, ou `null`, nunca é igual.",
            setup: RECEITAS_SEM_BANCO,
            starter: `import java.util.*;

class Receita extends Base {
    String titulo;

    Receita(String titulo) { this.titulo = titulo; }

    @Override
    public boolean equals(Object outro) {
        if (outro == null || getClass() != outro.getClass()) return false;
        Receita r = (Receita) outro;
        return Objects.equals(id, r.id) && Objects.equals(titulo, r.titulo);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, titulo);
    }
}

public class Main {
    public static void main(String[] args) {
        Set<Receita> favoritas = new HashSet<>();
        Receita bolo = new Receita("Bolo");
        favoritas.add(bolo);
        bolo.banco(1); // o persist devolveu o id
        System.out.println(favoritas.contains(bolo));
    }
}
`,
            solution: `import java.util.*;

class Receita extends Base {
    String titulo;

    Receita(String titulo) { this.titulo = titulo; }

    @Override
    public boolean equals(Object outro) {
        if (this == outro) return true;
        return outro instanceof Receita r && getId() != null && getId().equals(r.getId());
    }

    @Override
    public int hashCode() {
        return Receita.class.hashCode();
    }
}

public class Main {
    public static void main(String[] args) {
        Set<Receita> favoritas = new HashSet<>();
        Receita bolo = new Receita("Bolo");
        favoritas.add(bolo);
        bolo.banco(1); // o persist devolveu o id
        System.out.println(favoritas.contains(bolo));
    }
}
`,
            tests: [
              {
                name: "mesmo id é a mesma receita, com qualquer título",
                hint: "O título pode ter sido editado numa das cópias. Quem identifica é o `id`.",
                expr: '{ Receita a = new Receita("Bolo"); Receita b = new Receita("Bolo de fubá"); a.banco(1000); b.banco(1000); return a.equals(b) + " " + (a.hashCode() == b.hashCode()); }',
                expect: "true true",
              },
              {
                name: "ids diferentes são receitas diferentes",
                expr: '{ Receita a = new Receita("Bolo"); Receita b = new Receita("Bolo"); a.banco(1); b.banco(2); return a.equals(b); }',
                expect: "false",
              },
              {
                name: "duas receitas novas são diferentes, e cada uma é igual a si mesma",
                hint: "`null` igual a `null` juntaria duas receitas que ninguém gravou ainda.",
                expr: '{ Receita a = new Receita("Bolo"); Receita b = new Receita("Bolo"); return a.equals(b) + " " + a.equals(a) + " " + new HashSet<>(List.of(a, b)).size(); }',
                expect: "false true 2",
              },
              {
                name: "continua no `HashSet` depois de receber o id",
                hint: "O conjunto guardou o objeto na gaveta do `hashCode` antigo. Ele não pode mudar.",
                expr: '{ Set<Receita> s = new HashSet<>(); Receita a = new Receita("Bolo"); s.add(a); a.banco(7); a.titulo = "Outro"; return s.contains(a); }',
                expect: "true",
              },
              {
                name: "igual ao procurador, nos dois sentidos",
                hint: "A classe do procurador é outra, e o campo dele é nulo. Use `instanceof` e `getId()`.",
                expr: `{ ${PROXY} Receita a = new Receita("Bolo"); a.banco(7); Receita p = new Procurador(7); return a.equals(p) + " " + p.equals(a) + " " + (a.hashCode() == p.hashCode()); }`,
                expect: "true true true",
              },
              {
                name: "`null` e outro tipo nunca são iguais",
                hint: "Outra entidade também herda de `Base` e pode ter o mesmo `id`.",
                expr: '{ class Autor extends Base { } Receita a = new Receita("Bolo"); a.banco(1); Autor rui = new Autor(); rui.banco(1); return a.equals(null) + " " + a.equals("Bolo") + " " + a.equals(1L) + " " + a.equals(rui); }',
                expect: "false false false false",
              },
            ],
            hints: [
              "Comece pelo `hashCode`: que valor não muda nunca, nem quando o `id` chega?",
              "No `equals`, resolva primeiro `this == outro`. Depois, só compare ids quando o seu não for nulo.",
              "`outro instanceof Receita r && getId() != null && getId().equals(r.getId())`, e `hashCode` devolvendo `Receita.class.hashCode()`.",
            ],
            explain:
              "O `hashCode` constante põe todas as receitas na mesma gaveta. Com algumas dezenas num conjunto, não se nota; com milhares, prefira a chave de negócio. Agora dá para ver por que `@Data` do Lombok não serve em entidade: ele gera os dois métodos com todos os campos, inclusive as coleções, e um simples `HashSet` dispara consultas.",
          },
        },
      ],
    },
    {
      id: "numeros-e-versoes",
      title: "Números em bloco e a segunda gravação",
      covers: ["be-jpa-e-hibernate--identificadores-e-lotes"],
      blocks: [
        {
          k: "texto",
          text: "Você já viu que `IDENTITY` obriga o `INSERT` a sair na hora. A consequência pesa numa carga: sem poder esperar, o Hibernate não agrupa as inserções, e mil entidades viram mil idas ao banco. Com `SEQUENCE`, ele pede os números em bloco, 50 por vez no padrão, e com `hibernate.jdbc.batch_size` manda os `INSERT` em lotes.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "idas-ao-banco",
            kind: "numero",
            level: "pratica",
            title: "Mil itens, quantas viagens?",
            prompt:
              "`Item` usa `SEQUENCE` com `allocationSize = 50`, e `hibernate.jdbc.batch_size` vale 50. Um método grava 1.000 itens novos numa transação. Contando os pedidos de bloco de números e os lotes de `INSERT`, quantas idas ao banco são, sem o `commit`?",
            answer: 40,
            tolerance: 1,
            unit: "idas",
            hints: [
              "Quantos blocos de 50 números cobrem mil itens?",
              "Os `INSERT` também viajam de 50 em 50. Some os dois.",
            ],
            explain:
              "Vinte pedidos de números e vinte lotes, contra mil idas com `IDENTITY`. No primeiro uso da sequência pode sair um pedido a mais. O `allocationSize` precisa ser igual ao `INCREMENT BY` da sequência no banco: se quem cria a tabela é uma migração, escreva lá `INCREMENT BY 50`.",
          },
        },
        {
          k: "texto",
          text: "Falta a gravação que atropela outra. Ana e Rui abrem a mesma receita, e os dois salvam. Com um campo anotado com `@Version`, o `UPDATE` passa a dizer `where id=? and versao=?`, e o Hibernate confere quantas linhas mudaram. Zero quer dizer que alguém passou na frente: ele lança `OptimisticLockException`, e a transação é desfeita. Ao tratar, avise a pessoa ou refaça a operação inteira numa transação nova.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "revise-a-entidade",
            kind: "achar-linha",
            level: "pratica",
            title: "Revise a entidade",
            prompt:
              "Esta entidade funciona nos testes. Marque a linha responsável por cada queixa:\n- guardar receitas num `HashSet` dispara consultas dos itens;\n- a carga noturna de 100 mil receitas faz uma ida ao banco por receita;\n- toda consulta de receitas busca também os autores, mesmo nas telas que não os mostram.",
            lang: "java",
            code: `@Entity
@Data
public class Receita {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Version
    private int versao;

    @Column(nullable = false)
    private String titulo;

    @ManyToOne
    private Autor autor;

    @OneToMany(mappedBy = "receita", cascade = CascadeType.ALL)
    private List<Item> itens = new ArrayList<>();
}`,
            lines: [2, 5, 14],
            hints: [
              "A primeira queixa vem de um `hashCode` que ninguém escreveu à mão.",
              "Uma das ligações não diz como carregar. Qual é o padrão dela?",
            ],
            explain:
              "O `@Data` some, e entram os métodos que você escreveu acima. A geração vira `SEQUENCE`. O `@ManyToOne` ganha `fetch = FetchType.LAZY`. O `@OneToMany` está certo sem dizer nada, porque coleção já nasce `LAZY`.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-pagina-em-tres-consultas",
    kind: "codigo",
    runtime: "java",
    level: "desafio",
    title: "A página em três consultas",
    prompt:
      "Escreva `pagina(c, numero, tamanho)`, que monta os cartões da página inicial. O objeto `c` faz três consultas prontas:\n- `c.ids(numero, tamanho)`: os ids da página, na ordem do título;\n- `c.cabecalhos(ids)`: `record Cabecalho(long id, String titulo, String autor)`, sem ordem garantida;\n- `c.itens(ids)`: `record Item(long receitaId, String ingrediente)`, de todas as receitas pedidas, misturados.\nDevolva uma `List<Cartao>`, em que `record Cartao(String titulo, String autor, List<String> ingredientes)`:\n1. No máximo três consultas, com qualquer tamanho de página.\n2. Os cartões seguem a ordem dos ids da página.\n3. Receita sem ingrediente aparece, com a lista vazia.\n4. Página sem receitas devolve lista vazia. Consultar com uma lista de ids vazia é erro.\n5. Os ingredientes ficam na ordem em que `itens` os devolveu.",
    setup: LISTAGEM,
    starter: `import java.util.*;

static List<Cartao> pagina(Consultas c, int numero, int tamanho) {
    List<Cartao> cartoes = new ArrayList<>();
    for (long id : c.ids(numero, tamanho)) {
        Cabecalho receita = c.cabecalhos(List.of(id)).get(0);
        List<String> ingredientes = new ArrayList<>();
        for (Item item : c.itens(List.of(id))) {
            ingredientes.add(item.ingrediente());
        }
        cartoes.add(new Cartao(receita.titulo(), receita.autor(), ingredientes));
    }
    return cartoes;
}

public static void main(String[] args) {
    Consultas c = new Consultas()
            .com(1, "Torta", "Rui", "farinha", "ovo")
            .com(2, "Bolo", "Ana", "ovo", "leite")
            .com(3, "Sopa", "Rui");
    pagina(c, 0, 20).forEach(System.out::println);
    System.out.println(c.feitas() + " consultas");
}
`,
    solution: `import java.util.*;

static List<Cartao> pagina(Consultas c, int numero, int tamanho) {
    List<Long> ids = c.ids(numero, tamanho);
    if (ids.isEmpty()) return List.of();

    Map<Long, Cabecalho> porId = new HashMap<>();
    for (Cabecalho receita : c.cabecalhos(ids)) {
        porId.put(receita.id(), receita);
    }
    Map<Long, List<String>> ingredientes = new HashMap<>();
    for (Item item : c.itens(ids)) {
        ingredientes.computeIfAbsent(item.receitaId(), id -> new ArrayList<>()).add(item.ingrediente());
    }

    List<Cartao> cartoes = new ArrayList<>();
    for (Long id : ids) {
        Cabecalho receita = porId.get(id);
        cartoes.add(new Cartao(receita.titulo(), receita.autor(),
                ingredientes.getOrDefault(id, List.of())));
    }
    return cartoes;
}

public static void main(String[] args) {
    Consultas c = new Consultas()
            .com(1, "Torta", "Rui", "farinha", "ovo")
            .com(2, "Bolo", "Ana", "ovo", "leite")
            .com(3, "Sopa", "Rui");
    pagina(c, 0, 20).forEach(System.out::println);
    System.out.println(c.feitas() + " consultas");
}
`,
    tests: [
      {
        name: "cada cartão com o autor e os ingredientes certos",
        expr: `pagina(${CADERNO}, 0, 2)`,
        expect:
          "[Cartao[titulo=Arroz, autor=Bia, ingredientes=[alho]], Cartao[titulo=Bolo, autor=Ana, ingredientes=[ovo, leite]]]",
      },
      {
        name: "a ordem é a da página, e não a que o banco devolveu",
        hint: "`cabecalhos` não garante ordem. Percorra a lista de ids e procure cada receita num mapa.",
        expr: `pagina(${CADERNO}, 0, 10).stream().map(Cartao::titulo).toList()`,
        expect: "[Arroz, Bolo, Sopa, Torta]",
      },
      {
        name: "receita sem ingrediente aparece com a lista vazia",
        hint: "Ela não está em `itens`. O que o seu mapa responde para um `id` que não conhece?",
        expr: `pagina(${CADERNO}, 1, 2)`,
        expect:
          "[Cartao[titulo=Sopa, autor=Rui, ingredientes=[]], Cartao[titulo=Torta, autor=Rui, ingredientes=[farinha, ovo]]]",
      },
      {
        name: "quatro receitas, no máximo três consultas",
        hint: "Nenhuma consulta pode ficar dentro do laço. Mande a lista de ids inteira de uma vez.",
        expr: `{ Consultas c = ${CADERNO}; pagina(c, 0, 10); return c.feitas() <= 3; }`,
        expect: "true",
      },
      {
        name: "cinquenta receitas, no máximo três consultas",
        expr: '{ Consultas c = new Consultas(); for (int i = 0; i < 60; i++) c.com(i, "R" + (100 + i), "Ana", "sal", "ovo" + i); int n = pagina(c, 0, 50).size(); return n + " " + (c.feitas() <= 3); }',
        expect: "50 true",
      },
      {
        name: "uma página depois da última devolve lista vazia",
        hint: "Sem ids não há o que perguntar às outras duas consultas.",
        expr: `pagina(${CADERNO}, 9, 10)`,
        expect: "[]",
      },
    ],
    hints: [
      "Chame cada consulta uma vez, fora de qualquer laço, com a lista de ids completa.",
      "Guarde os cabeçalhos num mapa por `id` e os ingredientes num mapa de `id` para lista.",
      "No fim, percorra os ids da página e monte cada cartão com os dois mapas. `getOrDefault(id, List.of())` cobre a receita sem ingrediente.",
    ],
    explain:
      "Três consultas para 4, 20 ou 50 receitas. É o que a busca em lote do Hibernate faz por dentro, e o resultado são registros simples: nada fica gerenciado, nada dispara consulta ao virar JSON. No seu projeto, ligue o log de SQL em desenvolvimento e escreva o teste que conta as consultas: é ele que impede o N+1 de voltar.",
  },
  recap: [
    "Entidade gerenciada que muda é gravada no `flush`, sem ninguém chamar `save`. Para calcular sem gravar, use uma cópia ou um DTO.",
    "Quem escreve a coluna é o lado do `@ManyToOne`. Acerte os dois lados num método só.",
    "`LAZY` em tudo, e cada consulta declara o que traz. `EAGER` não acaba com o N+1.",
    "Ligação para um pode ir no `join fetch` paginado. Coleção vem depois, em lote.",
    "`equals` por `id` só quando ele existe, `hashCode` constante, `instanceof` e `getId()`.",
    "`SEQUENCE` permite inserir em lote, `IDENTITY` não. `@Version` recusa a gravação que chegou atrasada.",
  ],
};
