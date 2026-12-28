import type { Lesson } from "@/domain/lesson";

const RECEITA = `import java.util.*;
import java.util.function.*;

/** Como criar um bean: o nome, os beans de que ele precisa e a fábrica que recebe esses beans prontos. */
record Receita(String nome, List<String> precisa, Function<List<Object>, Object> fabrica) { }
`;

/** Receitas da clínica, com um diário que anota cada criação. */
const CLINICA = `List<String> diario = new ArrayList<>(); Container c = new Container(); c.registra(new Receita("lembretes", List.of("agenda", "correio"), p -> { diario.add("lembretes"); return "lembretes" + p; })); c.registra(new Receita("correio", List.of("modelos"), p -> { diario.add("correio"); return "correio" + p; })); c.registra(new Receita("agenda", List.of("fichas"), p -> { diario.add("agenda"); return "agenda" + p; })); c.registra(new Receita("modelos", List.of(), p -> { diario.add("modelos"); return "modelos"; })); c.registra(new Receita("fichas", List.of(), p -> { diario.add("fichas"); return "fichas"; }));`;

const TENTA = (nome: string) =>
  `try { return "criou " + c.pega("${nome}"); } catch (IllegalStateException e) { return e.getMessage(); }`;

export const lesson: Lesson = {
  topicId: "be-spring-core-e-boot",
  opening:
    "A tela de vacinas da clínica veterinária abre com trinta preços, e cada preço vem do sistema do fornecedor, que é lento. Alguém pôs `@Cacheable` no método que busca o preço. O projeto compila, sobe e não reclama de nada. No registro do fornecedor, continuam chegando trinta chamadas por tela. Quem deveria ter lido aquela anotação?",
  goal: "No fim você constrói um container em miniatura, resolve a disputa entre dois beans, prevê quando uma anotação não age, lê o relatório de condições, monta a configuração de cada ambiente e revisa um arquivo de produção antes que ele exponha o sistema.",
  chapters: [
    {
      id: "quem-cria-os-objetos",
      title: "Quem cria os objetos",
      covers: ["be-spring-core-e-boot--container-e-injecao"],
      blocks: [
        {
          k: "texto",
          text: "Sem Spring, o `main` cria tudo com `new`, na ordem certa, e passa cada objeto adiante pelo construtor. Com cinco classes é tranquilo. Com trezentas, esse `main` vira um arquivo que ninguém quer abrir. O container do Spring faz o serviço: você entrega as classes, ele lê os construtores, descobre quem precisa de quem, cria na ordem e liga. Isso se chama inversão de controle, e a entrega pelo construtor é a injeção de dependências.",
        },
        {
          k: "comparacao",
          left: {
            title: "Injeção no campo",
            verdict: "evite",
            text: "Quem cria a classe num teste, com `new`, recebe `null` no campo e só descobre na primeira chamada.",
            code: {
              lang: "java",
              code: `@Service
class Lembretes {
    @Autowired
    private Agenda agenda;
}`,
            },
          },
          right: {
            title: "Injeção no construtor",
            verdict: "prefira",
            text: "O campo é `final`, o objeto nasce completo, e o teste passa um dublê sem precisar do Spring.",
            code: {
              lang: "java",
              code: `@Service
class Lembretes {
    private final Agenda agenda;

    Lembretes(Agenda agenda) {
        this.agenda = agenda;
    }
}`,
            },
          },
        },
        {
          k: "texto",
          text: "Com um construtor só, nem `@Autowired` é preciso. E o construtor vira um termômetro: se ele pede nove objetos, a classe faz coisa demais. O campo anotado esconde esse sinal.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-de-criacao",
            kind: "ordenar",
            level: "aquecimento",
            title: "A ordem de criação",
            prompt:
              "O container começa por `Lembretes`. Os construtores são estes:\n- `Lembretes(Agenda agenda, Correio correio)`\n- `Agenda(Fichas fichas)`\n- `Correio(Modelos modelos)`\n- `Fichas()` e `Modelos()`\nEle resolve os parâmetros da esquerda para a direita, e termina um antes de passar ao outro. Ponha as criações na ordem em que acontecem.",
            code: true,
            items: [
              "new Fichas()",
              "new Agenda(fichas)",
              "new Modelos()",
              "new Correio(modelos)",
              "new Lembretes(agenda, correio)",
            ],
            hints: [
              "Nenhum objeto pode ser criado antes dos que o construtor dele pede. Quem não pede ninguém?",
              "O primeiro parâmetro de `Lembretes` é a `Agenda`. Siga esse ramo até o fim antes de olhar para o `Correio`.",
            ],
            explain:
              "O último a nascer é o primeiro que foi pedido. No Spring Boot 4.2, com uma impressão em cada construtor, estas cinco classes saíram nessa ordem. Guarde a imagem: um erro de inicialização costuma falar de `Lembretes`, e a causa está no fim da corrente, em `Modelos` ou `Fichas`.",
          },
        },
      ],
    },
    {
      id: "o-que-vira-bean",
      title: "O que vira bean",
      covers: ["be-spring-core-e-boot--beans-e-escopos"],
      blocks: [
        {
          k: "texto",
          text: "Bean é um objeto que o container cria e guarda. Há dois jeitos de declarar um. Numa classe sua, ponha `@Component`, e a varredura a encontra se ela estiver no pacote da classe principal ou abaixo dele. `@Service` e `@Repository` são `@Component` com um nome que diz o papel, e o segundo ainda traduz as exceções do banco para as do Spring. Quando a classe vem de uma biblioteca, você não pode anotá-la: escreva um método `@Bean` dentro de uma classe `@Configuration`, e o objeto devolvido vira o bean.",
        },
        {
          k: "texto",
          text: "Se você não disser nada, existe uma instância de cada bean para o programa inteiro. É o escopo `singleton`. A mesma `Lembretes` atende a Ana e o Bruno ao mesmo tempo, em threads diferentes. Por isso, campo de bean guarda ferramenta, nunca dado de quem está sendo atendido.",
        },
        {
          k: "terminal",
          title: "Um bean que guarda o tutor num campo, e dois pedidos juntos",
          lines: [
            { cmd: 'curl "localhost:8080/lento?tutor=Ana&ms=600" &' },
            { cmd: 'curl "localhost:8080/lento?tutor=Bruno"' },
            { out: "oi Bruno" },
            { out: "oi Bruno" },
          ],
        },
        {
          k: "texto",
          text: "A Ana recebeu a saudação do Bruno. Troque a saudação por um prontuário e você tem um vazamento de dados que nenhum teste com uma pessoa só encontra. Dado do pedido anda por parâmetro ou variável local. Os outros escopos existem e enganam: um bean `prototype` é criado a cada vez que alguém o pede ao container, mas, injetado num `singleton`, é pedido uma vez só, na partida, e fica o mesmo para sempre.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-dado-de-quem",
            kind: "achar-linha",
            level: "pratica",
            title: "O dado de quem?",
            prompt:
              "Este serviço passou em todos os testes e, com a clínica cheia, mostrou o animal de uma pessoa para outra. Marque as duas linhas que causam isso: a que cria o lugar compartilhado e a que escreve nele.",
            lang: "java",
            code: `@Service
class Atendimento {
    private final Fichas fichas;
    private final Clock relogio;
    private Tutor tutor;

    Atendimento(Fichas fichas, Clock relogio) {
        this.fichas = fichas;
        this.relogio = relogio;
    }

    String resumo(long tutorId) {
        tutor = fichas.tutor(tutorId);
        LocalDate hoje = LocalDate.now(relogio);
        List<Animal> animais = fichas.animaisDe(tutor.id(), hoje);
        return tutor.nome() + ": " + animais.size() + " animais";
    }
}`,
            lines: [5, 13],
            hints: [
              "Há uma `Atendimento` só para todo mundo. O que nela muda a cada pedido?",
              "Compare os três campos: dois são `final` e recebem ferramentas. O terceiro é trocado dentro de `resumo`.",
            ],
            explain:
              "Entre a linha que escreve o campo e a que lê o nome, outro pedido pode trocar o tutor. O conserto é declarar `Tutor tutor = …` dentro do método: cada thread tem as suas variáveis locais. Campo `final` em todo bean faz o compilador apontar esse erro para você.",
          },
        },
      ],
    },
    {
      id: "dois-candidatos-uma-vaga",
      title: "Dois candidatos, uma vaga",
      covers: ["be-spring-core-e-boot--varios-candidatos"],
      blocks: [
        {
          k: "texto",
          text: "`Lembretes` pede um `Canal`, que é uma interface. Se ninguém a implementa, o programa não sobe, e a mensagem diz quem pediu e o que faltou. Leia de trás para a frente: tipo ausente, posição no construtor, classe.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "As três recusas mais comuns ao iniciar (Spring Boot 4.2, resumidas)",
          code: `Parameter 0 of constructor in clinica.Lembretes required a bean
of type 'clinica.Canal' that could not be found.

Parameter 0 of constructor in clinica.Lembretes required a single bean,
but 2 were found: email, sms

The dependencies of some of the beans in the application context form a cycle:
agenda, lembretes`,
          notes: [
            {
              from: 1,
              to: 2,
              text: "Falta a anotação na implementação, ela está fora do pacote varrido, ou uma condição ou perfil a deixou de fora.",
            },
            { from: 4, to: 5, text: "Duas classes servem, e o Spring não escolhe no palpite." },
            {
              from: 7,
              to: 8,
              text: "A agenda precisa dos lembretes, que precisam da agenda. Desde o Spring Boot 2.6 isso é proibido por padrão.",
            },
          ],
        },
        {
          k: "texto",
          text: 'Para a disputa há três saídas. `@Primary` numa implementação a torna a escolha padrão. `@Qualifier("sms")` no parâmetro escolhe pelo nome naquele ponto. E, quando você quer todas, peça todas: `List<Canal>` recebe as duas, e `Map<String, Canal>` usa o nome de cada bean como chave, ótimo para escolher o canal por um valor da configuração.',
        },
        {
          k: "texto",
          text: "Existe ainda um desempate discreto: sem `@Primary`, o Spring compara o nome do parâmetro com o nome dos beans. `Lembretes(Canal sms)` recebe o bean `sms`. Funciona até alguém renomear o parâmetro para `canal`, e aí o programa não sobe. Prefira escrever a escolha.",
        },
        {
          k: "texto",
          text: "Ciclo é outra história. A mensagem até conta como liberar, com `spring.main.allow-circular-references`, e avisa que é o último recurso. O ciclo diz que duas classes dividem uma responsabilidade que devia morar numa terceira. Extraia essa parte, e as duas passam a depender dela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-fica-com-a-vaga",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Quem fica com a vaga",
            prompt:
              "O Spring não roda nesta página, então você vai escrever a regra dele em Java puro. Já existe `record Candidato(String nome, boolean primario)`. Escreva `escolhe(candidatos, parametro)`, que devolve o nome do bean escolhido:\n1. Com um candidato só, é ele.\n2. Com vários, vence o único que for primário.\n3. Sem primário, vence o que tem o mesmo nome do parâmetro.\n4. Em qualquer outro caso, inclusive lista vazia ou dois primários, lança `IllegalStateException`.",
            setup: "import java.util.*;\n\nrecord Candidato(String nome, boolean primario) { }\n",
            starter: `static String escolhe(List<Candidato> candidatos, String parametro) {
    return candidatos.get(0).nome();
}

public static void main(String[] args) {
    List<Candidato> canais = List.of(new Candidato("email", false), new Candidato("sms", true));
    System.out.println(escolhe(canais, "email"));
}
`,
            solution: `static String escolhe(List<Candidato> candidatos, String parametro) {
    if (candidatos.size() == 1) return candidatos.get(0).nome();

    List<Candidato> primarios = candidatos.stream().filter(Candidato::primario).toList();
    if (primarios.size() == 1) return primarios.get(0).nome();
    if (primarios.size() > 1) {
        throw new IllegalStateException("mais de um primário: " + primarios);
    }

    for (Candidato c : candidatos) {
        if (c.nome().equals(parametro)) return c.nome();
    }
    throw new IllegalStateException("nenhuma escolha possível entre " + candidatos);
}

public static void main(String[] args) {
    List<Candidato> canais = List.of(new Candidato("email", false), new Candidato("sms", true));
    System.out.println(escolhe(canais, "email"));
}
`,
            tests: [
              {
                name: "um candidato só fica com a vaga, com qualquer nome de parâmetro",
                expr: 'escolhe(List.of(new Candidato("email", false)), "canal")',
                expect: "email",
              },
              {
                name: "o primário vence, em qualquer posição da lista",
                expr: 'escolhe(List.of(new Candidato("email", false), new Candidato("sms", true), new Candidato("carta", false)), "canal") + " " + escolhe(List.of(new Candidato("carta", true), new Candidato("sms", false)), "canal")',
                expect: "sms carta",
              },
              {
                name: "o primário vence até quem tem o nome do parâmetro",
                hint: "A regra 2 vem antes da 3.",
                expr: 'escolhe(List.of(new Candidato("email", false), new Candidato("sms", true)), "email")',
                expect: "sms",
              },
              {
                name: "sem primário, o nome do parâmetro decide",
                expr: 'escolhe(List.of(new Candidato("email", false), new Candidato("sms", false)), "sms")',
                expect: "sms",
              },
              {
                name: "sem primário e sem nome igual, recusa",
                hint: "Devolver o primeiro da lista é escolher no palpite.",
                expr: '{ try { return "escolheu " + escolhe(List.of(new Candidato("email", false), new Candidato("sms", false)), "canal"); } catch (IllegalStateException e) { return "recusou"; } }',
                expect: "recusou",
              },
              {
                name: "dois primários: recusa, mesmo que o nome combine",
                hint: "Conte os primários antes de olhar para o nome.",
                expr: '{ try { return "escolheu " + escolhe(List.of(new Candidato("email", true), new Candidato("sms", true)), "sms"); } catch (IllegalStateException e) { return "recusou"; } }',
                expect: "recusou",
              },
              {
                name: "lista vazia: recusa com a exceção pedida",
                expr: '{ try { return "escolheu " + escolhe(List.of(), "canal"); } catch (IllegalStateException e) { return "recusou"; } }',
                expect: "recusou",
              },
            ],
            hints: [
              "Separe os primários numa lista e decida pelo tamanho dela: um, mais de um, nenhum.",
              "Só quando não há primário nenhum o nome do parâmetro entra em cena.",
              "Termine o método com `throw new IllegalStateException(...)`: se chegou ali, ninguém ganhou.",
            ],
            explain:
              "As regras foram conferidas no Spring Boot 4.2 com dois beans: o primário venceu o nome do parâmetro, e dois primários derrubaram a inicialização. O valor está em falhar cedo. Um programa que não sobe é visto na hora. Um que manda SMS no lugar de e-mail aparece na conta do mês.",
          },
        },
      ],
    },
    {
      id: "o-objeto-do-meio",
      title: "O objeto do meio",
      covers: ["be-spring-core-e-boot--proxies-e-aop"],
      blocks: [
        {
          k: "texto",
          text: "Anotação é só um rótulo: sozinha, não executa nada. Alguém precisa lê-la e agir. No caso de `@Cacheable`, `@Transactional` e `@Async`, o Spring lê o rótulo ao criar o bean e entrega, no lugar do seu objeto, um proxy. O proxy tem os mesmos métodos. Quando você chama `preco`, ele olha o cache primeiro e só repassa ao objeto real se precisar.",
        },
        {
          k: "diagrama",
          caption: "Só a chamada que vem de fora passa pelo proxy",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "tela", label: "Controller" },
              { id: "proxy", label: "Proxy de Precos", hint: "olha o cache", accent: true },
              { id: "real", label: "Precos", hint: "o seu objeto" },
            ],
            edges: [
              { from: "tela", to: "proxy", label: "preco() ou total()" },
              { from: "proxy", to: "real", label: "se precisar" },
              { from: "real", to: "real", label: "this.preco()" },
            ],
          },
        },
        {
          k: "texto",
          text: "Repare na última seta. Dentro do objeto real, `this` é ele mesmo. Uma chamada de `total` para `preco` não sai da classe, então não encontra o proxy no caminho. O programa abaixo monta os dois à mão, para você contar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-fora-e-por-dentro",
            kind: "prever",
            level: "pratica",
            title: "Por fora e por dentro",
            prompt:
              "`ComCache` é uma miniatura do proxy que o Spring geraria para `Fornecedor`. `idas` conta quantas vezes o fornecedor foi consultado. O que o programa imprime? São duas linhas.",
            lang: "java",
            code: `import java.util.*;

interface Precos {
    int preco(String vacina);
    int total(List<String> vacinas);
}

class Fornecedor implements Precos {
    int idas = 0;

    public int preco(String vacina) { idas++; return 90; }

    public int total(List<String> vacinas) {
        int soma = 0;
        for (String v : vacinas) soma += this.preco(v);
        return soma;
    }
}

class ComCache implements Precos {
    private final Precos real;
    private final Map<String, Integer> guardados = new HashMap<>();

    ComCache(Precos real) { this.real = real; }

    public int preco(String vacina) { return guardados.computeIfAbsent(vacina, v -> real.preco(v)); }

    public int total(List<String> vacinas) { return real.total(vacinas); }
}

public class Main {
    public static void main(String[] args) {
        Fornecedor fornecedor = new Fornecedor();
        Precos precos = new ComCache(fornecedor);
        precos.preco("raiva");
        precos.preco("raiva");
        System.out.println(fornecedor.idas);
        precos.total(List.of("raiva", "raiva", "raiva"));
        System.out.println(fornecedor.idas);
    }
}`,
            accept: ["1\n4"],
            hints: [
              "As duas primeiras chamadas passam por `ComCache.preco`. Quantas chegam ao fornecedor?",
              "`total` é repassado inteiro. Quem é o `this` de `this.preco(v)`?",
            ],
            explain:
              "No Spring de verdade deu o mesmo: três chamadas de fora fizeram uma ida, e três feitas por dentro da classe fizeram três. É metade da abertura desta aula: a tela chamava `total`, que chamava `preco` da própria classe. Mova o método anotado para outro bean, e a chamada volta a passar pelo proxy.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Três sinais de que o proxy não está no caminho",
          text: "O método anotado é `private`, ou é chamado de outro da mesma classe, ou o objeto nasceu de um `new` seu. Nos três casos não há erro. Para conferir, imprima `precos.getClass()` onde você usa o bean: um nome com `$$SpringCGLIB$$` é um proxy. Se aparece o nome puro da classe, ninguém leu a anotação. Quando mover o método para outro bean for exagero, faça a coisa no código, sem anotação: para transação existe o `TransactionTemplate`, que recebe um lambda e a abre ali mesmo.",
        },
      ],
    },
    {
      id: "quem-ligou-o-servidor",
      title: "Quem ligou o servidor?",
      covers: [
        "be-spring-core-e-boot--autoconfiguracao",
        "be-spring-core-e-boot--starters-e-versoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "O Spring Framework é o container. O Spring Boot é quem chega com as escolhas prontas. Você acrescenta `spring-boot-starter-webmvc`, e um servidor sobe na porta 8080 sem que ninguém tenha escrito uma linha sobre ele. Um starter é só uma lista de dependências que combinam. As versões vêm alinhadas por um BOM, a lista de versões testadas juntas que o Maven importa. Por isso você declara o starter sem número de versão.",
        },
        {
          k: "texto",
          text: "Comece em start.spring.io, que gera o projeto já montado. Na linha 4 do Spring Boot, o mínimo é Java 17, os pacotes são `jakarta.*` e os starters foram divididos por tecnologia: a web é `starter-webmvc`, e o antigo `starter-web` está descontinuado. Um tutorial com `javax.servlet` ou `javax.persistence` é da época do Boot 2.",
        },
        {
          k: "texto",
          text: "Quem age é a autoconfiguração: classes `@Configuration` da própria biblioteca, cada uma com condições. Existe tal classe no projeto? Existe tal propriedade? E a mais importante: já existe um bean desse tipo? As suas classes são lidas primeiro. Declare o seu `CacheManager`, e a do Boot vê que o lugar está ocupado e se retira. É assim que se troca uma peça, sem desligar o resto.",
        },
        {
          k: "texto",
          text: "Para saber o que agiu, suba com `java -jar clinica.jar --debug`. O relatório tem as que agiram, em `Positive matches`, e as que não agiram, em `Negative matches`, com o motivo de cada uma.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "leia-a-condicao",
            kind: "quiz",
            level: "pratica",
            title: "Leia a condição que falhou",
            prompt:
              "O método com `@Cacheable` já foi para outro bean, e o fornecedor continua recebendo todas as chamadas. O relatório de condições mostra:\n- `CacheAutoConfiguration: Did not match: @ConditionalOnBean (types: CacheAspectSupport) did not find any beans`\n- `Matched: @ConditionalOnClass found required class CacheManager`\nO que falta?",
            options: [
              {
                text: "Pôr `@EnableCaching` numa classe de configuração",
                correct: true,
                feedback:
                  "É essa anotação que registra a peça `CacheAspectSupport`, a que lê `@Cacheable`. Sem ela, o rótulo existe e ninguém o lê.",
              },
              {
                text: "Acrescentar o starter de cache às dependências",
                correct: false,
                feedback:
                  "A segunda linha diz que a classe `CacheManager` foi encontrada, então a biblioteca já está no projeto.",
              },
              {
                text: "Declarar um `CacheManager` próprio com `@Bean`",
                correct: false,
                feedback:
                  "Isso dá um lugar para guardar os valores. Continua faltando quem intercepte a chamada e consulte esse lugar.",
              },
              {
                text: "Excluir `CacheAutoConfiguration`, que está com erro",
                correct: false,
                feedback:
                  "`Did not match` não é erro. É a autoconfiguração dizendo por que ficou de fora. Excluí-la só apaga a pista.",
              },
            ],
            hints: [
              "Uma condição passou e a outra não. O que a que passou já garante?",
              "Falta um bean, e não uma classe. Que anotação manda o Spring prestar atenção em `@Cacheable`?",
            ],
            explain:
              "Era a outra metade da abertura. Este é o trecho real do Spring Boot 4.2 para um projeto com o starter e sem `@EnableCaching`, só com os nomes encurtados. Agendamento e execução assíncrona seguem o mesmo molde, com `@EnableScheduling` e `@EnableAsync`.",
          },
        },
      ],
    },
    {
      id: "o-mesmo-programa-em-tres-lugares",
      title: "O mesmo programa em três lugares",
      covers: [
        "be-spring-core-e-boot--configuracao-externa",
        "be-spring-core-e-boot--perfis-e-segredos",
      ],
      blocks: [
        {
          k: "texto",
          text: "O arquivo que você testou é o que vai para produção. O que muda é a configuração, e ela vem de fora. O Spring Boot junta várias fontes e, quando a mesma chave aparece em mais de uma, vale a mais forte:",
        },
        {
          k: "tabela",
          caption: "As fontes que você mais usa, da mais fraca para a mais forte",
          head: ["Fonte", "Exemplo"],
          rows: [
            ["Arquivo dentro do jar", "`server.port: 8080` em `application.yml`"],
            ["Arquivo do perfil ativo", "`application-homologacao.yml`"],
            ["Variável de ambiente", "`SERVER_PORT=8081`"],
            ["Propriedade do Java", "`-Dserver.port=8082`"],
            ["Argumento de linha de comando", "`--server.port=8083`"],
          ],
        },
        {
          k: "texto",
          text: "Para virar variável de ambiente, a chave troca ponto por sublinhado, perde os hifens e vai para maiúsculas: `spring.main.log-startup-info` vira `SPRING_MAIN_LOGSTARTUPINFO`. Um perfil, ligado com `SPRING_PROFILES_ACTIVE=homologacao`, acrescenta o arquivo daquele ambiente e pode ligar beans marcados com `@Profile`. Use-o para diferença de ambiente, como o endereço de um serviço. Regra de negócio com `if` de perfil é código que só roda em produção.",
        },
        {
          k: "texto",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é o marcador do Spring, não template do JavaScript
          text: 'Dentro do código, `@Value("${server.port}")` espalhado em vinte classes esconde o que o programa precisa para viver. Reúna num record. A classe principal leva `@ConfigurationPropertiesScan`, e a validação pede o `spring-boot-starter-validation`:',
        },
        {
          k: "codigo",
          lang: "java",
          title: "Configuração com tipo e com regra",
          code: `@Validated
@ConfigurationProperties("fornecedor")
record FornecedorProps(
        @NotNull URI endereco,
        @Positive int tentativas,
        @DefaultValue("2s") Duration espera) { }`,
          notes: [
            {
              from: 1,
              text: "Sem `@Validated`, as regras dos campos são ignoradas e o programa sobe com valor nulo.",
            },
            {
              from: 6,
              text: "O texto `2s` já chega como `Duration`. Valor padrão é para o que é opcional.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-configuracao-do-lembrete",
            kind: "lacunas",
            level: "pratica",
            title: "A configuração do lembrete",
            prompt:
              "Complete a configuração do lembrete de vacina. O remetente é obrigatório, e um texto só com espaços também não serve. A antecedência vai de 1 a 30 dias. A última linha muda a antecedência para 14 em produção, sem mexer no arquivo.",
            lang: "java",
            template: `@Validated
@{{1}}("lembrete")
record LembreteProps(
        @{{2}} String remetente,
        @Min(1) @{{3}}(30) int diasAntes) { }

// application.yml
// lembrete:
//   remetente: Clínica Focinho
//   {{4}}: 7

// variável de ambiente em produção
// {{5}}=14`,
            blanks: [
              { accept: ["ConfigurationProperties"] },
              { accept: ["NotBlank"] },
              { accept: ["Max"] },
              { accept: ["dias-antes", "diasAntes", "dias_antes"] },
              {
                accept: ["LEMBRETE_DIASANTES", "LEMBRETE_DIAS_ANTES"],
                ignoreCase: true,
              },
            ],
            hints: [
              "`@NotNull` deixa passar texto vazio, e `@NotEmpty` deixa passar três espaços. Qual sobra?",
              "No arquivo, a forma recomendada separa as palavras com hífen. Na variável, o prefixo `lembrete` entra no nome.",
              "Lacuna 4: `dias-antes`. Lacuna 5: ponto vira sublinhado, o hífen some, tudo em maiúsculas.",
            ],
            explain:
              "Com `LEMBRETE_REMETENTE` vazia e a antecedência em 90, o Spring Boot 4.2 não sobe e lista os dois problemas de uma vez, com a origem de cada valor. O Boot é tolerante com nomes: `diasAntes` e `dias_antes` também ligam. Adote uma forma só, para que a busca no projeto ache tudo.",
          },
        },
        {
          k: "texto",
          text: "Senha e chave não entram no repositório, nem no arquivo de um perfil. Quem as entrega é o ambiente: variável, arquivo montado pela plataforma ou cofre de segredos. E o programa deve recusar a partida se faltarem. Aqui há uma armadilha, conferida no Boot 4.2:",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O marcador que passa na validação",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é o marcador do Spring, não template do JavaScript
          text: "Escrever `chave: ${CHAVE_SMS}` no arquivo parece exigir a variável. Em `@ConfigurationProperties`, se ela não existe, o campo recebe o próprio texto `${CHAVE_SMS}`, que passa por `@NotBlank`, e o programa sobe. Com valor reserva, `${CHAVE_SMS:teste}`, sobe com a chave de teste. Não escreva a linha: a variável `LEMBRETE_CHAVE` liga sozinha no campo `chave`, e a falta dela derruba a partida.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-fonte-mais-forte",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "A fonte mais forte",
            prompt:
              "Escreva `monta(obrigatorias, argumentos, ambiente, arquivo)`, uma miniatura da configuração do Spring Boot. Os três últimos são `Map<String, String>`. Ela devolve um mapa só com as chaves obrigatórias, cada uma com o seu valor:\n- argumento vence ambiente, que vence arquivo;\n- no ambiente, a chave aparece como variável: `lembrete.dias-antes` é `LEMBRETE_DIASANTES`;\n- a fonte mais forte vence mesmo com valor vazio;\n- valor ausente, vazio ou só com espaços conta como faltando;\n- se algo falta, lança `IllegalStateException` com a mensagem `faltam: a, b`, com todas as chaves que faltam, na ordem de `obrigatorias`.",
            starter: `import java.util.*;

static Map<String, String> monta(List<String> obrigatorias, Map<String, String> argumentos,
                                 Map<String, String> ambiente, Map<String, String> arquivo) {
    Map<String, String> pronta = new LinkedHashMap<>();
    for (String chave : obrigatorias) {
        pronta.put(chave, arquivo.get(chave));
    }
    return pronta;
}

public static void main(String[] args) {
    System.out.println(monta(List.of("lembrete.dias-antes"),
            Map.of(), Map.of("LEMBRETE_DIASANTES", "14"), Map.of("lembrete.dias-antes", "7")));
}
`,
            solution: `import java.util.*;

static Map<String, String> monta(List<String> obrigatorias, Map<String, String> argumentos,
                                 Map<String, String> ambiente, Map<String, String> arquivo) {
    Map<String, String> pronta = new LinkedHashMap<>();
    List<String> faltam = new ArrayList<>();
    for (String chave : obrigatorias) {
        String variavel = chave.replace('.', '_').replace("-", "").toUpperCase(Locale.ROOT);
        String valor = arquivo.get(chave);
        if (ambiente.containsKey(variavel)) valor = ambiente.get(variavel);
        if (argumentos.containsKey(chave)) valor = argumentos.get(chave);

        if (valor == null || valor.isBlank()) faltam.add(chave);
        else pronta.put(chave, valor);
    }
    if (!faltam.isEmpty()) {
        throw new IllegalStateException("faltam: " + String.join(", ", faltam));
    }
    return pronta;
}

public static void main(String[] args) {
    System.out.println(monta(List.of("lembrete.dias-antes"),
            Map.of(), Map.of("LEMBRETE_DIASANTES", "14"), Map.of("lembrete.dias-antes", "7")));
}
`,
            tests: [
              {
                name: "sem nada de fora, vale o arquivo",
                expr: 'monta(List.of("porta", "lembrete.remetente"), Map.of(), Map.of(), Map.of("porta", "8080", "lembrete.remetente", "Focinho")).equals(Map.of("porta", "8080", "lembrete.remetente", "Focinho"))',
                expect: "true",
              },
              {
                name: "chave que ninguém pediu fica de fora",
                expr: 'monta(List.of("porta"), Map.of("debug", "true"), Map.of(), Map.of("porta", "8080", "cor", "azul"))',
                expect: "{porta=8080}",
              },
              {
                name: "o ambiente vence o arquivo, com o nome convertido",
                hint: "Ponto vira sublinhado e hífen some: `LEMBRETE_DIASANTES`.",
                expr: 'monta(List.of("lembrete.dias-antes"), Map.of(), Map.of("LEMBRETE_DIASANTES", "14"), Map.of("lembrete.dias-antes", "7"))',
                expect: "{lembrete.dias-antes=14}",
              },
              {
                name: "chave com vários pontos e hifens também é convertida",
                expr: 'monta(List.of("a.b-c.d-e-f"), Map.of(), Map.of("A_BC_DEF", "ok"), Map.of())',
                expect: "{a.b-c.d-e-f=ok}",
              },
              {
                name: "o argumento vence os outros dois",
                expr: 'monta(List.of("server.port"), Map.of("server.port", "1"), Map.of("SERVER_PORT", "2"), Map.of("server.port", "3"))',
                expect: "{server.port=1}",
              },
              {
                name: "variável vazia vence o arquivo e conta como faltando",
                hint: "`containsKey` diz se a fonte falou. Não volte para uma fonte mais fraca.",
                expr: '{ try { return "" + monta(List.of("chave"), Map.of(), Map.of("CHAVE", ""), Map.of("chave", "x")); } catch (IllegalStateException e) { return e.getMessage(); } }',
                expect: "faltam: chave",
              },
              {
                name: "argumento só com espaços também conta como faltando",
                expr: '{ try { return "" + monta(List.of("chave"), Map.of("chave", "  "), Map.of("CHAVE", "y"), Map.of("chave", "x")); } catch (IllegalStateException e) { return e.getMessage(); } }',
                expect: "faltam: chave",
              },
              {
                name: "todas as que faltam, na ordem pedida",
                hint: "Junte tudo numa lista e só lance depois do laço.",
                expr: '{ try { return "" + monta(List.of("sms.chave", "porta", "banco.url"), Map.of(), Map.of(), Map.of("porta", "8080")); } catch (IllegalStateException e) { return e.getMessage(); } }',
                expect: "faltam: sms.chave, banco.url",
              },
            ],
            hints: [
              "Comece pelo valor mais fraco e deixe cada fonte mais forte escrever por cima.",
              "Para converter: `chave.replace('.', '_').replace(\"-\", \"\").toUpperCase()`.",
              'Guarde as que faltam numa lista. Depois do laço, `String.join(", ", faltam)` monta a mensagem.',
            ],
            explain:
              "Listar tudo o que falta poupa quatro tentativas de publicação para achar quatro variáveis. E a variável vazia que vence o arquivo não é exagero do exercício: no Spring Boot, `LEMBRETE_REMETENTE=` apaga o valor do arquivo. Acontece quando o segredo existe no painel e ninguém o preencheu.",
          },
        },
      ],
    },
    {
      id: "no-ar-e-a-vista",
      title: "No ar, e à vista",
      covers: ["be-spring-core-e-boot--actuator-e-ciclo-de-vida"],
      blocks: [
        {
          k: "texto",
          text: "Agora dá para contar a partida inteira: o Boot lê a configuração, varre as classes, aplica as condições da autoconfiguração, cria os beans, injeta, embrulha em proxy quem precisa e só então abre a porta. Um método `@PostConstruct` roda logo depois da injeção daquele bean, e `@PreDestroy`, antes de ele ser descartado.",
        },
        {
          k: "texto",
          text: "A saída também tem ordem. Ao receber `SIGTERM`, o sinal que o `kill` e as plataformas mandam, o servidor para de aceitar conexões e espera os pedidos em andamento, por até 30 segundos no padrão. Esse encerramento ordenado vem ligado desde o Spring Boot 3.4. Testado: um pedido de dois segundos, começado antes do `kill`, terminou com 200, e um novo foi recusado. Com `kill -9` não há despedida.",
        },
        {
          k: "texto",
          text: "O Actuator acrescenta endereços para acompanhar o programa: `health` para a plataforma saber se ele está vivo, `metrics`, `conditions` com o relatório do `--debug`, `beans` e `env`. Por padrão, só o `health` atende por HTTP. Valores em `env` saem como `******`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O asterisco que abre a casa",
          text: '`exposure.include: "*"` publica todos os que estão liberados, e sem Spring Security ninguém pede senha. Num teste, qualquer um lia a lista de beans e, com um `POST` em `loggers`, mudava o nível de log do sistema. Liste os que usa, exija autenticação e, se puder, ponha a gestão numa porta interna, com `management.server.port`.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-arquivo-de-producao",
            kind: "achar-linha",
            level: "pratica",
            title: "O arquivo de produção",
            prompt:
              "Revise este `application-producao.yml`. Marque as três linhas que precisam mudar antes de publicar:\n- a que deixa o programa subir mesmo sem a chave verdadeira;\n- a que publica endereços de gestão demais;\n- a que tira a máscara dos valores.",
            lang: "yaml",
            code: `server:
  port: 8080
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s
management:
  server:
    port: 9090
  endpoints:
    web:
      exposure:
        include: "*"
  endpoint:
    env:
      show-values: always
lembrete:
  remetente: Clínica Focinho
  chave: \${CHAVE_SMS:chave-de-teste}
  dias-antes: 7`,
            lines: [12, 15, 18],
            hints: [
              "Procure o que aceita tudo, o que mostra sempre e o que tem um plano B.",
              // biome-ignore lint/suspicious/noTemplateCurlyInString: é o marcador do Spring, não template do JavaScript
              "Depois do `:` dentro de `${…}` vem o valor usado quando a variável não existe.",
            ],
            explain:
              "A chave de teste é a mais traiçoeira: o programa sobe verde e nenhum lembrete sai. Apague a linha e deixe `LEMBRETE_CHAVE` vir do ambiente. A porta 9090 separada ajuda, mas só se a rede não a expuser. E `show-values: when-authorized` mostra o valor apenas a quem tem permissão.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "um-container-em-miniatura",
    kind: "codigo",
    runtime: "java",
    level: "desafio",
    title: "Um container em miniatura",
    prompt:
      "Escreva a classe `Container`. Já existe `record Receita(String nome, List<String> precisa, Function<List<Object>, Object> fabrica)`: o nome do bean, os nomes de que ele precisa e a fábrica, que recebe esses beans prontos e devolve o objeto. A classe tem `registra(receita)` e `pega(nome)`:\n1. `pega` cria antes o que a receita precisa, na ordem da lista, e entrega à fábrica os objetos nessa mesma ordem.\n2. Cada bean é criado uma vez só. Quem pede de novo recebe o mesmo objeto.\n3. Nome sem receita lança `IllegalStateException` com `falta sms`, em que `sms` é o bean que não existe.\n4. Ciclo lança `IllegalStateException` com o caminho, que começa e termina no bean repetido: `ciclo: a -> b -> a`.\n5. Depois de um erro, o container continua funcionando, e repetir o pedido dá o mesmo erro.",
    setup: RECEITA,
    starter: `import java.util.*;

class Container {
    private final Map<String, Receita> receitas = new HashMap<>();

    void registra(Receita r) {
        receitas.put(r.nome(), r);
    }

    Object pega(String nome) {
        Receita r = receitas.get(nome);
        List<Object> prontos = new ArrayList<>();
        for (String p : r.precisa()) prontos.add(pega(p));
        return r.fabrica().apply(prontos);
    }
}
`,
    solution: `import java.util.*;

class Container {
    private final Map<String, Receita> receitas = new HashMap<>();
    private final Map<String, Object> beans = new HashMap<>();
    private final List<String> emCriacao = new ArrayList<>();

    void registra(Receita r) {
        receitas.put(r.nome(), r);
    }

    Object pega(String nome) {
        if (beans.containsKey(nome)) return beans.get(nome);

        int inicio = emCriacao.indexOf(nome);
        if (inicio >= 0) {
            List<String> volta = new ArrayList<>(emCriacao.subList(inicio, emCriacao.size()));
            volta.add(nome);
            throw new IllegalStateException("ciclo: " + String.join(" -> ", volta));
        }
        Receita r = receitas.get(nome);
        if (r == null) throw new IllegalStateException("falta " + nome);

        emCriacao.add(nome);
        try {
            List<Object> prontos = new ArrayList<>();
            for (String p : r.precisa()) prontos.add(pega(p));
            Object bean = r.fabrica().apply(prontos);
            beans.put(nome, bean);
            return bean;
        } finally {
            emCriacao.remove(emCriacao.size() - 1);
        }
    }
}
`,
    tests: [
      {
        name: "cria as dependências antes, na ordem da lista",
        expr: `{ ${CLINICA} c.pega("lembretes"); return diario; }`,
        expect: "[fichas, agenda, modelos, correio, lembretes]",
      },
      {
        name: "a fábrica recebe os objetos prontos, na ordem da receita",
        expr: `{ ${CLINICA} return c.pega("lembretes"); }`,
        expect: "lembretes[agenda[fichas], correio[modelos]]",
      },
      {
        name: "cada bean nasce uma vez, mesmo pedido por dois caminhos",
        hint: "Guarde o objeto pronto e procure nele antes de criar.",
        expr: `{ ${CLINICA} Object antes = c.pega("fichas"); c.pega("lembretes"); c.pega("agenda"); return diario + " " + (antes == c.pega("fichas")); }`,
        expect: "[fichas, agenda, modelos, correio, lembretes] true",
      },
      {
        name: "dois beans que dividem um terceiro não são um ciclo",
        hint: "Quem já terminou de ser criado não está mais em criação.",
        expr: `{ Container c = new Container(); c.registra(new Receita("a", List.of("b", "x"), p -> "a" + p)); c.registra(new Receita("b", List.of("x"), p -> "b" + p)); c.registra(new Receita("x", List.of(), p -> "x")); ${TENTA("a")} }`,
        expect: "criou a[b[x], x]",
      },
      {
        name: "o que falta é nomeado, e não quem pediu",
        expr: `{ Container c = new Container(); c.registra(new Receita("lembretes", List.of("canal"), p -> "l")); c.registra(new Receita("canal", List.of("sms"), p -> "c")); ${TENTA("lembretes")} }`,
        expect: "falta sms",
      },
      {
        name: "ciclo é acusado com o caminho",
        hint: "Se o nome pedido já está em criação, a corrente deu a volta. Sem essa conferência, o programa se chama até estourar a pilha.",
        expr: `{ Container c = new Container(); c.registra(new Receita("a", List.of("b"), p -> "a")); c.registra(new Receita("b", List.of("a"), p -> "b")); ${TENTA("a")} }`,
        expect: "ciclo: a -> b -> a",
      },
      {
        name: "quem só leva ao ciclo não aparece no caminho",
        hint: "Corte a corrente no lugar em que o nome repetido aparece pela primeira vez.",
        expr: `{ Container c = new Container(); c.registra(new Receita("tela", List.of("a"), p -> "t")); c.registra(new Receita("a", List.of("b"), p -> "a")); c.registra(new Receita("b", List.of("d"), p -> "b")); c.registra(new Receita("d", List.of("a"), p -> "d")); ${TENTA("tela")} }`,
        expect: "ciclo: a -> b -> d -> a",
      },
      {
        name: "bean que precisa de si mesmo é ciclo",
        expr: `{ Container c = new Container(); c.registra(new Receita("a", List.of("a"), p -> "a")); ${TENTA("a")} }`,
        expect: "ciclo: a -> a",
      },
      {
        name: "repetir o pedido depois do erro dá o mesmo erro",
        hint: "A lista de quem está em criação precisa ser limpa também quando dá errado. Lembre do `finally`.",
        expr: `{ Container c = new Container(); c.registra(new Receita("lembretes", List.of("sms"), p -> "l")); try { c.pega("lembretes"); } catch (IllegalStateException e) { } ${TENTA("lembretes")} }`,
        expect: "falta sms",
      },
      {
        name: "depois de um ciclo, repetir o pedido acusa o mesmo caminho",
        expr: `{ Container c = new Container(); c.registra(new Receita("tela", List.of("a"), p -> "t")); c.registra(new Receita("a", List.of("b"), p -> "a")); c.registra(new Receita("b", List.of("a"), p -> "b")); try { c.pega("tela"); } catch (IllegalStateException e) { } ${TENTA("tela")} }`,
        expect: "ciclo: a -> b -> a",
      },
      {
        name: "depois do erro, registrar o que faltava resolve",
        expr: `{ Container c = new Container(); c.registra(new Receita("lembretes", List.of("sms"), p -> "l" + p)); try { c.pega("lembretes"); } catch (IllegalStateException e) { } c.registra(new Receita("sms", List.of(), p -> "sms")); ${TENTA("lembretes")} }`,
        expect: "criou l[sms]",
      },
    ],
    hints: [
      "Você precisa de três memórias: as receitas, os beans prontos e os nomes que estão sendo criados agora, em ordem.",
      "Em `pega`, nesta ordem: já está pronto? Está em criação? Existe receita? Só então crie.",
      "Ponha o nome na lista antes de resolver as dependências e tire-o num `finally`. O caminho do ciclo é o trecho da lista a partir do nome repetido, mais ele de novo.",
    ],
    explain:
      "É o miolo do Spring, sem a varredura e sem os proxies. Quem lê os construtores no container de verdade é a reflexão, que você viu em Java moderno, e ele cria os beans `singleton` já na partida, em vez de esperar o primeiro pedido. Por isso um bean que falta derruba a inicialização, e não a primeira cliente da manhã.",
  },
  recap: [
    "O container lê os construtores e cria de baixo para cima. Injete pelo construtor, em campo `final`.",
    "Há uma instância de cada bean para todos os pedidos. Dado do pedido fica em parâmetro ou variável local.",
    "`@Cacheable`, `@Transactional` e `@Async` agem num proxy. Chamada de dentro da mesma classe não passa por ele.",
    "`--debug` mostra por que cada autoconfiguração agiu ou não. Declarar o seu bean troca a peça padrão.",
    "Argumento vence variável, que vence arquivo. Segredo obrigatório vem do ambiente, e a falta dele derruba a partida.",
    "Exponha no Actuator só o que usa, com autenticação.",
  ],
};
