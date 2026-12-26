import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "be-excecoes-e-erros",
  opening:
    "Terça, 6h10. O registro da madrugada diz: `importação concluída com sucesso`. Às nove o financeiro liga, porque faltam 312 lançamentos da loja 7. Não há erro no registro, nem aviso, nem nada em vermelho. Você abre o código do importador e, no fim do método, encontra a explicação inteira numa linha: `catch (Exception e) { }`.",
  goal: "No fim você lê um rastro de erro até a linha certa do seu código, traduz uma falha sem perder a causa, garante que um recurso feche mesmo quando algo quebra e escreve um importador em que uma linha ruim não derruba as outras nem some calada.",
  chapters: [
    {
      id: "o-erro-que-ninguem-viu",
      title: "O erro que ninguém viu",
      covers: ["be-excecoes-e-erros--hierarquia"],
      blocks: [
        {
          k: "texto",
          text: "Quando algo impede um método de cumprir o que prometeu, ele lança uma exceção, e a execução daquele ponto para. O Java sai do método, volta para quem chamou, sai desse também, e vai subindo até achar um `catch` que aceite aquele tipo. Se ninguém aceitar, o programa termina e imprime o rastro. O importador da loja 7 aceitou tudo e não fez nada.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O importador da madrugada, resumido",
          code: `public class Main {
    static int soma(String[] valores) {
        int soma = 0;
        try {
            for (String valor : valores) {
                soma += Integer.parseInt(valor);
            }
        } catch (Exception e) {
        }
        return soma;
    }

    public static void main(String[] args) {
        System.out.println(soma(new String[] {"100", "250", "3o0", "900"}));
        System.out.println("importação concluída com sucesso");
    }
}`,
          notes: [
            {
              from: 6,
              text: "`3o0` tem uma letra. `parseInt` lança, e o laço é abandonado: o 900 nem chega a ser lido.",
            },
            {
              from: 8,
              to: 9,
              text: "O erro chega aqui e desaparece. O método devolve uma soma pela metade.",
            },
          ],
          output: "350\nimportação concluída com sucesso",
        },
        {
          k: "diagrama",
          caption: "A família: tudo que pode ser lançado desce de `Throwable`",
          diagram: {
            type: "arvore",
            root: {
              label: "Throwable",
              children: [
                {
                  label: "Error",
                  hint: "a JVM em apuros: não capture",
                  children: [{ label: "OutOfMemoryError" }],
                },
                {
                  label: "Exception",
                  hint: "verificada: o compilador cobra",
                  children: [
                    { label: "IOException" },
                    {
                      label: "RuntimeException",
                      hint: "não verificada: não cobra",
                      accent: true,
                      children: [
                        { label: "IllegalArgumentException" },
                        { label: "IllegalStateException" },
                        { label: "NullPointerException" },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "Um `catch` aceita o tipo escrito nele e todos os que descem dele. Por isso `catch (Exception e)` pega até o defeito que você não imaginou, como um `null` no lugar errado. Escreva o tipo mais específico que você sabe tratar. Com vários `catch`, o primeiro que servir ganha, então vá do específico para o geral. Se dois tipos pedem a mesma reação, junte com uma barra: `catch (IOException | IllegalStateException e)`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O `finally` roda sempre, até na saída",
          text: "Deu certo, falhou ou há um `return` no meio: o `finally` executa antes de sair. Use para limpar, nunca para decidir. Um `return` ou um `throw` dentro dele cancela a exceção que estava subindo, e você acaba de reinventar o `catch` vazio.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "por-onde-a-falha-passa",
            title: "Por onde a falha passa",
            prompt:
              "O segundo valor é negativo e `grava` lança. Siga a exceção para cima e escreva tudo o que o programa imprime, uma linha por vez.",
            level: "aquecimento",
            lang: "java",
            code: `public class Main {
    static void grava(int valor) {
        if (valor < 0) throw new IllegalArgumentException("negativo");
        System.out.println("gravou " + valor);
    }

    static void importa(int[] valores) {
        try {
            for (int valor : valores) grava(valor);
            System.out.println("todos gravados");
        } catch (IllegalStateException e) {
            System.out.println("estado inválido");
        } finally {
            System.out.println("fecha o arquivo");
        }
        System.out.println("fim da importação");
    }

    public static void main(String[] args) {
        try {
            importa(new int[] {5, -1, 7});
        } catch (IllegalArgumentException e) {
            System.out.println("parou: " + e.getMessage());
        }
    }
}`,
            accept: ["gravou 5\nfecha o arquivo\nparou: negativo"],
            hints: [
              "O laço para no -1. O 7 não é gravado, e a linha seguinte ao laço não roda.",
              "Olhe a árvore: `IllegalArgumentException` desce de `IllegalStateException`? Se não, aquele `catch` não serve.",
              "O `finally` roda antes de a exceção continuar subindo. O que vem depois dele, não.",
            ],
            explain:
              "Três linhas de código foram puladas, e só o `finally` rodou no caminho. É assim que uma falha bem tratada se comporta: interrompe o que não faz mais sentido e chega inteira a quem sabe o que fazer com ela.",
          },
        },
      ],
    },
    {
      id: "a-falha-que-o-compilador-cobra",
      title: "A falha que o compilador cobra",
      covers: ["be-excecoes-e-erros--verificadas-ou-nao"],
      blocks: [
        {
          k: "texto",
          text: "As que descem de `Exception` sem passar por `RuntimeException` são verificadas. Se um método pode lançar uma delas, o compilador obriga você a escolher: tratar com `try` e `catch`, ou avisar quem chama com `throws` na assinatura. Sem nenhum dos dois, não compila.",
        },
        {
          k: "terminal",
          title: "O compilador cobrando",
          lines: [
            { cmd: "javac Main.java" },
            {
              out: "Main.java:6: error: unreported exception IOException; must be caught or declared to be thrown\n        ler();\n           ^\n1 error",
            },
          ],
        },
        {
          k: "texto",
          text: "Quando criar uma exceção sua, pergunte: quem chama tem o que fazer com essa falha? Se tem, como escolher outro arquivo, a verificada garante que ele não esqueça. Se só resta desistir, a verificada enche dez assinaturas de `throws` e acaba num `catch` vazio, escrito por alguém cansado. Por isso muita biblioteca atual prefere as não verificadas. O Spring, por exemplo, transforma a `SQLException` do banco, que é verificada, numa família própria que o compilador não cobra.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`throws Exception` para o compilador parar",
          text: "Compila, e quem chama fica sem saber o que pode dar errado: só resta capturar tudo. O `throws` é parte da assinatura, como os parâmetros. Escreva o tipo exato ou traduza ali mesmo.",
        },
        {
          k: "texto",
          text: "Criar uma exceção sua custa pouco: uma classe que desce de `RuntimeException` e repassa mensagem e causa para o construtor de cima. Vale a pena quando alguém vai capturar exatamente aquele caso, ou quando ela carrega dados, como o número da linha. Para argumento inválido e estado inválido, as que o Java já traz bastam.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "avisa-ou-trata",
            title: "Um avisa, o outro trata",
            prompt:
              "`Files.readAllLines` devolve as linhas do arquivo numa lista, e pode lançar `IOException`, que é verificada. Complete os dois métodos:\n- `linhas` só avisa quem chama;\n- `importa` captura esse mesmo tipo e lança no lugar uma `FalhaNaImportacao`, que não é verificada, levando a falha original junto.",
            level: "pratica",
            lang: "java",
            template: `static List<String> linhas(Path arquivo) {{1}} IOException {
    return Files.readAllLines(arquivo);
}

static void importa(Path arquivo) {
    try {
        System.out.println(linhas(arquivo).size());
    } {{2}} ({{3}} e) {
        {{4}} new FalhaNaImportacao("não consegui ler " + arquivo, {{5}});
    }
}

static class FalhaNaImportacao extends {{6}} {
    FalhaNaImportacao(String mensagem, Throwable causa) {
        super(mensagem, causa);
    }
}`,
            blanks: [
              { accept: ["throws"] },
              { accept: ["catch"] },
              { accept: ["IOException"] },
              { accept: ["throw"] },
              { accept: ["e"] },
              {
                accept: ["RuntimeException", "IllegalStateException", "IllegalArgumentException"],
              },
            ],
            hints: [
              "Uma palavra com `s` vai na assinatura e avisa. A outra, sem `s`, lança de verdade.",
              "O segundo argumento é a exceção que acabou de ser capturada, pelo nome que ela tem no `catch`.",
              "Para o compilador não cobrar de quem chama `importa`, a exceção nova desce de qual ramo da árvore?",
            ],
            explain:
              "Quem chama `importa` não precisa de `throws` nem de `try`, e mesmo assim a falha do disco não se perde: ela vai dentro da nova. Uma exceção verificada no meio do sistema quase sempre termina assim, traduzida perto de onde apareceu.",
          },
        },
      ],
    },
    {
      id: "leia-o-rastro",
      title: "Leia o rastro de baixo",
      covers: ["be-excecoes-e-erros--ler-stack-trace"],
      blocks: [
        {
          k: "texto",
          text: "Um stack trace assusta pelo tamanho e quase tudo nele pode ser pulado. A primeira linha traz o tipo e a mensagem. Cada `at` é um método que estava em andamento, do mais recente ao mais antigo. `Caused by` quer dizer que aquela falha nasceu de outra, e a última da fila é a primeira que aconteceu. `... 1 more` só poupa linhas repetidas.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Desça até o último `Caused by` e leia o tipo e a mensagem.",
            "Dali para baixo, pule as linhas que começam com `java.base` ou com o nome de uma biblioteca.",
            "Pare na primeira linha com um pacote seu. É por ela que você começa a investigar.",
            "Suba e leia só as mensagens, para saber o que o sistema tentava fazer e com qual dado.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-primeira-linha-sua",
            title: "Onde você abre o editor?",
            prompt:
              "Você tirou o `catch` vazio, e na madrugada seguinte a importação falou. As classes do seu projeto ficam no pacote `loja`. Marque a linha por onde você começa a investigar: o ponto do seu código mais perto da falha que aconteceu primeiro.",
            level: "pratica",
            lang: "texto",
            code: `Exception in thread "main" loja.FalhaNoFechamento: fechamento de 2026-03-01 parou
    at loja.Fechamento.roda(Fechamento.java:36)
    at loja.Agendador.main(Agendador.java:12)
Caused by: loja.FalhaNoArquivo: não importei loja-07.csv
    at loja.Importador.importa(Importador.java:52)
    at loja.Fechamento.roda(Fechamento.java:33)
    ... 1 more
Caused by: loja.LinhaInvalida: linha 88, campo valor
    at loja.Leitor.centavos(Leitor.java:29)
    at loja.Leitor.le(Leitor.java:17)
    at loja.Importador.importa(Importador.java:44)
    ... 2 more
Caused by: java.lang.NumberFormatException: For input string: "1.250,00"
    at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
    at java.base/java.lang.Long.parseLong(Long.java:709)
    at java.base/java.lang.Long.parseLong(Long.java:832)
    at loja.Leitor.centavos(Leitor.java:26)
    ... 4 more`,
            lines: [17],
            hints: [
              "`Fechamento.java:36` é o lugar em que a falha foi traduzida pela última vez. Ela nasceu bem antes.",
              "Vá ao último `Caused by` e desça, pulando tudo que começa com `java.base`.",
            ],
            explain:
              "Em `Leitor.java:26` está a conversão que recebeu `1.250,00`, com ponto e vírgula. Subindo, cada mensagem responde a uma pergunta: qual linha da planilha, qual arquivo, qual dia. Isso só existe porque ninguém perdeu a causa no caminho. Na IDE, cada endereço é um link, e um ponto de parada em exceção congela o programa ali antes de ele sair do método.",
          },
        },
        {
          k: "codigo",
          lang: "java",
          title: "O NullPointerException que diz quem era nulo",
          code: `public class Main {
    record Endereco(String cidade) {}
    record Cliente(String nome, Endereco endereco) {}

    public static void main(String[] args) {
        Cliente cliente = new Cliente("Ana", null);
        System.out.println(cliente.endereco().cidade());
    }
}`,
          notes: [
            {
              from: 7,
              text: "São duas chamadas na mesma linha. A mensagem diz qual devolveu `null`, e você não precisa adivinhar.",
            },
          ],
          output: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "Main$Endereco.cidade()" because the return value of "Main$Cliente.endereco()" is null
	at Main.main(Main.java:7)`,
        },
        {
          k: "texto",
          text: "A linha do rastro mostra onde o `null` foi usado. O defeito costuma estar antes, onde ele entrou: aqui, na criação do cliente sem endereço. Colocar um `if (x != null)` no lugar do estouro esconde a pergunta que importa, que é por que aquilo chegou vazio. Às vezes a resposta é que podia mesmo faltar, e aí o tipo deve dizer isso. O último capítulo mostra como.",
        },
      ],
    },
    {
      id: "falhe-cedo-e-conte-tudo",
      title: "Falhe cedo e conte tudo",
      covers: ["be-excecoes-e-erros--falhar-cedo", "be-excecoes-e-erros--preservar-a-causa"],
      blocks: [
        {
          k: "texto",
          text: 'Falhar cedo é conferir na entrada do método e parar ali, com o dado na mão. Se o valor não serve, `IllegalArgumentException`. Se o valor serviria, mas o objeto não está em condição, `IllegalStateException`. Se faltou o que era obrigatório, `Objects.requireNonNull(cliente, "cliente é obrigatório")`. Sem isso, o `null` atravessa quatro classes e estoura longe de quem errou. Confira no método público, o que recebe dados de fora. Repetir a mesma conferência em cada método de apoio só esconde a regra.',
        },
        {
          k: "texto",
          text: "Uma `NumberFormatException` diz que `12a0` não é número. Não diz de que arquivo, nem de que linha. Quem conhece esse contexto é o método de cima, e o trabalho dele é traduzir: capturar, lançar uma exceção que fale a língua do negócio e entregar a original como causa. Esquecer a causa apaga justamente o último `Caused by`, que você acabou de aprender a procurar.",
        },
        {
          k: "comparacao",
          left: {
            title: "A causa se perde",
            verdict: "evite",
            text: "O rastro termina aqui. O valor que falhou ninguém mais vai saber.",
            code: {
              lang: "java",
              code: `catch (NumberFormatException e) {
    throw new LinhaInvalida(
        "erro ao ler linha");
}`,
            },
          },
          right: {
            title: "A causa vai junto",
            verdict: "prefira",
            text: "Diz o que tentava fazer, com qual dado, e leva a falha original.",
            code: {
              lang: "java",
              code: `catch (NumberFormatException e) {
    throw new LinhaInvalida(
        numero, "não é número: " + texto, e);
}`,
            },
          },
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Uma mensagem que serve",
          text: "Responda três perguntas numa frase: o que se tentava, com qual dado, qual era a regra. `estoque insuficiente: pedido 881 quer 5, há 2` já diz onde olhar. `operação inválida` manda a pessoa começar do zero. Texto que veio de fora pode trazer segredo, então pense antes de copiá-lo inteiro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "traduza-a-falha",
            title: "Da falha técnica à linha do arquivo",
            prompt:
              "Escreva a exceção `LinhaInvalida` e o método `centavos(String texto, int linha)`:\n- `LinhaInvalida(int linha, String motivo, Throwable causa)` não é verificada, tem a mensagem `linha 3: motivo` e um método `linha()` que devolve o número;\n- texto que não é número inteiro lança `LinhaInvalida` com o motivo `não é número: 12a0` e a `NumberFormatException` como causa;\n- número negativo lança `LinhaInvalida` com o motivo `valor negativo: -5`, sem causa (`null`);\n- `linha` menor que 1 é erro de quem chamou: `IllegalArgumentException`, antes de olhar o texto.",
            level: "pratica",
            starter: `static long centavos(String texto, int linha) {
    try {
        return Long.parseLong(texto);
    } catch (NumberFormatException e) {
        return 0;
    }
}

static class LinhaInvalida extends RuntimeException {
    LinhaInvalida(int linha, String motivo, Throwable causa) {
        super(motivo);
    }

    int linha() {
        return 0;
    }
}
`,
            solution: `static long centavos(String texto, int linha) {
    if (linha < 1) {
        throw new IllegalArgumentException("linha começa em 1, veio " + linha);
    }
    long valor;
    try {
        valor = Long.parseLong(texto);
    } catch (NumberFormatException e) {
        throw new LinhaInvalida(linha, "não é número: " + texto, e);
    }
    if (valor < 0) {
        throw new LinhaInvalida(linha, "valor negativo: " + valor, null);
    }
    return valor;
}

static class LinhaInvalida extends RuntimeException {
    private final int linha;

    LinhaInvalida(int linha, String motivo, Throwable causa) {
        super("linha " + linha + ": " + motivo, causa);
        this.linha = linha;
    }

    int linha() {
        return linha;
    }
}
`,
            tests: [
              {
                name: "valor bom passa",
                expr: 'centavos("1250", 3) + " " + centavos("0", 1)',
                expect: "1250 0",
              },
              {
                name: "valor de 3 bilhões também é inteiro",
                expr: 'centavos("3000000000", 1)',
                expect: "3000000000",
                hint: "O método devolve `long`. Converta para o mesmo tipo.",
              },
              {
                name: "a exceção não é verificada",
                expr: '{ RuntimeException e = new LinhaInvalida(1, "x", null); return e.getMessage(); }',
                expect: "linha 1: x",
                hint: "De qual ramo da árvore ela desce? Quem chama `centavos` não pode ser obrigado a capturar.",
              },
              {
                name: "a mensagem diz a linha e o valor",
                expr: '{ try { return centavos("12a0", 3); } catch (LinhaInvalida e) { return e.getMessage(); } }',
                expect: "linha 3: não é número: 12a0",
                hint: "Quem monta o começo da mensagem é o construtor da exceção, no `super`.",
              },
              {
                name: "a falha original vai como causa",
                expr: '{ try { return centavos("12a0", 3); } catch (LinhaInvalida e) { return e.getCause() instanceof NumberFormatException; } }',
                expect: "true",
                hint: "`super(mensagem, causa)` guarda as duas coisas. Faltou uma delas?",
              },
              {
                name: "o número da linha sai como dado",
                expr: '{ try { return centavos("x", 88); } catch (LinhaInvalida e) { return e.linha() + 1; } }',
                expect: "89",
              },
              {
                name: "negativo é recusado, sem causa",
                expr: '{ try { return centavos("-5", 7); } catch (LinhaInvalida e) { return e.getMessage() + " " + e.getCause(); } }',
                expect: "linha 7: valor negativo: -5 null",
              },
              {
                name: "linha zero é erro de quem chamou",
                expr: '{ try { return centavos("12a0", 0); } catch (LinhaInvalida e) { return "LinhaInvalida"; } catch (IllegalArgumentException e) { return "IllegalArgument"; } }',
                expect: "IllegalArgument",
                hint: "Confira `linha` na primeira instrução do método, fora do `try`.",
              },
            ],
            hints: [
              "Deixe dentro do `try` só a conversão. O resto fica fora.",
              'Na exceção: um campo `private final int linha` e `super("linha " + linha + ": " + motivo, causa)`.',
              'No `catch`, `throw new LinhaInvalida(linha, "não é número: " + texto, e);`.',
            ],
            explain:
              "Guardar a linha como dado, além de escrevê-la na mensagem, permite montar um relatório sem recortar texto. E repare no tamanho do `try`: com uma instrução só, não há dúvida sobre o que pode ter falhado. A terceira regra, a da linha zero, protege você de si mesmo.",
          },
        },
      ],
    },
    {
      id: "feche-mesmo-quando-quebra",
      title: "Feche mesmo quando quebra",
      covers: ["be-excecoes-e-erros--try-with-resources"],
      blocks: [
        {
          k: "texto",
          text: "Arquivo aberto, conexão com o banco e stream de rede são recursos emprestados. O `close()` no fim do método só roda se nada falhar antes, e cada falha pode deixar um arquivo preso. Horas depois o sistema não consegue abrir mais nenhum, e o erro aparece longe do defeito. O `try-with-resources` resolve: o que você abre entre parênteses é fechado na saída, dê certo ou não. Serve para qualquer classe que implemente `AutoCloseable`, inclusive uma sua.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um cronômetro que para sozinho",
          code: `public class Main {
    static class Etapa implements AutoCloseable {
        private final String nome;

        Etapa(String nome) {
            this.nome = nome;
            System.out.println("começou: " + nome);
        }

        @Override
        public void close() {
            System.out.println("terminou: " + nome);
        }
    }

    static int importa(boolean arquivoVazio) {
        try (Etapa etapa = new Etapa("importação")) {
            if (arquivoVazio) return 0;
            return 312;
        }
    }

    public static void main(String[] args) {
        System.out.println(importa(true));
    }
}`,
          notes: [
            {
              from: 17,
              text: "`etapa` só existe dentro do bloco. Ninguém usa por engano um recurso já fechado.",
            },
            {
              from: 18,
              text: "Há um `return` no meio, e mesmo assim o `close` roda antes de o valor sair.",
            },
          ],
          output: "começou: importação\nterminou: importação\n0",
        },
        {
          k: "texto",
          text: "Um `try` desses não precisa de `catch`. Ele cuida da limpeza e deixa a falha subir, que é o que você quer na maioria das vezes. Se o recurso foi recebido por parâmetro, porém, não feche: quem abriu é que sabe quando terminou de usar. Dentro dos parênteses, separe os recursos com `;` e dê um nome a cada um.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-ordem-de-fechar",
            title: "Quem fecha primeiro?",
            prompt:
              "Dois recursos são abertos e o corpo falha. Para piorar, um deles também falha ao fechar. Escreva as seis linhas que o programa imprime.",
            level: "pratica",
            lang: "java",
            code: `public class Main {
    public static void main(String[] args) {
        try (Porta arquivo = new Porta("arquivo"); Porta banco = new Porta("banco")) {
            throw new IllegalStateException("linha 3 inválida");
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
            System.out.println("e mais " + e.getSuppressed().length);
        }
    }
}

class Porta implements AutoCloseable {
    private final String nome;

    Porta(String nome) {
        this.nome = nome;
        System.out.println("abre " + nome);
    }

    @Override
    public void close() {
        System.out.println("fecha " + nome);
        if (nome.equals("banco")) throw new IllegalStateException("banco não fechou");
    }
}`,
            accept: [
              "abre arquivo\nabre banco\nfecha banco\nfecha arquivo\nlinha 3 inválida\ne mais 1",
            ],
            hints: [
              "O que foi aberto por último pode depender do primeiro. Em que ordem é seguro fechar?",
              "Os dois fecham antes de o `catch` rodar, mesmo que um falhe.",
              "Chega ao `catch` a falha do corpo. A do fechamento vai anexada a ela, em `getSuppressed()`.",
            ],
            explain:
              "A ordem é a inversa da abertura, e a falha que importa, a da linha 3, continua sendo a principal. A do banco não some: aparece no rastro com o título `Suppressed`. Um `finally` escrito à mão faria o contrário, e o problema do fechamento tomaria o lugar da causa real.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "conte-e-feche",
            title: "Conte as linhas e devolva o arquivo",
            prompt:
              "A classe `Arquivo` já existe e implementa `AutoCloseable`. `new Arquivo(nome)` abre, `proxima()` devolve a próxima linha ou `null` no fim, e `close()` fecha. Tanto `proxima` quanto `close` podem lançar `IllegalStateException`.\nReescreva `conta(String nome)`:\n- devolve quantas linhas não estão em branco;\n- fecha o arquivo sempre, inclusive quando `proxima` falha;\n- se `proxima` falhar, é essa falha que chega a quem chamou, mesmo que o fechamento também falhe;\n- se só o fechamento falhar, a falha dele chega a quem chamou.",
            level: "pratica",
            setup: `class Arquivo implements AutoCloseable {
    static int abertos = 0;
    private final String nome;
    private int posicao = 0;

    Arquivo(String nome) {
        this.nome = nome;
        abertos++;
    }

    String proxima() {
        String[] linhas = {"data;valor", "", "2026-03-01;10", "   ", "2026-03-02;20"};
        if (nome.startsWith("ruim") && posicao == 2) {
            throw new IllegalStateException("falha ao ler a linha 3");
        }
        if (nome.equals("vazio") || posicao == linhas.length) return null;
        return linhas[posicao++];
    }

    @Override
    public void close() {
        abertos--;
        if (nome.endsWith("preso")) throw new IllegalStateException("não fechou");
    }
}
`,
            starter: `static int conta(String nome) {
    Arquivo arquivo = new Arquivo(nome);
    int linhas = 0;
    while (arquivo.proxima() != null) {
        linhas++;
    }
    arquivo.close();
    return linhas;
}
`,
            solution: `static int conta(String nome) {
    try (Arquivo arquivo = new Arquivo(nome)) {
        int linhas = 0;
        String linha = arquivo.proxima();
        while (linha != null) {
            if (!linha.isBlank()) {
                linhas++;
            }
            linha = arquivo.proxima();
        }
        return linhas;
    }
}
`,
            tests: [
              {
                name: "conta só as preenchidas",
                expr: 'conta("bom.csv")',
                expect: "3",
                hint: "Guarde o que `proxima()` devolveu numa variável. Chamar de novo pega a linha seguinte.",
              },
              { name: "arquivo vazio dá 0", expr: 'conta("vazio")', expect: "0" },
              {
                name: "nada fica aberto quando dá certo",
                expr: '{ Arquivo.abertos = 0; conta("bom.csv"); return Arquivo.abertos; }',
                expect: "0",
              },
              {
                name: "nada fica aberto quando a leitura falha",
                expr: '{ Arquivo.abertos = 0; try { conta("ruim.csv"); return "não falhou"; } catch (IllegalStateException e) { return e.getMessage() + ", abertos: " + Arquivo.abertos; } }',
                expect: "falha ao ler a linha 3, abertos: 0",
                hint: "O `close()` no fim do método não roda quando `proxima` lança.",
              },
              {
                name: "se o fechamento também falha, chega a falha da leitura",
                expr: '{ Arquivo.abertos = 0; try { conta("ruim preso"); return "não falhou"; } catch (IllegalStateException e) { return e.getMessage() + ", abertos: " + Arquivo.abertos; } }',
                expect: "falha ao ler a linha 3, abertos: 0",
                hint: "Uma exceção lançada dentro do `finally` toma o lugar da original. Deixe o `try` cuidar disso.",
              },
              {
                name: "se só o fechamento falha, ela não some",
                expr: '{ try { return "calou: " + conta("bom preso"); } catch (IllegalStateException e) { return e.getMessage(); } }',
                expect: "não fechou",
                hint: "Um `catch` vazio em volta do `close()` esconde a falha. O `try` com recurso não esconde.",
              },
            ],
            hints: [
              "Mude a criação para dentro dos parênteses: `try (Arquivo arquivo = new Arquivo(nome)) { … }`.",
              "Apague o `arquivo.close()` do fim. Quem fecha agora é o `try`.",
              "Para a linha em branco, leia para uma variável, teste `linha.isBlank()` e leia a próxima no fim do laço.",
            ],
            explain:
              "O teste que abre, falha e conta os abertos é o que garante o fechamento, e vale para qualquer recurso seu. Com arquivo de verdade a forma é a mesma: `try (BufferedReader leitor = Files.newBufferedReader(caminho)) { … }`.",
          },
        },
      ],
    },
    {
      id: "capture-onde-ha-acao",
      title: "Capture onde há o que fazer",
      covers: ["be-excecoes-e-erros--onde-capturar", "be-excecoes-e-erros--log-uma-vez"],
      blocks: [
        {
          k: "texto",
          text: "Antes de escrever um `catch`, complete a frase: se isto falhar, eu vou. Tentar outra vez, usar um valor reserva, desfazer o que já fiz, traduzir com mais contexto, responder a quem pediu. Todas são ações. Se a frase não fecha, deixe subir. Um sistema saudável tem poucos `catch`, quase todos na borda: no ponto que recebe a requisição, inicia a tarefa agendada ou lê a fila.",
        },
        {
          k: "texto",
          text: "Capturar largo demais é outra forma de engolir. Um `catch (Throwable t)` em regra de negócio pega até a falta de memória, e o programa continua num estado que ninguém previu. Na borda, um `catch (Exception e)` é aceitável, porque ali a ação existe: registrar, responder que falhou e seguir para o próximo pedido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "tente-outra-vez",
            title: "Tente outra vez, com limite",
            prompt:
              "O serviço de frete cai por um instante de vez em quando. Já existem `interface Consulta { int executa(); }` e a exceção não verificada `FalhaTemporaria`. Escreva `comTentativas(Consulta consulta, int maximo)`:\n- devolve o resultado da primeira chamada que der certo;\n- em `FalhaTemporaria`, tenta outra vez, até `maximo` chamadas no total;\n- se todas falharem, lança a última `FalhaTemporaria`;\n- qualquer outra exceção sobe na hora, sem nova tentativa;\n- `maximo` menor que 1 lança `IllegalArgumentException` sem chamar o serviço.",
            level: "pratica",
            setup: `interface Consulta { int executa(); }

class FalhaTemporaria extends RuntimeException {
    FalhaTemporaria(String mensagem) { super(mensagem); }
}

class Servico implements Consulta {
    int chamadas = 0;
    private final int falhas;

    Servico(int falhas) { this.falhas = falhas; }

    public int executa() {
        chamadas++;
        if (falhas < 0) throw new IllegalStateException("cep inexistente");
        if (chamadas <= falhas) throw new FalhaTemporaria("queda " + chamadas);
        return 1500;
    }
}
`,
            starter: `static int comTentativas(Consulta consulta, int maximo) {
    try {
        return consulta.executa();
    } catch (Exception e) {
        return 0;
    }
}
`,
            solution: `static int comTentativas(Consulta consulta, int maximo) {
    if (maximo < 1) {
        throw new IllegalArgumentException("precisa de ao menos uma tentativa");
    }
    int tentativa = 1;
    while (true) {
        try {
            return consulta.executa();
        } catch (FalhaTemporaria e) {
            if (tentativa == maximo) {
                throw e;
            }
            tentativa++;
        }
    }
}
`,
            tests: [
              {
                name: "deu certo de primeira: uma chamada",
                expr: '{ Servico s = new Servico(0); return comTentativas(s, 3) + " em " + s.chamadas; }',
                expect: "1500 em 1",
              },
              {
                name: "caiu duas vezes e voltou",
                expr: '{ Servico s = new Servico(2); return comTentativas(s, 3) + " em " + s.chamadas; }',
                expect: "1500 em 3",
                hint: "O limite conta as chamadas, incluindo a primeira.",
              },
              {
                name: "não volta: lança a última falha",
                expr: '{ Servico s = new Servico(9); try { return comTentativas(s, 3); } catch (FalhaTemporaria e) { return e.getMessage() + " em " + s.chamadas; } }',
                expect: "queda 3 em 3",
                hint: "Um frete de valor 0 seria mais um erro engolido. Quando as tentativas acabam, lance.",
              },
              {
                name: "outro erro não se repete",
                expr: '{ Servico s = new Servico(-1); try { return comTentativas(s, 3); } catch (IllegalStateException e) { return e.getMessage() + " em " + s.chamadas; } }',
                expect: "cep inexistente em 1",
                hint: "Um CEP que não existe continua não existindo na segunda tentativa. Capture só o tipo que passa.",
              },
              {
                name: "limite zero é recusado sem chamar",
                expr: '{ Servico s = new Servico(0); try { return comTentativas(s, 0); } catch (IllegalArgumentException e) { return "recusou em " + s.chamadas; } }',
                expect: "recusou em 0",
              },
              {
                name: "com limite 1 não há segunda chance",
                expr: "{ Servico s = new Servico(1); try { return comTentativas(s, 1); } catch (FalhaTemporaria e) { return s.chamadas; } }",
                expect: "1",
              },
            ],
            hints: [
              "Um laço com o `try` dentro. O `return` no corpo do `try` já encerra tudo quando dá certo.",
              "Troque `catch (Exception e)` por `catch (FalhaTemporaria e)`, e o resto sobe sozinho.",
              "No `catch`: se esta foi a última tentativa, `throw e;`. Senão, conte mais uma e deixe o laço girar.",
            ],
            explain:
              "Esse `catch` tem uma ação e um limite, e só aceita a falha que o tempo resolve. Em produção falta uma pausa entre as tentativas, maior a cada vez, para não derrubar de novo quem acabou de levantar. E só repita o que pode acontecer duas vezes: consultar frete, sim; cobrar cartão, não.",
          },
        },
        {
          k: "texto",
          text: 'Na borda, registre a falha uma vez. Se cada camada registra e relança, um erro vira cinco blocos no log e parece que cinco coisas quebraram. Quem relança não registra. Com o SLF4J, a forma é `log.error("importação falhou, arquivo={}", arquivo, e)`: o `{}` recebe o arquivo, e a exceção no fim, sem `{}`, entra com o rastro inteiro. Com `e.getMessage()` no lugar dela, você fica só com a frase.',
        },
        {
          k: "tabela",
          caption: "A mesma falha, contada para duas pessoas",
          head: ["Pergunta", "No log, para a equipe", "Na tela, para quem usa"],
          rows: [
            [
              "O que traz",
              "o que se tentava, ids, arquivo, linha, a causa",
              "o que aconteceu e o que fazer agora",
            ],
            [
              "Exemplo",
              "`importação falhou, arquivo=loja-07.csv, linha=88`",
              "A linha 88 da planilha tem um valor que não é número. Corrija e envie outra vez.",
            ],
            [
              "O que fica fora",
              "senha, token, CPF, número de cartão",
              "nome de classe, comando SQL, rastro",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-linha-do-log",
            title: "Qual linha ajuda às três da manhã?",
            prompt:
              "O pagamento de um pedido falhou e você está no ponto que recebe a requisição. Qual registro deixa a pessoa de plantão investigar sem criar outro problema?",
            level: "aquecimento",
            options: [
              {
                text: '`log.error("pagamento falhou: " + e.getMessage());`',
                correct: false,
                feedback:
                  "Sem o pedido e sem o rastro. Sobra uma frase que pode ter vindo de qualquer lugar.",
              },
              {
                text: '`log.error("pagamento falhou, pedido={}", pedido.id(), e);`',
                correct: true,
                feedback:
                  "O id leva ao pedido, e a exceção no fim traz o rastro com todos os `Caused by`.",
              },
              {
                text: '`log.error("pagamento falhou, cartao={}", pedido.cartao(), e);`',
                correct: false,
                feedback:
                  "O rastro está lá, e o número do cartão também. Agora há um vazamento para tratar.",
              },
              {
                text: '`log.error("pagamento falhou, pedido={}, {}", pedido.id(), e.getMessage());`',
                correct: false,
                feedback: "Sabe-se qual pedido, mas a linha do código e a causa ficaram para trás.",
              },
            ],
            hints: [
              "Confira três coisas: dá para achar o pedido, o rastro está inteiro, nada ali é segredo.",
            ],
            explain:
              "O id identifica sem expor ninguém: quem tem permissão procura o pedido no sistema. Log costuma ser copiado, guardado por meses e lido por muita gente. Trate cada linha dele como texto que vai sair da empresa.",
          },
        },
      ],
    },
    {
      id: "nem-tudo-e-excecao",
      title: "Quando o não é uma resposta",
      covers: ["be-excecoes-e-erros--resultado-ou-excecao"],
      blocks: [
        {
          k: "texto",
          text: "Procurar um cliente e não achar é uma resposta normal. Uma linha ruim entre dez mil também é esperada. Exceção é para o que impede de continuar, e usá-la no resto obriga quem chama a escrever `try` para um caso do dia a dia. Quando a resposta pode ser não, ponha isso no tipo que o método devolve.",
        },
        {
          k: "tabela",
          caption: "Como dizer que não deu",
          head: ["Situação", "Devolva", "Quem chama"],
          rows: [
            [
              "pode não existir, e tudo bem",
              "`Optional<Cliente>`",
              "decide o que fazer com a ausência",
            ],
            [
              "a regra recusou, e há um motivo",
              "um tipo com o motivo",
              "mostra o motivo a quem pediu",
            ],
            [
              "vários itens, alguns ruins",
              "um relatório com os dois grupos",
              "usa os bons e avisa dos ruins",
            ],
            ["não dá para continuar", "exceção", "nada, até a borda"],
          ],
        },
        {
          k: "codigo",
          lang: "java",
          title: "Três respostas para três perguntas",
          code: `import java.util.*;

public class Main {
    record Cupom(boolean aceito, String motivo) {}

    static Optional<String> nomeDe(int id) {
        return id == 7 ? Optional.of("Ana") : Optional.empty();
    }

    static Cupom usa(String codigo, int total) {
        if (total < 5000) return new Cupom(false, "vale a partir de 5000 centavos");
        return new Cupom(true, "");
    }

    public static void main(String[] args) {
        System.out.println(nomeDe(8).orElse("cliente não cadastrado"));
        System.out.println(usa("FRETE", 3200).motivo());
    }
}`,
          notes: [
            {
              from: 6,
              text: "`Optional` é uma caixa com um valor ou vazia. O tipo já avisa que pode não haver ninguém.",
            },
            {
              from: 10,
              text: "Cupom recusado acontece todo dia. O motivo volta como dado, pronto para a tela.",
            },
          ],
          output: "cliente não cadastrado\nvale a partir de 5000 centavos",
        },
        {
          k: "texto",
          text: "O importador da loja 7 precisa dos dois. Arquivo que não abre: exceção, porque não há o que importar. Linha ruim: relatório, com o número e o motivo, e as outras seguem. Para juntar as rejeitadas você vai precisar de uma lista que cresce. O próximo tópico é todo sobre ela; por ora bastam duas linhas: `List<Rejeitada> rejeitadas = new ArrayList<>();` cria, e `rejeitadas.add(…)` acrescenta no fim.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "importador-que-conta-tudo",
            title: "O importador que não mente",
            prompt:
              "Já existem `record Rejeitada(int linha, String motivo)` e `record Relatorio(long total, int aceitas, List<Rejeitada> rejeitadas)`. Escreva `importa(String[] linhas)`. Cada linha deveria ser `data;valor`, como `2026-03-01;1250`, com o valor em centavos.\n- Linha em branco é ignorada, mas conta na numeração, que começa em 1.\n- Se não tem exatamente dois campos, é rejeitada com o motivo `campos`.\n- Se o valor não é um inteiro maior que zero, é rejeitada com o motivo `valor`.\n- `total` soma as aceitas, e pode passar de 3 bilhões. Uma linha ruim nunca impede as seguintes.",
            level: "desafio",
            setup: `import java.util.*;

record Rejeitada(int linha, String motivo) {}
record Relatorio(long total, int aceitas, List<Rejeitada> rejeitadas) {}
`,
            starter: `import java.util.*;

static Relatorio importa(String[] linhas) {
    long total = 0;
    int aceitas = 0;
    List<Rejeitada> rejeitadas = new ArrayList<>();
    try {
        for (String linha : linhas) {
            String[] campos = linha.split(";");
            total += Long.parseLong(campos[1]);
            aceitas++;
        }
    } catch (Exception e) {
    }
    return new Relatorio(total, aceitas, rejeitadas);
}
`,
            solution: `import java.util.*;

static Relatorio importa(String[] linhas) {
    long total = 0;
    int aceitas = 0;
    List<Rejeitada> rejeitadas = new ArrayList<>();
    for (int i = 0; i < linhas.length; i++) {
        String linha = linhas[i];
        int numero = i + 1;
        if (linha.isBlank()) {
            continue;
        }
        String[] campos = linha.split(";", -1);
        if (campos.length != 2) {
            rejeitadas.add(new Rejeitada(numero, "campos"));
            continue;
        }
        long valor = valorOuZero(campos[1]);
        if (valor <= 0) {
            rejeitadas.add(new Rejeitada(numero, "valor"));
            continue;
        }
        total += valor;
        aceitas++;
    }
    return new Relatorio(total, aceitas, rejeitadas);
}

static long valorOuZero(String texto) {
    try {
        return Long.parseLong(texto);
    } catch (NumberFormatException e) {
        return 0; // quem chama rejeita a linha e diz o número dela
    }
}
`,
            tests: [
              {
                name: "arquivo sem defeito",
                expr: 'importa(new String[] {"2026-03-01;1250", "2026-03-02;50"})',
                expect: "Relatorio[total=1300, aceitas=2, rejeitadas=[]]",
              },
              {
                name: "a linha ruim no meio não impede as seguintes",
                expr: 'importa(new String[] {"2026-03-01;100", "2026-03-01;3o0", "2026-03-01;900"})',
                expect:
                  "Relatorio[total=1000, aceitas=2, rejeitadas=[Rejeitada[linha=2, motivo=valor]]]",
                hint: "O `try` em volta do laço abandona o laço. Ele precisa proteger uma linha por vez.",
              },
              {
                name: "campo faltando e campo sobrando",
                expr: 'importa(new String[] {"2026-03-01", "2026-03-01;10;x"}).rejeitadas()',
                expect: "[Rejeitada[linha=1, motivo=campos], Rejeitada[linha=2, motivo=campos]]",
              },
              {
                name: "um ponto e vírgula no fim é um campo a mais",
                expr: 'importa(new String[] {"2026-03-01;10;"}).rejeitadas()',
                expect: "[Rejeitada[linha=1, motivo=campos]]",
                hint: '`split(";")` joga fora os campos vazios do fim. `split(";", -1)` mantém todos.',
              },
              {
                name: "linha em branco conta na numeração",
                expr: 'importa(new String[] {"", "   ", "2026-03-01;x"}).rejeitadas()',
                expect: "[Rejeitada[linha=3, motivo=valor]]",
                hint: "A pessoa vai abrir o arquivo e ir direto à linha que você disser.",
              },
              {
                name: "valor vazio, zero ou negativo é rejeitado",
                expr: 'importa(new String[] {"2026-03-01;", "2026-03-01;0", "2026-03-01;-5"})',
                expect:
                  "Relatorio[total=0, aceitas=0, rejeitadas=[Rejeitada[linha=1, motivo=valor], Rejeitada[linha=2, motivo=valor], Rejeitada[linha=3, motivo=valor]]]",
              },
              {
                name: "o total passa de 3 bilhões",
                expr: 'importa(new String[] {"2026-03-01;2000000000", "2026-03-02;2000000000"}).total()',
                expect: "4000000000",
              },
              {
                name: "uma linha sozinha também passa",
                expr: 'importa(new String[] {"2026-03-01;3000000000"})',
                expect: "Relatorio[total=3000000000, aceitas=1, rejeitadas=[]]",
                hint: "`Integer.parseInt` recusa um número desse tamanho, e a linha boa vira rejeitada.",
              },
              {
                name: "arquivo vazio",
                expr: "importa(new String[] {})",
                expect: "Relatorio[total=0, aceitas=0, rejeitadas=[]]",
              },
            ],
            hints: [
              "Use um laço com índice: o número da linha é `i + 1`, mesmo quando a anterior estava em branco.",
              "A ordem ajuda: em branco, quantidade de campos, valor. Cada recusa termina com `continue`.",
              'Ponha o `try` só em volta do `Long.parseLong`, e transforme a falha em `new Rejeitada(numero, "valor")`.',
            ],
            explain:
              "Agora o registro da madrugada pode dizer: 9.688 aceitas, 312 rejeitadas, a primeira na linha 88. Ninguém precisa descobrir pelo telefone. No seu projeto, complete com a leitura do arquivo em `try-with-resources` e dois testes com `assertThrows`: arquivo que não existe e arquivo sem permissão.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "o-importador-em-revisao",
    title: "Passa no teste e esconde seis problemas",
    prompt:
      "Um colega pede revisão deste importador. Com um arquivo bom, tudo funciona. Cada linha do arquivo traz um valor em centavos, e o texto que `executa` devolve aparece na tela da loja. Marque as seis linhas que você mudaria:\n- para o recurso que pode ficar aberto, marque a linha em que ele é aberto;\n- para uma falha engolida, marque a linha que põe algo falso no lugar dela;\n- nos outros casos, marque a própria linha com o problema.",
    level: "desafio",
    lang: "java",
    code: `static String executa(Path arquivo, String senha) {
    Objects.requireNonNull(arquivo, "arquivo é obrigatório");
    try {
        long total = importa(arquivo, senha);
        log.info("importado, arquivo={} total={}", arquivo, total);
        return "Importação concluída.";
    } catch (FalhaNaImportacao e) {
        log.error("falhou, arquivo={} senha={}", arquivo, senha, e);
        return "Não importamos o arquivo: " + e;
    }
}

static long importa(Path arquivo, String senha) {
    try {
        BufferedReader leitor = abre(arquivo, senha);
        long total = 0;
        String linha = leitor.readLine();
        while (linha != null) {
            total += valorDe(linha);
            linha = leitor.readLine();
        }
        leitor.close();
        return total;
    } catch (IOException e) {
        log.error("não consegui ler {}", arquivo, e);
        throw new FalhaNaImportacao("falha ao ler " + arquivo);
    }
}

static long valorDe(String linha) {
    try {
        return Long.parseLong(linha);
    } catch (NumberFormatException e) {
        return 0;
    }
}`,
    lines: [8, 9, 15, 25, 26, 34],
    hints: [
      "Cada método tem o seu: dois em `executa`, três em `importa`, um em `valorDe`. Os três `catch` capturam o tipo certo, e a conferência do começo está boa.",
      "Pergunte em cada saída por falha: quem lê o registro acha a causa? A mesma falha aparece duas vezes? Sai algum segredo? Quem está na loja entende a mensagem?",
      "Em `importa`: o arquivo só fecha quando nada falha, a falha é registrada e lançada de novo, e a exceção nova não leva o `e`.",
    ],
    explain:
      "O conserto: tire a senha do registro; mostre na tela o que fazer, sem o nome da exceção; abra o leitor nos parênteses do `try`; apague o registro do meio, porque `executa` já registra; passe `e` como causa; e, em `valorDe`, lance uma `LinhaInvalida` ou rejeite a linha com o número dela. Os dois do meio andam juntos. Se você apagar o registro sem passar a causa, a pista some de vez.",
  },
  recap: [
    "Um `catch` sem ação transforma erro em dado errado. Se você não sabe o que fazer, deixe subir.",
    "Verificada quando quem chama pode agir; não verificada no resto.",
    "No rastro, vá ao último `Caused by` e pare na primeira linha com pacote seu.",
    "Ao traduzir, diga o que tentava fazer, com qual dado, e passe a causa adiante.",
    "`try-with-resources` fecha na ordem inversa e preserva a falha do corpo.",
    "Registre uma vez, na borda, com id e sem segredo. Resposta esperada vai no tipo de retorno.",
  ],
};
