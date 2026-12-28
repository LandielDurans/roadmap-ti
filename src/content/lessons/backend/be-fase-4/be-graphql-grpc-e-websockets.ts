import type { Lesson } from "@/domain/lesson";

const COMPANHIAS = `import java.util.*;

record Voo(String numero, String companhia) { }

/** Faz o papel da tabela de companhias e conta quantas vezes foi consultada. */
class Companhias {
    private final Map<String, String> nomes = Map.of("AZ", "Azul-marinho", "VE", "Verdejante", "RU", "Rubra");
    int idas = 0;

    String porCodigo(String codigo) {
        idas++;
        return nomes.get(codigo);
    }

    /** Uma ida só. Código que não existe fica fora do mapa. */
    Map<String, String> porCodigos(Set<String> codigos) {
        idas++;
        Map<String, String> achadas = new HashMap<>();
        for (String c : codigos) if (nomes.containsKey(c)) achadas.put(c, nomes.get(c));
        return achadas;
    }
}
`;

export const lesson: Lesson = {
  topicId: "be-graphql-grpc-e-websockets",
  opening:
    "O painel de voos do aeroporto pergunta à API, a cada dois segundos, se algo mudou. São quatrocentas telas e aplicativos aos milhares. Quase toda resposta é não. Para montar uma linha, a tela ainda faz três chamadas: voo, companhia, portão. E o sistema das esteiras, que nem tem tela, quer receber tudo em um milésimo do tamanho. Um estilo de API só atende os três?",
  goal: "No fim você lê uma resposta GraphQL com erro parcial, busca associações em lote, mede a profundidade de uma consulta abusiva, prevê o que um cliente antigo entende de um `.proto` novo, retoma um fluxo de eventos de onde parou e escolhe o estilo pelo problema.",
  chapters: [
    {
      id: "o-cliente-escolhe-os-campos",
      title: "O cliente escolhe os campos",
      covers: ["be-graphql-grpc-e-websockets--graphql"],
      blocks: [
        {
          k: "texto",
          text: "Em GraphQL, o servidor publica um esquema, com tipos e ligações, e o cliente escreve o que quer dele. A tela que mostra voo, companhia e portão pede as três coisas numa requisição, e recebe só os campos que citou. Leitura é `query`, alteração é `mutation`. No Spring for GraphQL, um método com `@QueryMapping` responde por um campo do esquema.",
        },
        {
          k: "texto",
          text: "O esquema é o contrato, e cada campo diz se pode faltar: `portao: String` aceita nulo, `numero: ID!` não. Pense duas vezes antes de pôr a exclamação. Se um campo obrigatório falha, o nulo sobe para quem o contém, e um portão perdido pode apagar o voo inteiro da resposta. Como o cliente cita campo por campo, acrescentar um tipo ou um campo à resposta não quebra quem já consulta, e um campo velho se aposenta com `@deprecated` até ninguém mais pedi-lo. A recomendação do projeto GraphQL é evoluir assim, sem criar uma versão 2.",
        },
        {
          k: "texto",
          text: "A diferença que mais surpreende quem vem de REST está no erro. Uma consulta pode dar certo pela metade:",
        },
        {
          k: "terminal",
          title: "O portão do segundo voo falhou",
          lines: [
            {
              cmd: `curl -i localhost:8080/graphql -H 'Content-Type: application/json' -d '{"query":"{ voos { numero portao } }"}'`,
            },
            { out: "HTTP/1.1 200" },
            {
              out: '{"errors":[{"message":"INTERNAL_ERROR for 62712b21","path":["voos",1,"portao"]}],',
            },
            {
              out: ' "data":{"voos":[{"numero":"1","portao":"B1"},{"numero":"2","portao":null},{"numero":"3","portao":"B3"}]}}',
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "duzentos-com-erro",
            kind: "quiz",
            level: "aquecimento",
            title: "Duzentos, com erro",
            prompt:
              "O alarme da equipe dispara quando a taxa de respostas 5xx sobe. Durante uma hora, a tabela de portões ficou fora do ar, e todo voo veio como o segundo da saída acima. O que o alarme viu?",
            options: [
              {
                text: "Nada: a falha vai em `errors`, e o status continua 200",
                correct: true,
                feedback:
                  "O protocolo permite sucesso parcial: o que deu certo está em `data`. Quem mede só o status não enxerga a falha.",
              },
              {
                text: "Um 500 por voo, porque cada portão é uma consulta à parte",
                correct: false,
                feedback:
                  "Para o HTTP houve um pedido só, com uma resposta só. Os campos são resolvidos lá dentro.",
              },
              {
                text: "Um 500 por pedido, já que um campo obrigatório falhou",
                correct: false,
                feedback:
                  "`portao` aceita nulo no esquema, e veio `null`. Se fosse obrigatório, o nulo subiria para o voo ou a lista, ainda com 200.",
              },
              {
                text: "Um 404 nos voos sem portão, tratados como ausentes",
                correct: false,
                feedback:
                  "Em GraphQL, nem o recurso inexistente vira 404: um voo que não existe chega como `null` em `data`.",
              },
            ],
            hints: [
              "Olhe a primeira linha da saída do terminal.",
              "Existe um caminho só, `/graphql`, para tudo. O que o status consegue dizer sobre dez campos de uma vez?",
            ],
            explain:
              "Meça a presença de `errors` e o nome da operação. O cache por URL também se perde, porque tudo é `POST` no mesmo caminho. E repare na mensagem: o Spring esconde a exceção e devolve um código para achar no log, o que você já faz em REST.",
          },
        },
      ],
    },
    {
      id: "uma-ida-por-voo",
      title: "Uma ida por voo",
      covers: ["be-graphql-grpc-e-websockets--graphql-custo-e-n-mais-1"],
      blocks: [
        {
          k: "texto",
          text: "A liberdade do cliente tem conta, e ela chega para o servidor. O primeiro item é o N+1: um método que busca a companhia de um voo é chamado uma vez por voo. A cura é receber a lista inteira e buscar tudo de uma vez, com `@BatchMapping`. Testado com três voos: com `@SchemaMapping`, três chamadas; com `@BatchMapping`, uma, com os três dentro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "busque-em-lote",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Busque em lote",
            prompt:
              "O Spring for GraphQL não roda nesta página, então escreva o miolo de um `@BatchMapping`. Já existem `record Voo(String numero, String companhia)`, com o código da companhia, e a classe `Companhias`, com `porCodigo(codigo)` e `porCodigos(codigos)`, que contam as idas ao banco. `nomes(voos, companhias)` devolve um `Map<String, String>` do número do voo para o nome da companhia:\n- uma ida ao banco, com qualquer quantidade de voos;\n- lista vazia: mapa vazio e nenhuma ida;\n- companhia que o banco não conhece: `desconhecida`.\nDois voos podem ser da mesma companhia.",
            setup: COMPANHIAS,
            starter: `static Map<String, String> nomes(List<Voo> voos, Companhias companhias) {
    Map<String, String> r = new HashMap<>();
    for (Voo v : voos) r.put(v.numero(), companhias.porCodigo(v.companhia()));
    return r;
}

public static void main(String[] args) {
    Companhias companhias = new Companhias();
    List<Voo> voos = List.of(new Voo("1010", "AZ"), new Voo("2020", "VE"), new Voo("3030", "AZ"));
    System.out.println(nomes(voos, companhias) + ", idas: " + companhias.idas);
}
`,
            solution: `static Map<String, String> nomes(List<Voo> voos, Companhias companhias) {
    if (voos.isEmpty()) return Map.of();

    Set<String> codigos = new HashSet<>();
    for (Voo v : voos) codigos.add(v.companhia());
    Map<String, String> achadas = companhias.porCodigos(codigos);

    Map<String, String> r = new HashMap<>();
    for (Voo v : voos) r.put(v.numero(), achadas.getOrDefault(v.companhia(), "desconhecida"));
    return r;
}

public static void main(String[] args) {
    Companhias companhias = new Companhias();
    List<Voo> voos = List.of(new Voo("1010", "AZ"), new Voo("2020", "VE"), new Voo("3030", "AZ"));
    System.out.println(nomes(voos, companhias) + ", idas: " + companhias.idas);
}
`,
            tests: [
              {
                name: "cada voo com a sua companhia, inclusive duas vezes a mesma",
                expr: '{ Companhias c = new Companhias(); return nomes(List.of(new Voo("1", "AZ"), new Voo("2", "VE"), new Voo("3", "AZ")), c).equals(Map.of("1", "Azul-marinho", "2", "Verdejante", "3", "Azul-marinho")); }',
                expect: "true",
              },
              {
                name: "uma ida para três voos, uma ida para cem",
                hint: "Junte os códigos antes de perguntar. O laço não pode conter a consulta.",
                expr: '{ Companhias a = new Companhias(), b = new Companhias(); nomes(List.of(new Voo("1", "AZ"), new Voo("2", "VE"), new Voo("3", "RU")), a); List<Voo> cem = new ArrayList<>(); for (int i = 0; i < 100; i++) cem.add(new Voo("" + i, i % 2 == 0 ? "AZ" : "RU")); int total = nomes(cem, b).size(); return a.idas + " " + b.idas + " " + total; }',
                expect: "1 1 100",
              },
              {
                name: "nenhum voo, nenhuma ida",
                expr: '{ Companhias c = new Companhias(); return nomes(List.of(), c).size() + " " + c.idas; }',
                expect: "0 0",
              },
              {
                name: "companhia que o banco não conhece não vira nulo nem some",
                hint: "`porCodigos` só devolve o que achou. `getOrDefault` cobre a falta.",
                expr: '{ Companhias c = new Companhias(); Map<String, String> r = nomes(List.of(new Voo("1", "XX"), new Voo("2", "RU")), c); return r.get("1") + " " + r.get("2") + " " + c.idas; }',
                expect: "desconhecida Rubra 1",
              },
            ],
            hints: [
              "São três passos: juntar os códigos num `Set`, perguntar uma vez, montar o resultado.",
              "A lista vazia sai logo no começo, antes de falar com o banco.",
            ],
            explain:
              "No Spring, o método recebe `List<Voo>` e devolve `Map<Voo, Companhia>`, e quem junta os pedidos do mesmo nível é o framework. O cuidado com quem faltou é seu também lá.",
          },
        },
        {
          k: "texto",
          text: "O segundo item da conta é a consulta que se enrola. Se voo tem companhia e companhia tem voos, dá para pedir voos da companhia dos voos da companhia, sem fim. Três voos no banco viraram uma resposta enorme no teste. O remédio é recusar antes de executar: um limite de profundidade, com `MaxQueryDepthInstrumentation`, e outro de complexidade, que soma um custo por campo. E listas com teto, como em REST.",
        },
        {
          k: "texto",
          text: "O esquema também se explica sozinho: a introspecção devolve todos os tipos e campos a quem perguntar. É ótimo em desenvolvimento e entrega o mapa da casa em produção. Se a API não é pública, desligue com `spring.graphql.schema.introspection.enabled=false`. Não troque isso por segurança, porque os campos continuam respondendo a quem souber o nome. Quando os únicos clientes são as suas telas, dá para ir mais longe: aceite só as consultas registradas na publicação, e recuse qualquer outra. A liberdade fica com o seu time, e não com quem ataca.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quao-fundo-ela-vai",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Quão fundo ela vai",
            prompt:
              'Escreva `profundidade(consulta)`, que diz quantos níveis de campos a consulta tem. Cada `{` de seleção abre um nível: `{ voos { numero } }` tem 2. Duas coisas não contam:\n- chaves dentro de parênteses, que são argumentos: `voos(filtro: { destino: "REC" })`;\n- chaves e parênteses dentro de um texto entre aspas.\nA consulta é bem formada e não tem aspas escapadas. O que importa é o ponto mais fundo, mesmo que haja ramos rasos ao lado.',
            starter: `static int profundidade(String consulta) {
    int n = 0;
    for (char c : consulta.toCharArray()) if (c == '{') n++;
    return n;
}

public static void main(String[] args) {
    System.out.println(profundidade("{ voos { numero } }"));
    System.out.println(profundidade("{ voos { numero } avisos { texto } }"));
}
`,
            solution: `static int profundidade(String consulta) {
    int nivel = 0, maior = 0, parenteses = 0;
    boolean texto = false;
    for (char c : consulta.toCharArray()) {
        if (c == '"') texto = !texto;
        if (texto) continue;
        if (c == '(') parenteses++;
        if (c == ')') parenteses--;
        if (parenteses > 0) continue;
        if (c == '{') maior = Math.max(maior, ++nivel);
        if (c == '}') nivel--;
    }
    return maior;
}

public static void main(String[] args) {
    System.out.println(profundidade("{ voos { numero } }"));
    System.out.println(profundidade("{ voos { numero } avisos { texto } }"));
}
`,
            tests: [
              {
                name: "um, dois e três níveis",
                expr: 'profundidade("{ versao }") + " " + profundidade("{ voos { numero } }") + " " + profundidade("query Painel { voos { companhia { nome } } }")',
                expect: "1 2 3",
              },
              {
                name: "ramos lado a lado não se somam",
                hint: "Ao fechar uma chave, o nível desce. Guarde o maior que já viu.",
                expr: 'profundidade("{ voos { numero } avisos { texto } portoes { nome } }")',
                expect: "2",
              },
              {
                name: "o ramo fundo pode vir antes do raso",
                expr: 'profundidade("{ voos { companhia { voos { numero } } } avisos { texto } }")',
                expect: "4",
              },
              {
                name: "a consulta em círculo",
                expr: 'profundidade("{ voos { companhia { voos { companhia { voos { companhia { voos { numero } } } } } } } }")',
                expect: "8",
              },
              {
                name: "objeto dentro do argumento não é nível",
                hint: "Conte os parênteses abertos. Enquanto houver um, ignore as chaves.",
                expr: 'profundidade("{ voos(filtro: { destino: { sigla: 1 } }) { numero } }")',
                expect: "2",
              },
              {
                name: "chave e parêntese dentro de texto não valem nada",
                hint: "Um interruptor que vira a cada aspa resolve.",
                expr: 'profundidade("{ voos(busca: \\"(((\\") { numero } avisos(busca: \\"{ ) {\\") { texto } }")',
                expect: "2",
              },
            ],
            hints: [
              "Percorra os caracteres com três anotações: o nível atual, o maior nível e quantos parênteses estão abertos.",
              "Trate as aspas primeiro. Dentro de texto, nada mais é olhado.",
            ],
            explain:
              "A consulta em círculo do teste tem 8 níveis. Com o limite em 5, o Spring respondeu `maximum query depth exceeded 8 > 5`, sem tocar no banco. Meça as consultas das suas telas antes de escolher o número. E proteja cada campo sensível onde ele é resolvido: o mesmo passageiro pode ser alcançado por três caminhos do esquema.",
          },
        },
      ],
    },
    {
      id: "um-contrato-compilado",
      title: "Um contrato compilado",
      covers: ["be-graphql-grpc-e-websockets--grpc-e-protobuf"],
      blocks: [
        {
          k: "texto",
          text: "O sistema das esteiras é seu, o de voos também, e os dois conversam o dia inteiro. É a casa do gRPC. O contrato é um arquivo `.proto`, e dele se gera o código dos dois lados, em linguagens diferentes se preciso. A mensagem viaja em binário, por HTTP/2. Um voo com número, atraso e portão ocupou 15 bytes, contra 53 em JSON.",
        },
        {
          k: "texto",
          text: "O preço do binário aparece na madrugada do incidente: não dá para ler a resposta com `curl`. Você precisa do `.proto` à mão e de uma ferramenta como o `grpcurl`. No Spring Boot, o suporte é oficial, com os starters `spring-boot-starter-grpc-server` e `spring-boot-starter-grpc-client`. Exemplos antigos usam bibliotecas da comunidade, com anotações de mesmo nome e pacote diferente. Confira o `import`.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "voos.proto",
          code: `syntax = "proto3";

service Voos {
  rpc Consulta (PedidoDeVoo) returns (Voo);
  rpc Acompanha (PedidoDeVoo) returns (stream Voo);
}

message PedidoDeVoo { string numero = 1; }

message Voo {
  string numero = 1;
  int32 atraso_minutos = 2;
  string portao = 3;
}`,
          notes: [
            {
              from: 5,
              text: "`stream` na resposta: o servidor manda vários `Voo`, à medida que mudam. Também existe no pedido e nos dois lados ao mesmo tempo.",
            },
          ],
        },
        {
          k: "texto",
          text: "Chamar parece um método comum, e aí mora o perigo: atrás dele há uma rede. Por padrão, o gRPC não põe prazo, e a chamada pode esperar para sempre. Ponha em todas, `stub.withDeadlineAfter(2, TimeUnit.SECONDS)`. O prazo viaja junto com o pedido, e o servidor pode parar de trabalhar numa resposta que ninguém mais espera.",
        },
        {
          k: "texto",
          text: "Os códigos de erro são próprios: `NOT_FOUND`, `PERMISSION_DENIED`, `UNAVAILABLE`. Leia com atenção o `DEADLINE_EXCEEDED`: a documentação avisa que ele pode vir mesmo quando a operação terminou bem e a resposta atrasou. Repetir sem pensar pode fazer duas vezes, então a chamada que altera algo precisa de uma chave de idempotência, como você fez no REST. E o navegador não fala gRPC direto. Ele precisa do gRPC-Web, com um intermediário no caminho.",
        },
      ],
    },
    {
      id: "o-numero-e-o-contrato",
      title: "O número é o contrato",
      covers: ["be-graphql-grpc-e-websockets--evolucao-do-protobuf"],
      blocks: [
        {
          k: "texto",
          text: "O nome do campo não viaja. O que vai no binário é o número: campo 1, este texto; campo 3, aquele. Renomear `portao` não muda um byte. Trocar o número, ou dar o número velho a outro campo, muda o sentido de tudo que já está rodando e do que está gravado em fila ou em disco.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-a-tela-antiga-leu",
            kind: "prever",
            level: "pratica",
            title: "O que a tela antiga leu",
            prompt:
              "Alguém tirou `portao` do contrato e aproveitou o número para a esteira de bagagem. O servidor já usa a versão nova, e a tela do saguão ainda usa a antiga. O programa `protoc` faz os dois papéis: escreve com uma versão e lê com a outra. Escreva as três linhas que a tela antiga recebe, no mesmo formato `campo: valor`.",
            lang: "texto",
            code: `# antigo.proto
message Voo { string numero = 1; int32 atraso_minutos = 2; string portao = 3; }

# novo.proto
message Voo { string numero = 1; int32 atraso_minutos = 2; string esteira = 3; }

$ echo 'numero: "1010" atraso_minutos: 25 esteira: "7"' \\
    | protoc --encode=Voo novo.proto \\
    | protoc --decode=Voo antigo.proto`,
            accept: ['numero: "1010"\natraso_minutos: 25\nportao: "7"'],
            hints: [
              "Nenhum nome foi no binário. O que a tela sabe sobre o campo de número 3?",
              "Não há erro: os dois campos são texto. O valor é o que mudou de sentido.",
            ],
            explain:
              "O saguão mandou os passageiros para o portão 7, que era a esteira das malas. Sem exceção, sem log. Com número novo, a tela antiga recebe um campo 4 que não conhece e o deixa de lado, e `portao` vem vazio, o que se percebe.",
          },
        },
        {
          k: "texto",
          text: "Há outra pegadinha, mais discreta. Um `int32` que ninguém preencheu chega como zero, e quem lê não sabe se o atraso é zero ou se ninguém informou. Declare `optional int32 atraso_minutos = 2;`, e o código gerado ganha um `hasAtrasoMinutos()` para perguntar.",
        },
        {
          k: "texto",
          text: 'A regra cabe em três frases. Só acrescente campo com número inédito. Ao remover, reserve o número e o nome, com `reserved 3;` e `reserved "portao";`. Nunca troque o tipo de um campo que já existe. Com a reserva, quem tentar reaproveitar é barrado na compilação: `Field "esteira" uses reserved number 3`. Para não depender da memória de ninguém, uma ferramenta como o Buf compara o `.proto` com o da branch principal e reprova a mudança que quebra.',
        },
      ],
    },
    {
      id: "a-conexao-que-fica",
      title: "A conexão que fica",
      covers: ["be-graphql-grpc-e-websockets--websocket"],
      blocks: [
        {
          k: "texto",
          text: "WebSocket começa como uma requisição HTTP e pede para mudar de protocolo. Daí em diante os dois lados falam quando quiserem, na mesma conexão. É o que a torre precisa para o chat entre controladores. O custo é que a conexão fica: ela ocupa memória, morre sem avisar e está presa a um servidor específico.",
        },
        {
          k: "texto",
          text: "Quatro obrigações vêm junto. Autentique na abertura, e confira a permissão a cada mensagem, porque quem entrou às oito pode ter perdido o acesso às dez. Verifique a origem: o navegador anexa o cookie também aqui, e CORS não vale para WebSocket. Mande sinais de vida, para descobrir quem caiu. E prepare o cliente para reconectar sozinho, com espera crescente e sorteada.",
        },
        {
          k: "texto",
          text: "Token na URL da conexão é tentador, porque o navegador não deixa pôr cabeçalho, e fica gravado em log. Prefira o cookie de sessão com a origem conferida, ou um bilhete de uso único, pedido por HTTP um segundo antes. Some a isso o que HTTP dava de graça. Não há status por mensagem, nem método, nem cache, nem reenvio: você combina o formato, os erros e a confirmação de recebimento. Limite o tamanho da mensagem e quantas cada pessoa manda por segundo. E planeje o deploy, porque trocar o servidor derruba todas as conexões dele. Subprotocolos como o STOMP, que o Spring atende, resolvem parte disso com destinos e assinaturas prontos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-chat-da-torre",
            kind: "associar",
            level: "pratica",
            title: "O chat da torre",
            prompt:
              "O chat funcionava na máquina de quem o fez. No ar, vieram estes problemas. Ligue cada um ao que faltou.",
            pairs: [
              {
                left: "Com dois servidores, metade das pessoas não recebe a mensagem",
                right: "Um intermediário, como Redis ou RabbitMQ, que repassa a todos",
              },
              {
                left: "Uma página estranha leu a conversa com a sessão de quem a visitou",
                right: "Verificação de `Origin` na abertura",
              },
              {
                left: "Depois de cada deploy, todos voltam no mesmo segundo e derrubam tudo",
                right: "Espera sorteada antes de reconectar",
              },
              {
                left: "O sistema mostra como presente quem perdeu o sinal há uma hora",
                right: "Sinal de vida periódico, com prazo para responder",
              },
            ],
            hints: [
              "Cada conexão mora num servidor só. Quem está conectado no outro fica sabendo como?",
              "Um cabo cortado não manda despedida.",
            ],
            explain:
              'No Spring, a origem já vem fechada: por padrão, só a do próprio site conecta. No teste, uma origem diferente recebeu 403. O perigo é o `setAllowedOrigins("*")` que alguém põe para fazer funcionar no computador e esquece.',
          },
        },
      ],
    },
    {
      id: "uma-resposta-que-nao-termina",
      title: "Uma resposta que não termina",
      covers: ["be-graphql-grpc-e-websockets--sse"],
      blocks: [
        {
          k: "texto",
          text: "O painel do saguão só escuta. Para mão única existem os eventos enviados pelo servidor, SSE. É uma resposta HTTP comum, do tipo `text/event-stream`, que não acaba: o servidor vai escrevendo blocos de texto, separados por uma linha vazia. No navegador, `new EventSource(url)` recebe, e reconecta sozinho quando a conexão cai.",
        },
        {
          k: "terminal",
          title: "Quem caiu depois do evento 2 volta pedindo o resto",
          lines: [
            { cmd: "curl -N localhost:8080/voos/1010/eventos -H 'Last-Event-ID: 2'" },
            { out: "id:3" },
            { out: "event:situacao" },
            { out: "data:portão fechado" },
          ],
        },
        {
          k: "texto",
          text: "O truque está no `id`. O navegador guarda o último que recebeu e o manda em `Last-Event-ID` ao voltar. Se você numera e guarda os últimos eventos, ninguém perde nada. Se não põe `id`, a reconexão funciona e o que aconteceu no meio some calado. Para mandar parar de tentar, responda 204.",
        },
        {
          k: "texto",
          text: "Quando os guardados não bastam, porque a pessoa ficou uma hora fora, não finja: avise o cliente para buscar o estado completo por REST e seguir dali. Essa dupla, uma leitura inteira e depois só as mudanças, serve para quase todo painel. E mande um comentário vazio de tempos em tempos, uma linha que começa com dois pontos, para nenhum intermediário achar que a conexão morreu. Conte também as abas: cada uma com o painel aberto segura uma conexão, e no HTTP/1.1 o navegador limita quantas abre com o mesmo servidor.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-onde-parou",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "De onde parou",
            prompt:
              'Escreva a classe `Canal`. `new Canal(guarda)` lembra só dos últimos `guarda` eventos. `publica(texto)` numera cada um, a partir de 1. `abre(ultimoId)` devolve o texto a escrever na conexão:\n1. Cada evento é `id: N`, quebra de linha, `data: texto`, quebra de linha e uma linha vazia. Se o texto tem várias linhas, cada uma ganha o seu `data: `.\n2. `ultimoId` é `null` na primeira conexão: manda todos os guardados.\n3. Senão, é o número do último recebido: manda só os seguintes. Sem novidade, devolve `""`.\n4. Se algum evento depois do `ultimoId` já foi esquecido, começa com o bloco `event: recarregue`, `data: faltou`, linha vazia, e segue com os guardados. Na primeira conexão, esse aviso não aparece.',
            setup: "import java.util.*;\n",
            starter: `class Canal {
    private final List<String> eventos = new ArrayList<>();

    Canal(int guarda) { }

    void publica(String texto) {
        eventos.add(texto);
    }

    String abre(String ultimoId) {
        StringBuilder sb = new StringBuilder();
        for (String e : eventos) sb.append("data: ").append(e).append("\\n");
        return sb.toString();
    }
}
`,
            solution: `class Canal {
    private record Evento(int id, String texto) { }

    private final Deque<Evento> guardados = new ArrayDeque<>();
    private final int guarda;
    private int ultimo = 0;

    Canal(int guarda) { this.guarda = guarda; }

    void publica(String texto) {
        guardados.addLast(new Evento(++ultimo, texto));
        if (guardados.size() > guarda) guardados.removeFirst();
    }

    String abre(String ultimoId) {
        StringBuilder sb = new StringBuilder();
        int visto = ultimoId == null ? 0 : Integer.parseInt(ultimoId);
        int esquecidos = ultimo - guardados.size();
        if (ultimoId != null && visto < esquecidos) sb.append("event: recarregue\\ndata: faltou\\n\\n");

        for (Evento e : guardados) {
            if (e.id() <= visto) continue;
            sb.append("id: ").append(e.id()).append("\\n");
            for (String linha : e.texto().split("\\n")) sb.append("data: ").append(linha).append("\\n");
            sb.append("\\n");
        }
        return sb.toString();
    }
}
`,
            tests: [
              {
                name: "primeira conexão recebe todos, numerados",
                hint: "O bloco termina com uma linha vazia: são duas quebras no fim.",
                expr: '{ Canal c = new Canal(10); c.publica("embarque"); c.publica("fechado"); return c.abre(null).equals("id: 1\\ndata: embarque\\n\\nid: 2\\ndata: fechado\\n\\n"); }',
                expect: "true",
              },
              {
                name: "quem volta recebe só o que perdeu",
                expr: '{ Canal c = new Canal(10); for (String s : List.of("a", "b", "c")) c.publica(s); return c.abre("1").equals("id: 2\\ndata: b\\n\\nid: 3\\ndata: c\\n\\n"); }',
                expect: "true",
              },
              {
                name: "sem novidade, nada; canal vazio, nada",
                expr: '{ Canal c = new Canal(2); boolean vazio = c.abre(null).isEmpty(); for (String s : List.of("a", "b", "c")) c.publica(s); return vazio + " " + c.abre("3").isEmpty(); }',
                expect: "true true",
              },
              {
                name: "a numeração continua quando os antigos são esquecidos",
                hint: "O número do evento não é a posição dele na lista.",
                expr: '{ Canal c = new Canal(2); for (String s : List.of("a", "b", "c", "d")) c.publica(s); return c.abre("3").equals("id: 4\\ndata: d\\n\\n") + " " + c.abre(null).equals("id: 3\\ndata: c\\n\\nid: 4\\ndata: d\\n\\n"); }',
                expect: "true true",
              },
              {
                name: "quem ficou fora tempo demais é avisado",
                hint: "Quem viu até o 1 precisa do 2, e o 2 já foi esquecido.",
                expr: '{ Canal c = new Canal(2); for (String s : List.of("a", "b", "c", "d")) c.publica(s); return c.abre("1").equals("event: recarregue\\ndata: faltou\\n\\nid: 3\\ndata: c\\n\\nid: 4\\ndata: d\\n\\n"); }',
                expect: "true",
              },
              {
                name: "se o que falta está todo guardado, não há aviso",
                hint: "Quem viu até o 2 precisa do 3, que ainda está aí.",
                expr: '{ Canal c = new Canal(2); for (String s : List.of("a", "b", "c", "d")) c.publica(s); return c.abre("2").startsWith("id: 3"); }',
                expect: "true",
              },
              {
                name: "texto de duas linhas vira dois `data`",
                expr: '{ Canal c = new Canal(5); c.publica("portão B12\\núltima chamada"); return c.abre(null).equals("id: 1\\ndata: portão B12\\ndata: última chamada\\n\\n"); }',
                expect: "true",
              },
            ],
            hints: [
              "Guarde o número junto com o texto, e um contador que nunca volta.",
              "Quantos foram esquecidos? O último número menos quantos estão guardados. Quem viu menos que isso perdeu algum.",
              "O aviso só depende de `ultimoId` não ser `null` e de o visto ser menor que os esquecidos.",
            ],
            explain:
              "No Spring, `SseEmitter` escreve esses blocos, com `SseEmitter.event().id(…).data(…)`. Dois cuidados no ar: um intermediário que junta a resposta antes de repassar estraga o fluxo, e `EventSource` não manda cabeçalho `Authorization`, então a autenticação costuma ser por cookie. Respostas de IA que aparecem palavra por palavra costumam viajar assim.",
          },
        },
      ],
    },
    {
      id: "qual-para-que",
      title: "Qual para quê",
      covers: ["be-graphql-grpc-e-websockets--como-escolher"],
      blocks: [
        {
          k: "texto",
          text: "Comece por REST. Todo mundo sabe chamar, o cache funciona, qualquer ferramenta depura. Para uma API pública, em que você não controla quem está do outro lado, fique nele. Saia por um motivo que você consiga dizer em voz alta:",
        },
        {
          k: "tabela",
          caption: "O sinal de que REST ficou apertado",
          head: ["Estilo", "Use quando", "O que você assume"],
          rows: [
            [
              "GraphQL",
              "Muitas telas pedem recortes diferentes dos mesmos dados",
              "Custo por consulta, cache e monitoramento próprios",
            ],
            [
              "gRPC",
              "Os dois lados são seus e conversam muito",
              "Binário difícil de ler, sem navegador direto",
            ],
            ["SSE", "O servidor precisa avisar", "Conexões abertas, eventos numerados e guardados"],
            [
              "WebSocket",
              "Os dois lados falam o tempo todo",
              "Tudo que HTTP dava pronto, mais o intermediário",
            ],
          ],
        },
        {
          k: "texto",
          text: "Um sistema pode usar três deles, e cada um a mais é outro jeito de monitorar, proteger e ensinar a quem chega. Antes de decidir, escreva o melhor argumento contra a sua escolha. Se ele for fraco, vá em frente. E prefira uma tentativa pequena: troque uma tela, meça por uma semana quantas conexões, quantos erros e quanto tempo de depuração ela custou, e só então decida pelas outras.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-painel-do-saguao",
            kind: "quiz",
            level: "pratica",
            title: "O painel do saguão",
            prompt:
              "Voltando à abertura: quatrocentas telas mostram os próximos voos e precisam saber de uma mudança em até dois segundos. Elas nunca mandam nada. Há um balanceador na frente de três servidores. Qual é a escolha mais simples que resolve?",
            options: [
              {
                text: "WebSocket, porque é o único que atualiza em tempo real",
                correct: false,
                feedback:
                  "Atualizaria. Você pagaria pela mão de volta, que as telas não usam, e escreveria a reconexão à mão.",
              },
              {
                text: "SSE, com `id` nos eventos e os três ligados a um canal comum",
                correct: true,
                feedback:
                  "Mão única, HTTP comum, reconexão pronta no navegador. O canal comum faz a mudança chegar a quem está conectado em qualquer um dos três.",
              },
              {
                text: "gRPC com `stream`, que é binário e gasta menos rede",
                correct: false,
                feedback:
                  "As telas são navegadores, e navegador não fala gRPC direto. Haveria mais um intermediário para economizar poucos bytes.",
              },
              {
                text: "GraphQL, para trazer voo, companhia e portão de uma vez",
                correct: false,
                feedback:
                  "Resolve as três chamadas e não resolve o aviso. E uma rota REST que já devolve a linha pronta faz o mesmo, com menos peças.",
              },
            ],
            hints: [
              "Em quantas direções correm os dados?",
              "A tela é um navegador. O que ele já sabe fazer sem biblioteca?",
            ],
            explain:
              "O melhor argumento contra: são quatrocentas conexões abertas o dia todo, e uma pergunta a cada dois segundos, com `ETag` e resposta 304, também daria conta e seria mais fácil de operar. Se a tela puder esperar dez segundos, perguntar volta a ser a melhor opção. Meça antes de trocar.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-revisao-do-aeroporto",
    kind: "achar-linha",
    level: "desafio",
    title: "A revisão do aeroporto",
    prompt:
      "Esta é a mudança que vai ao ar amanhã, com trechos de cinco arquivos. Na versão que está no ar, o campo 3 de `Voo` se chama `portao`. Marque a linha que causa cada problema:\n- a tela antiga mostra o número da esteira no lugar do portão;\n- uma lista de 50 voos faz 51 consultas ao banco;\n- quando o serviço de clima trava, quem o chama trava junto, para sempre;\n- uma página de outro site conversa com o chat usando o cookie do controlador;\n- a tela que perde a conexão por um minuto nunca fica sabendo do que mudou nesse minuto.\nSe o problema é quantas vezes um método é chamado, marque a anotação dele. Se é o que falta num evento, marque a linha em que ele começa a ser montado.",
    lang: "java",
    code: `// voos.proto
message Voo {
  string numero = 1;
  int32 atraso_minutos = 2;
  string esteira = 3;
  repeated string escalas = 4;
}

// PainelGraphQl.java
@QueryMapping
List<Voo> voos(@Argument int primeiros) {
    return voos.proximos(Math.min(primeiros, 50));
}
@SchemaMapping
Companhia companhia(Voo voo) {
    return companhias.porCodigo(voo.companhia());
}

// ClienteDeClima.java
Previsao previsao(String cidade) {
    var pedido = PedidoDePrevisao.newBuilder().setCidade(cidade).build();
    return stub.consulta(pedido);
}

// ChatConfig.java
public void registerWebSocketHandlers(WebSocketHandlerRegistry registro) {
    registro.addHandler(chat, "/ws/torre")
            .setAllowedOrigins("*");
}

// EventosController.java
void avisa(SseEmitter tela, Mudanca m) throws IOException {
    tela.send(SseEmitter.event()
            .name("situacao")
            .reconnectTime(2000)
            .data(m.texto()));
}`,
    lines: [5, 14, 22, 28, 33],
    hints: [
      "Na segunda queixa, o método recebe um voo só. Que anotação faz o Spring chamá-lo uma vez para cada um?",
      "Na terceira, procure onde a chamada sai para a rede, e veja o que não foi dito a ela.",
      "Na última, a reconexão funciona. O que falta no evento para o navegador contar onde parou?",
    ],
    explain:
      "Consertos, na ordem: `reserved 3` e a esteira no 5; `@BatchMapping` recebendo a lista; `stub.withDeadlineAfter(2, TimeUnit.SECONDS).consulta(pedido)`; a origem escrita por extenso; e `.id(…)` no evento, com os últimos guardados. Nenhum desses aparece no teste do caminho feliz, com um voo, na sua máquina.",
  },
  recap: [
    "GraphQL responde 200 com `errors`. Monitore o corpo, e não só o status.",
    "Associação se busca em lote, e consulta tem limite de profundidade e de custo.",
    "Toda chamada gRPC leva prazo. Prazo estourado não quer dizer que nada foi feito.",
    "No `.proto`, o número é o contrato: só acrescente, e reserve o que saiu.",
    "WebSocket pede origem conferida, sinal de vida, reconexão com sorteio e um intermediário entre servidores.",
    "Para avisar em mão única, SSE com `id`. Na dúvida, REST.",
  ],
};
