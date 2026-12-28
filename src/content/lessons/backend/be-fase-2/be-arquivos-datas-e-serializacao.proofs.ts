import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "temporario-e-troca": {
    accept: [{ answer: ["pronto.getParent()", "try", "move", "ATOMIC_MOVE"] }],
    reject: [
      { why: "copia em vez de trocar", answer: ["pasta", "try", "copy", "ATOMIC_MOVE"] },
      { why: "não troca de uma vez", answer: ["pasta", "try", "move", "REPLACE_EXISTING"] },
      { why: "não fecha o arquivo lido", answer: ["pasta", "for", "move", "ATOMIC_MOVE"] },
    ],
  },
  "as-parcelas-do-carne": {
    accept: [
      {
        // com stream e if
        answer: `import java.time.*;
import java.util.*;
import java.util.stream.*;

static List<LocalDate> vencimentos(LocalDate primeiro, int parcelas) {
    return IntStream.range(0, parcelas).mapToObj(i -> {
        LocalDate d = primeiro.plusMonths(i);
        while (d.getDayOfWeek() == DayOfWeek.SATURDAY || d.getDayOfWeek() == DayOfWeek.SUNDAY) {
            d = d.plusDays(1);
        }
        return d;
    }).toList();
}
`,
      },
      {
        // calcula o dia pelo tamanho do mês
        answer: `import java.time.*;
import java.util.*;

static List<LocalDate> vencimentos(LocalDate primeiro, int parcelas) {
    LocalDate[] datas = new LocalDate[parcelas];
    LocalDate mes = primeiro.withDayOfMonth(1);
    for (int i = 0; i < parcelas; i++) {
        int dia = Math.min(primeiro.getDayOfMonth(), mes.lengthOfMonth());
        LocalDate data = mes.withDayOfMonth(dia);
        int semana = data.getDayOfWeek().getValue();
        datas[i] = semana > 5 ? data.plusDays(8 - semana) : data;
        mes = mes.plusMonths(1);
    }
    return Arrays.asList(datas);
}
`,
      },
    ],
    reject: [
      {
        why: "soma um mês por vez e esquece o dia 31",
        answer: `import java.time.*;
import java.util.*;

static List<LocalDate> vencimentos(LocalDate primeiro, int parcelas) {
    List<LocalDate> datas = new ArrayList<>();
    LocalDate data = primeiro;
    for (int i = 0; i < parcelas; i++) {
        int semana = data.getDayOfWeek().getValue();
        datas.add(semana > 5 ? data.plusDays(8 - semana) : data);
        data = data.plusMonths(1);
    }
    return datas;
}
`,
      },
      {
        why: "soma 30 dias no lugar de um mês",
        swap: [["primeiro.plusMonths(i)", "primeiro.plusDays(30L * i)"]],
      },
      {
        why: "o ajuste do fim de semana desloca as outras parcelas",
        answer: `import java.time.*;
import java.util.*;

static List<LocalDate> vencimentos(LocalDate primeiro, int parcelas) {
    int semanaInicial = primeiro.getDayOfWeek().getValue();
    LocalDate base = semanaInicial > 5 ? primeiro.plusDays(8 - semanaInicial) : primeiro;
    List<LocalDate> datas = new ArrayList<>();
    for (int i = 0; i < parcelas; i++) {
        LocalDate data = base.plusMonths(i);
        int semana = data.getDayOfWeek().getValue();
        datas.add(semana > 5 ? data.plusDays(8 - semana) : data);
    }
    return datas;
}
`,
      },
      {
        why: "volta para a sexta em vez de passar para a segunda",
        swap: [["case SATURDAY -> data.plusDays(2);", "case SATURDAY -> data.minusDays(1);"]],
      },
      {
        why: "esquece o domingo",
        swap: [["        case SUNDAY -> data.plusDays(1);\n", ""]],
      },
      {
        why: "não ajusta o fim de semana da primeira",
        swap: [
          [
            "datas.add(diaUtil(primeiro.plusMonths(i)));",
            "datas.add(i == 0 ? primeiro : diaUtil(primeiro.plusMonths(i)));",
          ],
        ],
      },
    ],
  },
  "as-vendas-de-marco": {
    accept: [{ answer: "4" }, { answer: "4 vendas" }],
    reject: [
      { why: "agrupa pela data em UTC", answer: "3" },
      { why: "esquece as vendas da noite de 31 de março", answer: "2" },
      { why: "conta a meia-noite de 1º de abril", answer: "5" },
      { why: "conta todas", answer: "6" },
    ],
  },
  "o-dto-do-parceiro": {
    accept: [
      { answer: ["JsonProperty", "LocalDate", "Instant", "Optional<Integer>"] },
      { answer: ["@JsonProperty", "LocalDate", "ZonedDateTime", "Integer"] },
    ],
    reject: [
      {
        why: "a venda à vista vira zero parcelas ou derruba a leitura, conforme a versão do Jackson",
        answer: ["JsonProperty", "LocalDate", "Instant", "int"],
      },
      {
        why: "um dia de calendário guardado como instante",
        answer: ["JsonProperty", "Instant", "Instant", "Integer"],
      },
      {
        why: "perde o momento exato do pagamento",
        answer: ["JsonProperty", "LocalDate", "LocalDate", "Integer"],
      },
    ],
  },
  "importe-em-fluxo": {
    accept: [
      {
        // sem exceção no caminho normal: quebra a data em pedaços e confere tudo antes
        answer: `static int importa(Iterator<String> linhas, Consumer<Lancamento> saida) {
    int puladas = 0;
    while (linhas.hasNext()) {
        Optional<Lancamento> lido = le(linhas.next().split(";", -1));
        if (lido.isPresent()) saida.accept(lido.get());
        else puladas++;
    }
    return puladas;
}

static Optional<Lancamento> le(String[] campos) {
    if (campos.length != 3) return Optional.empty();
    try {
        String[] data = campos[2].split("/");
        LocalDate vencimento = LocalDate.of(
                Integer.parseInt(data[2]), Integer.parseInt(data[1]), Integer.parseInt(data[0]));
        return Optional.of(new Lancamento(campos[0], Integer.parseInt(campos[1]), vencimento));
    } catch (RuntimeException e) {
        return Optional.empty();
    }
}
`,
      },
      {
        // marca de sucesso no lugar do continue, e sem conferir o tamanho: o catch pega o índice
        answer: `static final DateTimeFormatter BR = DateTimeFormatter.ofPattern("dd/MM/uuuu");

static int importa(Iterator<String> linhas, Consumer<Lancamento> saida) {
    int[] puladas = {0};
    linhas.forEachRemaining(linha -> {
        Lancamento lido = null;
        try {
            String[] c = linha.split(";");
            LocalDate d = LocalDate.parse(c[2], BR);
            if (c.length == 3 && BR.format(d).equals(c[2])) {
                lido = new Lancamento(c[0], Integer.parseInt(c[1]), d);
            }
        } catch (ArrayIndexOutOfBoundsException | NumberFormatException | DateTimeParseException e) {
            lido = null;
        }
        if (lido == null) puladas[0]++;
        else saida.accept(lido);
    });
    return puladas[0];
}
`,
      },
    ],
    reject: [
      {
        why: "aceita 31/04 como 30/04",
        swap: [["if (!vencimento.format(BR).equals(campos[2]))", "if (vencimento == null)"]],
      },
      {
        why: "junta tudo na memória antes de entregar",
        swap: [
          [
            "    int puladas = 0;\n",
            "    int puladas = 0;\n    List<Lancamento> todos = new ArrayList<>();\n",
          ],
          ["        saida.accept(lido);", "        todos.add(lido);"],
          ["    return puladas;", "    todos.forEach(saida);\n    return puladas;"],
        ],
      },
      {
        why: "conta a falha de quem grava como linha pulada",
        swap: [
          ["lido = le(linhas.next());", "lido = le(linhas.next()); saida.accept(lido);"],
          ["        saida.accept(lido);\n", ""],
        ],
      },
      {
        why: "aceita campos a mais",
        swap: [["campos.length != 3", "campos.length < 3"]],
      },
      {
        why: "para na primeira linha torta",
        swap: [["            continue;", "            break;"]],
      },
      {
        why: "não conta as puladas",
        swap: [["            puladas++;\n", ""]],
      },
      {
        why: "transforma centavos ruins em zero",
        answer: `static final DateTimeFormatter BR = DateTimeFormatter.ofPattern("dd/MM/uuuu");

static int importa(Iterator<String> linhas, Consumer<Lancamento> saida) {
    int puladas = 0;
    while (linhas.hasNext()) {
        String[] c = linhas.next().split(";");
        if (c.length != 3) { puladas++; continue; }
        int centavos = 0;
        try { centavos = Integer.parseInt(c[1]); } catch (NumberFormatException e) { centavos = 0; }
        LocalDate d;
        try { d = LocalDate.parse(c[2], BR); } catch (DateTimeException e) { puladas++; continue; }
        if (!d.format(BR).equals(c[2])) { puladas++; continue; }
        saida.accept(new Lancamento(c[0], centavos, d));
    }
    return puladas;
}
`,
      },
    ],
  },
  "nao-saia-da-pasta": {
    accept: [
      { answer: ["normalize", "startsWith", " pasta "] },
      { answer: ["normalize()", "startsWith()", "pasta"] },
    ],
    reject: [
      { why: "não resolve os dois pontos", answer: ["toAbsolutePath", "startsWith", "pasta"] },
      { why: "procura a pasta em qualquer lugar", answer: ["normalize", "contains", "pasta"] },
      { why: "compara com o próprio nome", answer: ["normalize", "startsWith", "nome"] },
    ],
  },
  "a-revisao-do-importador": {
    accept: [{ answer: ["34", "30", "15", "10"] }],
    reject: [
      { why: "não vê o fuso", answer: ["10", "15", "34"] },
      { why: "acusa a escrita em UTF-8, que está certa", answer: ["10", "15", "16", "30", "34"] },
      {
        why: "acusa o vencimento, que é data de calendário",
        answer: ["10", "15", "25", "30", "34"],
      },
      { why: "acusa a troca em vez do caminho recebido", answer: ["15", "20", "30", "34"] },
    ],
  },
};
