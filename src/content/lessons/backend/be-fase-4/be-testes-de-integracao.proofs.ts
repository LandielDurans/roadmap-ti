import type { LessonProofs } from "../../proofs";

const RECUSA = (corpo: string) =>
  `static void recusaCodigoRepetido(Encomendas encomendas) {\n${corpo}\n}\n`;

export const proofs: LessonProofs = {
  "ligue-o-conteiner": {
    accept: [
      {
        answer: [
          "TestConfiguration",
          "ServiceConnection",
          "postgres:19-alpine",
          "DataJpaTest",
          "Import",
        ],
      },
      {
        answer: ["TestConfiguration", "ServiceConnection", "postgres:19", "DataJpaTest", "Import"],
      },
    ],
    reject: [
      {
        why: "versão que muda sozinha",
        answer: [
          "TestConfiguration",
          "ServiceConnection",
          "postgres:latest",
          "DataJpaTest",
          "Import",
        ],
      },
      {
        why: "sobe a aplicação inteira",
        answer: [
          "TestConfiguration",
          "ServiceConnection",
          "postgres:19",
          "SpringBootTest",
          "Import",
        ],
      },
    ],
  },
  "conte-os-contextos": {
    accept: [
      {
        // Lista de chaves em texto, com os conjuntos ordenados.
        answer: `static int contextos(List<Classe> classes) {
    List<String> vivos = new ArrayList<>();
    int total = 0;
    for (Classe c : classes) {
        String chave = c.fatia() + "|" + new TreeSet<>(c.dubles()) + "|" + new TreeMap<>(c.propriedades());
        if (!vivos.contains(chave)) {
            total++;
            vivos.add(chave);
        }
        if (c.suja()) vivos.remove(chave);
    }
    return total;
}
`,
      },
    ],
    reject: [
      {
        why: "um contexto por classe",
        answer: "static int contextos(List<Classe> classes) {\n    return classes.size();\n}\n",
      },
      {
        why: "só compara com a classe anterior",
        swap: [
          [
            "if (guardados.add(chave)) criados++;",
            "if (!guardados.contains(chave)) { guardados.clear(); guardados.add(chave); criados++; }",
          ],
        ],
      },
      {
        why: "ignora os dublês",
        swap: [["new Chave(c.fatia(), c.dubles(),", "new Chave(c.fatia(), Set.of(),"]],
      },
      { why: "ignora a fatia", swap: [["new Chave(c.fatia(),", `new Chave("",`]] },
      {
        why: "ignora as propriedades",
        swap: [["c.dubles(), c.propriedades())", "c.dubles(), Map.of())"]],
      },
      {
        why: "olha só o nome da propriedade",
        swap: [
          [
            "record Chave(String fatia, Set<String> dubles, Map<String, String> propriedades)",
            "record Chave(String fatia, Set<String> dubles, Set<String> propriedades)",
          ],
          ["c.dubles(), c.propriedades())", "c.dubles(), c.propriedades().keySet())"],
        ],
      },
      { why: "não descarta", swap: [["        if (c.suja()) guardados.remove(chave);\n", ""]] },
      { why: "descarta todos", swap: [["guardados.remove(chave)", "guardados.clear()"]] },
      {
        why: "descarta antes de rodar",
        swap: [
          [
            "        if (guardados.add(chave)) criados++;\n        if (c.suja()) guardados.remove(chave);",
            "        if (c.suja()) guardados.remove(chave);\n        if (guardados.add(chave)) criados++;",
          ],
        ],
      },
      {
        why: "o nome entra na chave",
        swap: [["new Chave(c.fatia(),", "new Chave(c.nome() + c.fatia(),"]],
      },
    ],
  },
  "faca-o-banco-falar": {
    accept: [
      {
        // Uma marca de até onde chegou.
        answer: RECUSA(`    int aceitas = 0;
    try {
        for (int i = 0; i < 2; i++) {
            encomendas.save("X");
            encomendas.flush();
            aceitas++;
        }
    } catch (RuntimeException e) {
        // recusou
    }
    if (aceitas != 1) throw new AssertionError("aceitas: " + aceitas);`),
      },
    ],
    reject: [
      {
        why: "não manda nada ao banco",
        answer: RECUSA(`    encomendas.save("BR1");
    try {
        encomendas.save("BR1");
    } catch (CodigoRepetido e) {
        return;
    }
    throw new AssertionError("aceitou");`),
      },
      {
        why: "captura tudo e passa sempre",
        answer: RECUSA(`    try {
        encomendas.save("BR1");
        encomendas.save("BR1");
        encomendas.flush();
    } catch (CodigoRepetido e) {
    }`),
      },
      {
        why: "deixa a exceção do banco escapar",
        answer: RECUSA(`    encomendas.save("BR1");
    encomendas.flush();
    encomendas.save("BR1");
    encomendas.flush();
    throw new AssertionError("aceitou");`),
      },
      {
        why: "aceita um banco que recusa até a primeira",
        answer: RECUSA(`    encomendas.save("BR1");
    encomendas.save("BR1");
    try {
        encomendas.flush();
    } catch (CodigoRepetido e) {
        return;
    }
    throw new AssertionError("aceitou");`),
      },
      {
        why: "reprova sempre",
        answer: RECUSA(`    encomendas.flush();
    throw new AssertionError("x");`),
      },
    ],
  },
  "quem-deixou-isto-aqui": {
    accept: [{ answer: "0\n1\n0" }],
    reject: [
      { why: "acha que o Spring limpa entre as classes", answer: "0\n0\n0" },
      { why: "acha que o banco é um só", answer: "0\n1\n1" },
    ],
  },
  "verde-por-engano": {
    accept: [{ answer: ["4", "11", "17"] }],
    reject: [
      { why: "marca o status, que é consequência", answer: ["4", "11", "18"] },
      { why: "não vê o teste sem conferência", answer: ["4", "17"] },
    ],
  },
  "a-classe-que-pegaria-sexta": {
    accept: [
      {
        answer: [
          "RANDOM_PORT",
          "MockitoBean",
          "BeforeEach",
          "expectStatus",
          "isEqualTo",
          "isNotFound",
          "saveAndFlush",
        ],
      },
    ],
    reject: [
      {
        why: "limpa depois",
        answer: [
          "RANDOM_PORT",
          "MockitoBean",
          "AfterEach",
          "expectStatus",
          "isEqualTo",
          "isNotFound",
          "saveAndFlush",
        ],
      },
      {
        why: "403 conta que existe",
        answer: [
          "RANDOM_PORT",
          "MockitoBean",
          "BeforeEach",
          "expectStatus",
          "isEqualTo",
          "isForbidden",
          "saveAndFlush",
        ],
      },
      {
        why: "deixa a gravação pendente",
        answer: [
          "RANDOM_PORT",
          "MockitoBean",
          "BeforeEach",
          "expectStatus",
          "isEqualTo",
          "isNotFound",
          "save",
        ],
      },
      {
        why: "sem servidor de verdade",
        answer: [
          "MOCK",
          "MockitoBean",
          "BeforeEach",
          "expectStatus",
          "isEqualTo",
          "isNotFound",
          "saveAndFlush",
        ],
      },
    ],
  },
};
