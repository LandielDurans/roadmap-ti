import type { LessonProofs } from "../../proofs";

const IGUAL = (equals: string, hash: string) => `import java.util.*;

class Receita extends Base {
    String titulo;

    Receita(String titulo) { this.titulo = titulo; }

    @Override
    public boolean equals(Object outro) {
        ${equals}
    }

    @Override
    public int hashCode() {
        ${hash}
    }
}
`;
const CONSTANTE = "return 31;";
const CERTO =
  "if (this == outro) return true;\n        return outro instanceof Receita r && getId() != null && getId().equals(r.getId());";

export const proofs: LessonProofs = {
  "um-contexto-em-miniatura": {
    accept: [
      {
        // Um mapa só, com um par de objeto e foto.
        answer: `class Contexto {
    private static class Guardada {
        final Receita receita;
        Linha foto;
        Guardada(Receita receita) { this.receita = receita; this.foto = receita.foto(); }
    }

    private final Banco banco;
    private final Map<Long, Guardada> tudo = new TreeMap<>();

    Contexto(Banco banco) { this.banco = banco; }

    Receita busca(long id) {
        return tudo.computeIfAbsent(id, k -> new Guardada(new Receita(banco.seleciona(k)))).receita;
    }

    void flush() {
        tudo.values().stream().filter(g -> !g.foto.equals(g.receita.foto())).forEach(g -> {
            g.foto = g.receita.foto();
            banco.atualiza(g.foto);
        });
    }
}
`,
      },
    ],
    reject: [
      {
        why: "cada busca vai ao banco e cria outro objeto",
        swap: [["if (receita == null) {", "if (receita == null || true) {"]],
      },
      {
        why: "grava todas, mudadas ou não",
        swap: [["if (!agora.equals(fotos.get(receita.id))) {", "if (agora != null) {"]],
      },
      {
        why: "não tira foto nova, e o segundo flush repete",
        swap: [["                fotos.put(receita.id, agora);\n", ""]],
      },
      {
        why: "esquece as entidades depois de gravar",
        swap: [
          [
            "                fotos.put(receita.id, agora);\n            }\n        }\n",
            "                fotos.put(receita.id, agora);\n            }\n        }\n        gerenciadas.clear();\n",
          ],
        ],
      },
      {
        why: "só olha as porções",
        swap: [
          [
            "!agora.equals(fotos.get(receita.id))",
            "agora.porcoes() != fotos.get(receita.id).porcoes()",
          ],
        ],
      },
      {
        why: "para na primeira que mudou",
        swap: [
          [
            "                fotos.put(receita.id, agora);\n            }\n        }\n",
            "                fotos.put(receita.id, agora);\n                return;\n            }\n        }\n",
          ],
        ],
      },
      {
        why: "nunca grava",
        swap: [["                banco.atualiza(agora);\n", ""]],
      },
    ],
  },
  "os-dois-lados": {
    accept: [{ answer: ["mappedBy", "orphanRemoval", "this", "LAZY"] }],
    reject: [
      {
        why: "EAGER carrega a receita sempre",
        answer: ["mappedBy", "orphanRemoval", "this", "FetchType.EAGER"],
      },
      {
        why: "o dono da coluna precisa receber a receita",
        answer: ["mappedBy", "orphanRemoval", "item", "FetchType.LAZY"],
      },
    ],
  },
  "conte-antes-do-log": {
    accept: [{ answer: "26" }],
    reject: [
      { why: "conta um autor por receita", answer: "41" },
      { why: "esquece as coleções", answer: "6" },
      { why: "esquece os autores", answer: "21" },
    ],
  },
  "igualdade-que-sobrevive": {
    accept: [
      { answer: IGUAL(CERTO, CONSTANTE) },
      {
        // Por extenso, com o getClass do lado fixo no hashCode.
        answer: IGUAL(
          "if (outro == this) return true;\n        if (!(outro instanceof Receita)) return false;\n        Long meu = getId();\n        Long dele = ((Receita) outro).getId();\n        return meu != null && meu.equals(dele);",
          'return "Receita".hashCode();',
        ),
      },
    ],
    reject: [
      {
        why: "o hashCode muda quando o id chega",
        answer: IGUAL(CERTO, "return Objects.hashCode(getId());"),
      },
      {
        why: "sem id, duas receitas novas ficam iguais",
        answer: IGUAL(
          "return outro instanceof Receita r && Objects.equals(getId(), r.getId());",
          CONSTANTE,
        ),
      },
      {
        why: "compara a classe exata e recusa o procurador",
        answer: IGUAL(
          "if (this == outro) return true;\n        if (outro == null || getClass() != outro.getClass()) return false;\n        return getId() != null && getId().equals(((Receita) outro).getId());",
          CONSTANTE,
        ),
      },
      {
        why: "lê o campo do procurador, que está vazio",
        answer: IGUAL(
          "if (this == outro) return true;\n        return outro instanceof Receita r && id != null && id.equals(r.id);",
          CONSTANTE,
        ),
      },
      {
        why: "compara Long com ==, que falha acima de 127",
        answer: IGUAL(
          "if (this == outro) return true;\n        return outro instanceof Receita r && getId() != null && getId() == r.getId();",
          CONSTANTE,
        ),
      },
      {
        why: "o título entra na igualdade",
        answer: IGUAL(
          "if (this == outro) return true;\n        return outro instanceof Receita r && getId() != null && getId().equals(r.getId()) && titulo.equals(r.titulo);",
          CONSTANTE,
        ),
      },
      {
        why: "usa a classe do objeto no hashCode, e a do procurador é outra",
        answer: IGUAL(CERTO, "return getClass().hashCode();"),
      },
      {
        why: "sem id, nem o próprio objeto é igual",
        answer: IGUAL(
          "return outro instanceof Receita r && getId() != null && getId().equals(r.getId());",
          CONSTANTE,
        ),
      },
      {
        why: "outra entidade com o mesmo id fica igual",
        answer: IGUAL(
          "if (this == outro) return true;\n        return outro instanceof Base r && getId() != null && getId().equals(r.getId());",
          CONSTANTE,
        ),
      },
      {
        why: "outro tipo derruba o método",
        answer: IGUAL(
          "if (this == outro) return true;\n        if (outro == null) return false;\n        return getId() != null && getId().equals(((Receita) outro).getId());",
          CONSTANTE,
        ),
      },
    ],
  },
  "idas-ao-banco": {
    accept: [{ answer: "40" }, { answer: "41" }],
    reject: [
      { why: "esquece os pedidos de números", answer: "20" },
      { why: "é o que aconteceria com IDENTITY", answer: "1000" },
    ],
  },
  "revise-a-entidade": {
    accept: [{ answer: ["2", "5", "14"] }],
    reject: [
      { why: "coleção já nasce LAZY", answer: ["2", "5", "14", "17"] },
      { why: "não vê o padrão do @ManyToOne", answer: ["2", "5"] },
    ],
  },
  "a-pagina-em-tres-consultas": {
    accept: [
      {
        answer: `import java.util.*;
import java.util.stream.*;

static List<Cartao> pagina(Consultas c, int numero, int tamanho) {
    var ids = c.ids(numero, tamanho);
    if (ids.isEmpty()) return new ArrayList<>();
    var receitas = c.cabecalhos(ids).stream().collect(Collectors.toMap(Cabecalho::id, r -> r));
    var itens = c.itens(ids).stream().collect(Collectors.groupingBy(Item::receitaId,
            Collectors.mapping(Item::ingrediente, Collectors.toList())));
    return ids.stream().map(receitas::get)
            .map(r -> new Cartao(r.titulo(), r.autor(), itens.getOrDefault(r.id(), List.of())))
            .toList();
}
`,
      },
      {
        // Sem mapa: compara dentro dos laços, mas consulta uma vez só.
        answer: `static List<Cartao> pagina(Consultas c, int numero, int tamanho) {
    List<Cartao> saida = new ArrayList<>();
    List<Long> ids = c.ids(numero, tamanho);
    if (ids.size() == 0) return saida;
    List<Cabecalho> todas = c.cabecalhos(ids);
    List<Item> itens = c.itens(ids);
    for (long id : ids) {
        List<String> nomes = new ArrayList<>();
        for (Item i : itens) if (i.receitaId() == id) nomes.add(i.ingrediente());
        for (Cabecalho r : todas) if (r.id() == id) saida.add(new Cartao(r.titulo(), r.autor(), nomes));
    }
    return saida;
}
`,
      },
    ],
    reject: [
      {
        why: "devolve na ordem do banco",
        answer: `static List<Cartao> pagina(Consultas c, int numero, int tamanho) {
    List<Long> ids = c.ids(numero, tamanho);
    if (ids.isEmpty()) return List.of();
    List<Item> itens = c.itens(ids);
    List<Cartao> saida = new ArrayList<>();
    for (Cabecalho r : c.cabecalhos(ids)) {
        saida.add(new Cartao(r.titulo(), r.autor(),
                itens.stream().filter(i -> i.receitaId() == r.id()).map(Item::ingrediente).toList()));
    }
    return saida;
}
`,
      },
      {
        why: "consulta com a lista vazia",
        swap: [["    if (ids.isEmpty()) return List.of();\n", ""]],
      },
      {
        why: "receita sem ingrediente fica com null",
        swap: [["ingredientes.getOrDefault(id, List.of())", "ingredientes.get(id)"]],
      },
      {
        why: "receita sem ingrediente some da página",
        swap: [
          [
            "        Cabecalho receita = porId.get(id);\n",
            "        Cabecalho receita = porId.get(id);\n        if (!ingredientes.containsKey(id)) continue;\n",
          ],
        ],
      },
      {
        why: "uma consulta de ingredientes por receita",
        answer: `static List<Cartao> pagina(Consultas c, int numero, int tamanho) {
    List<Long> ids = c.ids(numero, tamanho);
    if (ids.isEmpty()) return List.of();
    Map<Long, Cabecalho> porId = new HashMap<>();
    for (Cabecalho r : c.cabecalhos(ids)) porId.put(r.id(), r);
    List<Cartao> saida = new ArrayList<>();
    for (Long id : ids) {
        saida.add(new Cartao(porId.get(id).titulo(), porId.get(id).autor(),
                c.itens(List.of(id)).stream().map(Item::ingrediente).toList()));
    }
    return saida;
}
`,
      },
      {
        why: "ordena os ingredientes",
        swap: [
          [
            "    List<Cartao> cartoes = new ArrayList<>();\n",
            "    ingredientes.values().forEach(Collections::sort);\n    List<Cartao> cartoes = new ArrayList<>();\n",
          ],
        ],
      },
    ],
  },
};
