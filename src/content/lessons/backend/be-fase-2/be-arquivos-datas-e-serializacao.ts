import type { Lesson } from "@/domain/lesson";

const IMPORTACAO = `import java.time.*;
import java.time.format.*;
import java.util.*;
import java.util.function.*;

record Lancamento(String cliente, int centavos, LocalDate vencimento) {}

/** Três linhas boas. Anota no diário cada vez que alguém pede uma. */
class Fonte implements Iterator<String> {
    private final List<String> diario;
    private int lidas = 0;

    Fonte(List<String> diario) { this.diario = diario; }

    public boolean hasNext() { return lidas < 3; }

    public String next() {
        lidas++;
        diario.add("lê " + lidas);
        return "c" + lidas + ";10;0" + lidas + "/03/2026";
    }
}
`;

export const lesson: Lesson = {
  topicId: "be-arquivos-datas-e-serializacao",
  opening:
    "O boleto vence no dia 10 de março. No banco está gravado `2026-03-10T00:00:00Z`, e o teste passa. O cliente abre o aplicativo em São Paulo e lê: vencimento em 9 de março, às 21h. Ninguém fez conta errada, e nenhuma linha lançou exceção. Em que momento o dia se perdeu?",
  goal: "No fim você troca um arquivo sem deixar metade dele à vista, reconhece pelo sintoma o acento lido na codificação errada, escolhe o tipo certo para cada data, converte fuso só na borda, monta um DTO para o Jackson, muda um JSON sem quebrar quem o lê, processa um arquivo linha a linha e barra o caminho e o dado que não merecem confiança.",
  chapters: [
    {
      id: "trocar-o-arquivo-de-uma-vez",
      title: "Trocar o arquivo de uma vez",
      covers: ["be-arquivos-datas-e-serializacao--caminhos-e-arquivos"],
      blocks: [
        {
          k: "texto",
          text: "`Path` é um caminho, e `Files` são as operações sobre ele: `readString` e `writeString` para o que é pequeno, `createDirectories` para pastas, `lines` para ler aos poucos. O `lines` tem um detalhe que derruba servidor: ele mantém o arquivo aberto até alguém fechar o `Stream`. Cem leituras sem fechar deixam o processo com cem arquivos abertos, e o limite do sistema acaba em `Too many open files`. O `try` com recurso resolve.",
        },
        {
          k: "texto",
          text: "Escrever tem outra armadilha. Se o programa cai no meio, o arquivo definitivo fica pela metade, e quem lê naquele instante recebe um pedaço. A saída é escrever em um temporário e, no fim, renomear. Com `ATOMIC_MOVE`, a troca acontece de uma vez: quem lê encontra o arquivo antigo inteiro ou o novo inteiro.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O temporário mora na mesma pasta",
          text: "A troca de uma vez só existe dentro do mesmo sistema de arquivos. Se o temporário nasce em `/tmp` e o destino está em outro disco, o Java lança `AtomicMoveNotSupportedException`. No Linux, o destino que já existe é substituído; a documentação avisa que isso depende do sistema. E o temporário nasce legível só para o dono: se outro usuário lê o destino, ajuste a permissão antes do `move`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "temporario-e-troca",
            title: "Escreva ao lado, troque no fim",
            level: "aquecimento",
            prompt:
              "Complete a rotina que limpa os espaços de `clientes.csv`. Ela fecha o arquivo que leu, escreve num temporário na mesma pasta do destino e troca de uma vez.",
            lang: "java",
            template: `Path entrada = pasta.resolve("clientes.csv");
Path pronto = pasta.resolve("clientes.txt");
Path tmp = Files.createTempFile({{1}}, "clientes", ".tmp");

{{2}} (Stream<String> linhas = Files.lines(entrada)) {
    Files.write(tmp, (Iterable<String>) linhas.map(String::strip)::iterator);
}

Files.{{3}}(tmp, pronto, StandardCopyOption.{{4}});`,
            blanks: [
              { accept: ["pasta", "pronto.getParent()", "entrada.getParent()"] },
              { accept: ["try"] },
              { accept: ["move"] },
              { accept: ["ATOMIC_MOVE"] },
            ],
            hints: [
              "O primeiro argumento de `createTempFile` é a pasta. Qual delas garante o mesmo disco do destino?",
              "O bloco que fecha sozinho o que abriu nos parênteses é o mesmo das exceções. A última lacuna é a opção citada no texto.",
            ],
            explain:
              "Se a máquina desligar na linha 6, sobra um `.tmp` incompleto, e `clientes.txt` continua como estava. É por isso que a troca vem depois do `try`: só se troca o que terminou.",
          },
        },
      ],
    },
    {
      id: "o-acento-que-virou-outra-coisa",
      title: "O acento que virou outra coisa",
      covers: ["be-arquivos-datas-e-serializacao--codificacao"],
      blocks: [
        {
          k: "texto",
          text: "`João` tem quatro letras. No arquivo que o seu programa grava em UTF-8, elas ocupam 5 bytes, porque o `ã` usa dois. No arquivo do sistema antigo, em ISO-8859-1, ocupam 4. UTF-8 e ISO-8859-1 são codificações: cada uma define que bytes representam cada letra. Nenhum dos dois arquivos diz qual usou, e quem lê com a errada troca as letras sem perceber.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Main.java",
          code: `import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) {
        byte[] utf8 = "João".getBytes(StandardCharsets.UTF_8);
        byte[] latin1 = "João".getBytes(StandardCharsets.ISO_8859_1);

        System.out.println(utf8.length + " e " + latin1.length);
        System.out.println(new String(utf8, StandardCharsets.ISO_8859_1));
    }
}`,
          output: `5 e 4
JoÃ£o`,
        },
        {
          k: "texto",
          text: "Desde o Java 18, UTF-8 é o padrão da plataforma em qualquer sistema. Os métodos de `Files` já liam assim antes. O que nenhum padrão resolve é o arquivo dos outros: um sistema antigo costuma exportar em ISO-8859-1 ou Windows-1252. Pergunte ao parceiro qual é, e escreva no código: `Files.lines(csv, StandardCharsets.ISO_8859_1)`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "do-sintoma-a-causa",
            title: "Do sintoma à causa",
            level: "pratica",
            prompt: "O nome certo é `João`. Ligue cada sintoma ao que aconteceu com os bytes.",
            pairs: [
              {
                left: "A tela mostra `JoÃ£o`",
                right: "Foi gravado em UTF-8 e lido como ISO-8859-1",
              },
              {
                left: "A tela mostra `Jo�o`",
                right: "Foi gravado em ISO-8859-1 e lido como UTF-8, com troca do byte inválido",
              },
              {
                left: "A tela mostra `Jo?o`",
                right: "Foi gravado em ASCII, uma tabela sem acentos",
              },
              {
                left: "`Files.readString` lança `MalformedInputException`",
                right: "O leitor é estrito e se recusou a adivinhar",
              },
            ],
            hints: [
              "Duas letras no lugar de uma: o `ã` ocupava dois bytes, e cada um virou uma letra.",
              "O losango com interrogação aparece quando o byte não forma nada válido em UTF-8 e o programa resolve seguir em frente.",
            ],
            explain:
              "O primeiro caso tem volta, porque os bytes originais ainda estão lá. No segundo e no terceiro a letra se perdeu, e só o arquivo de origem a devolve. A exceção é o melhor dos quatro: avisa antes de gravar lixo no banco.",
          },
        },
      ],
    },
    {
      id: "que-pergunta-a-data-responde",
      title: "Que pergunta a data responde",
      covers: ["be-arquivos-datas-e-serializacao--tipos-de-data"],
      blocks: [
        {
          k: "texto",
          text: 'O boleto da abertura foi estragado na escolha do tipo. "Dia 10 de março" é um quadrado do calendário, igual em qualquer lugar. `2026-03-10T00:00:00Z` é um instante, e naquele instante ainda era dia 9 em São Paulo. Antes de escolher o tipo, pergunte o que a data quer dizer.',
        },
        {
          k: "tabela",
          caption: "Um tipo para cada pergunta",
          head: ["Pergunta", "Tipo", "Exemplo"],
          rows: [
            ["Em que momento exato aconteceu?", "`Instant`", "O pagamento caiu, o usuário entrou"],
            ["Que dia do calendário?", "`LocalDate`", "Vencimento, nascimento, feriado"],
            [
              "Que horas, no relógio de um lugar?",
              "`ZonedDateTime`",
              "Consulta às 9h em São Paulo no mês que vem",
            ],
            ["Quanto tempo, no cronômetro?", "`Duration`", "Sessão de 30 minutos"],
            ["Quanto tempo, no calendário?", "`Period`", "Um mês de carência"],
          ],
        },
        {
          k: "texto",
          text: "As duas últimas parecem iguais e não são. Um dia de `Duration` tem 24 horas. Um dia de `Period` vai até a mesma hora de amanhã, e em lugares com horário de verão isso pode dar 23 ou 25. Mês também não tem tamanho fixo: `plusMonths` leva 31 de janeiro de 2026 para 28 de fevereiro, e somar mais um a partir dali dá 28 de março, porque o 31 já foi esquecido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "as-parcelas-do-carne",
            title: "As parcelas do carnê",
            level: "pratica",
            prompt:
              "Escreva `vencimentos(primeiro, parcelas)`, que devolve as datas de um carnê mensal, em ordem:\n1. Cada parcela vence no mesmo dia da primeira. Se o mês é curto, no último dia dele. A parcela seguinte volta ao dia original.\n2. Data que cai em sábado ou domingo passa para a segunda-feira seguinte, inclusive a primeira, sem deslocar as outras parcelas.\n\nO editor não simula `TemporalAdjusters` nem `YearMonth`. Os métodos do próprio `LocalDate` bastam.",
            runtime: "java",
            starter: `import java.time.*;
import java.util.*;

static List<LocalDate> vencimentos(LocalDate primeiro, int parcelas) {
    List<LocalDate> datas = new ArrayList<>();
    LocalDate data = primeiro;
    for (int i = 0; i < parcelas; i++) {
        datas.add(data);
        data = data.plusDays(30);
    }
    return datas;
}

public static void main(String[] args) {
    vencimentos(LocalDate.of(2026, 1, 31), 4).forEach(System.out::println);
}
`,
            solution: `import java.time.*;
import java.util.*;

static List<LocalDate> vencimentos(LocalDate primeiro, int parcelas) {
    List<LocalDate> datas = new ArrayList<>();
    for (int i = 0; i < parcelas; i++) {
        datas.add(diaUtil(primeiro.plusMonths(i)));
    }
    return datas;
}

static LocalDate diaUtil(LocalDate data) {
    return switch (data.getDayOfWeek()) {
        case SATURDAY -> data.plusDays(2);
        case SUNDAY -> data.plusDays(1);
        default -> data;
    };
}

public static void main(String[] args) {
    vencimentos(LocalDate.of(2026, 1, 31), 4).forEach(System.out::println);
}
`,
            tests: [
              {
                name: "dia 10, sem fim de semana no caminho",
                expr: "vencimentos(LocalDate.of(2026, 3, 10), 2)",
                expect: "[2026-03-10, 2026-04-10]",
              },
              {
                name: "31 de janeiro: o mês curto não gruda nas parcelas seguintes",
                hint: "Some os meses sempre a partir da primeira data. Partindo de 28 de fevereiro, o dia 31 se perde.",
                expr: "vencimentos(LocalDate.of(2024, 1, 31), 5)",
                expect: "[2024-01-31, 2024-02-29, 2024-04-01, 2024-04-30, 2024-05-31]",
              },
              {
                name: "sábado e domingo passam para a segunda",
                hint: "`getDayOfWeek()` devolve o dia da semana. Sábado anda dois dias, e domingo anda um.",
                expr: "vencimentos(LocalDate.of(2026, 1, 31), 4)",
                expect: "[2026-02-02, 2026-03-02, 2026-03-31, 2026-04-30]",
              },
              {
                name: "o ajuste de uma parcela não desloca as outras",
                hint: "Guarde a data ajustada na lista, mas não a use para calcular o mês seguinte.",
                expr: "vencimentos(LocalDate.of(2026, 5, 10), 4)",
                expect: "[2026-05-11, 2026-06-10, 2026-07-10, 2026-08-10]",
              },
              {
                name: "atravessa a virada do ano",
                expr: "vencimentos(LocalDate.of(2026, 11, 30), 4)",
                expect: "[2026-11-30, 2026-12-30, 2027-02-01, 2027-03-01]",
              },
            ],
            hints: [
              "`primeiro.plusMonths(i)` calcula cada parcela direto da primeira, sem passar pela anterior.",
              "Separe as duas regras: um método que acha o mês e outro que empurra o fim de semana.",
            ],
            explain:
              "Somar 30 dias erra já na segunda parcela, e somar um mês por vez esquece o dia 31 ao passar por fevereiro. Partindo sempre da original, nenhum erro se acumula. Repare que nada aqui precisa de fuso nem de hora: vencimento é `LocalDate` do começo ao fim.",
          },
        },
      ],
    },
    {
      id: "o-fuso-entra-na-borda",
      title: "O fuso entra na borda",
      covers: ["be-arquivos-datas-e-serializacao--fusos-e-persistencia"],
      blocks: [
        {
          k: "texto",
          text: 'Para um momento que já aconteceu, guarde o `Instant`, que não tem fuso para confundir. No PostgreSQL, a coluna é `timestamptz`. O fuso só entra na hora de mostrar ou de responder "em que dia foi?", porque essa pergunta não tem resposta sem um lugar. Faça a conversão com o fuso escrito: `LocalDate.ofInstant(pagoEm, LOJA)`.',
        },
        {
          k: "texto",
          text: "O lugar se escreve como região, `America/Sao_Paulo`, e nunca como `-03:00`. A região carrega a história das regras: 9 horas da manhã de 1º de dezembro era 11h UTC em 2018, com horário de verão, e é 12h UTC em 2026. Um deslocamento fixo acerta hoje e erra o passado, e erra o futuro no dia em que a lei mudar.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O fuso que ninguém escreveu",
          text: "`LocalDate.now()` e `ZoneId.systemDefault()` usam o fuso da máquina. O seu computador está em São Paulo, e o contêiner costuma estar em UTC. Das 21h à meia-noite, os dois discordam sobre que dia é hoje. `Date` e `Calendar`, do código antigo, têm o mesmo vício: converta para `Instant` assim que receber um.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "as-vendas-de-marco",
            title: "As vendas de março",
            level: "pratica",
            prompt:
              "A loja fica em São Paulo, três horas atrás do UTC. Estas são as vendas, como estão gravadas:\n\n`2026-03-01T02:10:00Z`\n`2026-03-01T03:00:00Z`\n`2026-03-15T12:00:00Z`\n`2026-04-01T01:30:00Z`\n`2026-04-01T02:59:00Z`\n`2026-04-01T03:00:00Z`\n\nQuantas pertencem ao mês de março da loja?",
            answer: 4,
            tolerance: 0,
            unit: "vendas",
            hints: [
              "Tire três horas de cada uma e olhe o dia que aparece.",
              "O mês de março da loja começa em `2026-03-01T03:00:00Z`. Quando ele termina?",
            ],
            explain:
              "A primeira aconteceu às 23h10 de 28 de fevereiro. As de 01:30 e 02:59 foram na noite de 31 de março, e a última, à meia-noite de 1º de abril. Quem agrupa pela data em UTC conta três vendas e ainda troca quais são: o fechamento não bate, e ninguém acha a venda que falta.",
          },
        },
      ],
    },
    {
      id: "json-com-tipos-seus",
      title: "JSON com tipos seus",
      covers: ["be-arquivos-datas-e-serializacao--json-com-jackson"],
      blocks: [
        {
          k: "texto",
          text: "Serializar é transformar um objeto em texto ou bytes para guardar ou enviar; desserializar é o caminho de volta. Em Java, quem faz isso com JSON é quase sempre o Jackson. Você declara um `record` com os campos, e o `JsonMapper` cuida do resto. Crie um só e reutilize: montar o objeto custa caro, e ele pode ser usado por várias threads.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Lancamento.java (roda no seu projeto, com o Jackson 3)",
          code: `record Lancamento(
        int numero,
        @JsonProperty("nome_do_cliente") String cliente,
        LocalDate vencimento,
        Instant pagoEm) {}

JsonMapper json = JsonMapper.builder().build();
String texto = json.writeValueAsString(lancamento);
Lancamento volta = json.readValue(texto, Lancamento.class);`,
          notes: [
            { from: 3, text: "O nome no JSON é do contrato, e o nome no Java é seu." },
            {
              from: 9,
              text: "O tipo de destino é fixo e escrito por você. Isso vai importar no último capítulo.",
            },
          ],
        },
        {
          k: "texto",
          text: "`Integer` que não veio no JSON chega como `null`. Com `int`, depende da versão, e a tabela abaixo mostra como: ou ele vira `0` calado, ou a leitura para com exceção. Um preço ausente que entra no sistema como zero é um defeito caro. Se o campo pode faltar, use `Integer` e trate o `null`.",
        },
        {
          k: "tabela",
          caption: "O que muda da versão 2 para a 3, com o mapeador recém-criado",
          head: ["Assunto", "Jackson 2", "Jackson 3"],
          rows: [
            [
              "Pacote",
              "`com.fasterxml.jackson`",
              "`tools.jackson` (as anotações ficaram no antigo)",
            ],
            ["Campo desconhecido", "Lança exceção", "Ignora"],
            [
              "`int` que não veio, num `record`",
              "Vira `0`",
              "Lança exceção na 3.0 e na 3.1, e vira `0` da 3.2 em diante",
            ],
            ["`int` que veio com `null`", "Vira `0`", "Lança exceção"],
            [
              "`LocalDate`",
              "Pede um módulo à parte e grava `[2026,3,10]`",
              'Já vem, e grava `"2026-03-10"`',
            ],
            ["Exceções", "Verificadas", "Não verificadas"],
          ],
        },
        {
          k: "texto",
          text: "O Spring Boot 4 usa a 3 por padrão. Exemplo antigo da internet importa `com.fasterxml.jackson.databind`, e misturar os dois pacotes no mesmo projeto rende erros difíceis de ler.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-dto-do-parceiro",
            title: "O DTO do parceiro",
            level: "pratica",
            prompt:
              'O parceiro envia:\n`{"id_venda": 81, "entrega": "2026-03-10", "pago_em": "2026-03-08T01:30:00Z"}`\ne, só nas vendas parceladas, `"parcelas": 3`.\n\nComplete o DTO. Uma venda sem `parcelas` não pode virar uma venda com zero parcelas nem derrubar a leitura.',
            lang: "java",
            template: `record Venda(
        @{{1}}("id_venda") long id,
        {{2}} entrega,
        @JsonProperty("pago_em") {{3}} pagoEm,
        {{4}} parcelas) {}`,
            blanks: [
              { accept: ["JsonProperty", "@JsonProperty"] },
              { accept: ["LocalDate"] },
              { accept: ["Instant", "OffsetDateTime", "ZonedDateTime"] },
              { accept: ["Integer", "Long", "Optional<Integer>", "OptionalInt"] },
            ],
            hints: [
              "A anotação que liga o nome do JSON ao do Java aparece na terceira linha do mesmo `record`.",
              'Um dos dois campos de data é um dia do calendário, e o outro é um momento exato, com o `Z` no fim. Para o último campo, qual tipo consegue dizer "não veio"?',
            ],
            explain:
              "Com `int`, a venda à vista chega com `parcelas=0`, igual a um erro do parceiro, ou derruba a leitura, conforme a versão do Jackson. O `null` do `Integer` guarda a diferença entre ausente e zero em qualquer uma. O campo `entrega`, sem anotação, usa o próprio nome.",
          },
        },
      ],
    },
    {
      id: "o-contrato-que-evolui",
      title: "O contrato que evolui",
      covers: ["be-arquivos-datas-e-serializacao--contratos-e-evolucao"],
      blocks: [
        {
          k: "texto",
          text: "O JSON que você publica é um contrato com gente que você não conhece. O aplicativo instalado há um ano continua chamando a sua API e não vai atualizar porque você mudou um nome. A regra prática: acrescentar campo opcional é compatível; renomear, remover, mudar tipo ou mudar o significado quebra.",
        },
        {
          k: "texto",
          text: "Por isso a entidade do banco não vai direto para o JSON. Se ela vai, renomear uma coluna quebra o aplicativo dos outros, e a coluna `senha_hash` que alguém criou ontem aparece na resposta hoje. O DTO é um `record` só com o que você decidiu publicar. São vinte linhas a mais, e elas separam dois motivos de mudança.",
        },
        {
          k: "texto",
          text: "Precisa mesmo renomear? Faça em etapas: publique o campo novo ao lado do antigo, avise, espere quem consome migrar e só então remova. Do outro lado, quem lê deve ignorar o que não conhece, para que o campo novo dos outros não derrube você.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-mudanca-pode-sair",
            title: "Qual pode sair hoje?",
            level: "pratica",
            prompt:
              "Aplicativos antigos leem a sua resposta com um DTO próprio, ignorando campos desconhecidos. Qual destas mudanças pode ser publicada hoje sem quebrar nenhum deles?",
            options: [
              {
                text: "`total` deixa de vir em centavos e passa a vir em reais, com o mesmo nome e o mesmo tipo inteiro.",
                correct: false,
                feedback:
                  "Esta é a pior: ninguém recebe erro. O aplicativo antigo lê 15 e mostra quinze centavos.",
              },
              {
                text: "`status`, que era `ABERTO` ou `PAGO`, ganha o valor `PARCIAL` para os pagamentos divididos.",
                correct: false,
                feedback:
                  "Quem mapeou `status` para um `enum` com dois valores recebe exceção ao ler o terceiro. Valor novo em campo antigo muda o contrato.",
              },
              {
                text: "`parcelas` passa a existir, e as vendas à vista continuam saindo sem esse campo na resposta.",
                correct: true,
                feedback:
                  "Quem não conhece o campo o ignora, e quem conhece já sabe que ele pode faltar.",
              },
              {
                text: "`vencimento` muda de `2026-03-10` para `10/03/2026`, porque é assim que o usuário lê a data.",
                correct: false,
                feedback:
                  "O formato faz parte do tipo: quem lê com `LocalDate` recebe exceção. Formatar para a pessoa é trabalho da tela.",
              },
            ],
            hints: [
              "Imagine o código antigo lendo cada resposta nova, sem ninguém mexer nele.",
              "Um campo pode manter nome e tipo e mudar de significado.",
            ],
            explain:
              "Acrescentar é seguro porque ninguém dependia do que não existia. As outras três mexem em algo que alguém já lê: o significado, os valores possíveis e o formato.",
          },
        },
      ],
    },
    {
      id: "uma-linha-por-vez",
      title: "Uma linha por vez",
      covers: ["be-arquivos-datas-e-serializacao--volumes-grandes"],
      blocks: [
        {
          k: "texto",
          text: "`readAllLines` traz o arquivo inteiro para a memória. Funciona com o exemplo de dez linhas e cai com o arquivo do mês. Um CSV de 134 MB somado das duas formas, numa JVM limitada a 64 MB, mostra a diferença:",
        },
        {
          k: "terminal",
          title: "O mesmo arquivo, a mesma soma",
          lines: [
            { cmd: "java -Xmx64m Soma tudo lancamentos.csv" },
            {
              out: 'Exception in thread "main" java.lang.OutOfMemoryError: Java heap space',
            },
            { cmd: "java -Xmx64m Soma fluxo lancamentos.csv" },
            { out: "636200000000" },
          ],
        },
        {
          k: "texto",
          text: "O segundo comando usa `Files.lines` e guarda uma linha por vez, então o tamanho do arquivo deixa de importar. Isso só vale se todo o caminho for assim: um `toList()` no meio junta tudo de novo. No JSON é igual. O Jackson lê uma lista item a item com `readValues` e escreve com `writeValuesAsArray`.",
        },
        {
          k: "texto",
          text: "Arquivo grande sempre tem linha torta. Decida antes o que fazer com ela: parar tudo, ou pular e contar. O que não pode é adivinhar, e o `java.time` adivinha se você deixar. Com o formato `dd/MM/uuuu`, `31/04/2026` vira 30 de abril sem reclamar. No seu projeto, acrescente `.withResolverStyle(ResolverStyle.STRICT)`, que recusa a data. O editor daqui não simula essa classe, e há uma conferência que funciona nos dois: formate a data lida e compare com o texto original.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "importe-em-fluxo",
            title: "Importe em fluxo",
            level: "pratica",
            prompt:
              "Já existe `record Lancamento(String cliente, int centavos, LocalDate vencimento)`. Cada linha boa tem o formato `cliente;centavos;dd/MM/aaaa`.\n\nEscreva `importa(linhas, saida)`:\n1. Entrega cada lançamento a `saida` antes de pedir a próxima linha.\n2. Pula a linha que não tem três campos, que tem centavos fora do formato de número inteiro ou que traz uma data que não existe, como `31/04/2026`. Devolve quantas pulou.\n3. Uma exceção lançada por `saida` não é culpa da linha: deixe subir.",
            runtime: "java",
            setup: IMPORTACAO,
            starter: `static final DateTimeFormatter BR = DateTimeFormatter.ofPattern("dd/MM/uuuu");

static int importa(Iterator<String> linhas, Consumer<Lancamento> saida) {
    List<Lancamento> todos = new ArrayList<>();
    while (linhas.hasNext()) {
        String[] campos = linhas.next().split(";");
        todos.add(new Lancamento(
                campos[0], Integer.parseInt(campos[1]), LocalDate.parse(campos[2], BR)));
    }
    todos.forEach(saida);
    return 0;
}

public static void main(String[] args) {
    List<String> arquivo = List.of(
            "João;159050;10/03/2026",
            "Bia;dez reais;11/03/2026",
            "Rui;900;31/04/2026",
            "Ana;4000;29/02/2028");
    int puladas = importa(arquivo.iterator(), System.out::println);
    System.out.println("puladas: " + puladas);
}
`,
            solution: `static final DateTimeFormatter BR = DateTimeFormatter.ofPattern("dd/MM/uuuu");

static int importa(Iterator<String> linhas, Consumer<Lancamento> saida) {
    int puladas = 0;
    while (linhas.hasNext()) {
        Lancamento lido;
        try {
            lido = le(linhas.next());
        } catch (IllegalArgumentException | DateTimeException e) {
            puladas++;
            continue;
        }
        saida.accept(lido);
    }
    return puladas;
}

static Lancamento le(String linha) {
    String[] campos = linha.split(";");
    if (campos.length != 3) {
        throw new IllegalArgumentException("esperava 3 campos");
    }
    LocalDate vencimento = LocalDate.parse(campos[2], BR);
    if (!vencimento.format(BR).equals(campos[2])) {
        throw new IllegalArgumentException("essa data não existe");
    }
    return new Lancamento(campos[0], Integer.parseInt(campos[1]), vencimento);
}

public static void main(String[] args) {
    List<String> arquivo = List.of(
            "João;159050;10/03/2026",
            "Bia;dez reais;11/03/2026",
            "Rui;900;31/04/2026",
            "Ana;4000;29/02/2028");
    int puladas = importa(arquivo.iterator(), System.out::println);
    System.out.println("puladas: " + puladas);
}
`,
            tests: [
              {
                name: "converte as linhas boas, na ordem",
                expr: '{ List<Lancamento> r = new ArrayList<>(); int n = importa(List.of("João;159050;10/03/2026", "Ana;4000;29/02/2028").iterator(), r::add); return n + " " + r; }',
                expect:
                  "0 [Lancamento[cliente=João, centavos=159050, vencimento=2026-03-10], Lancamento[cliente=Ana, centavos=4000, vencimento=2028-02-29]]",
              },
              {
                name: "entrega cada uma antes de pedir a próxima",
                hint: "Se tudo vai para uma lista antes, o arquivo de 134 MB não cabe. Chame `saida.accept` dentro do laço.",
                expr: '{ List<String> d = new ArrayList<>(); importa(new Fonte(d), l -> d.add("grava " + l.cliente())); return d; }',
                expect: "[lê 1, grava c1, lê 2, grava c2, lê 3, grava c3]",
              },
              {
                name: "pula campos de menos e de mais",
                hint: "Confira o tamanho do array antes de usar as posições.",
                expr: '{ List<String> r = new ArrayList<>(); int n = importa(List.of("João;100", "", "Ana;4000;01/03/2026", "Rui;5;01/03/2026;extra").iterator(), l -> r.add(l.cliente())); return n + " " + r; }',
                expect: "3 [Ana]",
              },
              {
                name: "pula centavos que não são número inteiro",
                hint: "`Integer.parseInt` lança `NumberFormatException`, que é uma `IllegalArgumentException`.",
                expr: '{ List<String> r = new ArrayList<>(); int n = importa(List.of("Bia;dez;11/03/2026", "Rui;10,50;11/03/2026", "Ana;1;11/03/2026").iterator(), l -> r.add(l.cliente())); return n + " " + r; }',
                expect: "2 [Ana]",
              },
              {
                name: "pula data que não existe, sem arredondar",
                hint: "`31/04/2026` vira 30 de abril na leitura. Formate de volta e compare com o texto que chegou.",
                expr: '{ List<String> r = new ArrayList<>(); int n = importa(List.of("a;1;31/04/2026", "b;1;29/02/2027", "c;1;32/01/2026", "d;1;30/04/2026").iterator(), l -> r.add(l.cliente() + " " + l.vencimento())); return n + " " + r; }',
                expect: "3 [d 2026-04-30]",
              },
              {
                name: "a falha de quem grava não vira linha pulada",
                hint: "O `try` que protege a leitura da linha não pode abraçar a chamada a `saida`.",
                expr: '{ try { int n = importa(List.of("Ana;1;11/03/2026").iterator(), l -> { throw new IllegalArgumentException("disco cheio"); }); return "pulou " + n; } catch (IllegalArgumentException e) { return e.getMessage(); } }',
                expect: "disco cheio",
              },
            ],
            hints: [
              "Separe em dois métodos: um transforma uma linha em `Lancamento` ou lança exceção, e o outro faz o laço.",
              "A exceção de data é `DateTimeParseException`, filha de `DateTimeException`. Dá para pegar dois tipos no mesmo `catch`, com `|`.",
              "Declare a variável antes do `try`, preencha dentro dele e chame `saida.accept` depois.",
            ],
            explain:
              'A memória fica do tamanho de uma linha, com dez ou com dez milhões. O `try` curto é o que separa dado ruim de falha sua: um disco cheio contado como linha torta terminaria em "importação concluída, 4 milhões puladas".',
          },
        },
      ],
    },
    {
      id: "o-que-vem-de-fora",
      title: "O que vem de fora",
      covers: ["be-arquivos-datas-e-serializacao--desserializacao-segura"],
      blocks: [
        {
          k: "texto",
          text: "O Java tem um formato próprio, lido com `ObjectInputStream`. O problema é quem manda: os bytes dizem quais classes criar, e a JVM obedece enquanto lê. Com as bibliotecas certas no projeto, dá para encadear objetos até executar um comando no servidor. Com dado de fora, não use. JSON com um tipo fixo em `readValue` não tem essa porta.",
        },
        {
          k: "texto",
          text: "O Jackson reabre a porta se você ligar a tipagem polimórfica para qualquer classe, aquela em que o nome da classe vem escrito no JSON. Se precisar de vários tipos, liste os permitidos com `@JsonSubTypes`. Ele já recusa JSON com aninhamento fundo demais; o tamanho do corpo da requisição é você quem limita no servidor.",
        },
        {
          k: "texto",
          text: 'Nome de arquivo também é dado de fora. `pasta.resolve("../../etc/passwd")` sai da pasta, e `pasta.resolve("/etc/passwd")` ignora a pasta inteira. Resolva, normalize e confira se o resultado continua dentro.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "nao-saia-da-pasta",
            title: "Não saia da pasta",
            level: "pratica",
            prompt:
              "Complete a rota que devolve um anexo pelo nome. `pasta` é `/srv/anexos`, já absoluta e sem `..`. Um nome que leve para fora dela é recusado.",
            lang: "java",
            template: `Path anexo(String nome) {
    Path alvo = pasta.resolve(nome).{{1}}();
    if (!alvo.{{2}}({{3}})) {
        throw new IllegalArgumentException("nome inválido");
    }
    return alvo;
}`,
            blanks: [
              { accept: ["normalize", "normalize()"] },
              { accept: ["startsWith", "startsWith()"] },
              { accept: ["pasta"] },
            ],
            hints: [
              "Antes de comparar, os `..` precisam ser resolvidos. O verbo está no parágrafo acima.",
              "`Path` tem um método que responde se um caminho começa com outro, com o mesmo nome do método de `String`.",
            ],
            explain:
              "Sem normalizar, `/srv/anexos/../../etc/passwd` começa com `/srv/anexos` e passa. E a comparação é a de `Path`, por pasta inteira: a de `String` aceitaria `/srv/anexos-antigos/x`. Procurar `..` no texto também falha, porque o nome absoluto não tem nenhum.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "a-revisao-do-importador",
    title: "A revisão do importador",
    level: "desafio",
    prompt:
      "Esta classe compila, passa nos testes da máquina de quem a escreveu e vai para produção amanhã. O que se sabe:\n1. A loja fica em São Paulo, e o extrato mostra o dia da loja.\n2. O CSV vem de um sistema antigo, em ISO-8859-1.\n3. O nome do arquivo e o corpo lido em `doParceiro` chegam pela internet.\n\nQuatro linhas têm defeito. Marque-as.",
    lang: "java",
    code: `public class Importador {
    static final ZoneId LOJA = ZoneId.of("America/Sao_Paulo");
    static final DateTimeFormatter BR = DateTimeFormatter.ofPattern("dd/MM/uuuu")
            .withResolverStyle(ResolverStyle.STRICT);

    private final Path pasta = Path.of("/srv/importacao");
    private final JsonMapper json = JsonMapper.builder().build();

    Path arquivoDe(String nomeNaRequisicao) {
        return pasta.resolve(nomeNaRequisicao);
    }

    void converte(Path csv) throws IOException {
        Path tmp = Files.createTempFile(pasta, "lancamentos", ".tmp");
        try (Stream<String> linhas = Files.lines(csv);
             BufferedWriter texto = Files.newBufferedWriter(tmp);
             SequenceWriter saida = json.writer().writeValuesAsArray(texto)) {
            linhas.map(this::le).forEach(saida::write);
        }
        Files.move(tmp, pasta.resolve("lancamentos.json"), ATOMIC_MOVE);
    }

    Lancamento le(String linha) {
        String[] campo = linha.split(";");
        LocalDate vencimento = LocalDate.parse(campo[2], BR);
        return new Lancamento(campo[0], Integer.parseInt(campo[1]), vencimento);
    }

    LocalDate diaNoExtrato(Instant pagoEm) {
        return LocalDate.ofInstant(pagoEm, ZoneOffset.UTC);
    }

    Object doParceiro(InputStream corpo) throws Exception {
        return new ObjectInputStream(corpo).readObject();
    }
}`,
    lines: [10, 15, 30, 34],
    hints: [
      "Leve cada um dos três fatos até o código e pergunte qual linha depende dele. O terceiro vale por duas.",
      "O JSON gravado em UTF-8 está certo. O arquivo lido é que não está em UTF-8.",
      "A constante `LOJA` foi declarada. Alguém a usa?",
    ],
    explain:
      "A linha 10 aceita `../../etc/passwd`: normalize e confira com `startsWith`. A 15 lê ISO-8859-1 como UTF-8 e para no primeiro acento: passe o `Charset`. A 30 responde o dia em UTC: troque `UTC` por `LOJA`. A 34 cria os objetos que os bytes mandarem: receba JSON com tipo fixo. O temporário, a troca, a leitura em fluxo e o vencimento em `LocalDate` estão certos.",
  },
  recap: [
    "Feche o `Files.lines`, escreva num temporário da mesma pasta e troque com `ATOMIC_MOVE`.",
    "Quem recebe arquivo de fora declara a codificação. `Ã£` é UTF-8 lido como ISO-8859-1.",
    "Momento é `Instant`, dia do calendário é `LocalDate`, hora num lugar é `ZonedDateTime`.",
    "Guarde o instante e converta na borda, com a região escrita, nunca com o fuso da máquina.",
    "Acrescentar campo é compatível. Renomear, mudar formato, valores ou significado quebra quem já lê.",
    "Uma linha por vez, tipo fixo na leitura e caminho conferido depois de normalizado.",
  ],
};
