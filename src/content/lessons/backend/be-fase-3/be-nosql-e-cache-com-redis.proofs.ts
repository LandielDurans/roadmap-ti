import type { LessonProofs } from "../../proofs";

/** A classe do desafio com o corpo dos dois métodos trocado. */
const PAINEL = (busca: string, atualiza: string) => `class Horarios {
    private final Cache cache;
    private final Banco banco;
    private final Sorteio sorteio;

    Horarios(Cache cache, Banco banco, Sorteio sorteio) {
        this.cache = cache;
        this.banco = banco;
        this.sorteio = sorteio;
    }

    Optional<String> busca(int linha) {
        ${busca}
    }

    void atualiza(int linha, String novos) {
        ${atualiza}
    }
}
`;
const ATUALIZA =
  'banco.grava(linha, novos);\n        try { cache.del("horarios:" + linha); } catch (RedisForaDoAr e) { }';

export const proofs: LessonProofs = {
  "as-mais-atrasadas": {
    accept: [{ answer: ["hset", "12", "2", "rev"] }],
    reject: [
      { why: "de 0 a 3 são quatro linhas", answer: ["HSET", "12", "3", "REV"] },
      { why: "SET guarda um texto só, sem campos", answer: ["SET", "12", "2", "REV"] },
    ],
  },
  "o-prazo-que-sumiu": {
    accept: [{ answer: "-1" }, { answer: "(integer) -1" }],
    reject: [
      { why: "acha que o prazo foi mantido", answer: "60" },
      { why: "a chave existe", answer: "-2" },
    ],
  },
  "o-cache-do-painel": {
    accept: [
      {
        answer: `class Horarios {
    private static final int PRAZO = 5 * 60;
    private final Cache cache;
    private final Banco banco;

    Horarios(Cache cache, Banco banco) { this.cache = cache; this.banco = banco; }

    private static String chave(int linha) { return String.format("horarios:%d", linha); }

    String busca(int linha) {
        String achado = cache.get(chave(linha));
        if (achado != null) return achado;
        String doBanco = banco.horarios(linha);
        cache.set(chave(linha), doBanco, PRAZO);
        return doBanco;
    }

    void atualiza(int linha, String novos) {
        banco.grava(linha, novos);
        cache.del(chave(linha));
    }
}
`,
      },
    ],
    reject: [
      {
        why: "não usa o que está no cache",
        swap: [["if (valor == null) {", "if (valor == null || true) {"]],
      },
      {
        why: "a mesma chave para todas as linhas",
        swap: [['String chave = "horarios:" + linha;', 'String chave = "horarios:42";']],
      },
      {
        why: "renova o prazo a cada leitura",
        swap: [
          [
            "            cache.set(chave, valor, 300);\n        }",
            "        }\n        cache.set(chave, valor, 300);",
          ],
        ],
      },
      {
        why: "remove a chave antes de gravar",
        swap: [
          [
            '        banco.grava(linha, novos);\n        cache.del("horarios:" + linha);',
            '        cache.del("horarios:" + linha);\n        banco.grava(linha, novos);',
          ],
        ],
      },
      {
        why: "põe o valor novo no cache em vez de remover",
        swap: [['cache.del("horarios:" + linha);', 'cache.set("horarios:" + linha, novos, 300);']],
      },
      {
        why: "esquece de invalidar",
        swap: [['        cache.del("horarios:" + linha);\n', ""]],
      },
      { why: "prazo errado", swap: [["valor, 300", "valor, 3600"]] },
    ],
  },
  "o-tamanho-da-avalanche": {
    accept: [{ answer: "600" }],
    reject: [
      { why: "conta só um segundo", answer: "400" },
      { why: "divide em vez de multiplicar", answer: "267" },
    ],
  },
  "duas-instancias": {
    accept: [{ answer: ["allkeys-lru", "noeviction", " yes ", "everysec"] }],
    reject: [
      {
        why: "volatile só remove chave com prazo",
        answer: ["volatile-lru", "noeviction", "yes", "everysec"],
      },
      {
        why: "o carrinho seria apagado",
        answer: ["allkeys-lru", "allkeys-lru", "yes", "everysec"],
      },
      {
        why: "no deixa a gravação em disco para o sistema",
        answer: ["allkeys-lru", "noeviction", "yes", "no"],
      },
    ],
  },
  "anotacoes-que-enganam": {
    accept: [{ answer: ["10", "13", "18"] }],
    reject: [
      { why: "culpa a anotação certa", answer: ["4", "13", "18"] },
      { why: "esquece a chave incompleta", answer: ["10", "18"] },
      { why: "marca a gravação, que está certa", answer: ["10", "13", "18", "20"] },
    ],
  },
  "o-painel-nao-para": {
    accept: [
      {
        // Tudo em linha, com variáveis em vez de métodos auxiliares.
        answer: PAINEL(
          `String chave = "horarios:" + linha;
        String v = null;
        try { v = cache.get(chave); } catch (RedisForaDoAr e) { }
        if ("-".equals(v)) return Optional.empty();
        if (v != null) return Optional.of(v);
        Optional<String> r = Optional.ofNullable(banco.horarios(linha));
        try {
            if (r.isPresent()) cache.set(chave, r.get(), 300 + sorteio.ate(60));
            else cache.set(chave, "-", 30);
        } catch (RedisForaDoAr e) { }
        return r;`,
          ATUALIZA,
        ),
      },
    ],
    reject: [
      {
        why: "um try só, e o banco é consultado duas vezes quando o set falha",
        answer: PAINEL(
          `String chave = "horarios:" + linha;
        boolean noCache = true;
        String v = null;
        try { v = cache.get(chave); } catch (RedisForaDoAr e) { noCache = false; }
        if ("-".equals(v)) return Optional.empty();
        if (v != null) return Optional.of(v);
        try {
            v = banco.horarios(linha);
            if (v == null) cache.set(chave, "-", 30); else cache.set(chave, v, 300 + sorteio.ate(60));
            return Optional.ofNullable(v);
        } catch (RedisForaDoAr e) {
            return Optional.ofNullable(banco.horarios(linha));
        }`,
          ATUALIZA,
        ),
      },
      {
        why: "esconde o erro do banco",
        answer: PAINEL(
          `String chave = "horarios:" + linha;
        String v = null;
        try { v = cache.get(chave); } catch (RuntimeException e) { }
        if ("-".equals(v)) return Optional.empty();
        if (v != null) return Optional.of(v);
        try {
            v = banco.horarios(linha);
            if (v == null) cache.set(chave, "-", 30); else cache.set(chave, v, 300 + sorteio.ate(60));
        } catch (RuntimeException e) { }
        return Optional.ofNullable(v);`,
          ATUALIZA,
        ),
      },
      { why: "sem sorteio no prazo", swap: [["300 + sorteio.ate(60)", "300"]] },
      {
        why: "sorteia também o prazo da ausência",
        swap: [["NAO_EXISTE, 30)", "NAO_EXISTE, 30 + sorteio.ate(60))"]],
      },
      {
        why: "não guarda a ausência",
        swap: [["            guarda(chave, NAO_EXISTE, 30);\n", ""]],
      },
      {
        why: "devolve a marca como se fosse horário",
        swap: [
          [
            "return guardado.equals(NAO_EXISTE) ? Optional.empty() : Optional.of(guardado);",
            "return Optional.of(guardado);",
          ],
        ],
      },
      {
        why: "a atualização falha junto com o Redis",
        swap: [
          [
            'System.err.println("não removeu a chave da linha " + linha + ": " + e.getMessage());',
            "throw e;",
          ],
        ],
      },
      {
        why: "remove a chave antes de gravar",
        answer: PAINEL(
          `String chave = "horarios:" + linha;
        String v = null;
        try { v = cache.get(chave); } catch (RedisForaDoAr e) { }
        if ("-".equals(v)) return Optional.empty();
        if (v != null) return Optional.of(v);
        v = banco.horarios(linha);
        try {
            if (v == null) cache.set(chave, "-", 30); else cache.set(chave, v, 300 + sorteio.ate(60));
        } catch (RedisForaDoAr e) { }
        return Optional.ofNullable(v);`,
          'try { cache.del("horarios:" + linha); } catch (RedisForaDoAr e) { }\n        banco.grava(linha, novos);',
        ),
      },
    ],
  },
};
