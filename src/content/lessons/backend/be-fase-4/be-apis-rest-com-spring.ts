import type { Lesson } from "@/domain/lesson";

const RESPOSTA = `import java.util.*;

/** Miniatura de uma resposta HTTP: código, cabeçalhos e corpo. */
record Resposta(int status, Map<String, String> cabecalhos, String corpo) { }
`;

const ROTAS = `${RESPOSTA}
/** Uma rota da API: método, modelo do caminho e nome do que ela faz. */
record Rota(String metodo, String modelo, String nome) { }
`;

const API =
  'List<Rota> api = List.of(new Rota("GET", "/reservas", "listar"), new Rota("POST", "/reservas", "criar"), new Rota("GET", "/reservas/{id}", "ver"), new Rota("PUT", "/reservas/{id}", "alterar"), new Rota("GET", "/reservas/hoje", "de hoje"), new Rota("POST", "/reservas/{id}/cancelamento", "cancelar"));';

const RESERVA = `${RESPOSTA}
record Reserva(long id, String sala, int pessoas, int versao) { }
`;

const ALTERA = (id: number, etiqueta: string) =>
  `{ Map<Long, Reserva> banco = new HashMap<>(Map.of(7L, new Reserva(7, "Azul", 4, 3))); Resposta r = altera(banco, ${id}L, ${etiqueta}, "Verde", 6); return r.status() + (r.status() == 204 ? " " + r.cabecalhos().get("ETag") : "") + " " + banco.get(7L); }`;

export const lesson: Lesson = {
  topicId: "be-apis-rest-com-spring",
  opening:
    "O aplicativo da empresa parceira travou na segunda de manhã. A rota que ele usa devolve todas as reservas de salas: eram quarenta no lançamento, hoje são noventa mil, cada uma com o telefone de quem reservou. Você propõe mandar cinquenta por vez e tirar o telefone. A parceira responde que qualquer mudança quebra oito mil celulares. O que devia ter sido decidido antes da primeira linha de código?",
  goal: "No fim você reconhece a rota que representa cada pedido, escolhe o status de cada resposta, separa o que o cliente pode mandar, limita toda lista, impede sobrescrita e criação em dobro, decide se uma mudança quebra quem já usa e dimensiona a espera por outra API.",
  chapters: [
    {
      id: "o-contrato-primeiro",
      title: "O contrato primeiro",
      covers: ["be-apis-rest-com-spring--recursos-e-urls"],
      blocks: [
        {
          k: "texto",
          text: "Uma API publicada é uma promessa. O código por trás dela você troca numa tarde, e a promessa só muda se todo mundo que a usa concordar. Por isso comece por uma tabela: método, caminho, o que entra, o que sai e cada erro. Peça a alguém que tente usar só com ela. As perguntas que essa pessoa fizer são os defeitos do contrato, achados de graça.",
        },
        {
          k: "texto",
          text: "Em REST, o caminho dá nome às coisas, e o método diz o que fazer com elas. Coisas são substantivos no plural: `/reservas` é a coleção, `/reservas/812` é uma. Filtro vai no parâmetro, `/reservas?sala=3`, porque a coleção é a mesma. Aninhe um nível, no máximo dois: `/salas/3/reservas` se lê bem, e `/predios/1/andares/2/salas/3/reservas/812` obriga o cliente a saber quatro números para achar uma reserva que já tem o seu.",
        },
        {
          k: "texto",
          text: "O número no caminho também conta coisas. Quem recebe `/reservas/812` hoje e `/reservas/830` amanhã sabe quantas você vendeu em um dia. Se isso incomoda, exponha um identificador sorteado, como um UUID, e guarde o número para dentro. Só não confunda com proteção: endereço difícil de adivinhar não dispensa conferir de quem é a reserva.",
        },
        {
          k: "texto",
          text: "E quando a ação não é criar, ler, trocar ou apagar? Cancelar uma reserva calcula multa, avisa gente e deixa registro. Isso é um acontecimento do negócio, e acontecimento também é substantivo: `POST /reservas/812/cancelamento`. O pedido ganha lugar para o motivo, a resposta ganha lugar para a multa, e o `DELETE` fica para o que some mesmo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-frase-a-rota",
            kind: "associar",
            level: "aquecimento",
            title: "Da frase à rota",
            prompt:
              "Alguém da recepção descreveu o que precisa fazer. Ligue cada frase à requisição que a representa.",
            pairs: [
              { left: "Marcar a sala Azul para amanhã às 9h", right: "`POST /reservas`" },
              {
                left: "Ver só as da semana que vem, na sala 3",
                right: "`GET /reservas?sala=3&de=2027-01-04`",
              },
              { left: "Abrir os detalhes da 812", right: "`GET /reservas/812`" },
              {
                left: "Enviar o formulário completo da 812, com data e sala novas",
                right: "`PUT /reservas/812`",
              },
              {
                left: "Desistir da 812, dizer o motivo e saber a multa",
                right: "`POST /reservas/812/cancelamento`",
              },
              {
                left: "Jogar fora o rascunho 812, que nunca foi enviado",
                right: "`DELETE /reservas/812`",
              },
            ],
            hints: [
              "Separe primeiro as que falam da coleção das que falam da 812.",
              "Duas frases parecem apagar a 812. Em qual delas sobra algo para guardar depois?",
            ],
            explain:
              "Desistência com motivo e multa é um fato que o financeiro vai querer consultar, então vira um recurso criado com `POST`. Um caminho como `/cancelarReserva?id=812` funcionaria, mas cada ação nova pediria outro verbo inventado, e o cliente teria de decorar todos.",
          },
        },
      ],
    },
    {
      id: "o-controller-traduz",
      title: "O controller traduz",
      covers: [
        "be-apis-rest-com-spring--controllers",
        "be-apis-rest-com-spring--status-e-cabecalhos",
      ],
      blocks: [
        {
          k: "texto",
          text: "No Spring MVC, a classe com `@RestController` recebe a requisição já desmontada e devolve um objeto, que vira JSON. O trabalho dela é traduzir: do HTTP para uma chamada de método, e da resposta do método para um status. A regra fica no serviço, que não conhece HTTP e se testa sem servidor.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Criar uma reserva",
          code: `@RestController
@RequestMapping("/reservas")
class ReservaController {
    private final ReservaService servico;

    ReservaController(ReservaService servico) { this.servico = servico; }

    @PostMapping
    ResponseEntity<ReservaDetalhe> cria(@Valid @RequestBody NovaReserva nova) {
        ReservaDetalhe criada = servico.cria(nova);
        return ResponseEntity.created(URI.create("/reservas/" + criada.id())).body(criada);
    }
}`,
          notes: [
            {
              from: 9,
              text: "`@RequestBody` converte o JSON no record. `@Valid` confere as regras dele, assunto da próxima aula.",
            },
            {
              from: 11,
              text: "`created` responde 201 e preenche `Location` com o endereço da reserva nova. Devolver só o objeto daria 200.",
            },
          ],
        },
        {
          k: "texto",
          text: "Pedaços do endereço chegam por `@PathVariable`, e o que vem depois do `?`, por `@RequestParam`. Use `ResponseEntity` quando o status ou os cabeçalhos dependem do que aconteceu. Quando a resposta é sempre 200 com corpo, devolva o objeto direto. O status é a parte que o programa do outro lado lê primeiro:",
        },
        {
          k: "tabela",
          caption: "O que responder em cada situação da reserva",
          head: ["Aconteceu", "Responda"],
          rows: [
            ["Criou", "201, com `Location`"],
            ["Apagou ou alterou, sem nada a mostrar", "204, sem corpo"],
            ["Essa reserva não existe", "404"],
            [
              "O caminho existe, mas não aceita esse método",
              "405, com `Allow` listando os aceitos",
            ],
            [
              "A sala já está ocupada nesse horário",
              "409: o pedido é bom, e o estado atual o impede",
            ],
            [
              "O JSON está certo, e o conteúdo não faz sentido",
              "422, ou 400 se a sua API usa um só",
            ],
          ],
        },
        {
          k: "texto",
          text: "O 404 e o 405 do roteamento o Spring responde sozinho. Você já declarou método e caminho em cada anotação, e ele compara. Um caminho escrito inteiro, `/reservas/hoje`, ganha de um com variável, `/reservas/{id}`, em qualquer ordem no código.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-roteador-pequeno",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Um roteador pequeno",
            prompt:
              "O Spring não roda nesta página, então escreva a parte dele que escolhe a rota. Já existem as miniaturas `record Rota(String metodo, String modelo, String nome)` e `record Resposta(int status, Map<String, String> cabecalhos, String corpo)`. `atende(rotas, metodo, caminho)` devolve:\n- 200 com o nome da rota no corpo, se método e caminho casam;\n- entre as que casam, a rota sem variável vence, em qualquer posição da lista;\n- 405, se o caminho casa com alguma rota, mas nenhuma tem esse método. O cabeçalho `Allow` traz os métodos aceitos, sem repetir, na ordem da lista, separados por vírgula e espaço;\n- 404, se nenhum modelo casa.\nUm modelo casa se tem a mesma quantidade de partes entre barras. `{id}` aceita qualquer texto que não seja vazio, e as outras partes precisam ser iguais.",
            setup: ROTAS,
            starter: `static Resposta atende(List<Rota> rotas, String metodo, String caminho) {
    for (Rota r : rotas) {
        if (r.modelo().equals(caminho)) return new Resposta(200, Map.of(), r.nome());
    }
    return new Resposta(404, Map.of(), "");
}

public static void main(String[] args) {
    List<Rota> rotas = List.of(
            new Rota("GET", "/reservas/{id}", "ver"),
            new Rota("GET", "/reservas/hoje", "de hoje"));
    System.out.println(atende(rotas, "GET", "/reservas/812"));
    System.out.println(atende(rotas, "GET", "/reservas/hoje"));
    System.out.println(atende(rotas, "DELETE", "/reservas/812"));
}
`,
            solution: `static boolean casa(String modelo, String caminho) {
    String[] m = modelo.split("/", -1);
    String[] c = caminho.split("/", -1);
    if (m.length != c.length) return false;
    for (int i = 0; i < m.length; i++) {
        boolean variavel = m[i].startsWith("{");
        if (variavel ? c[i].isEmpty() : !m[i].equals(c[i])) return false;
    }
    return true;
}

static Resposta atende(List<Rota> rotas, String metodo, String caminho) {
    Set<String> aceitos = new LinkedHashSet<>();
    Rota escolhida = null;
    for (Rota r : rotas) {
        if (!casa(r.modelo(), caminho)) continue;
        aceitos.add(r.metodo());
        if (!r.metodo().equals(metodo)) continue;
        if (escolhida == null || !r.modelo().contains("{")) escolhida = r;
    }
    if (escolhida != null) return new Resposta(200, Map.of(), escolhida.nome());
    if (aceitos.isEmpty()) return new Resposta(404, Map.of(), "");
    return new Resposta(405, Map.of("Allow", String.join(", ", aceitos)), "");
}

public static void main(String[] args) {
    List<Rota> rotas = List.of(
            new Rota("GET", "/reservas/{id}", "ver"),
            new Rota("GET", "/reservas/hoje", "de hoje"));
    System.out.println(atende(rotas, "GET", "/reservas/812"));
    System.out.println(atende(rotas, "GET", "/reservas/hoje"));
    System.out.println(atende(rotas, "DELETE", "/reservas/812"));
}
`,
            tests: [
              {
                name: "mesmo caminho, métodos diferentes",
                expr: `{ ${API} return atende(api, "GET", "/reservas").corpo() + ", " + atende(api, "POST", "/reservas").corpo(); }`,
                expect: "listar, criar",
              },
              {
                name: "a variável aceita qualquer texto naquela posição",
                expr: `{ ${API} return atende(api, "PUT", "/reservas/812").corpo() + ", " + atende(api, "GET", "/reservas/a-b").corpo() + ", " + atende(api, "POST", "/reservas/9/cancelamento").corpo(); }`,
                expect: "alterar, ver, cancelar",
              },
              {
                name: "o caminho escrito inteiro vence, antes ou depois na lista",
                hint: "Não pare na primeira que casa: ainda pode vir uma sem variável.",
                expr: `{ ${API} String depois = atende(api, "GET", "/reservas/hoje").corpo(); String antes = atende(api.reversed(), "GET", "/reservas/hoje").corpo(); return depois + ", " + antes; }`,
                expect: "de hoje, de hoje",
              },
              {
                name: "o método também decide: `PUT /reservas/hoje` cai na rota com variável",
                hint: "A rota inteira só tem `GET`. Compare o método antes de escolher.",
                expr: `{ ${API} Resposta r = atende(api, "PUT", "/reservas/hoje"); return r.status() + " " + r.corpo(); }`,
                expect: "200 alterar",
              },
              {
                name: "método que o caminho não aceita: 405 com os aceitos, sem repetir e na ordem da lista",
                hint: "`GET` aparece em duas rotas que casam com esse caminho. E, se a lista muda de ordem, `Allow` muda junto.",
                expr: `{ ${API} Resposta r = atende(api, "DELETE", "/reservas/hoje"); return r.status() + " " + r.cabecalhos().get("Allow") + " | " + atende(api.reversed(), "DELETE", "/reservas/812").cabecalhos().get("Allow"); }`,
                expect: "405 GET, PUT | PUT, GET",
              },
              {
                name: "caminho que não existe: 404, sem `Allow`",
                expr: `{ ${API} Resposta r = atende(api, "GET", "/salas"); return r.status() + " " + r.cabecalhos().get("Allow"); }`,
                expect: "404 null",
              },
              {
                name: "partes a mais ou a menos não casam",
                hint: "Compare a quantidade de partes antes do conteúdo. `startsWith` aprova caminhos demais.",
                expr: `{ ${API} return atende(api, "GET", "/reservas/812/cancelamento/9").status() + " " + atende(api, "GET", "/").status() + " " + atende(api, "GET", "/reservas/").status(); }`,
                expect: "404 404 404",
              },
            ],
            hints: [
              'Separe a pergunta `este modelo casa com este caminho?` num método próprio, com `split("/", -1)` nos dois. O `-1` guarda a parte vazia do fim.',
              "Num laço só, anote os métodos de todas as rotas que casam e guarde a melhor entre as que têm o método pedido.",
              "Depois do laço: há escolhida, é 200. Não há, mas há métodos anotados, é 405. Nada anotado, é 404.",
            ],
            explain:
              "Conferido com o Spring Boot 4.2: `PATCH` numa rota que só tem leitura, troca e exclusão volta 405 com `Allow`, e a rota inteira ganha da que tem variável. Quem integra com você agradece a diferença. 404 manda conferir o endereço, e 405 manda conferir o método.",
          },
        },
      ],
    },
    {
      id: "o-que-entra-e-o-que-sai",
      title: "O que entra e o que sai",
      covers: ["be-apis-rest-com-spring--dtos"],
      blocks: [
        {
          k: "texto",
          text: "Receber e devolver a entidade do banco economiza uma classe e custa caro. Na saída, qualquer coluna nova vaza no JSON sem ninguém decidir. Foi assim que o telefone chegou à parceira. Na entrada é pior: o cliente manda o campo que quiser, e o conversor preenche.",
        },
        {
          k: "terminal",
          title: "Uma classe com `sala`, `pessoas` e `status`, que nasce `PENDENTE`",
          lines: [
            {
              cmd: `curl localhost:8080/reservas -H 'Content-Type: application/json' -d '{"sala":"Azul","pessoas":2,"status":"CONFIRMADA","inventado":1}'`,
            },
            { out: '{"pessoas":2,"sala":"Azul","status":"CONFIRMADA"}' },
          ],
        },
        {
          k: "texto",
          text: "O cliente confirmou a própria reserva, porque o método recebia a classe da entidade. Isso se chama atribuição em massa. Repare que o campo `inventado` foi ignorado calado: no padrão, o Spring Boot não reclama do que não conhece. A defesa é um record por operação, só com o que aquela pessoa pode escolher. O que não está no record não tem onde entrar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "campos-que-sobram",
            kind: "achar-linha",
            level: "pratica",
            title: "Campos que sobram",
            prompt:
              "O aplicativo do cliente usa estes dois records. A recepção é quem confirma e dá desconto, e a resposta aparece na tela do cliente. Marque as três linhas que precisam sair.",
            lang: "java",
            code: `record NovaReserva(
        @NotBlank String sala,
        @Future LocalDateTime inicio,
        @Positive int pessoas,
        boolean confirmada,
        int descontoPercentual,
        String observacao) { }

record ReservaDetalhe(
        long id,
        String sala,
        LocalDateTime inicio,
        String status,
        int descontoPercentual,
        String anotacaoDaRecepcao,
        String observacao) { }`,
            lines: [5, 6, 15],
            hints: [
              "No primeiro record, pergunte de cada campo: quem decide isto?",
              "No segundo, pergunte: eu mostraria isto a quem reservou? O desconto recebido pode aparecer.",
            ],
            explain:
              "O mesmo campo pode ser errado na entrada e certo na saída, como o desconto. Por isso são dois records, e não um reaproveitado. Se a recepção também criar reservas pela API, ela ganha uma rota e um record próprios, com permissão própria.",
          },
        },
        {
          k: "texto",
          text: "Converter é trabalho de um método comum, `ReservaDetalhe.de(reserva)`, chamado no serviço enquanto a transação está aberta. Aí você lê só o que a tela precisa e ninguém tropeça em associação preguiçosa na hora de montar o JSON. Quando são dezenas de records quase iguais, o MapStruct gera esses métodos na compilação.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O campo que faltou no `PUT`",
          text: "`PUT` troca o recurso inteiro. Se o cliente manda só as pessoas, `sala` chega ao record como `null`, e você grava `null` por cima do nome que estava lá. Cobre todos os campos com a validação. Para mudar um pedaço, crie uma operação com nome, como `PUT /reservas/812/sala`. Com `PATCH`, combine no contrato a diferença entre campo ausente, que fica como está, e campo `null`, que apaga.",
        },
      ],
    },
    {
      id: "nenhuma-lista-sem-fim",
      title: "Nenhuma lista sem fim",
      covers: ["be-apis-rest-com-spring--paginacao-e-filtros"],
      blocks: [
        {
          k: "texto",
          text: "Toda rota que devolve lista nasce paginada, mesmo com quarenta linhas, porque limitar depois quebra quem já lê tudo. O cliente sugere o tamanho, e o servidor manda no máximo. Pediu 9.000? Recuse com 400 ou corte no teto, e escreva na documentação qual dos dois você faz.",
        },
        {
          k: "texto",
          text: "Página por número é simples e serve a telas pequenas. Quando os dados mudam enquanto se lê, prefira o cursor. A resposta traz a posição do último item, e o cliente a devolve no pedido seguinte: `/reservas?depois=812`. É a paginação por chave que você fez no PostgreSQL, agora no contrato. A ordenação segue a mesma prudência: aceite nomes de uma lista sua e recuse o resto.",
        },
        {
          k: "texto",
          text: 'Devolva um objeto com a lista dentro, `{"itens": […], "proximo": 812}`, e não a lista pura. Uma lista na raiz do JSON não tem onde ganhar um campo depois. Pense duas vezes antes de incluir o total de itens: contar noventa mil linhas a cada página pode custar mais que buscar as cinquenta. Se a tela só tem um botão de carregar mais, basta saber se existe próxima.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-listagem-limitada",
            kind: "lacunas",
            level: "pratica",
            title: "A listagem limitada",
            prompt:
              "Complete as duas rotas de leitura:\n- a lista traz 20 itens se ninguém disser nada, aceita de 1 a 50 e recusa o resto com 400;\n- o cursor `depois` é opcional;\n- a segunda rota mostra uma reserva, com o número no caminho.",
            lang: "java",
            template: `@{{1}}
PaginaDeReservas lista(
        @RequestParam({{2}} = "20") @Min(1) @{{3}}(50) int tamanho,
        @RequestParam({{4}} = false) Long depois) {
    return servico.lista(tamanho, depois);
}

@GetMapping("/{{5}}")
ReservaDetalhe uma(@{{6}} long id) {
    return servico.detalhe(id);
}`,
            blanks: [
              { accept: ["GetMapping", "GetMapping()"] },
              { accept: ["defaultValue"] },
              { accept: ["Max"] },
              { accept: ["required"] },
              { accept: ["{id}"] },
              { accept: ["PathVariable", 'PathVariable("id")', "PathVariable()"] },
            ],
            hints: [
              "As lacunas 2 e 4 são atributos de `@RequestParam`: um dá o valor de reserva, o outro diz se o parâmetro é obrigatório.",
              "No caminho, a parte variável vai entre chaves, com o mesmo nome do parâmetro do método.",
              "Na ordem: `GetMapping`, `defaultValue`, `Max`, `required`, `{id}`, `PathVariable`.",
            ],
            explain:
              "Testado no Spring Boot 4.2: sem parâmetro chega 20, com 50 passa e com 51 volta 400. O cursor é `Long`, com maiúscula, porque a ausência vira `null`. Com `long`, o Spring responderia com erro a quem não mandasse nada.",
          },
        },
      ],
    },
    {
      id: "repetir-e-disputar",
      title: "Repetir e disputar",
      covers: ["be-apis-rest-com-spring--concorrencia-e-idempotencia"],
      blocks: [
        {
          k: "texto",
          text: "Duas recepcionistas abrem a reserva 7. Uma troca a sala, a outra muda o número de pessoas, as duas salvam o formulário inteiro. A segunda apaga a alteração da primeira, e ninguém recebe erro. Você já conhece a cura no banco, a coluna de versão. No HTTP ela tem nome: o servidor manda a versão no cabeçalho `ETag`, e o cliente a devolve em `If-Match`. Quer dizer: só altere se ainda for esta.",
        },
        {
          k: "diagrama",
          caption: "A segunda gravação é recusada, em vez de apagar a primeira",
          diagram: {
            type: "sequencia",
            actors: ["Ana", "API", "Bia"],
            messages: [
              { from: 1, to: 0, label: '200, ETag: "3"', dashed: true },
              { from: 1, to: 2, label: '200, ETag: "3"', dashed: true },
              { from: 0, to: 1, label: 'PUT, If-Match: "3"' },
              { from: 1, to: 0, label: '204, ETag: "4"', dashed: true },
              { from: 2, to: 1, label: 'PUT, If-Match: "3"' },
              { from: 1, to: 2, label: "412: leia de novo", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: 'As aspas fazem parte da etiqueta: o valor é `"3"`, com elas. Se a versão não confere, a resposta é 412. Se o cliente nem mandou `If-Match`, a sua API pode exigir com 428, que significa condição obrigatória. Sem essa exigência, quem esquece o cabeçalho volta a apagar o trabalho alheio.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "so-altere-se-for-esta",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Só altere se ainda for esta",
            prompt:
              'Já existem `record Reserva(long id, String sala, int pessoas, int versao)` e a miniatura `record Resposta(int status, Map<String, String> cabecalhos, String corpo)`. Corrija `altera(banco, id, ifMatch, sala, pessoas)`, conferindo nesta ordem:\n1. A reserva não existe: 404.\n2. `ifMatch` é `null`: 428.\n3. `ifMatch` é diferente da etiqueta atual: 412. A etiqueta é a versão entre aspas, como `"3"`.\n4. Tudo certo: grava a sala e as pessoas com a versão mais um e responde 204, sem corpo, com a etiqueta nova em `ETag`.\nQuando recusa, nada muda no banco.',
            setup: RESERVA,
            starter: `static Resposta altera(Map<Long, Reserva> banco, long id, String ifMatch, String sala, int pessoas) {
    Reserva atual = banco.get(id);
    banco.put(id, new Reserva(id, sala, pessoas, atual.versao()));
    return new Resposta(204, Map.of(), "");
}

public static void main(String[] args) {
    Map<Long, Reserva> banco = new HashMap<>(Map.of(7L, new Reserva(7, "Azul", 4, 3)));
    System.out.println(altera(banco, 7, "\\"3\\"", "Verde", 4));
    System.out.println(altera(banco, 7, "\\"3\\"", "Azul", 9));
    System.out.println(banco);
}
`,
            solution: `static String etiqueta(int versao) {
    return "\\"" + versao + "\\"";
}

static Resposta altera(Map<Long, Reserva> banco, long id, String ifMatch, String sala, int pessoas) {
    Reserva atual = banco.get(id);
    if (atual == null) return new Resposta(404, Map.of(), "");
    if (ifMatch == null) return new Resposta(428, Map.of(), "");
    if (!ifMatch.equals(etiqueta(atual.versao()))) return new Resposta(412, Map.of(), "");

    Reserva nova = new Reserva(id, sala, pessoas, atual.versao() + 1);
    banco.put(id, nova);
    return new Resposta(204, Map.of("ETag", etiqueta(nova.versao())), "");
}

public static void main(String[] args) {
    Map<Long, Reserva> banco = new HashMap<>(Map.of(7L, new Reserva(7, "Azul", 4, 3)));
    System.out.println(altera(banco, 7, "\\"3\\"", "Verde", 4));
    System.out.println(altera(banco, 7, "\\"3\\"", "Azul", 9));
    System.out.println(banco);
}
`,
            tests: [
              {
                name: "versão certa: grava, soma um e devolve a etiqueta nova",
                expr: ALTERA(7, '"\\"3\\""'),
                expect: '204 "4" Reserva[id=7, sala=Verde, pessoas=6, versao=4]',
              },
              {
                name: "versão velha: 412, e nada muda",
                expr: ALTERA(7, '"\\"2\\""'),
                expect: "412 Reserva[id=7, sala=Azul, pessoas=4, versao=3]",
              },
              {
                name: "sem as aspas não é a mesma etiqueta",
                hint: 'O cabeçalho traz `"3"`, com as aspas dentro do texto.',
                expr: ALTERA(7, '"3"'),
                expect: "412 Reserva[id=7, sala=Azul, pessoas=4, versao=3]",
              },
              {
                name: "sem `If-Match`: 428, e nada muda",
                expr: ALTERA(7, "null"),
                expect: "428 Reserva[id=7, sala=Azul, pessoas=4, versao=3]",
              },
              {
                name: "reserva que não existe: 404, com ou sem o cabeçalho",
                hint: "A primeira conferência é a existência. Nada pode ser criado aqui.",
                expr: '{ Map<Long, Reserva> banco = new HashMap<>(); return altera(banco, 9, null, "Verde", 6).status() + " " + altera(banco, 9, "\\"0\\"", "Verde", 6).status() + " " + banco; }',
                expect: "404 404 {}",
              },
              {
                name: "204 sai sem corpo",
                expr: '{ Map<Long, Reserva> banco = new HashMap<>(Map.of(7L, new Reserva(7, "Azul", 4, 3))); String corpo = altera(banco, 7, "\\"3\\"", "Verde", 4).corpo(); return corpo == null || corpo.isEmpty(); }',
                expect: "true",
              },
              {
                name: "duas pessoas com a mesma etiqueta: só a primeira grava",
                expr: '{ Map<Long, Reserva> banco = new HashMap<>(Map.of(7L, new Reserva(7, "Azul", 4, 9))); int ana = altera(banco, 7, "\\"9\\"", "Verde", 4).status(); int bia = altera(banco, 7, "\\"9\\"", "Azul", 8).status(); return ana + " " + bia + " " + banco.get(7L); }',
                expect: "204 412 Reserva[id=7, sala=Verde, pessoas=4, versao=10]",
              },
              {
                name: "quem usa a etiqueta recebida consegue gravar de novo",
                expr: '{ Map<Long, Reserva> banco = new HashMap<>(Map.of(7L, new Reserva(7, "Azul", 4, 3))); String nova = altera(banco, 7, "\\"3\\"", "Verde", 4).cabecalhos().get("ETag"); return altera(banco, 7, nova, "Verde", 5).status() + " " + banco.get(7L).pessoas(); }',
                expect: "204 5",
              },
            ],
            hints: [
              "Uma recusa por linha, com `return`, na ordem do enunciado. A gravação vem por último.",
              'Em Java, o texto com aspas dentro é `"\\"" + versao + "\\""`.',
            ],
            explain:
              "Numa aplicação de verdade, a comparação e a gravação precisam ser uma coisa só, senão duas requisições passam juntas pela conferência. É o serviço do `@Version` do JPA, que põe a versão no `WHERE`. O controller compara a etiqueta, e o banco garante o resto.",
          },
        },
        {
          k: "texto",
          text: "O outro acidente é a criação em dobro. A resposta do `POST` se perdeu, e o aplicativo tentou de novo. Em redes você viu o lado de quem chama: uma `Idempotency-Key` por operação. Falta o seu lado, que é guardar a primeira resposta de cada chave e repeti-la. O cabeçalho ainda é um rascunho na IETF em dezembro de 2026, já usado por muita API. O rascunho recomenda 400 se faltar a chave exigida, 422 se ela voltar com outro conteúdo e 409 se a primeira ainda estiver em andamento.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-chave-uma-reserva",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "Uma chave, uma reserva",
            prompt:
              "Complete a classe `Criador`. `cria(chave, sala, pessoas)` devolve uma `Resposta` (`status`, `cabecalhos`, `corpo`), e `total()` diz quantas reservas existem:\n1. Chave `null` ou em branco: 400, e nada é criado.\n2. Chave nova: cria a reserva, com números a partir de 1, e responde 201 com `Location`, como `/reservas/1`.\n3. Chave repetida com a mesma sala e as mesmas pessoas: devolve a primeira resposta, sem criar outra.\n4. Chave repetida com outros dados: 422, e nada é criado.\nChaves diferentes com dados iguais são duas reservas.",
            setup: RESPOSTA,
            starter: `class Criador {
    private int total = 0;

    Resposta cria(String chave, String sala, int pessoas) {
        total++;
        return new Resposta(201, Map.of("Location", "/reservas/" + total), "");
    }

    int total() {
        return total;
    }
}
`,
            solution: `class Criador {
    private record Guardada(String sala, int pessoas, Resposta resposta) { }

    private final Map<String, Guardada> porChave = new HashMap<>();
    private int total = 0;

    Resposta cria(String chave, String sala, int pessoas) {
        if (chave == null || chave.isBlank()) return new Resposta(400, Map.of(), "");

        Guardada antes = porChave.get(chave);
        if (antes != null) {
            boolean igual = antes.sala().equals(sala) && antes.pessoas() == pessoas;
            return igual ? antes.resposta() : new Resposta(422, Map.of(), "");
        }
        total++;
        Resposta nova = new Resposta(201, Map.of("Location", "/reservas/" + total), "");
        porChave.put(chave, new Guardada(sala, pessoas, nova));
        return nova;
    }

    int total() {
        return total;
    }
}
`,
            tests: [
              {
                name: "duas chaves, dois números",
                expr: '{ Criador c = new Criador(); return c.cria("k1", "Azul", 4).cabecalhos().get("Location") + " " + c.cria("k2", "Verde", 2).cabecalhos().get("Location") + " " + c.total(); }',
                expect: "/reservas/1 /reservas/2 2",
              },
              {
                name: "a mesma chave repete a primeira resposta, até depois de outras criações",
                hint: "Guarde a resposta junto com a chave. Recalcular com o contador de agora dá outro número.",
                expr: '{ Criador c = new Criador(); c.cria("k1", "Azul", 4); c.cria("k2", "Verde", 2); Resposta r = c.cria("k1", "Azul", 4); return r.status() + " " + r.cabecalhos().get("Location") + " " + c.total(); }',
                expect: "201 /reservas/1 2",
              },
              {
                name: "a mesma chave com outra sala ou outras pessoas é 422",
                hint: "Compare os dois campos com os da primeira vez.",
                expr: '{ Criador c = new Criador(); c.cria("k1", "Azul", 4); c.cria("k2", "Sala 1", 12); return c.cria("k1", "Verde", 4).status() + " " + c.cria("k1", "Azul", 5).status() + " " + c.cria("k2", "Sala 11", 2).status() + " " + c.total(); }',
                expect: "422 422 422 2",
              },
              {
                name: "depois de um 422, a chave ainda vale para o pedido original",
                expr: '{ Criador c = new Criador(); c.cria("k1", "Azul", 4); c.cria("k1", "Verde", 4); Resposta r = c.cria("k1", new String("Azul"), 4); return r.status() + " " + r.cabecalhos().get("Location") + " " + c.total(); }',
                expect: "201 /reservas/1 1",
              },
              {
                name: "dados iguais com chaves diferentes são duas reservas",
                expr: '{ Criador c = new Criador(); c.cria("k1", "Azul", 4); c.cria("k2", "Azul", 4); return c.total(); }',
                expect: "2",
              },
              {
                name: "sem chave, 400 e nada criado",
                expr: '{ Criador c = new Criador(); return c.cria(null, "Azul", 4).status() + " " + c.cria("  ", "Azul", 4).status() + " " + c.total(); }',
                expect: "400 400 0",
              },
            ],
            hints: [
              "Você precisa lembrar três coisas por chave: a sala, as pessoas e a resposta que saiu.",
              "Um `Map` da chave para um pequeno `record` resolve. Olhe nele antes de criar.",
            ],
            explain:
              "Este mapa some quando o programa reinicia e não é visto pela segunda instância. Em produção, a chave vai para uma tabela com restrição única, gravada na mesma transação da reserva, e expira depois de um prazo que o contrato informa. Você constrói essa versão na Fase 5.",
          },
        },
      ],
    },
    {
      id: "mudar-sem-quebrar",
      title: "Mudar sem quebrar",
      covers: ["be-apis-rest-com-spring--versionamento"],
      blocks: [
        {
          k: "texto",
          text: "A pergunta não é se a mudança é pequena, e sim se um cliente escrito ontem continua funcionando hoje, sem ser tocado. Acrescentar costuma passar. Tirar, renomear, apertar uma regra ou mudar o sentido de um campo quebra. Escreva no contrato, desde o primeiro dia, que o cliente deve ignorar campo que não conhece. Isso compra anos de evolução.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quebra-ou-nao-quebra",
            kind: "quiz",
            level: "pratica",
            title: "Quebra ou não quebra?",
            prompt:
              "O contrato diz que o cliente deve ignorar campos que não conhece na resposta. Quais mudanças podem entrar sem versão nova? Marque todas.",
            options: [
              {
                text: "Aceitar um campo opcional `observacao` ao criar",
                correct: true,
                feedback: "Quem não manda continua sendo atendido como antes.",
              },
              {
                text: "Incluir o campo `andar` na resposta",
                correct: true,
                feedback:
                  "Pelo contrato, o cliente antigo ignora. Sem essa cláusula, um cliente rígido poderia falhar ao ler.",
              },
              {
                text: "Trocar o nome `sala` por `nomeDaSala`, com o mesmo valor",
                correct: false,
                feedback:
                  "Para o programa do outro lado, `sala` sumiu. Dá para mandar os dois nomes por um tempo e retirar o antigo com prazo.",
              },
              {
                text: "Exigir `telefone` ao criar, porque a recepção pediu",
                correct: false,
                feedback:
                  "Todo cliente publicado passa a receber erro. Aceite como opcional e cobre a presença só na versão nova.",
              },
              {
                text: "Baixar o máximo por página de 100 para 50",
                correct: false,
                feedback:
                  "Quem pede 100 recebe 400 ou, pior, recebe 50 e acha que a lista acabou. Apertar um limite é mudança de contrato.",
              },
            ],
            hints: [
              "Para cada item, imagine o aplicativo publicado no ano passado fazendo o mesmo pedido de sempre.",
              "Duas mudanças só acrescentam. As outras tiram, exigem ou apertam.",
            ],
            explain:
              "O caso da abertura é o último item em tamanho maior: a lista que era completa passaria a vir cortada. A saída honesta é uma versão nova já paginada, a antiga com data para sair, e contato com a parceira antes do prazo.",
          },
        },
        {
          k: "texto",
          text: 'Quando quebrar é inevitável, publique as duas versões lado a lado, no caminho (`/v2/reservas`) ou num cabeçalho. Desde o Spring Framework 7, o método declara a versão, `@GetMapping(version = "2")`, e uma propriedade diz onde ela viaja, como `spring.mvc.apiversion.use.header=X-Version`. Atenção ao ligar: por padrão, a versão passa a ser obrigatória, e o pedido sem ela volta 400. O Spring também sabe mandar os cabeçalhos `Deprecation` e `Sunset`, que avisam o cliente do fim. Meça quem ainda usa a antiga antes de desligá-la.',
        },
      ],
    },
    {
      id: "quando-voce-e-o-cliente",
      title: "Quando você é o cliente",
      covers: [
        "be-apis-rest-com-spring--chamar-outras-apis",
        "be-apis-rest-com-spring--timeouts-e-threads",
      ],
      blocks: [
        {
          k: "texto",
          text: "A API de reservas consulta uma de feriados. Em código imperativo, use `RestClient`. O `WebClient` é para aplicação reativa, e o `RestTemplate` está descontinuado desde o Spring Framework 7. Para uma API com muitas rotas, declare uma interface com `@HttpExchange`, e o Spring escreve a chamada.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Feriados, com o que fazer quando eles não respondem",
          code: `@Component
class Feriados {
    private static final Logger log = LoggerFactory.getLogger(Feriados.class);
    private final RestClient http;

    Feriados(RestClient.Builder builder) {
        http = builder.baseUrl("https://feriados.example").build();
    }

    boolean feriado(LocalDate dia) {
        try {
            return http.get().uri("/dias/{dia}", dia)
                    .retrieve().requiredBody(Dia.class).feriado();
        } catch (RestClientException e) {
            log.warn("feriados indisponível, seguindo sem conferir", e);
            return false;
        }
    }
}`,
          notes: [
            {
              from: 6,
              text: "O `builder` injetado já traz os limites de `spring.http.clients.connect-timeout` e `spring.http.clients.read-timeout`. `RestClient.create(…)` não passa por essas propriedades.",
            },
            {
              from: 14,
              to: 16,
              text: "Pega o tempo esgotado e também as respostas 4xx e 5xx, que viram exceção. Seguir sem conferir é decisão do negócio: num pagamento, seria um erro.",
            },
          ],
        },
        {
          k: "texto",
          text: "Sem limite de leitura, a sua thread espera enquanto a outra API quiser. O Tomcat do Spring Boot tem 200 threads no padrão. Se todas estiverem esperando, a sua API inteira para, inclusive as rotas que não consultam feriado. E cuidado com a nova tentativa: ela multiplica a espera. Só repita o que é idempotente, poucas vezes, e quando a falha pode passar sozinha, como tempo esgotado ou 503. Um 400 vai continuar 400. Para provar tudo isso sem depender do parceiro, o WireMock sobe uma API falsa que demora, falha ou devolve lixo quando você manda.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantos-ficam-esperando",
            kind: "numero",
            level: "pratica",
            title: "Quantos ficam esperando",
            prompt:
              "A API de feriados parou de responder. Cada consulta faz 3 tentativas, e cada uma espera 2 segundos até desistir. Entre elas há uma pausa: 0,5 segundo depois da primeira e 1 segundo depois da segunda. Chegam 40 pedidos por segundo, e todos fazem essa consulta. Em regime constante, quantos pedidos ficam presos ao mesmo tempo?",
            answer: 300,
            tolerance: 0,
            unit: "pedidos",
            hints: [
              "Primeiro, quanto tempo um pedido fica preso, somando as tentativas e as pausas?",
              "Presos ao mesmo tempo é a chegada por segundo vezes o tempo de cada um: 40 × 7,5.",
            ],
            explain:
              "São 7,5 segundos por pedido e 300 presos, mais que as 200 threads. A API cai por causa de um feriado. Com uma tentativa de 1 segundo seriam 40. Com `spring.threads.virtual.enabled=true`, no Java 21 ou mais novo, o teto de 200 some, mas os 300 pedidos continuam existindo, com a memória e as conexões que seguram. Virtual thread barateia a espera e não substitui o limite.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "revise-o-controller",
    kind: "achar-linha",
    level: "desafio",
    title: "Revise o controller",
    prompt:
      "Este controller está no ar há um ano, e chegaram quatro queixas. Marque a linha responsável por cada uma. Quando o problema é o que o método recebe ou devolve, marque a linha da assinatura dele.\n- Quando a API de feriados ficou lenta, a nossa parou inteira.\n- A tela de listagem piora a cada mês.\n- O navegador, ao pré-carregar os links da página, cancelou reservas.\n- Duas pessoas editam a mesma reserva, e uma perde a alteração sem aviso.",
    lang: "java",
    code: `@RestController
@RequestMapping("/reservas")
class ReservaController {
    private final ReservaService servico;
    private final RestClient feriados = RestClient.create("https://feriados.example");

    ReservaController(ReservaService servico) { this.servico = servico; }

    @GetMapping
    List<ReservaResumo> lista(@RequestParam(required = false) Long sala) {
        return servico.resumos(sala);
    }

    @PostMapping
    ResponseEntity<ReservaDetalhe> cria(@Valid @RequestBody NovaReserva nova) {
        ReservaDetalhe criada = servico.cria(nova, ehFeriado(nova.dia()));
        return ResponseEntity.created(URI.create("/reservas/" + criada.id())).body(criada);
    }

    @PutMapping("/{id}")
    ReservaDetalhe altera(@PathVariable long id, @Valid @RequestBody AlteraReserva dados) {
        return servico.altera(id, dados);
    }

    @GetMapping("/{id}/cancelar")
    ReservaDetalhe cancela(@PathVariable long id) {
        return servico.cancela(id);
    }

    private boolean ehFeriado(LocalDate dia) {
        return feriados.get().uri("/dias/{dia}", dia).retrieve().requiredBody(Dia.class).feriado();
    }
}`,
    lines: [5, 10, 21, 25],
    hints: [
      "Uma queixa fala de espera sem limite. De onde veio esse `RestClient`, e quem pôs um limite nele?",
      "Navegador e robô seguem links à vontade porque um método promete não mudar nada. Que método é esse?",
      "A alteração perdida: o que falta entre os parâmetros de `altera` para o servidor saber que versão a pessoa leu?",
    ],
    explain:
      "Consertos: injetar `RestClient.Builder` com os limites na configuração, paginar com teto, trocar o cancelamento para `POST /reservas/{id}/cancelamento` e exigir `If-Match`. Repare que três dos quatro mudam o contrato. Custariam minutos antes da publicação e agora pedem versão nova, prazo e conversa com quem integra.",
  },
  recap: [
    "Escreva a tabela do contrato antes do código: método, caminho, entrada, saída e cada erro.",
    "O controller traduz HTTP. Criou é 201 com `Location`, sem corpo é 204, estado que impede é 409.",
    "Um record por operação. O que o cliente não pode decidir não tem campo na entrada.",
    "Toda lista nasce paginada, com teto do servidor.",
    "`ETag` com `If-Match` evita sobrescrita. `Idempotency-Key` evita criação em dobro.",
    "Todo cliente HTTP tem limite de conexão e de leitura, e um plano para quando o outro lado falha.",
  ],
};
