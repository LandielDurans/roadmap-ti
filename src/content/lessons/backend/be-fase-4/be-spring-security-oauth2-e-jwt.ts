import type { Lesson } from "@/domain/lesson";

const REGRAS = `import java.util.*;

/** Miniatura de uma regra de authorizeHttpRequests. exige: "todos", "logado" ou o nome de um papel. */
record Regra(String metodo, String caminho, String exige) { }
`;

const CADEIA =
  'List<Regra> r = List.of(new Regra("GET", "/avisos/**", "todos"), new Regra("DELETE", "/boletos/**", "SINDICO"), new Regra("*", "/boletos/**", "logado"), new Regra("*", "/admin/**", "SINDICO")); Set<String> ninguem = null, morador = Set.of("MORADOR"), sindico = Set.of("MORADOR", "SINDICO");';

const TOKENS = `import java.util.*;

/** Miniatura de um JWT já aberto. assinaturaConfere diz se a chave pública do emissor bate com ele. */
record Token(String alg, boolean assinaturaConfere, String iss, List<String> aud, Long exp,
             String sub, Set<String> escopos) { }

record Boleto(long id, String dono) { }
`;

/** Um token bom, com um campo trocado por vez. */
const TOKEN = (
  troca: Partial<Record<"alg" | "ok" | "iss" | "aud" | "exp" | "sub" | "esc", string>>,
) =>
  `new Token(${troca.alg ?? '"RS256"'}, ${troca.ok ?? "true"}, ${troca.iss ?? '"https://login.condominio.example"'}, ${troca.aud ?? 'List.of("boletos-api")'}, ${troca.exp ?? "1300L"}, ${troca.sub ?? '"ana"'}, ${troca.esc ?? 'Set.of("boletos.ler")'})`;

const BOLETOS = 'Map.of(1042L, new Boleto(1042, "ana"), 1043L, new Boleto(1043, "rui"))';
const ATENDE = (token: string, id: number, agora = 1000) =>
  `atende(${token}, ${id}L, ${BOLETOS}, ${agora}L)`;

export const lesson: Lesson = {
  topicId: "be-spring-security-oauth2-e-jwt",
  opening:
    "Dona Ana entra no aplicativo do condomínio, com senha forte e código no celular, e abre o boleto dela: `/boletos/1042`. Curiosa, troca o 1042 por 1043 no endereço. Aparece o boleto do vizinho, com nome e valor. O login funcionou, o token era válido, a conexão estava cifrada. O que faltou?",
  goal: "No fim você separa 401 de 403, ordena as regras de uma cadeia de filtros, revisa como a senha é guardada, monta o login com PKCE, confere tudo que um token precisa provar, impede o acesso ao dado de outra pessoa e decide sobre CSRF.",
  chapters: [
    {
      id: "duas-perguntas",
      title: "Duas perguntas",
      covers: ["be-spring-security-oauth2-e-jwt--autenticacao-e-autorizacao"],
      blocks: [
        {
          k: "texto",
          text: "Quem é você? Essa é a autenticação. Você pode fazer isto? Essa é a autorização. A primeira se responde uma vez por requisição. A segunda, a cada coisa que a pessoa toca. O erro da abertura foi parar na primeira: a API sabia que era a Ana e não perguntou se o boleto era dela.",
        },
        {
          k: "texto",
          text: "Os códigos seguem as perguntas. 401 quer dizer: não sei quem é você, a credencial falta ou não vale. 403 quer dizer: sei quem é, e não pode. Papel e escopo também são coisas diferentes. O papel é da pessoa, como síndico. O escopo é do aplicativo que ela usa, e diz até onde ele pode agir em nome dela. Se o síndico abre um aplicativo que só pediu leitura, o aplicativo só lê, mesmo na mão do síndico.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-pode-o-que",
            kind: "associar",
            level: "aquecimento",
            title: "Quem é, o que pode",
            prompt:
              "A API de boletos recebeu estes pedidos. Ligue cada um à resposta. A regra da casa: boleto de outra pessoa se comporta como boleto que não existe.",
            pairs: [
              { left: "Token vencido ontem", right: "401: entre de novo" },
              {
                left: "Morador logado tenta abrir a tela do síndico",
                right: "403: o papel não alcança",
              },
              { left: "Ana pede o 1043, que é do Rui", right: "404: nada a mostrar" },
              { left: "Rui pede o 1043", right: "200: o documento dele" },
            ],
            hints: [
              "Comece por quem não conseguiu provar a identidade.",
              "Entre 403 e 404 no caso da Ana, o que a regra da casa manda esconder?",
            ],
            explain:
              "Responder 403 para o 1043 confirmaria que ele existe, e bastaria percorrer os números para descobrir quantos boletos há. Com 404 nos dois casos, a resposta não conta nada. Já a tela do síndico não é segredo, e ali 403 informa melhor.",
          },
        },
      ],
    },
    {
      id: "a-portaria",
      title: "A portaria",
      covers: ["be-spring-security-oauth2-e-jwt--cadeia-de-filtros"],
      blocks: [
        {
          k: "texto",
          text: "O Spring Security é uma fila de filtros na frente dos controllers. Um lê a credencial, outro cuida de CSRF, o último decide o acesso. Você configura a fila num bean `SecurityFilterChain`. Só de pôr o starter no projeto, tudo já exige login. Daí em diante, você descreve as exceções:",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A cadeia da API do condomínio",
          code: `@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
            .authorizeHttpRequests(a -> a
                    .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                    .requestMatchers(HttpMethod.GET, "/avisos/**").permitAll()
                    .requestMatchers("/admin/**").hasRole("SINDICO")
                    .requestMatchers("/boletos/**").authenticated()
                    .anyRequest().denyAll())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .build();
}`,
          notes: [
            {
              from: 5,
              text: "O erro 400 de uma rota pública passa de novo pela cadeia, no caminho `/error`. Sem esta linha, quem errou um parâmetro recebe 401 e procura o problema no login.",
            },
            {
              from: 9,
              text: "Rota nova nasce fechada. Quem a criou precisa vir aqui e dizer quem entra.",
            },
          ],
        },
        {
          k: "texto",
          text: "As regras são lidas de cima para baixo, e a primeira que casa decide. As outras nem são olhadas. Por isso o específico vem antes do geral: um `/boletos/**` liberado para logados, escrito acima da regra do síndico, engole a regra do síndico. Quando a API e as telas têm necessidades opostas, faça duas cadeias, cada uma com seu `securityMatcher`, e o `@Order` decide quem olha primeiro.",
        },
        {
          k: "texto",
          text: "Dois avisos para quem pesquisa. Exemplos com `WebSecurityConfigurerAdapter` ou `authorizeRequests` são de versões antigas, e no Spring Security 7 essas classes e métodos não existem mais. E, quando uma rota responde 403 sem explicação, ligue `logging.level.org.springframework.security=TRACE` na sua máquina: o log mostra a fila de filtros e qual deles recusou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-primeira-que-casa",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "A primeira que casa",
            prompt:
              "O Spring Security não roda nesta página, então escreva a decisão dele. Já existe a miniatura `record Regra(String metodo, String caminho, String exige)`. `decide(regras, metodo, caminho, papeis)` devolve 200, 401 ou 403. `papeis` é um `Set<String>`, ou `null` quando ninguém se identificou:\n1. Vale a primeira regra que casa. `*` no método aceita qualquer um. O caminho é exato ou termina em `/**`, que aceita o próprio começo e tudo abaixo dele: `/boletos/**` aceita `/boletos` e `/boletos/7/pdf`, mas não `/boletos-antigos`.\n2. `todos` libera. `logado` exige identificação. Outro texto é o papel exigido.\n3. Nenhuma regra casa: negado.\n4. Negado sem identificação é 401. Negado com identificação é 403.",
            setup: REGRAS,
            starter: `static int decide(List<Regra> regras, String metodo, String caminho, Set<String> papeis) {
    for (Regra r : regras) {
        if (caminho.startsWith(r.caminho().replace("/**", "")) && r.exige().equals("todos")) return 200;
    }
    return papeis != null ? 200 : 403;
}

public static void main(String[] args) {
    List<Regra> regras = List.of(
            new Regra("DELETE", "/boletos/**", "SINDICO"),
            new Regra("*", "/boletos/**", "logado"));
    System.out.println(decide(regras, "GET", "/boletos/7", Set.of("MORADOR")));
    System.out.println(decide(regras, "DELETE", "/boletos/7", Set.of("MORADOR")));
    System.out.println(decide(regras, "GET", "/esquecida", null));
}
`,
            solution: `static boolean casa(Regra r, String metodo, String caminho) {
    if (!r.metodo().equals("*") && !r.metodo().equals(metodo)) return false;
    if (!r.caminho().endsWith("/**")) return r.caminho().equals(caminho);
    String base = r.caminho().substring(0, r.caminho().length() - 3);
    return caminho.equals(base) || caminho.startsWith(base + "/");
}

static int decide(List<Regra> regras, String metodo, String caminho, Set<String> papeis) {
    boolean pode = false;
    for (Regra r : regras) {
        if (!casa(r, metodo, caminho)) continue;
        pode = switch (r.exige()) {
            case "todos" -> true;
            case "logado" -> papeis != null;
            default -> papeis != null && papeis.contains(r.exige());
        };
        break;
    }
    if (pode) return 200;
    return papeis == null ? 401 : 403;
}

public static void main(String[] args) {
    List<Regra> regras = List.of(
            new Regra("DELETE", "/boletos/**", "SINDICO"),
            new Regra("*", "/boletos/**", "logado"));
    System.out.println(decide(regras, "GET", "/boletos/7", Set.of("MORADOR")));
    System.out.println(decide(regras, "DELETE", "/boletos/7", Set.of("MORADOR")));
    System.out.println(decide(regras, "GET", "/esquecida", null));
}
`,
            tests: [
              {
                name: "rota pública atende qualquer um, só no método liberado",
                hint: "`GET /avisos` é público. `POST /avisos` não casa com regra nenhuma.",
                expr: `{ ${CADEIA} return decide(r, "GET", "/avisos/3", ninguem) + " " + decide(r, "POST", "/avisos", ninguem) + " " + decide(r, "POST", "/avisos", morador); }`,
                expect: "200 401 403",
              },
              {
                name: "rota de logados: 401 para anônimo, 200 para morador",
                expr: `{ ${CADEIA} return decide(r, "GET", "/boletos/7", ninguem) + " " + decide(r, "GET", "/boletos/7", morador); }`,
                expect: "401 200",
              },
              {
                name: "a primeira que casa decide, e as seguintes não salvam",
                hint: "Morador não pode apagar. A regra geral de baixo, que o aceitaria, não é consultada.",
                expr: `{ ${CADEIA} return decide(r, "DELETE", "/boletos/7", morador) + " " + decide(r, "DELETE", "/boletos/7", sindico) + " " + decide(r, "DELETE", "/boletos/7", ninguem); }`,
                expect: "403 200 401",
              },
              {
                name: "na ordem errada, a regra geral engole a específica",
                expr: '{ List<Regra> r = List.of(new Regra("*", "/boletos/**", "logado"), new Regra("DELETE", "/boletos/**", "SINDICO")); return decide(r, "DELETE", "/boletos/7", Set.of("MORADOR")); }',
                expect: "200",
              },
              {
                name: "`/**` aceita o começo e o que está abaixo, e não um nome parecido",
                hint: "`startsWith` sem a barra aceita `/boletos-antigos`.",
                expr: `{ ${CADEIA} return decide(r, "GET", "/boletos", morador) + " " + decide(r, "GET", "/boletos/7/pdf", morador) + " " + decide(r, "GET", "/boletos-antigos", sindico); }`,
                expect: "200 200 403",
              },
              {
                name: "caminho sem `/**` é exato",
                expr: '{ List<Regra> r = List.of(new Regra("*", "/me", "logado")); return decide(r, "GET", "/me", Set.of()) + " " + decide(r, "GET", "/me/senha", Set.of()); }',
                expect: "200 403",
              },
              {
                name: "rota esquecida fica fechada até para o síndico",
                expr: `{ ${CADEIA} return decide(r, "GET", "/relatorio", sindico) + " " + decide(List.of(), "GET", "/", sindico); }`,
                expect: "403 403",
              },
            ],
            hints: [
              "Separe em dois passos: achar a primeira regra que casa, e perguntar se a pessoa cumpre o que ela exige.",
              "Depois de achar, pare o laço, tenha dado certo ou não.",
              "A escolha entre 401 e 403 só olha uma coisa: `papeis` é `null`?",
            ],
            explain:
              'Conjunto vazio é diferente de `null`: a pessoa se identificou e não tem papel nenhum. No Spring, `hasRole("SINDICO")` procura a autoridade `ROLE_SINDICO`, com o prefixo, e `hasAuthority` compara o texto inteiro. Metade das regras de papel que nunca funcionam vem daí.',
          },
        },
      ],
    },
    {
      id: "a-senha-que-ninguem-sabe",
      title: "A senha que ninguém sabe",
      covers: ["be-spring-security-oauth2-e-jwt--senhas"],
      blocks: [
        {
          k: "texto",
          text: "Se você guarda senhas, planeje para o dia em que a tabela vazar. Nem você deve conseguir lê-las. E o estrago passa do seu sistema, porque muita gente usa a mesma senha no e-mail. O caminho é um hash feito para ser lento, com um sal sorteado para cada pessoa: Argon2, scrypt, bcrypt ou PBKDF2. SHA-256 serve para conferir arquivo e foi feito para ser rápido, o que ajuda quem testa bilhões de palpites. Cifra que se desfaz também não serve, porque a chave vaza junto.",
        },
        {
          k: "terminal",
          title: "`PasswordEncoderFactories.createDelegatingPasswordEncoder()`",
          lines: [
            { cmd: "encoder.encode(senha), duas vezes" },
            { out: "{bcrypt}$2a$10$…  e outro resultado diferente" },
            { cmd: "encoder.matches(senha, guardado)" },
            { out: "true" },
          ],
        },
        {
          k: "texto",
          text: "O prefixo entre chaves diz qual algoritmo gerou aquele valor. Com ele, senhas antigas seguem valendo enquanto as novas usam outro. No login, depois de conferir, pergunte `upgradeEncoding`: se o valor está fraco para hoje, gere de novo com a senha que a pessoa acabou de digitar. Se usar bcrypt, limite a senha a 72 bytes. O Spring recusa mais que isso, em vez de ignorar o resto calado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-tabela-vazou",
            kind: "achar-linha",
            level: "pratica",
            title: "E se a tabela vazar?",
            prompt:
              "Este é o cadastro de moradores, com a troca de senha. Marque as três linhas que entregam a senha de alguém ou facilitam descobri-la.",
            lang: "java",
            code: `void cadastra(NovoMorador novo) {
    if (novo.senha().length() < 12) throw new SenhaCurta();
    log.info("cadastro recebido: {}", novo);
    String sal = "condominio";
    String guardada = sha256(sal + novo.senha());
    moradores.save(new Morador(novo.email(), guardada));
}

void troca(Morador morador, String atual, String nova) {
    if (!encoder.matches(atual, morador.senha())) throw new SenhaErrada();
    morador.senha(encoder.encode(nova));
}`,
            lines: [3, 4, 5],
            hints: [
              "`NovoMorador` é um record. O que o `toString` de um record mostra?",
              "O sal existe para duas pessoas com a mesma senha terem valores diferentes. Este consegue?",
            ],
            explain:
              "O log grava a senha em texto puro, e log é copiado para muitos lugares. O sal fixo faz senhas iguais virarem valores iguais. E o SHA-256 é rápido demais. `encoder.encode(novo.senha())` resolve as duas últimas de uma vez. Some um limite de tentativas por conta e por origem, que o Spring Security não traz pronto.",
          },
        },
      ],
    },
    {
      id: "entrar-sem-dar-a-senha",
      title: "Entrar sem dar a senha",
      covers: [
        "be-spring-security-oauth2-e-jwt--oauth2-e-oidc",
        "be-spring-security-oauth2-e-jwt--fluxos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Melhor que guardar senha é não recebê-la. Com OAuth 2.0, quem cuida do login é um servidor de autorização, como o Keycloak. O aplicativo é o cliente, a sua API é o servidor de recursos, e a pessoa é a dona dos dados. No fim, o aplicativo ganha um access token: uma permissão para chamar a API em nome dela.",
        },
        {
          k: "texto",
          text: "Repare que OAuth fala de permissão, e não de identidade. O login veio depois, com o OpenID Connect, que acrescenta um segundo token. O ID token diz ao aplicativo quem entrou, e é feito para o aplicativo ler. O access token é para a API. Uma API que aceita ID token, ou um aplicativo que usa access token como prova de identidade, troca os destinatários e abre uma brecha.",
        },
        {
          k: "texto",
          text: "Para aplicativo com gente, o fluxo é o código de autorização com PKCE. Entre serviços, sem pessoa, usam-se as credenciais do cliente. O fluxo implícito, que entregava o token na URL, é desaconselhado pela RFC 9700, e o que pedia a senha dentro do aplicativo é proibido por ela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-codigo-e-o-segredo",
            kind: "ordenar",
            level: "pratica",
            title: "O código e o segredo",
            prompt:
              "PKCE protege o código que volta pelo navegador, onde outro programa pode vê-lo passar. O truque é um segredo sorteado, de que só o resumo viaja no começo. Ponha o login em ordem.",
            items: [
              "O aplicativo sorteia um segredo e calcula o resumo dele",
              "O navegador vai ao servidor de autorização levando o resumo",
              "A pessoa entra com a senha e o segundo fator, na página do servidor de autorização",
              "O servidor devolve ao aplicativo um código de uso único, pela URL de retorno",
              "O aplicativo troca o código por tokens e mostra o segredo original",
              "O servidor calcula o resumo do segredo, compara com o do começo e entrega o access token",
              "O aplicativo chama a API com o access token no cabeçalho `Authorization`",
            ],
            hints: [
              "O resumo viaja antes do segredo. Se fosse o contrário, quem espiasse o começo já teria tudo.",
              "O código volta depois do login, e sozinho ainda não abre nada.",
            ],
            explain:
              "Quem rouba o código não tem o segredo, e do resumo não se volta ao segredo. A senha só foi digitada na página do servidor de autorização: o aplicativo nunca a viu. Pela RFC 9700, clientes públicos são obrigados a usar PKCE, e para os confidenciais é recomendado.",
          },
        },
      ],
    },
    {
      id: "o-que-um-token-prova",
      title: "O que um token prova",
      covers: [
        "be-spring-security-oauth2-e-jwt--jwt",
        "be-spring-security-oauth2-e-jwt--servidor-de-recursos",
      ],
      blocks: [
        {
          k: "texto",
          text: "O JWT é um texto em três partes: cabeçalho, conteúdo e assinatura. As duas primeiras estão só codificadas em Base64URL, então qualquer pessoa com o token lê tudo. A assinatura garante que ninguém mudou. Não garante segredo, nem que o token era para você, nem que ainda vale. Isso a sua API confere:",
        },
        {
          k: "tabela",
          caption: "Cada campo fecha uma porta",
          head: ["Confira", "Porque sem isso"],
          rows: [
            ["Assinatura, com a chave pública do emissor", "Qualquer um escreve o próprio token"],
            ["Algoritmo, de uma lista sua", "O atacante escolhe o mais fraco, ou `none`"],
            ["`iss`, quem emitiu", "Vale token de outro servidor"],
            ["`aud`, para quem foi emitido", "Vale um token feito para outra API da empresa"],
            ["`exp`, até quando", "Token roubado vale para sempre"],
          ],
        },
        {
          k: "texto",
          text: "No Spring você não escreve isso, e não deve: um filtro de JWT feito à mão é onde essas linhas se perdem. O servidor de recursos busca as chaves públicas no endereço do emissor e confere assinatura, algoritmo, emissor e prazo, com 60 segundos de folga para relógios desencontrados. A audiência, não: ela só é conferida se você a configurar. Sem a propriedade, testado, um token emitido para outra API passou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ligue-o-servidor-de-recursos",
            kind: "lacunas",
            level: "pratica",
            title: "Ligue o servidor de recursos",
            prompt:
              "Complete a configuração da API de boletos:\n- ela confia no servidor de login do condomínio;\n- só aceita token emitido para `boletos-api`;\n- a leitura exige que o aplicativo tenha recebido o escopo `boletos.ler`. O Spring transforma cada escopo numa autoridade com um prefixo em maiúsculas;\n- rota sem regra própria fica fechada para todos, até para quem está logado.",
            lang: "java",
            template: `# application.yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          {{1}}: https://login.condominio.example
          {{2}}: boletos-api

// na cadeia de filtros
.requestMatchers(HttpMethod.GET, "/boletos/**").hasAuthority("{{3}}_boletos.ler")
.anyRequest().{{4}}())
.{{5}}(o -> o.jwt(Customizer.withDefaults()))`,
            blanks: [
              { accept: ["issuer-uri"] },
              { accept: ["audiences"] },
              { accept: ["SCOPE"] },
              { accept: ["denyAll"] },
              { accept: ["oauth2ResourceServer"] },
            ],
            hints: [
              "As duas primeiras são o emissor e a audiência, nos nomes das propriedades: `iss…-uri` e `aud…`, no plural.",
              "A quarta fecha toda rota que ninguém lembrou de liberar.",
              "A quinta aparece na cadeia do capítulo da portaria.",
            ],
            explain:
              "Papéis dependem do servidor de login. O Keycloak, por exemplo, usa uma estrutura própria, e o Spring só lê escopos por padrão: você converte os papéis com um `JwtAuthenticationConverter`. Testado, um token com `roles` e sem conversão recebeu 403 em `hasRole`.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O token sem prazo passou",
          text: "Num teste com o Spring Boot 4.2, um token assinado corretamente e sem `exp` foi aceito: o validador confere o prazo quando ele existe. O emissor de confiança sempre põe um, mas, se o seu não garante, acrescente um validador que exija o campo. Prefira prazos curtos, de minutos, porque um JWT não se cancela: ele vale até vencer.",
        },
        {
          k: "texto",
          text: "O que não pôr dentro dele decorre da leitura livre: documento, endereço, telefone. Leve o identificador e os escopos, e busque o resto no banco. Cuide também do caminho. Token em URL fica no histórico do navegador e no log de cada servidor por onde passa, e o Spring, por padrão, nem o lê dali. E não o escreva no seu próprio log: até vencer, quem o copia é a pessoa.",
        },
      ],
    },
    {
      id: "de-quem-e-o-boleto",
      title: "De quem é o boleto",
      covers: ["be-spring-security-oauth2-e-jwt--autorizacao-por-recurso"],
      blocks: [
        {
          k: "texto",
          text: "Agora a falha da abertura. Ela tem nome, BOLA, autorização quebrada no nível do objeto, e é a primeira da lista de riscos de API da OWASP. Nenhuma regra de rota a impede, porque `/boletos/**` é igual para todos. Trocar 1043 por um código sorteado dificulta o palpite, e o vazamento continua existindo quando o código aparece num link encaminhado.",
        },
        {
          k: "texto",
          text: "A defesa mais firme é pôr o dono na consulta: `where id = ? and morador = ?`. O dado de outra pessoa nem sai do banco, e não há como esquecer um `if` depois. O dono vem do token, nunca de um campo que o cliente manda. Para regra que cruza várias tabelas, use `@PreAuthorize` no método, ligado por `@EnableMethodSecurity`.",
        },
        {
          k: "texto",
          text: "Faça essa conferência no serviço, e não só na tela. Esconder o botão de editar é gentileza com o usuário: o endereço continua lá, e o `curl` não vê botão nenhum. E lembre que papel não substitui dono. O síndico de um prédio tem o papel certo e, mesmo assim, não deveria ver os boletos do prédio ao lado, se o sistema atende vários.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-dono-na-consulta",
            kind: "lacunas",
            level: "pratica",
            title: "O dono na consulta",
            prompt:
              "Feche a brecha da dona Ana:\n- o repositório só acha o boleto se ele for daquele morador;\n- o controller tira a identidade do token já validado, pelo `sub`;\n- quando não acha, seja porque não existe ou porque é de outro, a resposta é a mesma.",
            lang: "java",
            template: `interface Boletos extends JpaRepository<Boleto, Long> {
    Optional<Boleto> findByIdAnd{{1}}(Long id, String moradorId);
}

@GetMapping("/boletos/{id}")
BoletoDetalhe ver(@PathVariable long id, @{{2}} Jwt token) {
    return boletos.findByIdAndMoradorId(id, token.{{3}}())
            .map(BoletoDetalhe::de)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.{{4}}));
}`,
            blanks: [
              { accept: ["MoradorId"] },
              { accept: ["AuthenticationPrincipal"] },
              { accept: ["getSubject"] },
              { accept: ["NOT_FOUND"] },
            ],
            hints: [
              "A consulta nasce do nome do método, e o nome completo aparece no controller.",
              "O `sub` do JWT é o `subject`. A anotação da lacuna 2 injeta o principal, que é o token.",
            ],
            explain:
              "Escreva o teste junto: a Ana pedindo o boleto do Rui recebe 404. É ele que protege a rota no dia em que alguém trocar o método por `findById`. Repita o raciocínio em `PUT`, `DELETE` e nas listas, que vazam do mesmo jeito.",
          },
        },
      ],
    },
    {
      id: "o-navegador-manda-sozinho",
      title: "O navegador manda sozinho",
      covers: ["be-spring-security-oauth2-e-jwt--csrf-cors-e-sessao"],
      blocks: [
        {
          k: "texto",
          text: "O navegador anexa o cookie a todo pedido para o seu site, inclusive o que partiu de uma página de outro. Um formulário escondido num site qualquer pode mandar pagar um boleto com a sessão da Ana. Isso é CSRF. O Spring exige um token anti-CSRF em toda escrita, e o site estranho não consegue lê-lo. Já o cabeçalho `Authorization` ninguém anexa sozinho: o código da página precisa pôr. Por isso a API que só aceita token no cabeçalho pode dispensar essa proteção.",
        },
        {
          k: "texto",
          text: "CORS é outra coisa, e afrouxa em vez de proteger. O navegador proíbe a página de uma origem de ler a resposta de outra, e com CORS você libera origens conhecidas. Ele não decide acesso: o `curl` nem manda `Origin`, e foi atendido normalmente no teste. Liste as origens uma a uma, num bean declarado assim: `UrlBasedCorsConfigurationSource corsConfigurationSource()`. O nome e o tipo importam. Com outro nome, ou com o tipo `CorsConfigurationSource` numa cadeia que não chama `cors`, a configuração do teste foi ignorada em silêncio.",
        },
        {
          k: "texto",
          text: "E onde o site guarda o token? No `localStorage`, qualquer script injetado o lê e leva embora. A RFC 10017, de agosto de 2026, trata só de aplicações no navegador e recomenda fortemente, para as de negócio, o BFF: um servidor seu faz o login, guarda os tokens e dá ao navegador apenas um cookie `HttpOnly` e `Secure`. O script não alcança o token. E, como voltou a haver cookie, volta a proteção contra CSRF.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "desligar-ou-nao-o-csrf",
            kind: "quiz",
            level: "pratica",
            title: "Pode desligar o CSRF?",
            prompt:
              "Copiar `csrf(c -> c.disable())` de um tutorial é o hábito mais comum. Em qual destes casos desligar está certo?",
            options: [
              {
                text: "API que só lê o access token do cabeçalho `Authorization`",
                correct: true,
                feedback:
                  "O navegador não anexa esse cabeçalho sozinho. Uma página estranha não tem o token para mandar.",
              },
              {
                text: "API que lê o JWT de um cookie `HttpOnly` do navegador",
                correct: false,
                feedback:
                  "O que importa é como a credencial viaja, e não o formato dela. JWT em cookie viaja sozinho.",
              },
              {
                text: "Site com sessão, cujo CORS só libera a própria origem",
                correct: false,
                feedback:
                  "CORS controla quem lê a resposta. Um formulário de outro site ainda consegue enviar o pedido.",
              },
              {
                text: "BFF que guarda os tokens no servidor e usa um cookie",
                correct: false,
                feedback:
                  "O access token está protegido, e o cookie do BFF é a credencial que o navegador anexa. É o caso clássico.",
              },
            ],
            hints: [
              "A pergunta é uma só: o navegador manda a credencial sem ninguém pedir?",
              "Três opções têm cookie, com nomes diferentes.",
            ],
            explain:
              "Na dúvida, deixe ligado: o Spring já dispensa o token anti-CSRF quando o pedido traz `Bearer` no cabeçalho, testado com um `POST`. O sintoma de quem esqueceu é um 403 em toda escrita. O cookie com `SameSite` ajuda, como segunda camada.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-guarda-dos-boletos",
    kind: "codigo",
    runtime: "java",
    level: "desafio",
    title: "A guarda dos boletos",
    prompt:
      "Escreva `atende(token, id, boletos, agora)`, que devolve o status de `GET /boletos/{id}`. Já existem `record Token(String alg, boolean assinaturaConfere, String iss, List<String> aud, Long exp, String sub, Set<String> escopos)` e `record Boleto(long id, String dono)`. `boletos` é um `Map<Long, Boleto>`, e `agora` e `exp` são segundos. Confira nesta ordem:\n1. 401 se `token` é `null`, se `alg` não é `RS256`, se a assinatura não confere, se `iss` não é `https://login.condominio.example` ou se `aud` não contém `boletos-api`.\n2. 401 também se `exp` é `null` ou venceu há mais de 60 segundos.\n3. 403 se não há nem o escopo `boletos.ler` nem o `boletos.todos`.\n4. Quem tem `boletos.todos`, da administradora, lê qualquer boleto. Os demais, só os próprios, pelo `sub`.\n5. 404, a mesma resposta, se o boleto não existe ou se a pessoa não pode lê-lo.\n6. 200 no resto. Campos de texto do token podem vir `null`, e isso é recusa, não exceção. `aud`, `escopos` e o `dono` do boleto nunca são `null`.",
    setup: TOKENS,
    starter: `static int atende(Token token, long id, Map<Long, Boleto> boletos, long agora) {
    if (token == null) return 401;
    return boletos.containsKey(id) ? 200 : 404;
}

public static void main(String[] args) {
    Token ana = new Token("RS256", true, "https://login.condominio.example",
            List.of("boletos-api"), 1300L, "ana", Set.of("boletos.ler"));
    Map<Long, Boleto> boletos = Map.of(1042L, new Boleto(1042, "ana"), 1043L, new Boleto(1043, "rui"));
    System.out.println(atende(ana, 1042, boletos, 1000));
    System.out.println(atende(ana, 1043, boletos, 1000));
}
`,
    solution: `static boolean confiavel(Token t, long agora) {
    return t != null
            && "RS256".equals(t.alg())
            && t.assinaturaConfere()
            && "https://login.condominio.example".equals(t.iss())
            && t.aud().contains("boletos-api")
            && t.exp() != null
            && agora - t.exp() <= 60;
}

static int atende(Token token, long id, Map<Long, Boleto> boletos, long agora) {
    if (!confiavel(token, agora)) return 401;

    boolean todos = token.escopos().contains("boletos.todos");
    if (!todos && !token.escopos().contains("boletos.ler")) return 403;

    Boleto boleto = boletos.get(id);
    if (boleto == null) return 404;
    return todos || boleto.dono().equals(token.sub()) ? 200 : 404;
}

public static void main(String[] args) {
    Token ana = new Token("RS256", true, "https://login.condominio.example",
            List.of("boletos-api"), 1300L, "ana", Set.of("boletos.ler"));
    Map<Long, Boleto> boletos = Map.of(1042L, new Boleto(1042, "ana"), 1043L, new Boleto(1043, "rui"));
    System.out.println(atende(ana, 1042, boletos, 1000));
    System.out.println(atende(ana, 1043, boletos, 1000));
}
`,
    tests: [
      {
        name: "a Ana abre o dela, e o do Rui responde como se não existisse",
        hint: "Compare o dono do boleto com o `sub` do token.",
        expr: `${ATENDE(TOKEN({}), 1042)} + " " + ${ATENDE(TOKEN({}), 1043)} + " " + ${ATENDE(TOKEN({}), 9)}`,
        expect: "200 404 404",
      },
      {
        name: "sem token, ou com assinatura que não confere",
        expr: `${ATENDE("null", 1042)} + " " + ${ATENDE(TOKEN({ ok: "false" }), 1042)}`,
        expect: "401 401",
      },
      {
        name: "algoritmo fora da lista, mesmo com assinatura que confere",
        hint: "Aceite um algoritmo só, o seu. Recusar apenas `none` deixa passar `HS256`.",
        expr: `${ATENDE(TOKEN({ alg: '"none"' }), 1042)} + " " + ${ATENDE(TOKEN({ alg: '"HS256"' }), 1042)}`,
        expect: "401 401",
      },
      {
        name: "outro emissor, e emissor com nome parecido",
        hint: "Compare o texto inteiro. Começo igual não basta.",
        expr: `${ATENDE(TOKEN({ iss: '"https://login.outro.example"' }), 1042)} + " " + ${ATENDE(TOKEN({ iss: '"https://login.condominio.example.invasor.example"' }), 1042)}`,
        expect: "401 401",
      },
      {
        name: "token feito para outra API não vale; para várias, incluindo a sua, vale",
        hint: "`aud` é uma lista. A pergunta é se a sua API está nela.",
        expr: `${ATENDE(TOKEN({ aud: 'List.of("portaria-api")' }), 1042)} + " " + ${ATENDE(TOKEN({ aud: "List.of()" }), 1042)} + " " + ${ATENDE(TOKEN({ aud: 'List.of("portaria-api", "boletos-api")' }), 1042)}`,
        expect: "401 401 200",
      },
      {
        name: "a folga é de 60 segundos, nem um a mais",
        hint: "Venceu em 940 e agora são 1000: passaram 60, ainda vale.",
        expr: `${ATENDE(TOKEN({ exp: "940L" }), 1042)} + " " + ${ATENDE(TOKEN({ exp: "939L" }), 1042)}`,
        expect: "200 401",
      },
      {
        name: "campos ausentes são recusa, e não exceção",
        hint: 'Comece pela constante: `"RS256".equals(t.alg())` aguenta `null`.',
        expr: `${ATENDE(TOKEN({ exp: "null" }), 1042)} + " " + ${ATENDE(TOKEN({ iss: "null" }), 1042)} + " " + ${ATENDE(TOKEN({ alg: "null" }), 1042)} + " " + ${ATENDE(TOKEN({ sub: "null" }), 1042)}`,
        expect: "401 401 401 404",
      },
      {
        name: "sem escopo é 403, exista o boleto ou não",
        hint: "O escopo vem antes da busca. Responder 404 aqui contaria quais números existem.",
        expr: `${ATENDE(TOKEN({ esc: 'Set.of("avisos.ler")' }), 1042)} + " " + ${ATENDE(TOKEN({ esc: "Set.of()" }), 9)}`,
        expect: "403 403",
      },
      {
        name: "a administradora lê qualquer um, só com `boletos.todos`, e 9 continua não existindo",
        expr: `${ATENDE(TOKEN({ sub: '"adm"', esc: 'Set.of("boletos.todos")' }), 1043)} + " " + ${ATENDE(TOKEN({ sub: '"adm"', esc: 'Set.of("boletos.todos")' }), 9)}`,
        expect: "200 404",
      },
      {
        name: "token ruim é 401 antes de qualquer outra coisa",
        expr: `${ATENDE(TOKEN({ ok: "false", esc: "Set.of()" }), 9)} + " " + ${ATENDE(TOKEN({ aud: 'List.of("portaria-api")', esc: 'Set.of("boletos.todos")' }), 1043)}`,
        expect: "401 401",
      },
    ],
    hints: [
      "Junte os itens 1 e 2 num método só, `confiavel`, que devolve verdadeiro ou falso. Qualquer falha ali é 401.",
      "Escreva as comparações com a constante na frente, para `null` virar `false`.",
      "No fim, uma pergunta: o boleto existe e (tem `boletos.todos` ou o dono é o `sub`)? Senão, 404.",
    ],
    explain:
      "Os itens 1 e 2 o Spring faz por você, com `issuer-uri` e `audiences`, menos a exigência de `exp`. O 3 é uma linha na cadeia de filtros. O 4 e o 5 ninguém faz no seu lugar, porque só você sabe de quem é cada boleto. É justamente onde a dona Ana entrou.",
  },
  recap: [
    "401 é não sei quem é você. 403 é sei, e não pode.",
    "Na cadeia, a primeira regra que casa decide. Termine com `denyAll`.",
    "Senha: hash lento com sal, pelo `PasswordEncoder`. Nada de senha em log.",
    "OAuth dá permissão, OpenID Connect diz quem entrou. Login de gente é código com PKCE.",
    "JWT se lê sem chave. Confira assinatura, algoritmo, `iss`, `aud` e `exp`, e configure a audiência.",
    "Toda busca por número pergunta de quem é. CSRF importa quando a credencial viaja em cookie.",
  ],
};
