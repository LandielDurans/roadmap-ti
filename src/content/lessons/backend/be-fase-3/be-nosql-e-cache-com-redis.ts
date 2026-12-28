import type { Lesson } from "@/domain/lesson";

const CACHE_SIMPLES = `import java.util.*;

/** Redis de mentira: um relógio que só anda com passa(), e uma lista com tudo o que aconteceu. */
class Cache {
    private final Map<String, String> valores = new HashMap<>();
    private final Map<String, Integer> vence = new HashMap<>();
    private final List<String> passos;
    private int agora = 0;

    Cache(List<String> passos) { this.passos = passos; }

    /** O valor, ou null se a chave não existe ou já venceu. */
    String get(String chave) {
        if (vence.containsKey(chave) && vence.get(chave) <= agora) {
            valores.remove(chave);
            vence.remove(chave);
        }
        return valores.get(chave);
    }

    void set(String chave, String valor, int segundos) {
        passos.add("set " + chave + " " + segundos);
        valores.put(chave, valor);
        vence.put(chave, agora + segundos);
    }

    void del(String chave) {
        passos.add("del " + chave);
        valores.remove(chave);
        vence.remove(chave);
    }

    void passa(int segundos) { agora += segundos; }
}

class Banco {
    private final Map<Integer, String> horarios = new HashMap<>(Map.of(42, "05:30 06:10", 17, "07:00"));
    private final List<String> passos;

    Banco(List<String> passos) { this.passos = passos; }

    String horarios(int linha) {
        passos.add("select " + linha);
        return horarios.get(linha);
    }

    void grava(int linha, String novos) {
        passos.add("update " + linha);
        horarios.put(linha, novos);
    }
}
`;

const CACHE_COMPLETO = `import java.util.*;

class RedisForaDoAr extends RuntimeException {
    RedisForaDoAr() { super("connection refused"); }
}

/** Redis de mentira. Com noAr = false, qualquer comando lança RedisForaDoAr. */
class Cache {
    final Map<String, String> valores = new TreeMap<>();
    final Map<String, Integer> segundos = new TreeMap<>();
    boolean noAr = true;

    String get(String chave) { confere(); return valores.get(chave); }

    void set(String chave, String valor, int ttl) {
        confere();
        valores.put(chave, Objects.requireNonNull(valor, "o Redis não guarda null"));
        segundos.put(chave, ttl);
    }

    void del(String chave) { confere(); valores.remove(chave); segundos.remove(chave); }

    private void confere() { if (!noAr) throw new RedisForaDoAr(); }
}

/** horarios() devolve null para uma linha que não existe. */
class Banco {
    private final Map<Integer, String> horarios = new HashMap<>(Map.of(42, "05:30 06:10", 17, "07:00"));
    int consultas = 0;
    boolean noAr = true;

    String horarios(int linha) {
        consultas++;
        if (!noAr) throw new IllegalStateException("banco fora do ar");
        return horarios.get(linha);
    }

    void grava(int linha, String novos) {
        if (!noAr) throw new IllegalStateException("banco fora do ar");
        horarios.put(linha, novos);
    }
}

/** ate(60) devolve um número de 0 a 60. Aqui o próximo já vem combinado, para o teste conferir. */
class Sorteio {
    int proximo = 0;
    int ate(int maximo) { return Math.min(proximo, maximo); }
}
`;

export const lesson: Lesson = {
  topicId: "be-nosql-e-cache-com-redis",
  opening:
    "Às 7h, a linha 42 mudou de horário. O sistema gravou no banco e apagou a chave do cache, como manda o manual. Às 11h, o painel do ponto ainda mostrava o horário antigo, e quem confiou nele perdeu o ônibus. O banco estava certo. O código parecia certo. Quem recolocou o valor velho no cache?",
  goal: "No fim você escolhe o armazenamento pelo tipo de acesso, usa as estruturas do Redis, escreve um cache que sobrevive à queda dele e explica como um valor antigo volta depois de apagado.",
  chapters: [
    {
      id: "o-que-cada-banco-cobra",
      title: "O que cada banco cobra",
      covers: ["be-nosql-e-cache-com-redis--quando-nosql"],
      blocks: [
        {
          k: "texto",
          text: "O banco relacional responde perguntas que ninguém previu, junta tabelas e recusa dado inválido. Os outros abrem mão de parte disso para fazer muito bem uma coisa. Antes de trocar, meça: uma consulta lenta costuma pedir um índice, e um banco novo é mais um serviço para operar, copiar e vigiar.",
        },
        {
          k: "tabela",
          caption: "Quatro famílias fora do relacional",
          head: ["Família", "Boa em", "O que você perde"],
          rows: [
            [
              "Documento, como o MongoDB",
              "Ler e gravar um objeto inteiro de uma vez",
              "Junções fáceis e chave estrangeira",
            ],
            [
              "Chave-valor, como o Redis",
              "Responder rápido por uma chave conhecida",
              "Consultas por outro campo",
            ],
            [
              "Coluna larga, como o Cassandra",
              "Muita gravação, espalhada em vários servidores",
              "Consultas fora da chave planejada",
            ],
            ["Grafo, como o Neo4j", "Percorrer relações de vários passos", "Simplicidade no resto"],
          ],
        },
        {
          k: "texto",
          text: "Há um meio-termo dentro do PostgreSQL. A coluna `jsonb` guarda um documento, aceita índice e mora na mesma transação do resto. Serve bem quando só uma parte do dado varia, como os atributos de cada tipo de veículo.",
        },
        {
          k: "texto",
          text: "Dois bancos no mesmo sistema trazem um problema que um só não tinha: a mudança que precisa acontecer nos dois. Não existe `COMMIT` que cubra o PostgreSQL e o Redis juntos. Um dos lados vai falhar sozinho algum dia. Por isso, escolha qual deles é a verdade e trate o outro como cópia, que pode ser refeita. Quase toda a aula sai dessa frase.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-dado-no-seu-lugar",
            kind: "associar",
            level: "aquecimento",
            title: "Cada dado no seu lugar",
            prompt:
              "A empresa de ônibus já usa PostgreSQL. Ligue cada necessidade à escolha que resolve com menos peça nova e menos risco.",
            pairs: [
              {
                left: "Venda de passagem, com saldo e comprovante",
                right: "Tabelas relacionais, numa transação",
              },
              {
                left: "Posição atual de cada ônibus, trocada a cada 5 segundos",
                right: "Chave-valor em memória, com vencimento",
              },
              {
                left: "Ficha técnica, em que cada modelo tem campos próprios",
                right: "Coluna `jsonb` no banco que já existe",
              },
              {
                left: "Relatório lento que filtra por data",
                right: "Um índice, antes de qualquer peça nova",
              },
            ],
            hints: [
              "Pergunte de cada um: se este dado sumir, o que acontece?",
              "Um dos quatro não precisa de armazenamento novo nem de coluna nova.",
            ],
            explain:
              "A posição do ônibus é o caso típico de memória: vale por segundos, muda o tempo todo, e se perder, a próxima chega logo. Dinheiro é o contrário.",
          },
        },
      ],
    },
    {
      id: "documentos-pelo-acesso",
      title: "Documentos desenhados pela leitura",
      covers: ["be-nosql-e-cache-com-redis--mongodb-e-documentos"],
      blocks: [
        {
          k: "texto",
          text: "No MongoDB, a coleção guarda documentos parecidos com JSON e não obriga todos a terem os mesmos campos. O esquema não some: ele passa a morar no código que lê. Por isso o desenho começa pela pergunta: o que esta tela precisa ler de uma vez?",
        },
        {
          k: "codigo",
          lang: "json",
          title: "Uma linha de ônibus, pronta para a tela dela",
          code: `{
  "_id": 42,
  "nome": "Centro - Praia",
  "paradas": [
    { "ordem": 1, "nome": "Terminal", "minutos": 0 },
    { "ordem": 2, "nome": "Mercado", "minutos": 9 }
  ],
  "empresaId": 7
}`,
          notes: [
            {
              from: 4,
              to: 7,
              text: "Incorporado: as paradas são poucas, pertencem à linha e aparecem sempre com ela.",
            },
            {
              from: 8,
              text: "Referenciado: a empresa tem vida própria e muda uma vez só, no documento dela.",
            },
          ],
        },
        {
          k: "texto",
          text: "Gravar um documento é uma operação atômica, com tudo que há dentro. Entre vários documentos existe transação, e a documentação avisa que ela custa mais e não substitui um bom desenho. Há também um teto: 16 MiB por documento. Muito antes dele, uma lista que cresce para sempre já deixa cada leitura pesada. E índice continua necessário: sem ele, buscar por `empresaId` percorre a coleção toda.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "incorporar-ou-referenciar",
            kind: "quiz",
            level: "pratica",
            title: "As passagens do ônibus pelo ponto",
            prompt:
              "Cada ônibus registra a passagem em cada parada. São 400 registros por dia em cada linha, guardados por dois anos. A tela da linha mostra os 10 últimos. Como guardar?",
            options: [
              {
                text: "Uma coleção de passagens, com `linhaId` e horário num índice, e a tela busca as 10 últimas.",
                correct: true,
                feedback:
                  "A lista cresce sem limite, então fica fora. O índice entrega as 10 sem ler o resto.",
              },
              {
                text: "Uma lista de passagens dentro da linha, porque a tela mostra as duas coisas juntas.",
                correct: false,
                feedback:
                  "São quase 300 mil itens em dois anos, e abrir a linha traria todos para mostrar 10.",
              },
              {
                text: "Uma lista dentro da linha e, quando ela encher, uma segunda linha com o resto dela.",
                correct: false,
                feedback:
                  "A mesma linha passaria a existir em dois documentos, e todo código teria de saber disso.",
              },
              {
                text: "Uma coleção de passagens, com nome, paradas e empresa da linha copiados em cada uma.",
                correct: false,
                feedback: "Renomear uma parada exigiria alterar centenas de milhares de registros.",
              },
            ],
            hints: ["Quantos itens essa lista terá daqui a dois anos? E quantos a tela usa?"],
            explain:
              "Incorpore o que é pequeno, limitado e lido junto. Referencie o que cresce sem fim ou existe sozinho. Se abrir a linha com as 10 últimas numa leitura só for importante, dá para manter apenas essas 10 dentro dela, e a coleção guarda o histórico.",
          },
        },
      ],
    },
    {
      id: "as-pecas-do-redis",
      title: "As peças do Redis",
      covers: ["be-nosql-e-cache-com-redis--estruturas-do-redis"],
      blocks: [
        {
          k: "texto",
          text: "O Redis guarda tudo na memória e executa um comando por vez. Daí vem a velocidade, e daí vem uma garantia: `INCR` lê, soma e grava sem ninguém no meio. Dois servidores contando visitas ao mesmo tempo não perdem nenhuma. O valor de cada chave tem um tipo, e o tipo certo poupa código:",
        },
        {
          k: "tabela",
          caption: "O tipo e o serviço que ele presta",
          head: ["Tipo", "Comando", "Uso"],
          rows: [
            ["Texto", "`SET`, `GET`, `INCR`", "Página pronta, contador"],
            ["Hash", "`HSET linha:42 nome Centro`", "Objeto com campos"],
            ["Lista", "`LPUSH`, `RPOP`", "Fila simples"],
            ["Conjunto", "`SADD`, `SISMEMBER`", "Pertence ou não pertence"],
            ["Conjunto ordenado", "`ZADD`, `ZRANGE … REV`", "Ranking: as linhas com mais atraso"],
            ["Stream", "`XADD`, `XREADGROUP`", "Eventos, com grupos de leitores"],
          ],
        },
        {
          k: "texto",
          text: "No conjunto ordenado, cada membro tem um número, que vem antes do nome: `ZADD atrasos 4 linha:7`. `ZRANGE atrasos 0 4` devolve da posição 0 à 4, com as duas pontas, do menor número para o maior. `REV`, no fim, inverte a ordem.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "as-mais-atrasadas",
            kind: "lacunas",
            level: "aquecimento",
            title: "As três mais atrasadas",
            prompt:
              "Guarde os dados da linha 42, registre que ela está 12 minutos atrasada e peça as três com mais atraso, começando pela mais atrasada, sem mostrar os minutos.",
            lang: "bash",
            template: `# a linha 42 como um objeto com dois campos
{{1}} linha:42 nome Centro empresa 7

# 12 minutos de atraso
ZADD atrasos {{2}} linha:42

# as três com mais atraso
ZRANGE atrasos 0 {{3}} {{4}}`,
            blanks: [
              { accept: ["HSET", "HMSET"], ignoreCase: true },
              { accept: ["12"] },
              { accept: ["2"] },
              { accept: ["REV"], ignoreCase: true },
            ],
            hints: [
              "O tipo que guarda um objeto com campos está na tabela, com o comando dele.",
              "As posições começam em 0, e a última também entra. Quais são as três primeiras?",
            ],
            explain:
              "O Redis mantém o conjunto em ordem a cada `ZADD`, então a lista sai pronta, sem ordenar na aplicação. Um novo `ZADD` com a mesma linha troca o número dela, sem repetir o nome.",
          },
        },
        {
          k: "texto",
          text: "Qualquer chave pode ter prazo: `SET chave valor EX 60` vence em 60 segundos, e `TTL` diz quanto falta. Para um cache isso é obrigatório. E preste atenção num detalhe que já encheu a memória de muito servidor:",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-prazo-que-sumiu",
            kind: "prever",
            level: "pratica",
            title: "O prazo que sumiu",
            prompt:
              "Os três primeiros comandos já responderam. `TTL` devolve os segundos que faltam, `-1` para uma chave sem prazo e `-2` para uma chave que não existe. Que número o último devolve?",
            lang: "bash",
            code: `> SET linha:42:horarios "05:30 06:10" EX 60
OK
> TTL linha:42:horarios
(integer) 60
> SET linha:42:horarios "05:30 06:25"
OK
> TTL linha:42:horarios`,
            accept: ["-1", "(integer) -1"],
            hints: [
              "O segundo `SET` não falou de prazo. Ele altera o valor ou substitui a chave?",
              "A chave continua existindo, então `-2` está fora.",
            ],
            explain:
              "`SET` troca a chave inteira, com o prazo junto. Sem `EX`, ela passa a viver para sempre. Repita o prazo em todo `SET`, ou use `KEEPTTL` para manter o que resta. `INCR` e `HSET` alteram o valor e deixam o prazo como está.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`KEYS` para todo mundo",
          text: "Como um comando roda por vez, um comando demorado é uma fila. Num teste com 1 milhão de chaves, `KEYS linha:*` ocupou o servidor por 101 ms, mesmo sem achar nada. O `SCAN`, de mil em mil chaves, levou meio milésimo de segundo por passo, e os outros clientes foram atendidos entre um passo e outro.",
        },
      ],
    },
    {
      id: "ler-buscar-preencher",
      title: "Ler, buscar, preencher",
      covers: ["be-nosql-e-cache-com-redis--padroes-de-cache"],
      blocks: [
        {
          k: "texto",
          text: "O padrão mais comum é o cache-aside: a aplicação pergunta ao cache; se não achar, busca no banco e guarda para o próximo. O banco continua sendo a verdade, e o cache só tem cópias. Na gravação, há escolhas:",
        },
        {
          k: "tabela",
          caption: "O que arriscar quando uma parte falha",
          head: ["Padrão", "Na gravação", "O risco"],
          rows: [
            [
              "Cache-aside",
              "Grava no banco e remove a chave",
              "Se a remoção falhar, o valor antigo vive até o prazo",
            ],
            [
              "Gravação junto",
              "Grava no banco e no cache",
              "Duas gravações simultâneas podem chegar ao cache na ordem trocada",
            ],
            [
              "Gravação posterior",
              "Grava no cache, e o banco recebe depois",
              "Se o cache cair antes, a gravação se perde",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "Uma consulta leva 80 ms no banco e 1 ms no cache. Com 50% de acerto, o tempo médio cai para perto de 40 ms. O cache vale a pena?",
          answer:
            "Olhe também quem não acerta: metade das pessoas ainda espera 80 ms, mais a viagem perdida ao cache. Se um índice levar os 80 ms para 3 ms, todo mundo ganha, e não há valor antigo para explicar. O cache compensa quando a consulta já está boa, é repetida muitas vezes e o acerto é alto. Meça os três antes.",
        },
        {
          k: "texto",
          text: "Pense na chave como parte do contrato. Ela precisa ter tudo que muda a resposta: linha, dia, idioma, e a conta da pessoa, se o conteúdo for dela. Uma chave sem a conta mostra o dado de um cliente para outro, que é o pior defeito que um cache pode ter. E guarde só o necessário: o texto pronto da resposta, e não o objeto inteiro com campos que a tela não usa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-cache-do-painel",
            kind: "codigo",
            runtime: "java",
            level: "pratica",
            title: "O cache do painel",
            prompt:
              "Complete a classe `Horarios` com cache-aside. O setup traz um Redis de mentira, `Cache`, com `get`, `set(chave, valor, segundos)` e `del`, e um `Banco`, com `horarios(linha)` e `grava(linha, novos)`.\n1. `busca(linha)` usa a chave `horarios:42` para a linha 42, e guarda por 300 segundos.\n2. Enquanto a chave vale, o banco não é consultado.\n3. `atualiza(linha, novos)` grava no banco e só depois remove a chave. Ela não põe o valor novo no cache.\nAs linhas dos testes existem no banco.",
            setup: CACHE_SIMPLES,
            starter: `class Horarios {
    private final Cache cache;
    private final Banco banco;

    Horarios(Cache cache, Banco banco) { this.cache = cache; this.banco = banco; }

    String busca(int linha) {
        return banco.horarios(linha);
    }

    void atualiza(int linha, String novos) {
        banco.grava(linha, novos);
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> passos = new ArrayList<>();
        Horarios horarios = new Horarios(new Cache(passos), new Banco(passos));
        horarios.busca(42);
        horarios.busca(42);
        horarios.atualiza(42, "05:30 06:25");
        System.out.println(horarios.busca(42));
        passos.forEach(System.out::println);
    }
}
`,
            solution: `class Horarios {
    private final Cache cache;
    private final Banco banco;

    Horarios(Cache cache, Banco banco) { this.cache = cache; this.banco = banco; }

    String busca(int linha) {
        String chave = "horarios:" + linha;
        String valor = cache.get(chave);
        if (valor == null) {
            valor = banco.horarios(linha);
            cache.set(chave, valor, 300);
        }
        return valor;
    }

    void atualiza(int linha, String novos) {
        banco.grava(linha, novos);
        cache.del("horarios:" + linha);
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> passos = new ArrayList<>();
        Horarios horarios = new Horarios(new Cache(passos), new Banco(passos));
        horarios.busca(42);
        horarios.busca(42);
        horarios.atualiza(42, "05:30 06:25");
        System.out.println(horarios.busca(42));
        passos.forEach(System.out::println);
    }
}
`,
            tests: [
              {
                name: "a primeira busca vai ao banco e guarda por 300 segundos",
                expr: '{ List<String> p = new ArrayList<>(); Horarios h = new Horarios(new Cache(p), new Banco(p)); return h.busca(42) + " " + p; }',
                expect: "05:30 06:10 [select 42, set horarios:42 300]",
              },
              {
                name: "a segunda busca não vai ao banco",
                hint: "Pergunte ao cache primeiro. Se vier algo diferente de `null`, devolva.",
                expr: '{ List<String> p = new ArrayList<>(); Horarios h = new Horarios(new Cache(p), new Banco(p)); h.busca(42); p.clear(); return h.busca(42) + " " + p; }',
                expect: "05:30 06:10 []",
              },
              {
                name: "cada linha tem a própria chave",
                expr: '{ List<String> p = new ArrayList<>(); Horarios h = new Horarios(new Cache(p), new Banco(p)); return h.busca(42) + " | " + h.busca(17) + " | " + h.busca(42); }',
                expect: "05:30 06:10 | 07:00 | 05:30 06:10",
              },
              {
                name: "vencido o prazo, busca de novo",
                hint: "Ler do cache não renova o prazo: só o `set` depois do banco.",
                expr: "{ List<String> p = new ArrayList<>(); Cache c = new Cache(p); Horarios h = new Horarios(c, new Banco(p)); h.busca(17); c.passa(200); h.busca(17); c.passa(100); p.clear(); h.busca(17); return p; }",
                expect: "[select 17, set horarios:17 300]",
              },
              {
                name: "atualizar grava no banco e depois remove a chave",
                hint: "Se a chave sair antes da gravação, alguém lê o valor antigo do banco e o guarda de novo.",
                expr: '{ List<String> p = new ArrayList<>(); Horarios h = new Horarios(new Cache(p), new Banco(p)); h.busca(42); p.clear(); h.atualiza(42, "08:00"); return p; }',
                expect: "[update 42, del horarios:42]",
              },
              {
                name: "depois de atualizar, a busca traz o valor novo",
                expr: '{ List<String> p = new ArrayList<>(); Horarios h = new Horarios(new Cache(p), new Banco(p)); h.busca(42); h.atualiza(42, "08:00"); return h.busca(42); }',
                expect: "08:00",
              },
            ],
            hints: [
              'Monte a chave uma vez: `"horarios:" + linha`.',
              "`busca`: `cache.get`, teste de `null`, `banco.horarios`, `cache.set`, `return`.",
              "`atualiza` tem duas linhas, e a ordem delas importa.",
            ],
            explain:
              "Remover é mais seguro que gravar o valor novo no cache. Com duas atualizações ao mesmo tempo, a última a chegar ao cache pode não ser a última que o banco confirmou, e o valor errado fica. Removendo, a próxima leitura pergunta ao banco.",
          },
        },
      ],
    },
    {
      id: "quem-trouxe-de-volta",
      title: "Quem trouxe o valor antigo de volta",
      covers: ["be-nosql-e-cache-com-redis--invalidacao"],
      blocks: [
        {
          k: "texto",
          text: "O código do exercício ainda permite o caso da linha 42. Ele precisa de duas pessoas ao mesmo tempo: uma lendo, outra atualizando. Entre ler do banco e guardar no cache, a leitura carrega na mão um valor que pode envelhecer. Se ela demorar, por uma pausa do servidor ou da rede, chega ao cache depois da remoção.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-corrida-das-sete",
            kind: "ordenar",
            level: "pratica",
            title: "A corrida das 7h",
            prompt:
              "O cache está vazio, e o banco tem 06:10. Uma leitura e uma atualização para 06:25 acontecem juntas. Ponha na ordem que termina com 06:10 preso no cache.",
            items: [
              "A leitura procura no cache e não encontra a chave",
              "A leitura consulta o banco e recebe 06:10",
              "A atualização confirma 06:25 no banco",
              "A atualização remove a chave do cache",
              "A leitura guarda 06:10 no cache",
            ],
            hints: [
              "O valor antigo precisa ser lido do banco antes de quê?",
              "Para ficar preso, ele tem de chegar ao cache depois da remoção.",
            ],
            explain:
              "Cada lado fez tudo certo, e o resultado está errado. No painel, o prazo era de seis horas, e por isso às 11h ele ainda mostrava 06:10. Um prazo de cinco minutos não impede a corrida, mas limita o estrago a cinco minutos.",
          },
        },
        {
          k: "texto",
          text: "O prazo é a rede de segurança de toda invalidação. Escolha-o pela pergunta: por quanto tempo este dado pode estar errado sem prejudicar ninguém? Quando a resposta é quase nada, ponha a versão na chave, como `horarios:42:v18`. A leitura descobre a versão atual e pede essa chave. A leitura atrasada só consegue gravar na `v17`, que ninguém mais consulta e que vence sozinha.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Remover antes do `COMMIT`",
          text: "Se a remoção acontece dentro da transação, existe um intervalo em que a chave já saiu e o banco ainda responde o valor antigo. Quem ler nesse intervalo o guarda de novo. Remova depois da confirmação. Com `RedisCacheManager`, a opção `transactionAware()` faz as anotações do Spring esperarem por ela, e vem desligada.",
        },
        {
          k: "pense",
          question:
            "O saldo do cartão de passagem é lido a cada catraca. Vale pôr em cache por 60 segundos para aliviar o banco?",
          answer:
            "Para mostrar na tela, talvez. Para decidir se a catraca abre, não: em 60 segundos, o mesmo saldo passaria em várias catracas. A decisão que gasta precisa ler e descontar no banco, numa operação só. Cache serve para mostrar, e raramente para decidir.",
        },
      ],
    },
    {
      id: "todos-ao-mesmo-tempo",
      title: "Todos ao mesmo tempo, e a memória cheia",
      covers: [
        "be-nosql-e-cache-com-redis--avalanche-e-chaves-quentes",
        "be-nosql-e-cache-com-redis--memoria-e-persistencia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma chave muito pedida vence. No instante seguinte, todas as requisições não acham nada e vão juntas ao banco refazer a mesma conta. É a avalanche: o cache escondia uma consulta pesada, e ela aparece de uma vez, multiplicada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-tamanho-da-avalanche",
            kind: "numero",
            level: "pratica",
            title: "O tamanho da avalanche",
            prompt:
              "A chave da página inicial recebe 400 leituras por segundo. Refazer o valor leva 1,5 segundo no banco. A chave acaba de vencer, e nada impede as leituras de refazer. Quantas consultas iguais começam antes de a primeira terminar?",
            answer: 600,
            tolerance: 1,
            unit: "consultas",
            hints: [
              "Durante 1,5 segundo, o cache continua vazio para quem chega.",
              "Multiplique as chegadas por segundo pela duração.",
            ],
            explain:
              "Isso no melhor caso: com 600 consultas pesadas ao mesmo tempo, cada uma fica mais lenta, e a fila cresce. Uma já bastava. As outras 599 podiam esperar por ela.",
          },
        },
        {
          k: "lista",
          items: [
            "Prazo com variação: 300 segundos mais um sorteio de 0 a 60. Chaves criadas juntas deixam de vencer juntas.",
            "Um recálculo por vez: `SET trava:42 abc NX EX 10` responde `OK` para um e nulo para os outros, que esperam um pouco e leem o cache de novo. O prazo solta a trava se o dono cair.",
            "Cache de ausência: guarde também o não existe, por pouco tempo. Sem isso, pedir uma linha inventada vai ao banco todas as vezes.",
          ],
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um recálculo por vez, com o `StringRedisTemplate` do Spring",
          code: `Boolean minhaVez = redis.opsForValue()
        .setIfAbsent("trava:" + chave, meuId, Duration.ofSeconds(10));

if (Boolean.TRUE.equals(minhaVez)) {
    String novo = banco.horarios(linha);
    redis.opsForValue().set(chave, novo, prazoComSorteio());
    return novo;
}
return esperaELeDeNovo(chave);`,
          notes: [
            {
              from: 2,
              text: "É o `SET … NX EX`: um comando só, então não há brecha entre criar e dar prazo.",
            },
            {
              from: 9,
              text: "Quem perdeu a vez espera alguns milissegundos e olha o cache outra vez.",
            },
          ],
        },
        {
          k: "texto",
          text: "Quando um valor um pouco velho é aceitável, há uma saída ainda mais suave: guarde junto a hora em que ele deveria ser refeito, antes do prazo final. Quem chega depois dessa hora recebe o valor antigo na mesma hora, e uma única tarefa o refaz por trás. Ninguém espera, e o banco vê uma consulta.",
        },
        {
          k: "texto",
          text: "A memória tem fim. Por padrão, o Redis não tem limite, e a política é `noeviction`, que não remove nada. Com o limite atingido e essa política, a gravação seguinte responde `OOM command not allowed when used memory > 'maxmemory'`. Para um cache, escolha `allkeys-lru`: ao encher, saem as chaves usadas há mais tempo. No teste, com ela ligada, as mesmas gravações passaram, com 37 remoções no caminho.",
        },
        {
          k: "texto",
          text: "E se o servidor cair? O RDB tira fotos do conjunto de tempos em tempos, e você perde o que veio depois da última. O AOF anota cada gravação, e com `everysec` a perda fica perto de um segundo. Um cache pode renascer vazio. Sessão, carrinho e fila não podem, então ponha-os em outra instância, com outra configuração.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duas-instancias",
            kind: "lacunas",
            level: "pratica",
            title: "Duas instâncias, duas configurações",
            prompt:
              "A primeira instância é só cache: ao encher, descarta as chaves usadas há mais tempo, tenham prazo ou não. A segunda guarda carrinhos: ao encher, recusa a gravação em vez de apagar o carrinho de alguém, e perde no máximo cerca de um segundo se cair.",
            lang: "bash",
            template: `# cache.conf
maxmemory 512mb
maxmemory-policy {{1}}
save ""

# carrinhos.conf
maxmemory 512mb
maxmemory-policy {{2}}
appendonly {{3}}
appendfsync {{4}}`,
            blanks: [
              { accept: ["allkeys-lru"] },
              { accept: ["noeviction"] },
              { accept: ["yes"] },
              { accept: ["everysec"] },
            ],
            hints: [
              "O nome da política junta quem pode sair, `allkeys` ou `volatile`, e o critério, `lru`, `lfu`, `random` ou `ttl`.",
              "A segunda quer nenhuma remoção, em inglês, numa palavra só.",
              "O AOF é `appendonly`, e a frequência dele é a cada segundo, `every` e `sec`.",
            ],
            explain:
              "Misturar os dois numa instância obriga a escolher um dono para a memória cheia: ou o carrinho some, ou o cache trava as vendas. Acompanhe `keyspace_hits`, `keyspace_misses` e `evicted_keys` em `INFO stats`: muita remoção com pouco acerto quer dizer memória de menos.",
          },
        },
      ],
    },
    {
      id: "o-cache-do-spring",
      title: "O cache do Spring",
      covers: ["be-nosql-e-cache-com-redis--cache-no-spring"],
      blocks: [
        {
          k: "texto",
          text: "Com `@EnableCaching`, o Spring faz o cache-aside por você. `@Cacheable` procura antes de executar o método e guarda o que ele devolver. `@CacheEvict` remove depois que o método termina bem. `sync = true` deixa uma thread calcular enquanto as outras esperam. Para isso valer entre servidores, e não só dentro de um, a trava precisa estar no Redis.",
        },
        {
          k: "texto",
          text: "O mesmo código usa um cache local ou compartilhado. O Caffeine guarda na memória da própria aplicação: não há rede, e cada servidor tem a sua cópia, então a remoção feita em um não chega aos outros. O Redis é compartilhado e custa uma viagem. Com Redis, defina `spring.cache.redis.time-to-live`, porque o padrão é não vencer nunca. E decida o que fazer na queda: sem um `CacheErrorHandler`, a exceção do Redis sobe até quem chamou o método, e a tela cai com o cache.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "anotacoes-que-enganam",
            kind: "achar-linha",
            level: "pratica",
            title: "Anotações que enganam",
            prompt:
              "O código compila, e o cache está ligado. Marque a linha que causa cada queixa:\n- a tela de favoritas consulta o banco todas as vezes;\n- quem pede o feriado do dia 25 recebe a grade do dia 24;\n- logo depois de uma atualização, a grade antiga às vezes volta ao cache.",
            lang: "java",
            code: `@Service
public class HorarioService {

    @Cacheable(cacheNames = "grades", key = "#linha")
    public Grade daLinha(int linha) {
        return repositorio.busca(linha);
    }

    public List<Grade> favoritas(List<Integer> linhas) {
        return linhas.stream().map(this::daLinha).toList();
    }

    @Cacheable(cacheNames = "feriados", key = "#linha")
    public Grade noFeriado(int linha, LocalDate dia) {
        return repositorio.buscaFeriado(linha, dia);
    }

    @CacheEvict(cacheNames = "grades", key = "#linha", beforeInvocation = true)
    public void atualiza(int linha, Grade nova) {
        repositorio.grava(linha, nova);
    }
}`,
            lines: [10, 13, 18],
            hints: [
              "O cache funciona num procurador em volta da classe. Quem chama o método por dentro passa por ele?",
              "A chave precisa ter tudo o que muda a resposta.",
              "Uma das anotações diz quando a remoção acontece.",
            ],
            explain:
              "`this::daLinha` chama o método direto, sem passar pelo procurador que consulta o cache. Mova `daLinha` para outra classe e injete-a. Na segunda, tire o `key`: por padrão, a chave usa todos os parâmetros. Na terceira, tire `beforeInvocation`, e a remoção vem depois da gravação.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-painel-nao-para",
    kind: "codigo",
    runtime: "java",
    level: "desafio",
    title: "O painel não para",
    prompt:
      "Escreva a versão de produção de `Horarios`. `Cache` lança `RedisForaDoAr` quando o Redis cai, e `banco.horarios(linha)` devolve `null` para uma linha que não existe.\n1. `busca(linha)` devolve `Optional<String>` e usa a chave `horarios:42`.\n2. O prazo é de 300 segundos mais `sorteio.ate(60)`.\n3. Linha que não existe: guarde o texto `-` por 30 segundos, sem sorteio, e devolva `Optional.empty()`. Enquanto ele vale, não consulte o banco.\n4. Com o Redis fora do ar, `busca` responde pelo banco, com uma consulta só.\n5. `atualiza(linha, novos)` grava no banco e depois remove a chave. Se só a remoção falhar, a atualização vale mesmo assim.\n6. Erro do banco não é escondido: ele chega a quem chamou, nos dois métodos.",
    setup: CACHE_COMPLETO,
    starter: `class Horarios {
    private final Cache cache;
    private final Banco banco;
    private final Sorteio sorteio;

    Horarios(Cache cache, Banco banco, Sorteio sorteio) {
        this.cache = cache;
        this.banco = banco;
        this.sorteio = sorteio;
    }

    Optional<String> busca(int linha) {
        String chave = "horarios:" + linha;
        String valor = cache.get(chave);
        if (valor == null) {
            valor = banco.horarios(linha);
            cache.set(chave, valor, 300);
        }
        return Optional.of(valor);
    }

    void atualiza(int linha, String novos) {
        banco.grava(linha, novos);
        cache.del("horarios:" + linha);
    }
}

public class Main {
    public static void main(String[] args) {
        Cache cache = new Cache();
        Banco banco = new Banco();
        Horarios horarios = new Horarios(cache, banco, new Sorteio());
        System.out.println(horarios.busca(42));
        System.out.println(cache.segundos);
        cache.noAr = false;
        System.out.println(horarios.busca(42));
    }
}
`,
    solution: `class Horarios {
    private static final String NAO_EXISTE = "-";

    private final Cache cache;
    private final Banco banco;
    private final Sorteio sorteio;

    Horarios(Cache cache, Banco banco, Sorteio sorteio) {
        this.cache = cache;
        this.banco = banco;
        this.sorteio = sorteio;
    }

    Optional<String> busca(int linha) {
        String chave = "horarios:" + linha;
        String guardado = le(chave);
        if (guardado != null) {
            return guardado.equals(NAO_EXISTE) ? Optional.empty() : Optional.of(guardado);
        }
        String valor = banco.horarios(linha);
        if (valor == null) {
            guarda(chave, NAO_EXISTE, 30);
        } else {
            guarda(chave, valor, 300 + sorteio.ate(60));
        }
        return Optional.ofNullable(valor);
    }

    void atualiza(int linha, String novos) {
        banco.grava(linha, novos);
        try {
            cache.del("horarios:" + linha);
        } catch (RedisForaDoAr e) {
            System.err.println("não removeu a chave da linha " + linha + ": " + e.getMessage());
        }
    }

    private String le(String chave) {
        try {
            return cache.get(chave);
        } catch (RedisForaDoAr e) {
            return null;
        }
    }

    private void guarda(String chave, String valor, int segundos) {
        try {
            cache.set(chave, valor, segundos);
        } catch (RedisForaDoAr e) {
            System.err.println("não guardou " + chave + ": " + e.getMessage());
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Cache cache = new Cache();
        Banco banco = new Banco();
        Horarios horarios = new Horarios(cache, banco, new Sorteio());
        System.out.println(horarios.busca(42));
        System.out.println(cache.segundos);
        cache.noAr = false;
        System.out.println(horarios.busca(42));
    }
}
`,
    tests: [
      {
        name: "guarda por 300 segundos mais o sorteio",
        hint: "O sorteio entra na conta do prazo, a cada `set`.",
        expr: '{ Cache c = new Cache(); Sorteio s = new Sorteio(); Horarios h = new Horarios(c, new Banco(), s); s.proximo = 25; h.busca(42); s.proximo = 60; h.busca(17); return c.segundos + " " + c.valores; }',
        expect: "{horarios:17=360, horarios:42=325} {horarios:17=07:00, horarios:42=05:30 06:10}",
      },
      {
        name: "com a chave no cache, o banco descansa",
        expr: '{ Banco b = new Banco(); Horarios h = new Horarios(new Cache(), b, new Sorteio()); h.busca(42); return h.busca(42) + " " + b.consultas; }',
        expect: "Optional[05:30 06:10] 1",
      },
      {
        name: "linha que não existe: vazio, com uma consulta só e prazo de 30 segundos",
        hint: "`null` não entra no cache. Guarde a marca `-` e reconheça-a na leitura.",
        expr: '{ Cache c = new Cache(); Banco b = new Banco(); Sorteio s = new Sorteio(); s.proximo = 40; Horarios h = new Horarios(c, b, s); return h.busca(99) + " " + h.busca(99) + " " + b.consultas + " " + c.valores + " " + c.segundos; }',
        expect: "Optional.empty Optional.empty 1 {horarios:99=-} {horarios:99=30}",
      },
      {
        name: "com o Redis fora do ar, responde pelo banco, com uma consulta por busca",
        hint: "São dois pontos que podem falhar, o `get` e o `set`. Trate cada um sozinho, sem o banco dentro do `try`.",
        expr: '{ Cache c = new Cache(); Banco b = new Banco(); c.noAr = false; Horarios h = new Horarios(c, b, new Sorteio()); return h.busca(42) + " " + b.consultas + " " + h.busca(99) + " " + b.consultas; }',
        expect: "Optional[05:30 06:10] 1 Optional.empty 2",
      },
      {
        name: "atualizar remove a chave, inclusive a de ausência",
        expr: '{ Cache c = new Cache(); Horarios h = new Horarios(c, new Banco(), new Sorteio()); h.busca(42); h.busca(99); h.atualiza(42, "08:00"); h.atualiza(99, "09:00"); return c.valores + " " + h.busca(42) + " " + h.busca(99); }',
        expect: "{} Optional[08:00] Optional[09:00]",
      },
      {
        name: "a atualização vale mesmo se a remoção falhar",
        hint: "O banco já confirmou. Registre a falha da remoção e siga: o prazo cuida do resto.",
        expr: '{ Cache c = new Cache(); Horarios h = new Horarios(c, new Banco(), new Sorteio()); c.noAr = false; h.atualiza(42, "08:00"); return h.busca(42); }',
        expect: "Optional[08:00]",
      },
      {
        name: "erro do banco chega a quem chamou",
        hint: "Capture `RedisForaDoAr`, e não qualquer exceção.",
        expr: '{ Banco b = new Banco(); Horarios h = new Horarios(new Cache(), b, new Sorteio()); b.noAr = false; String r = ""; try { h.busca(42); r += "engoliu "; } catch (IllegalStateException e) { r += e.getMessage() + " "; } try { h.atualiza(42, "08:00"); r += "engoliu"; } catch (IllegalStateException e) { r += e.getMessage(); } return r + " " + b.consultas; }',
        expect: "banco fora do ar banco fora do ar 1",
      },
      {
        name: "se a gravação falha, a chave continua no cache",
        hint: "Primeiro o banco, depois a remoção. Se o banco recusou, nada mudou.",
        expr: '{ Cache c = new Cache(); Banco b = new Banco(); Horarios h = new Horarios(c, b, new Sorteio()); h.busca(42); b.noAr = false; try { h.atualiza(42, "08:00"); } catch (IllegalStateException e) { } return c.valores; }',
        expect: "{horarios:42=05:30 06:10}",
      },
    ],
    hints: [
      "Separe em métodos pequenos: um que lê e devolve `null` se o Redis cair, outro que guarda e ignora a queda.",
      "Com esses dois, `busca` tem três caminhos: achou um valor, achou a marca `-`, não achou nada.",
      "`catch (RedisForaDoAr e)` só em volta das chamadas ao cache. As do banco ficam fora de qualquer `try`.",
    ],
    explain:
      "Com o Redis fora do ar, o painel fica mais lento e continua certo. Falta uma peça que só aparece sob carga: sem o cache, todas as leituras caem no banco, então ponha um tempo máximo curto na conexão com o Redis e saiba quanto o banco aguenta sozinho. Se ele não aguenta, o cache deixou de ser uma ajuda e virou parte obrigatória do sistema. Teste isso num ensaio, derrubando o Redis com a carga ligada.",
  },
  recap: [
    "Escolha o armazenamento pelo acesso e pelo que acontece se o dado sumir. Antes de uma peça nova, tente um índice.",
    "Em documentos, incorpore o que é pequeno e lido junto. Referencie o que cresce sem fim.",
    "Todo `SET` de cache leva prazo. Sem `EX`, a chave perde o prazo que tinha.",
    "Grave no banco, confirme e só então remova a chave. O prazo limita a corrida que sobra.",
    "Sorteio no prazo, um recálculo por vez e cache de ausência seguram a avalanche.",
    "O Redis vai cair um dia. A leitura precisa ter um caminho sem ele.",
  ],
};
