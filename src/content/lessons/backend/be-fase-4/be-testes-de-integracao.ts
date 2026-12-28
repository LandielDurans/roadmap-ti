import type { Lesson } from "@/domain/lesson";

const TESTES = `import java.util.*;

/** O que muda o contexto do Spring numa classe de teste. suja: tem @DirtiesContext. */
record Classe(String nome, String fatia, Set<String> dubles, Map<String, String> propriedades, boolean suja) { }
`;

const REPOSITORIO = `import java.util.*;

class CodigoRepetido extends RuntimeException { CodigoRepetido(String c) { super(c); } }

/** Miniatura do repositório: save guarda, e o banco só confere no flush. */
class Encomendas {
    private final boolean temIndiceUnico;
    private final List<String> pendentes = new ArrayList<>();
    private final List<String> tabela = new ArrayList<>();
    int idasAoBanco = 0;

    Encomendas(boolean temIndiceUnico) { this.temIndiceUnico = temIndiceUnico; }

    void save(String codigo) { pendentes.add(codigo); }

    void flush() {
        idasAoBanco++;
        for (String c : pendentes) {
            if (temIndiceUnico && tabela.contains(c)) throw new CodigoRepetido(c);
            tabela.add(c);
        }
        pendentes.clear();
    }
}
`;

const VEREDITO = (indice: boolean) =>
  `{ try { recusaCodigoRepetido(new Encomendas(${indice})); return "passou"; } catch (AssertionError e) { return "reprovou"; } catch (RuntimeException e) { return "estourou " + e.getClass().getSimpleName(); } }`;

export const lesson: Lesson = {
  topicId: "be-testes-de-integracao",
  opening:
    "Seiscentos testes verdes, e o deploy da transportadora subiu na sexta. Às seis da tarde, rastrear encomenda responde erro para todo mundo: a consulta escrita à mão usa uma coluna que a migração renomeou. Nenhum teste reclamou. Em todos eles, o repositório era um dublê, que devolvia o que o teste mandava devolver. O que esses testes provavam?",
  goal: "No fim você reconhece o menor teste que pega cada risco, monta uma classe de teste com banco real, conta quantas vezes o Spring sobe, escreve um teste que não esconde o erro do banco e acha testes que passam sem provar nada.",
  chapters: [
    {
      id: "o-defeito-mora-na-ligacao",
      title: "O defeito mora na ligação",
      covers: ["be-testes-de-integracao--o-que-testar"],
      blocks: [
        {
          k: "texto",
          text: "Teste unitário prova a regra: frete, prazo, multa. Ele é rápido, e você quer centenas. Só que há defeitos que não estão em peça nenhuma, e sim entre duas: a consulta e a tabela, o record e o JSON, a rota e a regra de acesso. Um dublê fica exatamente nessa junta e diz que está tudo bem.",
        },
        {
          k: "texto",
          text: "Para cada risco, procure o menor teste capaz de falhar por causa dele. Menor quer dizer: sobe menos coisas. Se a consulta está errada, basta o repositório com o banco. Se a rota esqueceu a autorização, basta a camada web. A aplicação inteira fica para poucos caminhos, os que doem se quebrarem: criar uma encomenda e rastreá-la.",
        },
        {
          k: "texto",
          text: "O resultado costuma ter forma de pirâmide: muitos testes de regra, em milissegundos, uma camada menor com banco e web, e meia dúzia de ponta a ponta. A forma não é meta. É consequência de escolher o menor que serve. Quando ela inverte, a suíte leva quarenta minutos, ninguém a roda antes de enviar, e o defeito é descoberto por outra pessoa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-menor-que-pega",
            kind: "associar",
            level: "aquecimento",
            title: "O menor teste que pega",
            prompt:
              "Cada defeito já aconteceu na transportadora. Ligue-o ao menor teste que teria falhado por causa dele.",
            pairs: [
              { left: "O prazo não pula feriado", right: "Unitário, sem Spring" },
              {
                left: "A consulta cita uma coluna renomeada",
                right: "`@DataJpaTest` com PostgreSQL em contêiner",
              },
              {
                left: "O campo saiu no JSON como `cod`, e não `codigo`",
                right: "`@WebMvcTest` com o serviço simulado",
              },
              {
                left: "Dois cadastros ao mesmo tempo furam a regra de um por cliente",
                right: "`@SpringBootTest` com duas threads e gravação de verdade",
              },
            ],
            hints: [
              "Pergunte de cada um: qual é a menor parte do sistema em que esse defeito existe?",
              "O último precisa de confirmação de transação, e não só de consulta.",
            ],
            explain:
              "Repare que nenhum exigiu navegador nem ambiente de homologação. Um teste grande também pegaria os quatro, mais devagar, e, quando falhasse, você ainda teria de descobrir qual dos quatro foi.",
          },
        },
      ],
    },
    {
      id: "so-a-parte-que-interessa",
      title: "Só a parte que interessa",
      covers: ["be-testes-de-integracao--fatias"],
      blocks: [
        {
          k: "texto",
          text: "O Spring Boot sobe pedaços da aplicação para teste, as fatias. `@DataJpaTest` traz entidades, repositórios, migrações e banco, e desfaz a transação no fim de cada teste. `@WebMvcTest` traz controllers, conversão de JSON e tratamento de erro, sem serviços: você os simula com `@MockitoBean`. `@SpringBootTest` traz tudo.",
        },
        {
          k: "texto",
          text: "Repare no que o dublê faz aqui e no que ele fazia na abertura. O assunto deste teste é a tradução do HTTP: caminho, status, JSON, acesso. O serviço está fora do assunto, então simulá-lo deixa o teste rápido e preciso. O erro da transportadora foi simular o repositório e acreditar que a consulta estava provada. Pergunte sempre: o que eu troquei por um dublê é o que eu queria testar?",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A camada web, com o serviço simulado",
          code: `@WebMvcTest(EncomendaController.class)
@Import(ConfiguracaoDeSeguranca.class)
class EncomendaControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean Rastreio rastreio;

    @Test
    void mostraAEncomendaDeQuemPediu() throws Exception {
        when(rastreio.ve("A1", "ana")).thenReturn(Optional.of(new Detalhe("A1", "Recife")));

        mvc.perform(get("/encomendas/A1").with(jwt().jwt(j -> j.subject("ana"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.destino").value("Recife"));
    }
}`,
          notes: [
            {
              from: 2,
              text: "A fatia não carrega as suas classes `@Configuration`. Sem esta linha, a cadeia de filtros do teste é a do Spring Boot, e não a sua.",
            },
            {
              from: 5,
              text: "`@MockBean`, de tutoriais antigos, não existe mais. O nome atual é `@MockitoBean`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-rota-de-admin-aberta",
            kind: "quiz",
            level: "pratica",
            title: "A rota de admin aberta",
            prompt:
              "Alguém apagou o `@Import` da classe acima, e os testes continuaram verdes. Depois escreveu mais um: um usuário comum chama `/admin/relatorio` e o teste espera 403. Recebeu 200. Em produção, a mesma chamada responde 403. Por quê?",
            options: [
              {
                text: "Sem a sua cadeia, vale a padrão, que só exige estar logado",
                correct: true,
                feedback:
                  "A regra do papel está na sua configuração, que a fatia não carregou. O usuário simulado está autenticado, e isso basta para a padrão.",
              },
              {
                text: "`MockMvc` chama o controller direto e pula a segurança",
                correct: false,
                feedback:
                  "Os filtros rodam no `MockMvc` da fatia. Sem usuário nenhum, a resposta seria 401.",
              },
              {
                text: "O `jwt()` do teste cria um usuário com todos os papéis",
                correct: false,
                feedback:
                  "Ele cria um usuário com o escopo `read`, e nenhum papel. Com a sua configuração, o mesmo usuário recebe 403.",
              },
              {
                text: "`@WebMvcTest` desliga a segurança para simplificar",
                correct: false,
                feedback:
                  "Ela fica ligada, com a configuração padrão. É o que torna o engano difícil de ver.",
              },
            ],
            hints: [
              "Dos beans da aplicação, quais entram numa fatia web?",
              "Teste as opções contra este fato: sem o `jwt()`, a mesma chamada responde 401.",
            ],
            explain:
              "Testado no Spring Boot 4.2, com e sem o `@Import`: 403 e 200. Desconfie da fatia sempre que o comportamento vier de uma classe `@Configuration`. E escreva os testes de recusa, porque os de sucesso passam nos dois casos.",
          },
        },
      ],
    },
    {
      id: "o-banco-de-verdade",
      title: "O banco de verdade",
      covers: ["be-testes-de-integracao--testcontainers"],
      blocks: [
        {
          k: "texto",
          text: "Um banco em memória, como o H2, sobe num instante e é outro banco. A transportadora tem uma regra que mora num índice único parcial do PostgreSQL: cada cliente só pode ter uma encomenda em rota. No H2, mesmo no modo de compatibilidade, a migração nem termina:",
        },
        {
          k: "terminal",
          title: "A mesma migração, no H2 com `MODE=PostgreSQL`",
          lines: [
            { out: "Failed to execute script V1__encomenda.sql" },
            { out: "Syntax error in SQL statement" },
            { out: '"create unique index uma_em_rota on encomenda (dono) [*]where not entregue"' },
          ],
        },
        {
          k: "texto",
          text: "Esse caso ao menos avisa. O pior é o time desistir do índice para agradar ao teste. Com Testcontainers, o teste sobe um PostgreSQL num contêiner, na mesma versão da produção, roda as suas migrações e o descarta no fim. Quem clona o projeto precisa de JDK e Docker, e mais nada.",
        },
        {
          k: "texto",
          text: "O ganho maior está nas migrações. Cada execução da suíte as aplica do zero, em ordem, num banco vazio. Um script que só funciona na máquina de quem o escreveu cai no primeiro teste. Junte `spring.jpa.hibernate.ddl-auto=validate`, e o Hibernate ainda confere, na partida, se cada entidade combina com a tabela que as migrações deixaram. A coluna renomeada da sexta-feira teria parado ali, se estivesse numa entidade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ligue-o-conteiner",
            kind: "lacunas",
            level: "pratica",
            title: "Ligue o contêiner",
            prompt:
              "Complete a configuração, que vai ser usada por várias classes de teste:\n- a primeira parte cria o contêiner como um bean e deixa o Spring Boot descobrir endereço e porta;\n- a segunda testa só a camada de persistência, usando essa configuração;\n- a versão deve ser a de produção, PostgreSQL 19.",
            lang: "java",
            template: `@{{1}}(proxyBeanMethods = false)
class Conteineres {
    @Bean
    @{{2}}
    PostgreSQLContainer postgres() {
        return new PostgreSQLContainer("{{3}}");
    }
}

@{{4}}
@{{5}}(Conteineres.class)
class EncomendasTest {
    @Autowired Encomendas encomendas;
}`,
            blanks: [
              { accept: ["TestConfiguration"] },
              { accept: ["ServiceConnection"] },
              { accept: ["postgres:19-alpine", "postgres:19"] },
              { accept: ["DataJpaTest"] },
              { accept: ["Import"] },
            ],
            hints: [
              "A lacuna 2 liga o contêiner ao `DataSource`, no lugar de escrever `spring.datasource.url`.",
              "`latest` funcionaria hoje e mudaria sozinho amanhã. Escreva a versão.",
              "A lacuna 5 traz a configuração para dentro da fatia, como você fez com a segurança.",
            ],
            explain:
              "A porta é sorteada, então dois projetos rodam testes ao mesmo tempo sem brigar. Vale também para Redis e Kafka, cada um com o seu contêiner. Se a produção mudar de versão, mude aqui primeiro e leia o que quebrou.",
          },
        },
      ],
    },
    {
      id: "quantas-vezes-ele-sobe",
      title: "Quantas vezes ele sobe",
      covers: ["be-testes-de-integracao--cache-de-contexto"],
      blocks: [
        {
          k: "texto",
          text: "Subir o contexto é a parte cara, e o Spring guarda cada um para a próxima classe que pedir igual. Igual é ao pé da letra: a mesma fatia, os mesmos dublês, as mesmas propriedades, o mesmo perfil. Uma propriedade diferente, e ele sobe outro. E `@DirtiesContext` manda jogar fora o que acabou de ser usado.",
        },
        {
          k: "texto",
          text: "Com o contêiner declarado como bean, a conta dobra: cada contexto traz o próprio banco. Num teste com nove classes pequenas e sete combinações diferentes, foram sete partidas. Antes de culpar o banco pela suíte lenta, conte os contextos.",
        },
        {
          k: "texto",
          text: "Dá para dividir um contêiner só entre contextos diferentes: guarde-o num campo `static` da configuração, e faça o método do bean devolver esse campo. O contexto novo continua custando a subida do Spring, mas não a do PostgreSQL. Na medição, a primeira classe levou 22 segundos, com a máquina ocupada, a segunda, igual, menos de um décimo, e a de contexto diferente, menos de três. Em troca, os dados também passam a ser divididos, e a limpeza vira obrigação de todos.",
        },
        {
          k: "texto",
          text: "`@DirtiesContext` costuma entrar como remédio para um teste que passa sozinho e falha em grupo. Ele esconde o sintoma e cobra a partida de novo, para sempre. A causa quase sempre é estado que sobrou: uma linha na tabela, um cache, um relógio alterado. Limpe o que sobrou, e o contexto pode ser aproveitado. Reserve a anotação para o teste que estraga o próprio contexto, como o que desliga um agendador.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "conte-os-contextos",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Conte os contextos",
            prompt:
              "O Spring não roda nesta página, então simule o cache dele. Já existe `record Classe(String nome, String fatia, Set<String> dubles, Map<String, String> propriedades, boolean suja)`. As classes rodam na ordem da lista. Escreva `contextos(classes)`, que devolve quantos contextos foram criados:\n- duas classes dividem o contexto se têm a mesma fatia, os mesmos dublês e as mesmas propriedades com os mesmos valores. O nome não conta;\n- se a classe é `suja`, o contexto dela é descartado depois que ela roda. Os outros ficam. Quem precisar de um igual mais tarde cria de novo.",
            setup: TESTES,
            starter: `static int contextos(List<Classe> classes) {
    Set<String> fatias = new HashSet<>();
    for (Classe c : classes) fatias.add(c.fatia());
    return fatias.size();
}

public static void main(String[] args) {
    List<Classe> suite = List.of(
            new Classe("CriaTest", "SpringBootTest", Set.of(), Map.of(), false),
            new Classe("RastreiaTest", "SpringBootTest", Set.of("Clima"), Map.of(), false),
            new Classe("CancelaTest", "SpringBootTest", Set.of(), Map.of(), false));
    System.out.println(contextos(suite));
}
`,
            solution: `record Chave(String fatia, Set<String> dubles, Map<String, String> propriedades) { }

static int contextos(List<Classe> classes) {
    Set<Chave> guardados = new HashSet<>();
    int criados = 0;
    for (Classe c : classes) {
        Chave chave = new Chave(c.fatia(), c.dubles(), c.propriedades());
        if (guardados.add(chave)) criados++;
        if (c.suja()) guardados.remove(chave);
    }
    return criados;
}

public static void main(String[] args) {
    List<Classe> suite = List.of(
            new Classe("CriaTest", "SpringBootTest", Set.of(), Map.of(), false),
            new Classe("RastreiaTest", "SpringBootTest", Set.of("Clima"), Map.of(), false),
            new Classe("CancelaTest", "SpringBootTest", Set.of(), Map.of(), false));
    System.out.println(contextos(suite));
}
`,
            tests: [
              {
                name: "três classes iguais, um contexto",
                expr: '{ Classe a = new Classe("A", "SpringBootTest", Set.of(), Map.of(), false), b = new Classe("B", "SpringBootTest", Set.of(), Map.of(), false), c = new Classe("C", "SpringBootTest", Set.of(), Map.of(), false); return contextos(List.of(a, b, c)) + " " + contextos(List.of()); }',
                expect: "1 0",
              },
              {
                name: "um dublê diferente cria outro, e o primeiro continua guardado",
                hint: "A terceira classe volta à configuração da primeira e aproveita o contexto dela.",
                expr: '{ Classe a = new Classe("A", "SpringBootTest", Set.of(), Map.of(), false), b = new Classe("B", "SpringBootTest", Set.of("Clima"), Map.of(), false), c = new Classe("C", "SpringBootTest", Set.of(), Map.of(), false); return contextos(List.of(a, b, c)); }',
                expect: "2",
              },
              {
                name: "a ordem dos dublês não importa, a fatia importa",
                expr: '{ Classe a = new Classe("A", "WebMvcTest", new LinkedHashSet<>(List.of("Clima", "Frete")), Map.of(), false), b = new Classe("B", "WebMvcTest", new LinkedHashSet<>(List.of("Frete", "Clima")), Map.of(), false), c = new Classe("C", "SpringBootTest", Set.of("Clima", "Frete"), Map.of(), false); return contextos(List.of(a, b, c)); }',
                expect: "2",
              },
              {
                name: "a mesma propriedade com outro valor cria outro",
                hint: "Compare os valores também, e não só os nomes das propriedades.",
                expr: '{ Classe a = new Classe("A", "SpringBootTest", Set.of(), Map.of("lote", "10"), false), b = new Classe("B", "SpringBootTest", Set.of(), Map.of("lote", "50"), false), c = new Classe("C", "SpringBootTest", Set.of(), Map.of("lote", "10"), false); return contextos(List.of(a, b, c)); }',
                expect: "2",
              },
              {
                name: "depois da classe suja, o próximo igual é criado de novo",
                hint: "A classe suja ainda aproveita o que estava guardado. O descarte vem depois dela.",
                expr: '{ Classe a = new Classe("A", "SpringBootTest", Set.of(), Map.of(), false), b = new Classe("B", "SpringBootTest", Set.of(), Map.of(), true), c = new Classe("C", "SpringBootTest", Set.of(), Map.of(), false); return contextos(List.of(a, b, c)) + " " + contextos(List.of(a, c, b)); }',
                expect: "2 1",
              },
              {
                name: "a classe suja só descarta o contexto dela",
                expr: '{ Classe a = new Classe("A", "DataJpaTest", Set.of(), Map.of(), false), b = new Classe("B", "SpringBootTest", Set.of(), Map.of(), true), c = new Classe("C", "DataJpaTest", Set.of(), Map.of(), false); return contextos(List.of(a, b, c)); }',
                expect: "2",
              },
            ],
            hints: [
              "Crie uma chave com tudo que diferencia um contexto. Um `record` com os três campos já traz o `equals` pronto.",
              "Um `Set` com as chaves guardadas: não estava lá, conte um e guarde.",
              "Depois de contar, se a classe é suja, remova só a chave dela.",
            ],
            explain:
              "Para ver na sua suíte, ligue `logging.level.org.springframework.test.context.cache=DEBUG` e olhe `missCount`. O remédio é ter uma ou duas classes base, com os dublês combinados, e herdar delas. O cache guarda 32 contextos por padrão.",
          },
        },
      ],
    },
    {
      id: "o-teste-que-apaga-as-provas",
      title: "O teste que apaga as provas",
      covers: ["be-testes-de-integracao--isolamento-de-dados"],
      blocks: [
        {
          k: "texto",
          text: "Cada teste precisa começar de um estado conhecido. O jeito mais cômodo é desfazer a transação no fim, e `@DataJpaTest` já faz isso. O preço é sutil. O Hibernate guarda as gravações e as manda no `flush`, que costuma vir com a confirmação. Se a transação nunca confirma, o `insert` pode nem sair, e o banco nunca tem a chance de recusar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "faca-o-banco-falar",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Faça o banco falar",
            prompt:
              "Desta vez você escreve o teste. `Encomendas` é uma miniatura: `save(codigo)` só guarda, `flush()` manda ao banco, e o banco lança `CodigoRepetido` se o código já existe e há índice único. Escreva `recusaCodigoRepetido(encomendas)`, que recebe um repositório vazio:\n- com o índice, o método termina normalmente;\n- sem o índice, porque alguém o esqueceu na migração, ele lança `AssertionError`;\n- nenhuma outra exceção escapa.\nO teste também confere que uma encomenda sozinha é aceita: se até a primeira for recusada, é `AssertionError`.",
            setup: REPOSITORIO,
            starter: `static void recusaCodigoRepetido(Encomendas encomendas) {
    encomendas.save("BR1");
    encomendas.save("BR1");
}

public static void main(String[] args) {
    recusaCodigoRepetido(new Encomendas(true));
    System.out.println("com índice: passou");
    recusaCodigoRepetido(new Encomendas(false));
    System.out.println("sem índice: passou também?");
}
`,
            solution: `static void recusaCodigoRepetido(Encomendas encomendas) {
    encomendas.save("BR1");
    try {
        encomendas.flush();
    } catch (CodigoRepetido e) {
        throw new AssertionError("recusou uma encomenda sozinha");
    }

    encomendas.save("BR1");
    try {
        encomendas.flush();
    } catch (CodigoRepetido esperado) {
        return;
    }
    throw new AssertionError("aceitou o código repetido");
}

public static void main(String[] args) {
    recusaCodigoRepetido(new Encomendas(true));
    System.out.println("com índice: passou");
    try {
        recusaCodigoRepetido(new Encomendas(false));
    } catch (AssertionError e) {
        System.out.println("sem índice: " + e.getMessage());
    }
}
`,
            tests: [
              {
                name: "com o índice, o teste passa",
                hint: "A exceção do banco é a resposta certa aqui. Capture-a.",
                expr: VEREDITO(true),
                expect: "passou",
              },
              {
                name: "sem o índice, o teste reprova",
                hint: "Se o `flush` do segundo `save` não reclamou, lance `AssertionError`.",
                expr: VEREDITO(false),
                expect: "reprovou",
              },
              {
                name: "o banco foi mesmo consultado",
                hint: "Sem `flush`, a miniatura nunca confere nada, igual ao teste que desfaz a transação.",
                expr: "{ Encomendas e = new Encomendas(true); try { recusaCodigoRepetido(e); } catch (AssertionError x) { } return e.idasAoBanco > 0; }",
                expect: "true",
              },
              {
                name: "um banco que recusa até a primeira também reprova",
                hint: "Separe os dois momentos: o primeiro `flush` não pode reclamar, o segundo precisa.",
                expr: '{ class RecusaTudo extends Encomendas { RecusaTudo() { super(true); } @Override void flush() { throw new CodigoRepetido("sempre"); } } try { recusaCodigoRepetido(new RecusaTudo()); return "passou"; } catch (AssertionError e) { return "reprovou"; } catch (RuntimeException e) { return "estourou"; } }',
                expect: "reprovou",
              },
            ],
            hints: [
              "São dois momentos: gravar a primeira, que deve dar certo, e a segunda, que deve ser recusada. Um `flush` em cada.",
              "Chegar à linha depois do segundo `flush` quer dizer que ninguém recusou. É ali que o teste falha.",
            ],
            explain:
              "No JUnit com AssertJ, a segunda metade é `assertThatThrownBy(() -> encomendas.saveAndFlush(repetida))`. Testado no PostgreSQL: dois `save` iguais num `@DataJpaTest` passaram calados, e com `flush` veio `DataIntegrityViolationException`. Um teste bom se prova assim, tirando o índice e vendo-o falhar.",
          },
        },
        {
          k: "texto",
          text: "Quando o teste sobe um servidor de verdade, desfazer nem funciona: a requisição é atendida em outra thread, com outra transação, que confirma. O dado fica. Limpe as tabelas antes de cada teste, ou use dados que só aquele teste conhece, como um código sorteado. Limpar antes é melhor que depois, porque um teste interrompido não chega à faxina.",
        },
        {
          k: "texto",
          text: "O mesmo vale para concorrência. Duas threads disputando a regra de uma encomenda por cliente precisam de duas transações que confirmam. Com o índice parcial no PostgreSQL, a corrida terminou como devia: uma criou, a outra recebeu `DataIntegrityViolationException`, e a tabela ficou com uma linha. Dentro de um teste que desfaz tudo, as duas threads nem enxergariam os dados que você preparou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-deixou-isto-aqui",
            kind: "prever",
            level: "pratica",
            title: "Quem deixou isto aqui?",
            prompt:
              "As três classes rodam nesta ordem, com o contêiner do capítulo anterior declarado como bean. Nenhuma limpa nada, e nenhuma é transacional. O que sai em cada linha? Escreva os três números, um por linha.",
            lang: "texto",
            code: `@SpringBootTest @Import(Conteineres.class)
class CriaTest {
    @Autowired Encomendas encomendas;
    @Test void cria() {
        System.out.println(encomendas.count());
        encomendas.save(new Encomenda("K1", "Recife"));
    }
}

@SpringBootTest @Import(Conteineres.class)
class ListaTest {
    @Autowired Encomendas encomendas;
    @Test void lista() { System.out.println(encomendas.count()); }
}

@SpringBootTest @Import(Conteineres.class)
class PrevisaoTest {
    @MockitoBean Clima clima;
    @Autowired Encomendas encomendas;
    @Test void previsao() { System.out.println(encomendas.count()); }
}`,
            accept: ["0\n1\n0"],
            hints: [
              "Quais dessas classes dividem o contexto? O banco é um bean dele.",
              "A terceira tem um dublê a mais. Que banco ela enxerga?",
            ],
            explain:
              "Saída real, conferida no Spring Boot 4.2. `ListaTest` herdou a linha da vizinha: se esperasse zero, passaria sozinha e falharia na suíte. E bastou um `@MockitoBean` para `PrevisaoTest` ganhar outro banco, vazio. Rode a suíte em ordem aleatória de vez em quando, para achar essas dependências.",
          },
        },
      ],
    },
    {
      id: "do-lado-de-fora",
      title: "Do lado de fora",
      covers: ["be-testes-de-integracao--clientes-de-teste"],
      blocks: [
        {
          k: "texto",
          text: "`MockMvc` chama a aplicação por dentro, sem rede. Serve para quase tudo e enxerga detalhes, como qual exceção foi tratada. `RestTestClient`, que chegou no Spring Framework 7, tem a leitura mais fluida e fala com os dois mundos: com o `MockMvc` ou com um servidor de verdade, numa porta sorteada por `webEnvironment = RANDOM_PORT`.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Uma requisição de verdade, conferida por inteiro",
          code: `http.post().uri("/encomendas")
        .contentType(MediaType.APPLICATION_JSON)
        .body(new NovaEncomenda("BR1", "Recife"))
        .exchange()
        .expectStatus().isCreated()
        .expectHeader().valueMatches("Location", "/encomendas/\\\\w+")
        .expectBody()
        .jsonPath("$.destino").isEqualTo("Recife")
        .jsonPath("$.telefoneDoRemetente").doesNotExist();`,
          notes: [
            {
              from: 9,
              text: "Confira também o que não pode aparecer. É assim que se testa vazamento de campo.",
            },
          ],
        },
        {
          k: "texto",
          text: "Só o servidor real passa pelo Tomcat, pela página de erro e pelos limites de tamanho. Reserve-o para um punhado de caminhos.",
        },
        {
          k: "texto",
          text: "Em qualquer um dos clientes, status não é tudo: um teste que só espera 200 continua verde quando o corpo vem vazio. Confira três coisas em cada resposta. O status, os campos que o cliente usa, e o cabeçalho quando ele faz parte do contrato, como `Location` e `ETag`. Compare campo a campo, e não o JSON inteiro como texto, ou cada campo novo quebra dezenas de testes que nada têm com ele.",
        },
        {
          k: "texto",
          text: "Quando falhar, a mensagem precisa ajudar. `Status expected:<404> but was:<200>` já conta quase tudo, desde que o nome do teste conte o resto. `aDeOutraPessoaNaoAparece` diz o que quebrou para quem nunca viu o código. `teste3` manda a pessoa abrir o arquivo. Leia a lista de nomes da classe: ela deveria descrever as regras da rota.",
        },
      ],
    },
    {
      id: "o-mundo-que-falha",
      title: "O mundo que falha",
      covers: ["be-testes-de-integracao--seguranca-e-integracoes"],
      blocks: [
        {
          k: "texto",
          text: "Para segurança, o `spring-security-test` põe um usuário pronto na requisição, com `jwt()`. Entenda o que isso pula: ninguém confere o token. No teste com um token simulado, vencido e de outro emissor, a rota atendeu. Ele serve para provar papéis e dono do recurso. Emissor, audiência e prazo se provam com um token assinado de verdade, num teste à parte.",
        },
        {
          k: "texto",
          text: "Para cada rota protegida, escreva as recusas antes dos acertos: sem token, com o papel errado, com o dono errado. São três testes curtos, e são eles que falham no dia em que alguém reorganiza a cadeia de filtros. O teste do caminho feliz continua verde quando a porta fica aberta.",
        },
        {
          k: "texto",
          text: "Para a API de outra empresa, use o WireMock: um servidor HTTP que responde o que você mandar. O caso feliz é o menos interessante. Peça um erro 500, um corpo que não é o combinado, uma conexão cortada e uma resposta que demora mais que o seu limite. Com `read-timeout` de um segundo e três de atraso, o cliente do teste desistiu em 1,002 segundo e seguiu com o plano B.",
        },
        {
          k: "texto",
          text: "O servidor falso só sabe o que você contou. Se a empresa parceira mudar o contrato, os seus testes seguem verdes. Por isso guarde nele respostas copiadas da API real, sem dado de gente, e tenha uma verificação separada, fora da suíte de cada envio, que chama o ambiente de teste do parceiro uma vez por dia.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A previsão do tempo que demora",
          code: `@RegisterExtension
static WireMockExtension clima = WireMockExtension.newInstance()
        .options(options().dynamicPort()).build();

@DynamicPropertySource
static void endereco(DynamicPropertyRegistry registro) {
    registro.add("clima.url", clima::baseUrl);
}

@Test
void semPrevisaoARotaContinua() {
    clima.stubFor(get("/previsao/Recife")
            .willReturn(okJson("{}").withFixedDelay(3000)));

    assertThat(previsoes.aviso("Recife")).isEqualTo("sem previsão");
}`,
          notes: [
            {
              from: 5,
              to: 8,
              text: "A porta só existe depois que o servidor falso sobe, então a propriedade é preenchida na hora.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "verde-por-engano",
            kind: "achar-linha",
            level: "pratica",
            title: "Verde por engano",
            prompt:
              "Estes três testes estão verdes há meses. Marque, em cada um, a linha que mais o enfraquece:\n- um espera um tempo fixo por algo que roda em segundo plano;\n- outro faz a chamada e não confere resultado nenhum;\n- outro diz provar o prazo do token, e a forma de criar o usuário pula essa conferência.",
            lang: "java",
            code: `@Test
void avisaQuandoSaiParaEntrega() throws Exception {
    rastreio.saiuParaEntrega("BR1");
    Thread.sleep(5000);
    assertThat(avisos.enviados()).contains("BR1");
}

@Test
void cancelaAEncomenda() {
    http.post().uri("/encomendas/BR1/cancelamento")
            .exchange();
}

@Test
void tokenVencidoNaoEntra() throws Exception {
    mvc.perform(get("/encomendas/BR1")
                    .with(jwt().jwt(j -> j.expiresAt(ontem))))
            .andExpect(status().isNotFound());
}`,
            lines: [4, 11, 17],
            hints: [
              "Um deles termina logo depois de mandar a requisição. Em que linha a corrente acaba?",
              "O terceiro espera 404. O que devia sair para um token vencido, e por que não sai?",
            ],
            explain:
              "Espera fixa é lenta quando sobra e instável quando falta: o Awaitility pergunta de novo até a condição valer, com limite. `exchange()` sem `expect` aceita até 500. E o terceiro foi ajustado para passar: alguém viu 404, quando esperava 401, e trocou o número. A prova certa manda um token vencido de verdade, assinado por uma chave do teste.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-classe-que-pegaria-sexta",
    kind: "lacunas",
    level: "desafio",
    title: "A classe que teria pego a sexta-feira",
    prompt:
      "Monte o teste que faltou. Ele sobe a aplicação inteira num servidor de verdade, com PostgreSQL em contêiner e a segurança ligada. Só o decodificador do token é um dublê: para ele, o texto `ana` é a Ana. Garanta que:\n- a porta é sorteada;\n- cada teste começa com a tabela vazia, mesmo que o anterior tenha sido interrompido;\n- o primeiro teste rastreia uma encomenda da Ana e confere o destino no corpo;\n- o segundo prova que a do Rui não aparece para ela, com a resposta que não revela que existe;\n- o terceiro prova que o banco recusa um código repetido, sem deixar o `insert` pendente.",
    lang: "java",
    template: `@SpringBootTest(webEnvironment = WebEnvironment.{{1}})
@AutoConfigureRestTestClient
@Import(Conteineres.class)
class RastreioTest {
    @Autowired RestTestClient http;
    @Autowired Encomendas encomendas;
    @{{2}} JwtDecoder decodificador;

    @{{3}}
    void prepara() {
        encomendas.deleteAllInBatch();
        when(decodificador.decode("ana")).thenReturn(tokenDe("ana"));
    }

    @Test
    void aDonaRastreia() {
        encomendas.save(new Encomenda("BR1", "Recife", "ana"));
        http.get().uri("/encomendas/BR1").headers(h -> h.setBearerAuth("ana"))
                .exchange()
                .{{4}}().isOk()
                .expectBody().jsonPath("$.destino").{{5}}("Recife");
    }

    @Test
    void aDeOutraPessoaNaoAparece() {
        encomendas.save(new Encomenda("BR2", "Natal", "rui"));
        http.get().uri("/encomendas/BR2").headers(h -> h.setBearerAuth("ana"))
                .exchange()
                .expectStatus().{{6}}();
    }

    @Test
    void codigoRepetidoERecusado() {
        encomendas.save(new Encomenda("BR3", "Recife", "ana"));
        assertThatThrownBy(() -> encomendas.{{7}}(new Encomenda("BR3", "Natal", "rui")))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}`,
    blanks: [
      { accept: ["RANDOM_PORT"] },
      { accept: ["MockitoBean"] },
      { accept: ["BeforeEach"] },
      { accept: ["expectStatus"] },
      { accept: ["isEqualTo"] },
      { accept: ["isNotFound"] },
      { accept: ["saveAndFlush"] },
    ],
    hints: [
      "A lacuna 3 roda antes, e não depois, de cada teste. Se o anterior morreu no meio, a faxina ainda acontece.",
      "Na 6, 403 contaria para a Ana que a encomenda existe.",
      "A 7 junta num método só o `save` e o que você acrescentou à miniatura.",
    ],
    explain:
      "A consulta com a coluna renomeada faria `aDonaRastreia` responder 500, na máquina de quem mexeu na migração. Aqui, sem transação aberta no teste, um `save` comum também confirmaria sozinho. O `saveAndFlush` continua valendo no dia em que alguém anotar a classe com `@Transactional`.",
  },
  recap: [
    "Para cada risco, o menor teste que falharia por causa dele.",
    "A fatia web não traz a sua `@Configuration`: importe a segurança e teste a recusa.",
    "Banco de teste é o de produção, na mesma versão, em contêiner.",
    "Cada combinação de dublês e propriedades sobe outro contexto. Conte-os.",
    "Desfazer a transação esconde o que o banco recusaria. Use `flush` ou grave de verdade.",
    "Simule o erro, a demora e o corpo torto. E veja o teste falhar antes de confiar nele.",
  ],
};
