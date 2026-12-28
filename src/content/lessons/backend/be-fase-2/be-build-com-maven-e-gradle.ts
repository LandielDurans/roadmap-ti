import type { Lesson } from "@/domain/lesson";

const MVNW = `#!/bin/bash
# Dublê do mvnw para este exercício: lê a versão fixada e finge que baixou.
conf="$(dirname "$0")/.mvn/wrapper/maven-wrapper.properties"
if [ ! -r "$conf" ]; then
  echo "mvnw: cannot read $conf" >&2
  exit 1
fi
url=$(grep '^distributionUrl=' "$conf" | cut -d= -f2-)
pasta=$(basename "$(dirname "$url")")
arquivo=$(basename "$url" -bin.zip)
if [ "apache-maven-$pasta" != "$arquivo" ]; then
  echo "wget: Failed to fetch $url: 404 Not Found" >&2
  exit 1
fi
echo "Apache Maven $pasta"
`;

const WRAPPER_PROPERTIES = `wrapperVersion=3.4.0
distributionType=only-script
distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip
`;

export const lesson: Lesson = {
  topicId: "be-build-com-maven-e-gradle",
  opening:
    "Você acrescentou uma biblioteca ao projeto, a que cuida das conexões com o banco. Compilou, os testes passaram, a aplicação subiu. Só que os registros sumiram: nem uma linha no log, em servidor nenhum. Ninguém mexeu na configuração de log, e a biblioteca nova não tem nada a ver com isso. Ou tem?",
  goal: "No fim você diz o que o build faz em cada fase, põe cada dependência no escopo certo, descobre por que uma versão ganhou da outra e as alinha com um BOM, deixa o wrapper pronto para um clone limpo e revisa um `pom.xml` antes do merge.",
  chapters: [
    {
      id: "o-projeto-que-se-monta-sozinho",
      title: "O projeto que se monta sozinho",
      covers: ["be-build-com-maven-e-gradle--estrutura-e-coordenadas"],
      blocks: [
        {
          k: "texto",
          text: "Build é a receita que sai do código e chega ao arquivo que roda em produção: baixar bibliotecas, compilar, testar, empacotar. Maven e Gradle fazem isso com pouca configuração porque combinam onde cada coisa fica. O código está em `src/main/java`, os testes em `src/test/java`, e o que sai vai para `target` (Maven) ou `build` (Gradle), pastas que se apagam sem medo e ficam fora do Git.",
        },
        {
          k: "texto",
          text: "Toda biblioteca tem um endereço de três partes, as coordenadas: grupo, artefato e versão. O seu projeto também tem as dele. A ferramenta procura esse endereço na pasta local, `~/.m2/repository` no Maven, e depois no repositório central. Empresas costumam pôr no meio um repositório interno, que guarda cópia do que já foi baixado e publica as bibliotecas da casa.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "pom.xml",
          code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.loja</groupId>
  <artifactId>pedidos</artifactId>
  <version>1.4.0</version>

  <properties>
    <maven.compiler.release>21</maven.compiler.release>
  </properties>

  <dependencies>
    <dependency>
      <groupId>com.zaxxer</groupId>
      <artifactId>HikariCP</artifactId>
      <version>5.1.0</version>
    </dependency>
    <dependency>
      <groupId>ch.qos.logback</groupId>
      <artifactId>logback-classic</artifactId>
      <version>1.5.38</version>
    </dependency>
  </dependencies>
</project>`,
          notes: [
            {
              from: 3,
              to: 5,
              text: "As coordenadas do seu projeto. O pacote vai se chamar `pedidos-1.4.0.jar`.",
            },
            { from: 8, text: "O mesmo número que você passaria ao `javac --release`." },
            {
              from: 12,
              to: 21,
              text: "Conexões com o banco (HikariCP) e registro (Logback). Este é o projeto da abertura, inteiro. O defeito já está nele.",
            },
          ],
        },
        {
          k: "texto",
          text: "Projeto que cresce se divide em módulos: um `pom.xml` pai lista `dominio` e `app`, e cada um tem o seu. Declare no `app` que ele depende do `dominio`, e a ferramenta compila os dois na ordem certa, seja qual for a ordem da lista. A divisão também protege: o código do domínio não consegue importar nada do que só o `app` declara.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Versão fixa, sempre",
          text: "O Maven aceita `LATEST` e intervalos como `[42.7,)`, que pegam a mais nova do dia. O build de sexta e o de segunda passam a ser programas diferentes, com o mesmo código. Escreva o número, e deixe um robô propor a troca: ele aparece no último capítulo.",
        },
      ],
    },
    {
      id: "uma-fase-puxa-as-anteriores",
      title: "Uma fase puxa as anteriores",
      covers: ["be-build-com-maven-e-gradle--ciclo-do-maven"],
      blocks: [
        {
          k: "texto",
          text: "O ciclo do Maven é uma fila de fases: `validate`, `compile`, `test`, `package`, `verify`, `install`. Pedir uma executa todas as que vêm antes. A fase em si não faz nada. Quem trabalha são os plugins, cada um com objetivos (goals) presos a uma fase. O log mostra o plugin e o objetivo de cada passo:",
        },
        {
          k: "terminal",
          title: "O que `mvn package` executa (só as linhas dos plugins)",
          lines: [
            { cmd: "mvn package" },
            {
              out: "[INFO] --- resources:3.5.0:resources (default-resources) @ pedidos ---\n[INFO] --- compiler:3.16.0:compile (default-compile) @ pedidos ---\n[INFO] --- resources:3.5.0:testResources (default-testResources) @ pedidos ---\n[INFO] --- compiler:3.16.0:testCompile (default-testCompile) @ pedidos ---\n[INFO] --- surefire:3.6.1:test (default-test) @ pedidos ---\n[INFO] --- jar:3.5.1:jar (default-jar) @ pedidos ---\n[INFO] BUILD SUCCESS",
            },
          ],
        },
        {
          k: "texto",
          text: "Leia `surefire:3.6.1:test` como plugin, versão e objetivo. `install` copia o pacote para a sua `~/.m2`, para outro projeto da mesma máquina usar. No dia a dia, prefira `mvn verify`: a documentação do Maven o indica como a fase a chamar na dúvida, porque inclui os testes de integração e as conferências de qualidade.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-caminho-do-verify",
            title: "Do código ao pacote conferido",
            level: "aquecimento",
            prompt:
              "O projeto tem testes unitários e testes de integração, e alguém rodou `mvn verify` depois de apagar a pasta `target`. Ponha em ordem o que acontece.",
            items: [
              "Compila `src/main/java`",
              "Compila `src/test/java`, que usa as classes do projeto",
              "Roda os testes unitários",
              "Monta `pedidos-1.4.0.jar`",
              "Roda os testes de integração",
              "Reprova o build se algum teste de integração falhou",
            ],
            hints: [
              "Um teste só compila se a classe que ele testa já existe compilada.",
              "Os testes de integração vêm depois de `package`, porque podem precisar do pacote pronto.",
            ],
            explain:
              "Os unitários vêm antes do pacote para falhar cedo e barato. Se um deles quebra, o `.jar` nem é montado. A última etapa parece óbvia, e no capítulo sobre qualidade você vai ver o que acontece quando ela falta.",
          },
        },
      ],
    },
    {
      id: "quem-vai-junto",
      title: "Quem vai junto no pacote",
      covers: ["be-build-com-maven-e-gradle--escopos-e-transitivas"],
      blocks: [
        {
          k: "texto",
          text: "Nem toda biblioteca precisa ir para produção. O escopo diz em que momentos ela fica disponível, e errar nele ou engorda o pacote ou derruba a aplicação na primeira consulta.",
        },
        {
          k: "tabela",
          caption: "Escopos do Maven e os nomes no Gradle",
          head: ["Escopo", "Compila o seu código?", "Vai para produção?", "Gradle"],
          rows: [
            ["`compile` (o padrão)", "sim", "sim", "`implementation` ou `api`"],
            ["`runtime`", "não", "sim", "`runtimeOnly`"],
            ["`provided`", "sim", "não: o servidor já traz", "`compileOnly`"],
            ["`test`", "só os testes", "não", "`testImplementation`"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "cada-uma-no-seu-escopo",
            title: "Cada uma no seu escopo",
            level: "pratica",
            prompt:
              "Complete os três escopos deste `pom.xml` (as versões foram omitidas).\n- O driver do PostgreSQL: o seu código só usa as interfaces do Java, e o driver é carregado quando a aplicação roda.\n- A API de Servlet: o seu código compila com ela, e o servidor em que a aplicação é instalada já a traz.\n- O JUnit: só os testes usam.",
            lang: "texto",
            template: `<dependency>
  <groupId>org.postgresql</groupId>
  <artifactId>postgresql</artifactId>
  <scope>{{1}}</scope>
</dependency>
<dependency>
  <groupId>jakarta.servlet</groupId>
  <artifactId>jakarta.servlet-api</artifactId>
  <scope>{{2}}</scope>
</dependency>
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <scope>{{3}}</scope>
</dependency>`,
            blanks: [{ accept: ["runtime"] }, { accept: ["provided"] }, { accept: ["test"] }],
            hints: [
              "Faça duas perguntas para cada uma: o meu código compila sem ela? Ela precisa ir junto?",
              "Quem é necessário só na execução está na segunda linha da tabela. Quem o servidor fornece está na terceira.",
            ],
            explain:
              "Com `runtime`, ninguém do time importa por engano uma classe do driver e se prende a ele. Com `provided`, o pacote não leva uma segunda cópia da API que brigaria com a do servidor. Com `test`, usar JUnit no código principal vira erro de compilação: `package org.junit.jupiter.api does not exist`.",
          },
        },
        {
          k: "texto",
          text: "Você declarou duas bibliotecas e recebeu quatro. As que vêm a reboque são as transitivas: o HikariCP usa a `slf4j-api`, então ela entra também. `mvn dependency:tree` mostra quem trouxe quem, e `gradle dependencies` faz o mesmo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-vao-junto",
            title: "Quantas vão para produção?",
            level: "pratica",
            prompt:
              "Esta é a árvore de um projeto, com o escopo no fim de cada linha:\n- `com.zaxxer:HikariCP:jar:5.1.0:compile`, que traz `org.slf4j:slf4j-api:jar:2.0.18:compile`\n- `ch.qos.logback:logback-classic:jar:1.5.38:compile`, que traz `ch.qos.logback:logback-core:jar:1.5.38:compile`\n- `org.postgresql:postgresql:jar:42.7.7:runtime`, que traz `org.checkerframework:checker-qual:jar:3.49.3:runtime`\n- `jakarta.servlet:jakarta.servlet-api:jar:6.1.0:provided`\n- `org.junit.jupiter:junit-jupiter:jar:6.1.3:test`, que traz outras, todas `test`\nQuantas bibliotecas acompanham a aplicação em produção?",
            answer: 6,
            tolerance: 0,
            unit: "bibliotecas",
            hints: [
              "A transitiva conta igual à declarada. Olhe a última palavra de cada uma.",
              "Vão os escopos `compile` e `runtime`. Ficam de fora `provided` e `test`.",
            ],
            explain:
              "São três declaradas e três que vieram junto. Metade do que roda em produção não aparece no seu `pom.xml`, e é por isso que a árvore, e não o arquivo, responde o que a aplicação carrega.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "`api` ou `implementation`?",
          text: "No Gradle, quem escreve biblioteca escolhe o que vaza. Se um método público devolve um tipo da dependência, use `api`, porque quem usa a sua biblioteca precisa dele para compilar. No resto, `implementation`: quem usa não a enxerga, e você pode trocá-la sem quebrar ninguém.",
        },
      ],
    },
    {
      id: "duas-versoes-uma-vaga",
      title: "Duas versões, uma vaga",
      covers: ["be-build-com-maven-e-gradle--conflitos-e-bom"],
      blocks: [
        {
          k: "texto",
          text: "Hora de achar os registros. O HikariCP 5.1.0 pede a `slf4j-api` 1.7.36. O Logback 1.5.38 pede a 2.0.17. Só uma pode ser carregada, então a ferramenta escolhe. A opção `-Dverbose` mostra também quem perdeu:",
        },
        {
          k: "terminal",
          title: "Quem trouxe, quem ganhou e o efeito",
          lines: [
            { cmd: "mvn dependency:tree -Dverbose" },
            {
              out: "[INFO] com.loja:pedidos:jar:1.4.0\n[INFO] +- com.zaxxer:HikariCP:jar:5.1.0:compile\n[INFO] |  \\- org.slf4j:slf4j-api:jar:1.7.36:compile\n[INFO] \\- ch.qos.logback:logback-classic:jar:1.5.38:compile\n[INFO]    +- ch.qos.logback:logback-core:jar:1.5.38:compile\n[INFO]    \\- (org.slf4j:slf4j-api:jar:2.0.17:compile - omitted for conflict with 1.7.36)",
            },
            { cmd: "java -cp target/classes:$(cat cp.txt) com.loja.Main" },
            {
              out: 'SLF4J: Failed to load class "org.slf4j.impl.StaticLoggerBinder".\nSLF4J: Defaulting to no-operation (NOP) logger implementation',
            },
          ],
        },
        {
          k: "texto",
          text: "Ganhou a antiga. O Maven fica com a definição mais próxima da raiz do projeto e, se a distância empata, com a que foi declarada primeiro. Nenhuma das duas regras olha qual versão é mais nova. A `slf4j-api` 1.7 procura o Logback de um jeito que ele abandonou, não acha, e passa a descartar os registros. Trocar a ordem das duas dependências no arquivo faria tudo voltar, por sorte.",
        },
        {
          k: "texto",
          text: "O Gradle, com as mesmas duas linhas, escolhe a mais nova entre todas as pedidas e escreve `1.7.36 -> 2.0.17` na árvore. Costuma dar menos susto, e não é garantia: uma versão nova pode ter removido o método que a biblioteca antiga chama. Aí o erro só aparece em execução, com nomes como `NoSuchMethodError` e `NoClassDefFoundError`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "quem-ganha-o-conflito",
            title: "As duas regras, em código",
            level: "pratica",
            prompt:
              "Nada fixa uma regra como escrevê-la. O registro já existe: `record Achado(int nivel, String versao)`. Ele diz a que distância da raiz a biblioteca apareceu e com que versão. A lista vem na ordem de declaração e nunca é vazia.\n- `doMaven(List<Achado> achados)` devolve a versão de menor nível. No empate, a que veio primeiro na lista.\n- `doGradle(List<Achado> achados)` devolve a versão mais nova, em qualquer nível.\nToda versão tem três números, como `2.0.17`, e eles se comparam como números: `2.0.17` é mais nova que `2.0.9`.",
            setup: "record Achado(int nivel, String versao) { }",
            starter: `import java.util.*;

static String doMaven(List<Achado> achados) {
    return achados.get(achados.size() - 1).versao();
}

static String doGradle(List<Achado> achados) {
    String melhor = achados.get(0).versao();
    for (Achado a : achados) {
        if (a.versao().compareTo(melhor) > 0) melhor = a.versao(); // compara letra por letra
    }
    return melhor;
}
`,
            solution: `import java.util.*;

static String doMaven(List<Achado> achados) {
    Achado escolhido = achados.get(0);
    for (Achado a : achados) {
        if (a.nivel() < escolhido.nivel()) escolhido = a;
    }
    return escolhido.versao();
}

static String doGradle(List<Achado> achados) {
    String melhor = achados.get(0).versao();
    for (Achado a : achados) {
        if (compara(a.versao(), melhor) > 0) melhor = a.versao();
    }
    return melhor;
}

static int compara(String a, String b) {
    String[] x = a.split("\\\\.");
    String[] y = b.split("\\\\.");
    for (int i = 0; i < 3; i++) {
        int c = Integer.compare(Integer.parseInt(x[i]), Integer.parseInt(y[i]));
        if (c != 0) return c;
    }
    return 0;
}
`,
            tests: [
              {
                name: "o caso da abertura: empate no nível 2",
                expr: '{ List<Achado> l = List.of(new Achado(2, "1.7.36"), new Achado(2, "2.0.17")); return doMaven(l) + " e " + doGradle(l); }',
                expect: "1.7.36 e 2.0.17",
                hint: "No Maven, empate de nível fica com quem foi declarado primeiro.",
              },
              {
                name: "com a ordem trocada, só o Maven muda",
                expr: '{ List<Achado> l = List.of(new Achado(2, "2.0.17"), new Achado(2, "1.7.36")); return doMaven(l) + " e " + doGradle(l); }',
                expect: "2.0.17 e 2.0.17",
              },
              {
                name: "o mais próximo ganha, mesmo declarado por último",
                expr: 'doMaven(List.of(new Achado(3, "2.0.17"), new Achado(2, "1.7.36"), new Achado(1, "1.7.25")))',
                expect: "1.7.25",
                hint: "O nível 1 é a sua própria declaração. Ela vence qualquer transitiva.",
              },
              {
                name: "o mais próximo pode estar no meio da lista",
                expr: 'doMaven(List.of(new Achado(4, "3.0.0"), new Achado(1, "1.2.0"), new Achado(2, "2.0.0")))',
                expect: "1.2.0",
              },
              {
                name: "2.0.17 é mais nova que 2.0.9",
                expr: 'doGradle(List.of(new Achado(1, "2.0.9"), new Achado(3, "2.0.17")))',
                expect: "2.0.17",
                hint: "Como texto, `9` vem depois de `1`. Separe pelos pontos e converta com `Integer.parseInt`.",
              },
              {
                name: "o primeiro número pesa mais que o segundo",
                expr: 'doGradle(List.of(new Achado(1, "1.10.4"), new Achado(1, "2.0.0"), new Achado(1, "1.9.12")))',
                expect: "2.0.0",
                hint: "Só olhe o segundo número quando o primeiro empatar.",
              },
              {
                name: "1.10.0 é mais nova que 1.9.3",
                expr: 'doGradle(List.of(new Achado(2, "1.10.0"), new Achado(2, "1.9.3")))',
                expect: "1.10.0",
              },
            ],
            hints: [
              "No `doMaven`, percorra guardando o de menor nível e troque só quando o novo for estritamente menor.",
              'Para separar, `versao.split("\\\\.")`: o ponto tem significado especial no `split`, por isso as barras.',
              "Escreva um método que compara duas versões: para cada uma das três posições, `Integer.compare`. A primeira diferença decide.",
            ],
            explain:
              'A diferença mora no `<`: com `<=`, o empate ficaria com o último. Agora a frase "omitted for conflict with 1.7.36" tem explicação. O Gradle de verdade também sabe ordenar versões com sufixo, como `2.0.0-alpha1`, que vem antes de `2.0.0`.',
          },
        },
        {
          k: "texto",
          text: 'Para não depender de regra nenhuma, diga a versão. A seção `dependencyManagement` não acrescenta biblioteca; ela fixa a versão de quem aparecer, direto ou de carona. E, em vez de listar uma por uma, importe um BOM: uma lista de versões testadas juntas, publicada por quem mantém as bibliotecas. O Spring Boot publica a dele, `spring-boot-dependencies`, com centenas de itens. No Gradle, o equivalente é `implementation(platform("..."))`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "alinhe-pelo-bom",
            title: "Traga os registros de volta",
            level: "pratica",
            prompt:
              "Alinhe a `slf4j-api` pelo BOM do projeto SLF4J. Complete a seção que só fixa versões e as duas marcas que transformam uma dependência comum em importação de BOM.",
            lang: "texto",
            template: `<{{1}}>
  <dependencies>
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-bom</artifactId>
      <version>2.0.18</version>
      <type>{{2}}</type>
      <scope>{{3}}</scope>
    </dependency>
  </dependencies>
</dependencyManagement>`,
            blanks: [
              { accept: ["dependencyManagement"] },
              { accept: ["pom"] },
              { accept: ["import"] },
            ],
            hints: [
              "A primeira lacuna abre a mesma seção que a última linha fecha.",
              "Um BOM não é um `.jar`: é um arquivo de projeto do Maven. O tipo é o nome desse arquivo, sem a extensão.",
              "O escopo é o verbo do enunciado, em inglês: importar.",
            ],
            explain:
              "A árvore passa a dizer `slf4j-api:jar:2.0.18:compile (version managed from 1.7.36)`, e o registro volta. Confirme sempre assim, com a árvore depois da correção. Se dois BOMs fixam o mesmo item, vale o que foi importado primeiro.",
          },
        },
      ],
    },
    {
      id: "a-ferramenta-tambem-tem-versao",
      title: "A ferramenta também tem versão",
      covers: ["be-build-com-maven-e-gradle--wrapper"],
      blocks: [
        {
          k: "texto",
          text: "Você fixou as bibliotecas. E o próprio Maven? Se cada máquina tem o seu, alguém um dia recebe um erro que ninguém mais consegue repetir. O wrapper resolve: um script no repositório, `mvnw` ou `gradlew`, que baixa a versão combinada na primeira vez e a usa dali em diante. Quem clona só precisa do JDK.",
        },
        {
          k: "texto",
          text: "Crie com `mvn wrapper:wrapper` ou `gradle wrapper` e versione tudo o que surgir: os scripts e a pasta `.mvn/wrapper` ou `gradle/wrapper`. A versão mora numa linha, `distributionUrl`, dentro do arquivo `.properties`. Depois troque `mvn verify` por `./mvnw verify` na documentação e no servidor de integração.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-clone-limpo",
            title: "O clone que não compila",
            level: "pratica",
            prompt:
              "Bia clonou `pedidos` e recebeu `Permission denied` ao rodar `./mvnw`. O projeto está em `/home/ana/pedidos`, e o `README.md` diz a versão combinada. Deixe o próximo clone funcionar:\n- `./mvnw` executa direto, e só a dona do arquivo pode alterá-lo.\n- O wrapper aponta para a versão do `README.md`. Ela aparece duas vezes no endereço.\n- O `.gitignore` deixa de esconder a pasta `.mvn` e continua escondendo `target`.\nAqui o `mvnw` é um dublê: ele confere o endereço e responde a versão, sem baixar nada.",
            setup: {
              user: "ana",
              cwd: "/home/ana/pedidos",
              files: {
                "/home/ana/pedidos/README.md": {
                  content:
                    "# pedidos\n\nVersão combinada pelo time: Maven 3.10.2.\nPara compilar e testar: ./mvnw verify\n",
                  owner: "ana",
                  group: "ana",
                },
                "/home/ana/pedidos/mvnw": {
                  content: MVNW,
                  mode: "0644",
                  owner: "ana",
                  group: "ana",
                },
                "/home/ana/pedidos/.mvn/wrapper/maven-wrapper.properties": {
                  content: WRAPPER_PROPERTIES,
                  owner: "ana",
                  group: "ana",
                },
                "/home/ana/pedidos/.gitignore": {
                  content: "target/\n.mvn/\n*.log\n",
                  owner: "ana",
                  group: "ana",
                },
              },
            },
            goals: [
              {
                name: "`./mvnw` executa, e só a dona altera o arquivo",
                hint: "Leia a primeira coluna de `ls -l mvnw`. Falta uma letra, e ela não é o `w`.",
                check:
                  'cd /home/ana/pedidos && runuser -u ana -- test -x mvnw && [ -s mvnw ] && [ -z "$(find mvnw -perm /022)" ]',
              },
              {
                name: "o wrapper usa a versão combinada",
                hint: "`cat .mvn/wrapper/maven-wrapper.properties` e compare com o `README.md`. A versão está no nome da pasta e no nome do arquivo.",
                check:
                  "grep -qx 'distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.10.2/apache-maven-3.10.2-bin.zip' /home/ana/pedidos/.mvn/wrapper/maven-wrapper.properties",
              },
              {
                name: "o Git enxerga `.mvn` e ignora `target`",
                hint: "Cada linha do `.gitignore` esconde uma coisa. Uma delas esconde o que o clone precisa receber.",
                check:
                  "cd /home/ana/pedidos && grep -qE '^/?target(/|/\\*\\*?)?$' .gitignore && ! grep -E '^!?/?\\.mvn/?$' .gitignore | tail -n 1 | grep -q '^[^!]' && ! grep -E '^!?/?\\.mvn/(\\*\\*?|wrapper(/|/\\*\\*?)?)$' .gitignore | tail -n 1 | grep -q '^[^!]'",
              },
            ],
            solution: [
              "cat README.md",
              "chmod u+x mvnw",
              "sed -i 's/3\\.9\\.9/3.10.2/g' .mvn/wrapper/maven-wrapper.properties",
              "sed -i '/^\\.mvn/d' .gitignore",
              "./mvnw -v",
            ],
            hints: [
              "Comece por `ls -la`, `cat .gitignore` e `cat .mvn/wrapper/maven-wrapper.properties`. São três defeitos, um em cada arquivo.",
              "`chmod u+x mvnw` resolve o primeiro. Para os outros dois, `nano` abre o arquivo, ou use `sed -i`.",
              "`sed -i 's/3\\.9\\.9/3.10.2/g'` troca as duas ocorrências por causa do `g`. No `.gitignore`, apague a linha `.mvn/`.",
            ],
            explain:
              "O `.gitignore` era o pior dos três: na máquina de quem criou, a pasta existia e tudo funcionava. No projeto de verdade, o Git também guarda a permissão: `git update-index --chmod=+x mvnw` faz o próximo clone já vir executável, mesmo para quem commita do Windows. A prova final é sempre um clone novo, em outra pasta.",
          },
        },
      ],
    },
    {
      id: "so-o-que-mudou",
      title: "Gradle: só o que mudou",
      covers: ["be-build-com-maven-e-gradle--gradle-e-tarefas"],
      blocks: [
        {
          k: "texto",
          text: "O Maven tem uma fila fixa de fases. O Gradle tem tarefas ligadas por dependências: `test` precisa de `classes` e `testClasses`, `build` precisa de `check` e `assemble`. Antes de executar uma tarefa, ele compara uma impressão digital das entradas e das saídas com a da última vez. Se nada mudou, escreve `UP-TO-DATE` e pula.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "build.gradle.kts",
          code: `plugins {
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation(platform("org.slf4j:slf4j-bom:2.0.18"))
    implementation("org.slf4j:slf4j-api")
    implementation("com.zaxxer:HikariCP:5.1.0")
    runtimeOnly("ch.qos.logback:logback-classic:1.5.38")

    testImplementation(platform("org.junit:junit-bom:6.1.3"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test {
    useJUnitPlatform()
}

application {
    mainClass = "com.loja.Main"
}`,
          notes: [
            {
              from: 1,
              to: 3,
              text: "O plugin cria as tarefas: compilar, testar, empacotar, executar.",
            },
            {
              from: 10,
              to: 11,
              text: "O BOM entra com `platform`, e a dependência seguinte dispensa o número.",
            },
            {
              from: 13,
              text: "O código usa a `slf4j-api`. O Logback só precisa existir na execução.",
            },
          ],
        },
        {
          k: "texto",
          text: "O script é código Kotlin. Isso dá liberdade para criar tarefas sem escrever um plugin, e também para fazer um build que só o autor entende. Há ainda o cache de build: com `--build-cache`, o resultado de uma tarefa é guardado pelas entradas dela e volta como `FROM-CACHE`, mesmo depois de um `clean` ou, com um cache compartilhado, em outra máquina.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-o-gradle-refaz",
            title: "O que ele faz de novo?",
            level: "pratica",
            prompt:
              "O último `gradle build` terminou bem. Você trocou um número dentro do corpo de um método público e não mexeu na assinatura. Quais tarefas executam de novo? Marque todas.",
            options: [
              {
                text: "`compileJava`",
                correct: true,
                feedback: "O arquivo de entrada mudou, então a impressão digital também.",
              },
              {
                text: "`compileTestJava`",
                correct: false,
                feedback:
                  "Fica `UP-TO-DATE`. Para compilar os testes, o Gradle só olha a parte pública das classes, e a assinatura continua igual.",
              },
              {
                text: "`test`",
                correct: true,
                feedback: "Os testes executam o corpo do método, então o resultado pode mudar.",
              },
              {
                text: "`jar`",
                correct: true,
                feedback: "A classe compilada é outra, e ela vai dentro do pacote.",
              },
              {
                text: "`processResources`",
                correct: false,
                feedback:
                  "Ela copia `src/main/resources`. Nada mudou ali, e sem arquivos a tarefa aparece como `NO-SOURCE`.",
              },
            ],
            hints: [
              "Para cada tarefa, pergunte: alguma entrada dela é diferente da última vez?",
              "Um teste compila contra a assinatura do método, e executa o corpo.",
            ],
            explain:
              "Foi o que saiu num projeto de verdade: `compileJava`, `jar` e `test` executaram, `compileTestJava` ficou `UP-TO-DATE`. Num projeto com dezenas de módulos, essa conta é a diferença entre esperar segundos e esperar o build inteiro.",
          },
        },
        {
          k: "tabela",
          caption: "Qual dos dois?",
          head: ["Pergunta", "Maven", "Gradle"],
          rows: [
            ["Ler o build de outra empresa", "parecido em toda parte", "varia com quem escreveu"],
            ["Fugir do padrão", "pede um plugin", "umas linhas no script"],
            ["Projeto grande, com muitos módulos", "refaz mais trabalho", "pula o que não mudou"],
            ["Duas versões da mesma biblioteca", "a mais próxima", "a mais nova"],
          ],
        },
      ],
    },
    {
      id: "o-build-que-diz-nao",
      title: "O build que diz não",
      covers: ["be-build-com-maven-e-gradle--qualidade-no-build"],
      blocks: [
        {
          k: "texto",
          text: "Regra que ninguém confere vira conselho. No build ela é executada: formatação com Spotless, defeitos prováveis com SpotBugs, cobertura mínima com JaCoCo. Cada um prende um objetivo de conferência a uma fase, quase sempre `verify`, e reprova quando a regra é quebrada.",
        },
        {
          k: "texto",
          text: "Os testes ficam em duas etapas. O Surefire roda os unitários, rápidos, na fase `test`. O Failsafe roda os de integração, nas classes terminadas em `IT`, depois do pacote pronto. Ele tem dois objetivos: `integration-test` executa e guarda o resultado; `verify` lê o resultado e reprova. São separados para que haja tempo de desligar o banco de teste antes de falhar. Veja o que acontece quando alguém configura só o primeiro:",
        },
        {
          k: "terminal",
          title: "Um teste falhou. O build também? (só as linhas que importam)",
          lines: [
            { cmd: "mvn verify" },
            {
              out: "[INFO] --- failsafe:3.7.0:integration-test (default) @ pedidos ---\n[ERROR]   FreteIT.quebraDeProposito:10 expected: <9999> but was: <2500>\n[ERROR] Tests run: 1, Failures: 1, Errors: 0, Skipped: 0\n[INFO] BUILD SUCCESS",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Teste que falha e não reprova",
          text: "`BUILD SUCCESS` com um teste quebrado. O mesmo acontece com `testFailureIgnore` ligado no Surefire. Ao configurar qualquer conferência, quebre a regra de propósito e veja o build ficar vermelho. Sem isso você não sabe se ela está ligada.",
        },
      ],
    },
    {
      id: "o-codigo-que-voce-nao-escreveu",
      title: "O código que você não escreveu",
      covers: ["be-build-com-maven-e-gradle--cadeia-de-suprimentos"],
      blocks: [
        {
          k: "texto",
          text: "Em dezembro de 2021 saiu uma falha grave na biblioteca Log4j, a CVE-2021-44228. A primeira pergunta em cada empresa foi: usamos? Muita gente levou dias para responder, porque ela costumava ser transitiva. Um SBOM é o inventário de tudo o que vai no pacote, com versões, gerado a cada build. O plugin do CycloneDX grava o arquivo em `target/bom.json`, e a pergunta passa a ser uma busca.",
        },
        {
          k: "lista",
          items: [
            "Dependabot e Renovate abrem um pull request quando sai versão nova. Os seus testes decidem se ele entra.",
            "Um verificador, como o OWASP Dependency-Check, compara as versões com a lista pública de falhas conhecidas.",
            "`mvn dependency:analyze` aponta o que está declarado e não é usado. Confira antes de apagar: ele olha o código compilado e não vê o que só é carregado em execução, como o Logback.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-alerta-da-madrugada",
            title: "O alerta fala de uma biblioteca que você nunca pediu",
            level: "pratica",
            prompt:
              "O verificador acusa falha grave em `leitor-yaml` 1.2.0. Ela não está no seu `pom.xml`: vem pela biblioteca de configuração, que ainda não lançou versão nova. A correção é a 1.2.5. O que você faz?",
            options: [
              {
                text: "Exclui `leitor-yaml` da biblioteca de configuração, já que ninguém do time a usa.",
                correct: false,
                feedback:
                  "O seu código não usa, mas a biblioteca de configuração usa. Sem ela, a aplicação sobe e quebra com `NoClassDefFoundError` ao ler o primeiro arquivo.",
              },
              {
                text: "Fixa a 1.2.5 em `dependencyManagement`, confere a árvore e roda os testes.",
                correct: true,
                feedback:
                  "A versão gerenciada vale também para transitivas. A árvore prova que entrou, e os testes dizem se a biblioteca de configuração aceita a nova.",
              },
              {
                text: "Declara a 1.2.5 no `pom.xml` com escopo `test`, para não levá-la ao pacote.",
                correct: false,
                feedback:
                  "A sua declaração é a mais próxima da raiz e vence, inclusive no escopo. A biblioteca some da produção, e quem precisava dela quebra.",
              },
              {
                text: "Marca o alerta como falso, porque a dependência não foi declarada por você.",
                correct: false,
                feedback:
                  "Quem ataca não olha o seu `pom.xml`. O código está no pacote e roda com as permissões da aplicação.",
              },
            ],
            hints: [
              "A biblioteca de configuração continua precisando da `leitor-yaml`. O que você quer trocar é a versão.",
            ],
            explain:
              "Fixar é um conserto temporário: anote o motivo num comentário e tire a linha quando a biblioteca de configuração se atualizar. Versão fixada e esquecida vira o próximo conflito.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "o-pom-em-revisao",
    title: "O `pom.xml` em revisão",
    level: "desafio",
    prompt:
      "Este arquivo chegou num pull request, e o build está verde. Ele deveria cumprir quatro combinados do time:\n- a `slf4j-api` sai na versão do BOM;\n- o build de amanhã usa as mesmas versões do de hoje;\n- produção não leva biblioteca de teste;\n- teste unitário quebrado reprova o build.\nUma linha desfaz cada um deles. Marque as quatro.",
    lang: "texto",
    code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.loja</groupId>
  <artifactId>pedidos</artifactId>
  <version>1.4.0</version>

  <properties>
    <maven.compiler.release>21</maven.compiler.release>
  </properties>

  <dependencyManagement>
    <dependencies>
      <dependency>
        <groupId>org.slf4j</groupId>
        <artifactId>slf4j-bom</artifactId>
        <version>2.0.18</version>
        <type>pom</type>
        <scope>import</scope>
      </dependency>
    </dependencies>
  </dependencyManagement>

  <dependencies>
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-api</artifactId>
      <version>1.7.36</version>
    </dependency>
    <dependency>
      <groupId>org.postgresql</groupId>
      <artifactId>postgresql</artifactId>
      <version>[42.7,)</version>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>compile</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.7.0</version>
        <configuration>
          <testFailureIgnore>true</testFailureIgnore>
        </configuration>
      </plugin>
      <plugin>
        <artifactId>maven-failsafe-plugin</artifactId>
        <version>3.7.0</version>
        <executions>
          <execution>
            <goals>
              <goal>integration-test</goal>
              <goal>verify</goal>
            </goals>
          </execution>
        </executions>
      </plugin>
    </plugins>
  </build>
</project>`,
    lines: [27, 32, 39, 49],
    hints: [
      "Leve cada combinado para a parte do arquivo que cuida dele: versão da `slf4j-api`, versões em geral, escopos, plugin dos testes unitários.",
      "O número que você escreve na própria dependência vence o do BOM. E colchete com vírgula não é uma versão, é um intervalo.",
      "As duas últimas estão num `<scope>` e na configuração do Surefire.",
    ],
    explain:
      "Rodado de verdade, este arquivo resolve a `slf4j-api` 1.7.36, baixa o driver mais novo do dia, leva o JUnit para produção e termina em `BUILD SUCCESS` com um teste falhando. Nenhum dos quatro dá erro. Os consertos: apagar a linha 27, fixar o número na 32, trocar a 39 por `test` e tirar a configuração da 49. O Failsafe está certo, com os dois objetivos.",
  },
  recap: [
    "Pedir uma fase do Maven executa todas as anteriores. Na dúvida, `verify`.",
    "O escopo decide quem compila e quem vai para produção. A árvore mostra o que veio de carona.",
    "Conflito: o Maven fica com a versão mais próxima da raiz, o Gradle com a mais nova. O BOM tira a decisão das duas regras.",
    "Versione o wrapper inteiro e prove com um clone limpo.",
    "Ligue uma conferência, quebre a regra de propósito e veja o build reprovar.",
    "Um inventário do pacote responde em segundos se uma falha publicada atinge você.",
  ],
};
