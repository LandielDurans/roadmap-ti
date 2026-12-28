import type { Lesson } from "@/domain/lesson";

const ERROS = `import java.util.*;

record Campo(String campo, String mensagem) { }

class EntradaInvalida extends RuntimeException {
    final List<Campo> campos;
    EntradaInvalida(List<Campo> campos) { super("entrada inválida"); this.campos = campos; }
}
class NaoEncontrado extends RuntimeException { NaoEncontrado(String m) { super(m); } }
class SemVagas extends RuntimeException { SemVagas(String m) { super(m); } }

/** Miniatura do ProblemDetail do Spring. */
record Problema(String type, String title, int status, String detail, Map<String, Object> extras) { }
`;

const INSCRICAO = `import java.time.*;
import java.util.*;

record Inscricao(String nome, LocalDate nascimento, String responsavel, LocalDate diaDaProva) { }
`;

/** Campos com problema, em ordem alfabética: a ordem da lista fica livre. */
const CONFERE = (nome: string, nascimento: string, responsavel: string) =>
  `confere(new Inscricao(${nome}, ${nascimento}, ${responsavel}, LocalDate.of(2027, 5, 16))).stream().sorted().toList()`;

const CONTRATO = `import java.util.*;

/** Miniatura de um contrato OpenAPI: por rota, os campos que ela exige e os que ela devolve. */
record Operacao(String rota, Set<String> exige, Set<String> devolve) { }
`;

const V1 =
  'List<Operacao> v1 = List.of(new Operacao("POST /inscricoes", Set.of("atleta", "distancia"), Set.of("id", "status")), new Operacao("GET /inscricoes/{id}", Set.of(), Set.of("id", "status", "numero")), new Operacao("DELETE /inscricoes/{id}", Set.of(), Set.of()));';

export const lesson: Lesson = {
  topicId: "be-validacao-erros-e-openapi",
  opening:
    'Abriram as inscrições da corrida de rua, e o suporte recebeu quarenta mensagens iguais: "deu erro 400". O aplicativo mostra o que a API mandou, e a API mandou `{"status":400,"error":"Bad Request","path":"/inscricoes"}`. Qual campo? Ninguém sabe, nem quem escreveu o servidor. Na mesma tarde, outra rota respondeu com o nome de uma tabela do banco. Uma fala de menos, a outra fala demais. O que um erro deve dizer?',
  goal: "No fim você liga a validação onde ela falta, confere uma inscrição inteira e aponta todos os campos ruins de uma vez, escreve um erro no formato da RFC 9457, traduz qualquer exceção num lugar só sem vazar nada e detecta uma mudança de contrato que quebra clientes.",
  chapters: [
    {
      id: "a-regra-que-nao-rodou",
      title: "A regra que não rodou",
      covers: ["be-validacao-erros-e-openapi--bean-validation"],
      blocks: [
        {
          k: "texto",
          text: "A Jakarta Validation põe a regra ao lado do campo: `@NotBlank`, `@Size`, `@Positive`, `@Email`. As anotações vêm do pacote `jakarta.validation`, e quem as executa é o Hibernate Validator, que chega com o `spring-boot-starter-validation`. Sem esse starter, elas são enfeite.",
        },
        {
          k: "texto",
          text: "O aplicativo já confere o formulário, então para que repetir? Porque a conferência do aplicativo é conforto de quem digita. Qualquer pessoa chama a sua API com `curl` e pula a tela inteira. O servidor é o único lugar onde a regra vale para todos.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A regra no record e a ordem de conferir",
          code: `record Atleta(
        @NotBlank @Size(max = 80) String nome,
        @NotNull @Email String email) { }

@PostMapping("/atletas")
AtletaDetalhe cria(@Valid @RequestBody Atleta atleta) {
    return servico.cria(atleta);
}`,
          notes: [
            {
              from: 3,
              text: "`@Email` e `@Size` aprovam `null`. Quase toda restrição pensa assim: ausência é assunto de `@NotNull` ou `@NotBlank`.",
            },
            {
              from: 6,
              text: "O gatilho é `@Valid`. Sem ele, o Spring monta o objeto e segue, com regra e tudo.",
            },
          ],
        },
        {
          k: "texto",
          text: "Dois detalhes derrubam muita gente. O primeiro é a descida: a validação não entra sozinha num objeto que está dentro de outro. O componente interno precisa do próprio `@Valid`. O segundo é a diferença entre as três parentes: `@NotNull` aceita texto vazio, `@NotEmpty` aceita três espaços, e `@NotBlank` exige ao menos um caractere visível.",
        },
        {
          k: "texto",
          text: 'Cada anotação aceita uma mensagem: `@NotBlank(message = "Informe o nome de quem vai correr")`. Escreva para quem está preenchendo, e diga o que fazer. `Tamanho inválido` descreve o seu código. `Use no máximo 80 letras` resolve o problema da pessoa.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-falta-o-gatilho",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Onde falta o gatilho",
            prompt:
              "O starter está no projeto. Mesmo assim, a inscrição comum aceitou um atleta com e-mail `x`, e a de grupo não confere nada. Marque as duas linhas em que falta um `@Valid`.",
            lang: "java",
            code: `record Atleta(
        @NotBlank @Size(max = 80) String nome,
        @NotNull @Email String email) { }

record NovaInscricao(
        @NotNull Atleta atleta,
        @Positive int distancia) { }

record NovoGrupo(
        @NotBlank String equipe,
        @Size(min = 2, max = 20) List<@Valid Atleta> atletas) { }

@RestController
@RequestMapping("/inscricoes")
class InscricaoController {
    @PostMapping
    Comprovante cria(@Valid @RequestBody NovaInscricao nova) {
        return servico.cria(nova);
    }

    @PostMapping("/em-grupo")
    Comprovante criaGrupo(@RequestBody NovoGrupo grupo) {
        return servico.criaGrupo(grupo);
    }
}`,
            lines: [6, 22],
            hints: [
              "Compare as duas assinaturas do controller. O que uma tem e a outra não?",
              "Na inscrição comum, o gatilho existe. Siga-o: ele chega a `NovaInscricao`. O que o faria entrar em `Atleta`?",
            ],
            explain:
              "Testado no Spring Boot 4.2: com `@NotNull` e sem `@Valid`, um atleta com e-mail `x` passa e volta 200. O campo não é nulo, e ninguém olhou dentro dele. Um teste que manda um e-mail ruim e espera 400 pega os dois casos em segundos.",
          },
        },
      ],
    },
    {
      id: "forma-relacao-e-regra",
      title: "Forma, relação e regra",
      covers: [
        "be-validacao-erros-e-openapi--formato-e-regra",
        "be-validacao-erros-e-openapi--restricao-propria",
      ],
      blocks: [
        {
          k: "texto",
          text: "Anotação no campo responde se o dado tem forma: existe, cabe, parece um e-mail. Ela não sabe se ainda há vaga. Essa é uma regra de negócio, e mora no domínio, porque o mesmo cadastro pode chegar por uma planilha importada ou por uma fila, onde não há controller nenhum. E o que depende de duas requisições não se cruzarem só o banco garante, com restrição única ou trava.",
        },
        {
          k: "texto",
          text: "No meio há um terceiro tipo: a relação entre dois campos, como o fim de um lote que precisa vir depois do início. Para ela você escreve uma restrição própria, que são duas peças. A anotação diz onde pode ser usada (`@Target`), que deve sobreviver até a execução (`@Retention`) e quem confere (`@Constraint`). A outra é a classe que confere:",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O fim do lote vem depois do início",
          code: `@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = PeriodoValidator.class)
@interface PeriodoEmOrdem {
    String message() default "o fim precisa ser depois do início";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

class PeriodoValidator implements ConstraintValidator<PeriodoEmOrdem, Lote> {
    public boolean isValid(Lote lote, ConstraintValidatorContext contexto) {
        if (lote.inicio() == null || lote.fim() == null) return true;
        return lote.fim().isAfter(lote.inicio());
    }
}

@PeriodoEmOrdem
record Lote(@NotNull LocalDate inicio, @NotNull LocalDate fim) { }`,
          notes: [
            { from: 5, to: 7, text: "Os três atributos são exigidos pela especificação." },
            {
              from: 12,
              text: "Se falta uma data, `@NotNull` já reclama. Aprovar aqui evita dois erros para o mesmo problema, e evita a exceção.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O grupo que desliga o resto",
          text: "Quando criar e alterar exigem coisas diferentes, existem os grupos: `@Null(groups = AoCriar.class) Long id`. No controller, `@Validated(AoCriar.class)` confere só esse grupo, e todas as regras sem grupo deixam de rodar. Testado: nome vazio e distância zero passaram. Inclua `Default.class` na lista ou, mais simples, tenha um record para cada operação.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-conferencia-no-seu-lugar",
            kind: "associar",
            level: "pratica",
            title: "Cada conferência no seu lugar",
            prompt: "Ligue cada problema da corrida ao lugar que consegue garantir a regra.",
            pairs: [
              { left: "O e-mail veio sem arroba", right: "Anotação pronta, ao lado do campo" },
              {
                left: "A data final do lote é anterior à inicial",
                right: "Restrição própria, anotada na classe",
              },
              {
                left: "Os 10 km lotaram, e a inscrição veio da planilha do patrocinador",
                right: "Serviço de domínio, por onde toda entrada passa",
              },
              {
                left: "Dois toques no botão chegaram juntos, com o mesmo documento",
                right: "Índice único, que nem a pressa atravessa",
              },
              {
                left: "Ao criar, o número é proibido; ao alterar, é exigido",
                right: "Um record para cada operação",
              },
            ],
            hints: [
              "Quantos valores a conferência precisa enxergar: um, dois do mesmo pedido ou o que está gravado?",
              "Duas requisições ao mesmo tempo passam juntas por qualquer `if`. Quem vê as duas?",
            ],
            explain:
              "Uma camada não dispensa a outra. A borda responde rápido e com boa mensagem, o domínio protege todos os caminhos, e o banco protege da simultaneidade. Se só pudesse ficar uma, seria a última, e o usuário receberia a pior mensagem.",
          },
        },
        {
          k: "texto",
          text: "Responda com todos os problemas de uma vez. Quem conserta o nome e só então descobre o e-mail, e depois a data, desiste na terceira. É o que a Jakarta Validation faz por padrão, e o que o seu código deve imitar quando confere na mão.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "todos-os-problemas-de-uma-vez",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Todos os problemas de uma vez",
            prompt:
              "A Jakarta Validation não roda aqui, então confira em Java puro. Já existe `record Inscricao(String nome, LocalDate nascimento, String responsavel, LocalDate diaDaProva)`. Escreva `confere(i)`, que devolve a lista com o nome de cada campo com problema, sem repetir, em qualquer ordem:\n- `nome`: `null`, vazio, só espaços ou com mais de 80 caracteres;\n- `nascimento`: `null`, ou menos de 12 anos completos no dia da prova;\n- `responsavel`: `null` ou em branco, quando a pessoa tem menos de 18 anos completos no dia da prova.\nSem `nascimento`, não há como saber a idade, então o responsável não é cobrado. `diaDaProva` nunca é `null`.",
            setup: INSCRICAO,
            starter: `static List<String> confere(Inscricao i) {
    if (i.nome().isEmpty()) return List.of("nome");
    int idade = i.diaDaProva().getYear() - i.nascimento().getYear();
    if (idade < 12) return List.of("nascimento");
    if (idade < 18 && i.responsavel() == null) return List.of("responsavel");
    return List.of();
}

public static void main(String[] args) {
    LocalDate prova = LocalDate.of(2027, 5, 16);
    System.out.println(confere(new Inscricao(" ", LocalDate.of(2016, 1, 10), null, prova)));
}
`,
            solution: `static boolean emBranco(String s) {
    return s == null || s.isBlank();
}

static List<String> confere(Inscricao i) {
    List<String> problemas = new ArrayList<>();
    if (emBranco(i.nome()) || i.nome().length() > 80) problemas.add("nome");

    if (i.nascimento() == null) {
        problemas.add("nascimento");
        return problemas;
    }
    int idade = Period.between(i.nascimento(), i.diaDaProva()).getYears();
    if (idade < 12) problemas.add("nascimento");
    if (idade < 18 && emBranco(i.responsavel())) problemas.add("responsavel");
    return problemas;
}

public static void main(String[] args) {
    LocalDate prova = LocalDate.of(2027, 5, 16);
    System.out.println(confere(new Inscricao(" ", LocalDate.of(2016, 1, 10), null, prova)));
}
`,
            tests: [
              {
                name: "inscrição boa não tem problema",
                expr: CONFERE('"Rui"', "LocalDate.of(1990, 3, 2)", "null"),
                expect: "[]",
              },
              {
                name: "três problemas aparecem juntos",
                hint: "Um `return` no meio esconde os problemas seguintes.",
                expr: CONFERE('" "', "LocalDate.of(2016, 1, 10)", '""'),
                expect: "[nascimento, nome, responsavel]",
              },
              {
                name: "nome ausente ou vazio é problema, e não exceção",
                expr: `${CONFERE("null", "LocalDate.of(1990, 3, 2)", "null")} + " " + ${CONFERE('""', "LocalDate.of(1990, 3, 2)", "null")}`,
                expect: "[nome] [nome]",
              },
              {
                name: "nome de 80 caracteres passa, de 81 não",
                expr: `${CONFERE('"a".repeat(80)', "LocalDate.of(1990, 3, 2)", "null")} + " " + ${CONFERE('"a".repeat(81)', "LocalDate.of(1990, 3, 2)", "null")}`,
                expect: "[] [nome]",
              },
              {
                name: "faz 18 no dia da prova: dispensa o responsável. No dia seguinte: precisa",
                hint: "Subtrair os anos ignora se o aniversário já passou. `Period.between` conta anos completos.",
                expr: `${CONFERE('"Rui"', "LocalDate.of(2009, 5, 16)", "null")} + " " + ${CONFERE('"Rui"', "LocalDate.of(2009, 5, 17)", '"  "')}`,
                expect: "[] [responsavel]",
              },
              {
                name: "faz 12 no dia da prova: pode correr. No dia seguinte: não",
                expr: `${CONFERE('"Bia"', "LocalDate.of(2015, 5, 16)", '"Ana"')} + " " + ${CONFERE('"Bia"', "LocalDate.of(2015, 5, 17)", '"Ana"')}`,
                expect: "[] [nascimento]",
              },
              {
                name: "sem nascimento: aponta o nascimento e os outros campos, sem cobrar responsável",
                expr: `${CONFERE('"Bia"', "null", "null")} + " " + ${CONFERE('""', "null", "null")}`,
                expect: "[nascimento] [nascimento, nome]",
              },
            ],
            hints: [
              "Comece com uma lista vazia e vá acrescentando. O `return` só no fim, ou quando não há como continuar.",
              "`Period.between(nascimento, diaDaProva).getYears()` dá os anos completos.",
              "Confira o `null` antes de chamar `isBlank()` ou `length()`, na mesma condição, com `||`.",
            ],
            explain:
              "A idade se conta no dia da prova, e não hoje: é uma relação entre dois campos, e não uma propriedade de um. No Spring, isto viraria uma restrição anotada no record. Para a resposta citar o campo, e não só o objeto, o validador aponta cada um com `addPropertyNode`.",
          },
        },
      ],
    },
    {
      id: "um-formato-so",
      title: "Um formato só",
      covers: ["be-validacao-erros-e-openapi--problem-detail"],
      blocks: [
        {
          k: "texto",
          text: "Se cada rota inventa o seu erro, o cliente escreve um leitor para cada uma. A RFC 9457 acaba com isso: um objeto JSON com campos combinados e o tipo `application/problem+json`, que já avisa pelo cabeçalho que aquilo é um problema. No Spring, a classe é `ProblemDetail`.",
        },
        {
          k: "tabela",
          caption: "Os cinco campos, todos opcionais, e a quem cada um serve",
          head: ["Campo", "O que diz", "Quem lê"],
          rows: [
            ["`type`", "Um endereço que identifica o tipo do problema", "O programa, para decidir"],
            ["`title`", "O nome do tipo, igual em toda ocorrência", "Pessoas"],
            ["`status`", "O mesmo código da resposta HTTP", "Quem só recebeu o corpo"],
            ["`detail`", "O que houve desta vez e como corrigir", "Pessoas"],
            ["`instance`", "Um identificador desta ocorrência", "O suporte"],
          ],
        },
        {
          k: "texto",
          text: "O `type` é o coração. A RFC diz que ele é o identificador principal do problema: é nele que o cliente faz o `if`. A redação do `detail` pode mudar amanhã, e as mensagens padrão da validação mudam até com o idioma do cabeçalho `Accept-Language`. Sem `type`, vale `about:blank`, que quer dizer: não há nada a acrescentar além do status. Você pode somar campos seus, e o cliente deve ignorar os que não conhece.",
        },
        {
          k: "texto",
          text: "Trate cada `type` como parte do contrato: uma vez publicado, não muda de nome. Tenha poucos, um para cada decisão diferente que o cliente pode tomar, e não um por linha do seu código. Se o endereço abrir uma página que explica o problema e a saída, melhor ainda: quem integra acha a resposta sem abrir chamado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "as-vagas-acabaram",
            kind: "lacunas",
            level: "pratica",
            title: "As vagas acabaram",
            prompt:
              "Escreva a resposta para quem tentou os 10 km depois que lotaram. Complete o tipo do conteúdo e os nomes dos campos. O último campo é um acréscimo da corrida, para o aplicativo oferecer as distâncias que restam.",
            lang: "http",
            template: `HTTP/1.1 409 Conflict
Content-Type: application/{{1}}

{
  "{{2}}": "https://corrida.example/erros/sem-vagas",
  "{{3}}": "Vagas esgotadas",
  "{{4}}": 409,
  "{{5}}": "Os 10 km lotaram às 14h02. Ainda há vagas para 5 e 21 km.",
  "{{6}}": "urn:uuid:7f0c2a52-6f1e-4f0a-9c1b-2f6f0a4d9e11",
  "distanciasAbertas": [5, 21]
}`,
            blanks: [
              { accept: ["problem+json"], ignoreCase: true },
              { accept: ["type"] },
              { accept: ["title"] },
              { accept: ["status"] },
              { accept: ["detail"] },
              { accept: ["instance"] },
            ],
            hints: [
              "Dois campos são textos para pessoas. Qual se repete em toda falta de vaga, e qual traz a hora desta?",
              "O endereço que o programa compara é o tipo. O `urn:uuid` muda a cada resposta.",
            ],
            explain:
              "Com isso o aplicativo compara o `type` e oferece as outras distâncias, sem ler a frase. Um aviso sobre `instance`: até o Spring Framework 7.0 ele vinha preenchido com o caminho da requisição. Da 7.1 em diante fica vazio, porque a norma o reserva para a ocorrência, e quem quiser preenche.",
          },
        },
      ],
    },
    {
      id: "um-lugar-so",
      title: "Um lugar só",
      covers: ["be-validacao-erros-e-openapi--tratamento-central"],
      blocks: [
        {
          k: "texto",
          text: "Nada de `try` em cada controller. O serviço lança `SemVagas`, e uma classe traduz as exceções da aplicação inteira. Ela leva `@RestControllerAdvice` e herda de `ResponseEntityExceptionHandler`, que já sabe responder às exceções do próprio Spring: JSON malformado, método não permitido, rota inexistente.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O tradutor da corrida",
          code: `@RestControllerAdvice
class TratadorDeErros extends ResponseEntityExceptionHandler {
    record Campo(String campo, String mensagem) { }

    @ExceptionHandler
    ProblemDetail semVagas(SemVagas e) {
        ProblemDetail p = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
        p.setType(URI.create("https://corrida.example/erros/sem-vagas"));
        return p;
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders h, HttpStatusCode s, WebRequest r) {
        ProblemDetail p = e.getBody();
        p.setProperty("campos", e.getBindingResult().getAllErrors().stream()
                .map(o -> new Campo(o instanceof FieldError f ? f.getField() : o.getObjectName(),
                        o.getDefaultMessage())).toList());
        return handleExceptionInternal(e, p, h, s, r);
    }
}`,
          notes: [
            {
              from: 7,
              text: "A mensagem de `SemVagas` foi escrita por você para quem se inscreve. Só por isso ela pode sair.",
            },
            {
              from: 16,
              to: 18,
              text: "Sem este método, a resposta é 400 com `Invalid request content.`, e o cliente volta a adivinhar o campo. O erro de `@PeriodoEmOrdem` é da classe, e não de um campo: `getFieldErrors` o deixaria de fora, e aqui ele sai com o nome do objeto, `lote`.",
            },
          ],
        },
        {
          k: "texto",
          text: "O Spring escolhe o método pelo tipo mais próximo da exceção. Se há um para `SemVagas` e outro para `Exception`, o primeiro fica com as vagas, em qualquer ordem no arquivo. Dê às exceções nomes do negócio, sem status nem palavra de HTTP dentro delas: quem decide que falta de vaga é 409 é o tradutor. O mesmo serviço, chamado por uma rotina noturna, não tem status nenhum para devolver.",
        },
        {
          k: "texto",
          text: "A propriedade `spring.mvc.problemdetails.enabled=true` liga um tratador parecido, pronto. Ele acerta o formato e continua sem listar os campos, então serve de começo. Há ainda uma segunda exceção de validação. Quando a restrição está direto num parâmetro do método, como em `@RequestParam @Positive int pagina`, o Spring valida o método inteiro e lança `HandlerMethodValidationException`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-outra-excecao",
            kind: "quiz",
            level: "pratica",
            title: "A outra exceção",
            prompt:
              "O tradutor acima está no ar. Alguém criou esta rota:\n`String busca(@RequestParam @Positive int pagina, @Valid @RequestBody Filtro filtro)`\nChega um pedido com `pagina=1` e um `Filtro` com dois campos inválidos. O que o cliente recebe?",
            options: [
              {
                text: "400 com os dois campos listados em `campos`",
                correct: false,
                feedback:
                  "Isso exigiria a `MethodArgumentNotValidException`, que é a que o tradutor trata. A restrição no parâmetro `pagina` mudou o caminho, mesmo com `pagina` válida.",
              },
              {
                text: "400 no formato certo, sem a lista de campos",
                correct: true,
                feedback:
                  "A restrição direta em `pagina` faz o Spring validar o método todo e lançar `HandlerMethodValidationException`. A classe-mãe a trata, e ninguém listou os campos dela.",
              },
              {
                text: "500, porque ninguém trata essa exceção",
                correct: false,
                feedback:
                  "`ResponseEntityExceptionHandler` conhece todas as exceções web do Spring, inclusive essa, e responde 400.",
              },
              {
                text: "200, porque só o parâmetro simples é conferido",
                correct: false,
                feedback:
                  "A validação do método cobre os dois: as restrições dos parâmetros e o que está dentro dos marcados com `@Valid`.",
              },
            ],
            hints: [
              "Há duas exceções de validação no Spring MVC. O que decide qual delas sai é a assinatura do método.",
              "`@Positive` está direto num parâmetro. Que nível de validação isso liga, e para quais parâmetros?",
            ],
            explain:
              "Testado no Spring Boot 4.2: a resposta foi 400 com `Validation failure`, sem campos. Trate as duas exceções e escreva um teste para cada. É o tipo de falha que aparece meses depois, quando alguém acrescenta um parâmetro inocente.",
          },
        },
      ],
    },
    {
      id: "do-lado-de-dentro",
      title: "O que fica do lado de dentro",
      covers: ["be-validacao-erros-e-openapi--erro-sem-vazar"],
      blocks: [
        {
          k: "texto",
          text: "Para o que você não previu, um último método trata `Exception`. A mensagem dela foi escrita por uma biblioteca para um programador: pode trazer o SQL, o nome da tabela, um caminho do servidor, até o valor que a pessoa digitou. Nada disso sai. O cliente recebe um 500 seco e um código da ocorrência. O log recebe tudo, com o mesmo código.",
        },
        {
          k: "terminal",
          title: "O cliente manda o código, e você acha a exceção",
          lines: [
            { cmd: "curl localhost:8080/inscricoes/12/recibo" },
            {
              out: '{"detail":"Erro nosso. Informe o código a677fea6.","status":500,"title":"Internal Server Error","codigo":"a677fea6"}',
            },
            { cmd: "grep -A 1 a677fea6 app.log" },
            { out: "ERROR TratadorDeErros : erro a677fea6" },
            { out: "java.lang.IllegalStateException: ERROR: duplicate key on tabela_reserva" },
          ],
        },
        {
          k: "texto",
          text: "O nível do registro também comunica. Um 500 é defeito seu e merece `error`, que acorda alguém. Um 400 é engano de quem chamou: conte quantos são, sem pilha e sem alarme, e olhe o gráfico quando a conta subir de repente. Se tudo vira `error`, a equipe aprende a ignorar o alarme, e o defeito de verdade espera na mesma fila. E o log também tem leitores: não grave senha, token nem documento inteiro só porque ele é interno.",
        },
        {
          k: "texto",
          text: "Esse código se chama identificador de correlação. O melhor lugar para criá-lo é um filtro, no começo da requisição: ele o guarda no `MDC`, um bloco de notas do log por thread, e então toda linha daquele pedido sai marcada, não só a do erro. Se o cliente mandar um identificador, limite tamanho e caracteres antes de gravar, ou alguém forja linhas no seu log.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "fala-demais-e-anota-de-menos",
            kind: "achar-linha",
            level: "pratica",
            title: "Fala demais, anota de menos",
            prompt:
              "Este é o método para o que ninguém previu. Marque as três linhas erradas:\n- duas entregam ao cliente detalhe de dentro do sistema;\n- uma escreve no log algo que não ajuda a achar a ocorrência nem a causa.",
            lang: "java",
            code: `@ExceptionHandler
ProblemDetail inesperado(Exception e) {
    String codigo = UUID.randomUUID().toString();
    log.error("falha ao atender: {}", e.getMessage());

    ProblemDetail p = ProblemDetail.forStatus(HttpStatus.INTERNAL_SERVER_ERROR);
    p.setTitle("Internal Server Error");
    p.setDetail("Não foi possível concluir: " + e.getMessage());
    p.setProperty("codigo", codigo);
    p.setProperty("tipo", e.getClass().getName());
    return p;
}`,
            lines: [4, 8, 10],
            hints: [
              "Siga a variável `e`. Em que linhas algo dela chega ao objeto devolvido?",
              "Agora siga `codigo`. Ele chega ao cliente. E ao log?",
            ],
            explain:
              'No log, o certo é `log.error("erro {}", codigo, e)`: o código entra nas chaves, e a exceção, como último argumento, imprime a pilha inteira. O nome da classe parece inofensivo, mas conta a quem ataca que biblioteca e que versão procurar.',
          },
        },
      ],
    },
    {
      id: "a-documentacao-que-nao-mente",
      title: "A documentação que não mente",
      covers: [
        "be-validacao-erros-e-openapi--openapi",
        "be-validacao-erros-e-openapi--contrato-no-pipeline",
      ],
      blocks: [
        {
          k: "texto",
          text: "OpenAPI é um arquivo que descreve a API: rotas, campos, regras, respostas. Dele saem uma página de testes, clientes gerados e comparações automáticas. Há dois caminhos. Escrever o arquivo antes deixa a parceira começar enquanto você ainda programa, e cobra disciplina para o código não se afastar dele. Gerar do código sai de graça, e o risco é publicar sem querer tudo o que o código tem. No segundo caminho, o springdoc lê os controllers e publica o resultado em `/v3/api-docs`. O springdoc entende `@NotBlank` e `@Positive`, então a regra escrita uma vez aparece nos dois lugares.",
        },
        {
          k: "texto",
          text: "Só que ele lê assinaturas, e não o corpo do método. Um `POST` que responde 201 por dentro de um `ResponseEntity` aparece documentado como 200. Com `@ResponseStatus(HttpStatus.CREATED)` no método, sai certo. Os seus erros 409 também não aparecem sozinhos: declare com `@ApiResponse`. Leia o arquivo gerado como se fosse o parceiro. E em produção, se a API não é pública, desligue a página e o arquivo com `springdoc.swagger-ui.enabled=false` e `springdoc.api-docs.enabled=false`. São duas chaves.",
        },
        {
          k: "texto",
          text: "Exemplos valem mais que descrições. Um corpo de pedido que funciona e um corpo de erro de cada tipo, com dados inventados, respondem à maior parte das dúvidas de quem está começando. Só não copie um pedido real de produção para o exemplo: ele vai parar numa página que muita gente abre.",
        },
        {
          k: "texto",
          text: "Por fim, guarde o arquivo no repositório. No pipeline, gere de novo e compare. Se mudou e ninguém atualizou o arquivo, o build falha, e a mudança de contrato aparece na revisão como uma diferença legível. Ferramentas como o openapi-diff vão além: com `--fail-on-incompatible`, saem com erro só quando a mudança quebra alguém. O projeto declara suporte ao OpenAPI 3.0, e o springdoc atual gera 3.1. Se o comparador estranhar, `springdoc.api-docs.version=openapi_3_0` gera o formato anterior.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-esta-mudanca-quebra",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "O que esta mudança quebra",
            prompt:
              "Escreva o miolo de um comparador de contratos. Já existe a miniatura `record Operacao(String rota, Set<String> exige, Set<String> devolve)`, com os campos que a rota exige do cliente e os que devolve. `quebradas(antes, depois)` devolve as rotas de `antes` que deixariam um cliente antigo na mão, na ordem de `antes`, cada uma uma vez só:\n- a rota sumiu;\n- passou a exigir um campo que antes não exigia;\n- deixou de devolver um campo que devolvia.\nRota nova, exigência a menos e campo a mais na resposta não quebram ninguém.",
            setup: CONTRATO,
            starter: `static List<String> quebradas(List<Operacao> antes, List<Operacao> depois) {
    List<String> rotas = new ArrayList<>();
    for (Operacao a : antes) {
        if (!depois.contains(a)) rotas.add(a.rota());
    }
    return rotas;
}

public static void main(String[] args) {
    List<Operacao> v1 = List.of(new Operacao("GET /provas", Set.of(), Set.of("nome", "dia")));
    List<Operacao> v2 = List.of(new Operacao("GET /provas", Set.of(), Set.of("nome", "dia", "cidade")));
    System.out.println(quebradas(v1, v2));
}
`,
            solution: `static List<String> quebradas(List<Operacao> antes, List<Operacao> depois) {
    Map<String, Operacao> novas = new HashMap<>();
    for (Operacao d : depois) novas.put(d.rota(), d);

    List<String> rotas = new ArrayList<>();
    for (Operacao a : antes) {
        Operacao d = novas.get(a.rota());
        boolean continua = d != null
                && a.exige().containsAll(d.exige())
                && d.devolve().containsAll(a.devolve());
        if (!continua) rotas.add(a.rota());
    }
    return rotas;
}

public static void main(String[] args) {
    List<Operacao> v1 = List.of(new Operacao("GET /provas", Set.of(), Set.of("nome", "dia")));
    List<Operacao> v2 = List.of(new Operacao("GET /provas", Set.of(), Set.of("nome", "dia", "cidade")));
    System.out.println(quebradas(v1, v2));
}
`,
            tests: [
              {
                name: "contrato igual, em outra ordem, não quebra nada",
                expr: `{ ${V1} return quebradas(v1, v1.reversed()); }`,
                expect: "[]",
              },
              {
                name: "acrescentar rota, afrouxar exigência e devolver mais não quebra",
                hint: "Diferente não é o mesmo que quebrado. Pergunte o que o cliente antigo manda e o que ele lê.",
                expr: `{ ${V1} List<Operacao> v2 = List.of(new Operacao("GET /provas", Set.of("ano"), Set.of()), new Operacao("POST /inscricoes", Set.of("atleta"), Set.of("id", "status", "lote")), new Operacao("GET /inscricoes/{id}", Set.of(), Set.of("id", "status", "numero", "lote")), new Operacao("DELETE /inscricoes/{id}", Set.of(), Set.of("status"))); return quebradas(v1, v2); }`,
                expect: "[]",
              },
              {
                name: "rota que sumiu quebra",
                expr: `{ ${V1} return quebradas(v1, v1.subList(0, 2)); }`,
                expect: "[DELETE /inscricoes/{id}]",
              },
              {
                name: "exigência nova quebra, mesmo que outra tenha saído",
                hint: "Comparar a quantidade de campos não basta: um saiu e outro entrou.",
                expr: `{ ${V1} List<Operacao> v2 = List.of(new Operacao("POST /inscricoes", Set.of("atleta", "camiseta"), Set.of("id", "status")), v1.get(1), v1.get(2)); return quebradas(v1, v2); }`,
                expect: "[POST /inscricoes]",
              },
              {
                name: "campo que deixou de voltar quebra, mesmo com outro no lugar",
                expr: `{ ${V1} List<Operacao> v2 = List.of(v1.get(0), new Operacao("GET /inscricoes/{id}", Set.of(), Set.of("id", "status", "numeroDePeito")), v1.get(2)); return quebradas(v1, v2); }`,
                expect: "[GET /inscricoes/{id}]",
              },
              {
                name: "várias quebras, na ordem do contrato antigo e sem repetir",
                hint: "Uma rota que exige mais e devolve menos aparece uma vez só.",
                expr: `{ ${V1} List<Operacao> v2 = List.of(new Operacao("GET /inscricoes/{id}", Set.of("token"), Set.of("id")), new Operacao("POST /inscricoes", Set.of("atleta", "distancia", "camiseta"), Set.of("id"))); return quebradas(v1, v2); }`,
                expect: "[POST /inscricoes, GET /inscricoes/{id}, DELETE /inscricoes/{id}]",
              },
            ],
            hints: [
              "Ache a rota nova de mesmo nome. Se não há, já quebrou.",
              "O que a rota nova exige precisa caber no que a antiga exigia. O que a antiga devolvia precisa caber no que a nova devolve.",
              "`a.exige().containsAll(d.exige())` e `d.devolve().containsAll(a.devolve())`. Repare que os lados se invertem.",
            ],
            explain:
              "Entrada e saída andam em sentidos opostos: na entrada você pode pedir menos, na saída pode dar mais. O openapi-diff aplica a mesma ideia a tipos, formatos e enumerações. Num teste com ele, um campo opcional novo passou, e o mesmo campo como obrigatório terminou com código de saída 1.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-tradutor-de-erros",
    kind: "codigo",
    runtime: "java",
    level: "desafio",
    title: "O tradutor de erros",
    prompt:
      "Escreva `traduz(e, codigo, log)`, que recebe uma `Exception`, o código da ocorrência e o log, uma `List<String>`. Devolve a miniatura `record Problema(String type, String title, int status, String detail, Map<String, Object> extras)`. Todo `type` seu começa com `https://corrida.example/erros/`:\n1. `EntradaInvalida`: tipo `entrada-invalida`, 400, e `extras` com `campos`, que é a lista completa de `e.campos`.\n2. `NaoEncontrado`: tipo `nao-encontrado`, 404. `SemVagas`: tipo `sem-vagas`, 409. Nas duas, a mensagem da exceção nunca falta, foi escrita para o cliente e vai no `detail`.\n3. Qualquer outra: tipo `about:blank`, 500, `extras` com `codigo`. Nenhum campo mostra a mensagem nem o nome da classe da exceção.\n4. Só no caso 3, o log ganha uma linha, com o código e a mensagem da exceção.\nSubclasse é tratada como a classe-mãe. `title` e `detail` nunca ficam vazios.",
    setup: ERROS,
    starter: `static Problema traduz(Exception e, String codigo, List<String> log) {
    return new Problema("about:blank", e.getClass().getSimpleName(), 500, e.getMessage(), Map.of());
}

public static void main(String[] args) {
    List<String> log = new ArrayList<>();
    System.out.println(traduz(new SemVagas("Os 10 km lotaram."), "c1", log));
    System.out.println(traduz(new IllegalStateException("tabela inscricao"), "c2", log));
    System.out.println(log);
}
`,
    solution: `static final String BASE = "https://corrida.example/erros/";

static Problema traduz(Exception e, String codigo, List<String> log) {
    return switch (e) {
        case EntradaInvalida x -> new Problema(BASE + "entrada-invalida", "Há campos inválidos", 400,
                "Corrija os campos listados e envie de novo.", Map.of("campos", x.campos));
        case NaoEncontrado x -> new Problema(BASE + "nao-encontrado", "Não encontrado", 404,
                x.getMessage(), Map.of());
        case SemVagas x -> new Problema(BASE + "sem-vagas", "Vagas esgotadas", 409,
                x.getMessage(), Map.of());
        default -> {
            log.add("erro " + codigo + ": " + e.getMessage());
            yield new Problema("about:blank", "Internal Server Error", 500,
                    "Erro nosso. Informe o código " + codigo + " ao suporte.", Map.of("codigo", codigo));
        }
    };
}

public static void main(String[] args) {
    List<String> log = new ArrayList<>();
    System.out.println(traduz(new SemVagas("Os 10 km lotaram."), "c1", log));
    System.out.println(traduz(new IllegalStateException("tabela inscricao"), "c2", log));
    System.out.println(log);
}
`,
    tests: [
      {
        name: "entrada inválida: tipo, 400 e todos os campos",
        expr: '{ List<Campo> c = List.of(new Campo("nome", "obrigatório"), new Campo("email", "sem arroba")); Problema p = traduz(new EntradaInvalida(c), "c1", new ArrayList<>()); return p.type() + " " + p.status() + " " + p.extras().get("campos"); }',
        expect:
          "https://corrida.example/erros/entrada-invalida 400 [Campo[campo=nome, mensagem=obrigatório], Campo[campo=email, mensagem=sem arroba]]",
      },
      {
        name: "não encontrado: 404, com a mensagem no detalhe",
        expr: '{ Problema p = traduz(new NaoEncontrado("A inscrição 12 não existe."), "c1", new ArrayList<>()); return p.type() + " " + p.status() + " " + p.detail(); }',
        expect: "https://corrida.example/erros/nao-encontrado 404 A inscrição 12 não existe.",
      },
      {
        name: "sem vagas: 409, com a mensagem no detalhe",
        expr: '{ Problema p = traduz(new SemVagas("Os 10 km lotaram."), "c1", new ArrayList<>()); return p.type() + " " + p.status() + " " + p.detail(); }',
        expect: "https://corrida.example/erros/sem-vagas 409 Os 10 km lotaram.",
      },
      {
        name: "subclasse responde como a classe-mãe, nos três tipos",
        hint: "Comparar `getClass()` ou o nome da classe deixa as subclasses de fora. Pergunte com `instanceof` ou `case`.",
        expr: '{ class SemVagasNaFaixa extends SemVagas { SemVagasNaFaixa() { super("A faixa de 40 anos lotou."); } } Problema p = traduz(new SemVagasNaFaixa(), "c1", new ArrayList<>()); class SemProva extends NaoEncontrado { SemProva() { super("Essa prova não existe."); } } class SemNome extends EntradaInvalida { SemNome() { super(List.of(new Campo("nome", "obrigatório"))); } } return p.type() + " " + p.status() + " " + traduz(new SemProva(), "c1", new ArrayList<>()).status() + " " + traduz(new SemNome(), "c1", new ArrayList<>()).status(); }',
        expect: "https://corrida.example/erros/sem-vagas 409 404 400",
      },
      {
        name: "o inesperado: `about:blank`, 500 e o código",
        expr: '{ Problema p = traduz(new IllegalStateException("duplicate key on tabela_x"), "c-77", new ArrayList<>()); return p.type() + " " + p.status() + " " + p.extras().get("codigo"); }',
        expect: "about:blank 500 c-77",
      },
      {
        name: "o inesperado não conta nada de dentro",
        hint: "Olhe o `title`, o `detail` e os `extras`: a mensagem ou o nome da classe aparece em algum?",
        expr: '{ String s = traduz(new IllegalStateException("duplicate key on tabela_x"), "c-77", new ArrayList<>()).toString(); return s.contains("tabela_x") + " " + s.contains("duplicate") + " " + s.contains("IllegalState"); }',
        expect: "false false false",
      },
      {
        name: "o log recebe o código e a mensagem, numa linha só",
        expr: '{ List<String> log = new ArrayList<>(List.of("antes")); traduz(new IllegalStateException("duplicate key on tabela_x"), "c-77", log); return log.size() + " " + log.get(0) + " " + (log.get(1).contains("c-77") && log.get(1).contains("duplicate key on tabela_x")); }',
        expect: "2 antes true",
      },
      {
        name: "erro previsto não vai para o log",
        hint: "Vaga esgotada é um dia normal. Se virar linha de erro, o erro de verdade some no meio.",
        expr: '{ List<String> log = new ArrayList<>(); traduz(new SemVagas("x"), "c1", log); traduz(new NaoEncontrado("x"), "c1", log); traduz(new EntradaInvalida(List.of()), "c1", log); return log.size(); }',
        expect: "0",
      },
      {
        name: "título e detalhe sempre preenchidos, até quando a exceção não tem mensagem",
        hint: "`new NullPointerException()` pode trazer mensagem `null`. O detalhe do inesperado é um texto seu.",
        expr: '{ List<Exception> todas = List.of(new EntradaInvalida(List.of()), new NaoEncontrado("a"), new SemVagas("b"), new NullPointerException(), new Exception()); int bons = 0; for (Exception e : todas) { Problema p = traduz(e, "c1", new ArrayList<>()); if (p.title() != null && !p.title().isBlank() && p.detail() != null && !p.detail().isBlank()) bons++; } return bons; }',
        expect: "5",
      },
    ],
    hints: [
      "São quatro destinos. Um `switch` com padrões, `case SemVagas x ->`, ou uma escada de `if (e instanceof …)` resolvem, e os dois enxergam subclasses.",
      "Só o último caso toca no log. Nele, nada de `e` entra no `Problema`: título e detalhe são textos seus, com o código.",
      "O `default` precisa fazer duas coisas: `default -> { log.add(…); yield new Problema(…); }`.",
    ],
    explain:
      "Com `@RestControllerAdvice` são quatro métodos no lugar dos quatro casos, e o Spring escolhe pelo tipo mais específico. A linha que separa os casos 2 e 3 é a parte que mais importa: sai a mensagem que alguém escreveu pensando no cliente, e fica dentro a que uma biblioteca escreveu pensando em você.",
  },
  recap: [
    "`@Valid` é o gatilho, e cada objeto interno precisa do seu.",
    "Forma se confere na borda, regra de negócio no domínio, simultaneidade no banco.",
    "Aponte todos os campos ruins na mesma resposta.",
    "Erro sai em `application/problem+json`. O cliente decide pelo `type`, nunca pela frase.",
    "Exceção inesperada: 500 seco e um código para o cliente, pilha inteira com o mesmo código no log.",
    "Guarde o OpenAPI no repositório e barre no pipeline a mudança que quebra quem já integra.",
  ],
};
