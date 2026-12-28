// Correção dos exercícios de resposta (ADR 0011). Funções puras: a tela e o juiz das aulas usam
// as mesmas. Generosa com digitação (espaço, vírgula decimal, aspas curvas do celular), exata no
// que o exercício ensina. O retorno diz o que falhou e onde olhar, nunca a resposta.
import type {
  CodeLang,
  FillExercise,
  FindLineExercise,
  MatchExercise,
  NumberExercise,
  OrderExercise,
  PredictExercise,
  QuizExercise,
  TextExercise,
} from "@/domain/lesson";

export interface Grade {
  /** "incompleto": falta responder ou não deu para ler. Não conta como tentativa. */
  status: "certo" | "errado" | "incompleto";
  /** Vazia quando está certo. Pode ter `código` entre crases. */
  message: string;
  /** Certo ou errado de cada item da resposta, na ordem dela; null = sem julgamento. */
  marks: (boolean | null)[];
}

/** Sem mensagem: ao acertar, quem fala é a explicação do exercício. */
const right = (marks: (boolean | null)[] = []): Grade => ({ status: "certo", message: "", marks });
const wrong = (message: string, marks: (boolean | null)[] = []): Grade => ({
  status: "errado",
  message,
  marks,
});
const incomplete = (message: string): Grade => ({ status: "incompleto", message, marks: [] });

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "1", "1 e 3", "1, 2 e 4" */
function listOf(numbers: readonly number[]): string {
  const last = numbers.at(-1) ?? "";
  return numbers.length > 1 ? `${numbers.slice(0, -1).join(", ")} e ${last}` : String(last);
}

// ---------- Ordem embaralhada ----------

/**
 * Posições de 0 a `n - 1` embaralhadas. Mesmo id, mesma ordem: a tela não muda entre visitas.
 * Nunca devolve a ordem original (com 2 itens ou mais).
 */
export function shuffledIndexes(n: number, id: string): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  // FNV-1a do id como semente de um xorshift: basta parecer sorteado e ser sempre igual.
  let seed = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) seed = Math.imul(seed ^ id.charCodeAt(i), 0x01000193);
  const random = (max: number) => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) % max;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = random(i + 1);
    [order[i], order[j]] = [order[j] as number, order[i] as number];
  }
  if (order.every((v, i) => v === i)) order.push(...order.splice(0, 1));
  return order;
}

// ---------- Texto digitado ----------

/** Desfaz o que o teclado do celular troca sozinho: aspas curvas, travessão e reticências. */
function typed(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2014/g, "--")
    .replace(/\u2026/g, "...")
    .replace(/\u00a0/g, " ");
}

/** Linguagens em que o espaço entre símbolos não muda nada (`a+b` e `a + b`). */
const LOOSE: ReadonlySet<CodeLang> = new Set(["java", "js", "ts", "c", "python", "sql", "json"]);
const STRING_LITERAL = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/;
/** Juntos, estes símbolos viram outro operador: aqui o espaço conta. */
const OPERATORS = new Set(
  "++ -- && || == != <= >= << >> += -= *= /= %= &= |= ^= -> => // /* */ :: ** ?? ?. ..".split(" "),
);

/** Só o que importa num trecho de código curto: aspas intactas, espaço sem efeito fora. */
export function squash(text: string, lang: CodeLang): string {
  const clean = typed(text).trim().replace(/\s+/g, " ");
  if (!LOOSE.has(lang)) return clean;
  return clean
    .split(STRING_LITERAL)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(/ /g, (_, at: number) => {
            const before = part[at - 1] ?? "";
            const after = part[at + 1] ?? "";
            const words = /[\p{L}\p{N}_$]/u;
            const splitsWords = words.test(before) && words.test(after);
            return splitsWords || OPERATORS.has(before + after) ? " " : "";
          }),
    )
    .join("");
}

/** Saída de programa: espaço no fim da linha e linha vazia no fim não contam. */
function outputLines(text: string): string[] {
  return typed(text)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trimEnd()
    .split("\n");
}

// ---------- Um corretor por tipo ----------

/** `answer`: posições das opções marcadas. */
export function gradeQuiz(e: QuizExercise, answer: readonly number[]): Grade {
  const many = e.options.filter((o) => o.correct).length > 1;
  if (answer.length === 0)
    return incomplete(many ? "Marque pelo menos uma opção." : "Escolha uma opção.");
  const marks = answer.map((i) => e.options[i]?.correct === true);
  const extra = marks.filter((ok) => !ok).length;
  const missing = e.options.some((o, i) => o.correct && !answer.includes(i));
  if (!many) {
    const feedback = e.options[answer[0] ?? -1]?.feedback ?? "";
    return extra > 0 ? wrong(feedback, marks) : right(marks);
  }
  if (extra > 0)
    return wrong(
      `${count(extra, "opção marcada não se sustenta", "opções marcadas não se sustentam")}. O motivo está escrito na própria opção.`,
      marks,
    );
  if (missing) return wrong("O que você marcou está certo, mas ainda falta opção.", marks);
  return right(marks);
}

/** `answer`: o texto de cada lacuna, na ordem de `blanks`. */
export function gradeFill(e: FillExercise, answer: readonly string[]): Grade {
  const empty = e.blanks.flatMap((_, i) => ((answer[i] ?? "").trim() === "" ? [i + 1] : []));
  if (empty.length > 0)
    return incomplete(
      empty.length === 1
        ? e.blanks.length === 1
          ? "Preencha a lacuna."
          : `Falta preencher a lacuna ${empty[0]}.`
        : `Falta preencher as lacunas ${listOf(empty)}.`,
    );
  const compare = (i: number, ignoreCase: boolean) => {
    const norm = (s: string) => {
      const t = squash(s, e.lang);
      return ignoreCase ? t.toLowerCase() : t;
    };
    const mine = norm(answer[i] ?? "");
    return e.blanks[i]?.accept.some((a) => norm(a) === mine) === true;
  };
  const marks = e.blanks.map((b, i) => compare(i, b.ignoreCase === true));
  const bad = marks.flatMap((ok, i) => (ok ? [] : [i + 1]));
  if (bad.length === 0) return right(marks);
  const where = (n: number) => (e.blanks.length === 1 ? "A lacuna" : `A lacuna ${n}`);
  const onlyCase = bad.find((n) => compare(n - 1, true));
  if (onlyCase !== undefined)
    return wrong(
      `${where(onlyCase)} só erra em maiúscula ou minúscula, e aqui isso faz diferença.`,
      marks,
    );
  if (bad.length === 1)
    return wrong(
      e.blanks.length === 1
        ? "Ainda não é isso. Releia a linha inteira com a sua resposta no lugar."
        : `A lacuna ${bad[0]} ainda não bate; o resto está certo. Releia a linha dela inteira.`,
      marks,
    );
  return wrong(
    bad.length === marks.length
      ? "Nenhuma lacuna bateu ainda. Comece pela que você tem mais certeza e releia o enunciado."
      : `As lacunas ${listOf(bad)} ainda não batem.`,
    marks,
  );
}

/** `answer`: posições de `items`, na ordem em que a pessoa deixou. */
export function gradeOrder(e: OrderExercise, answer: readonly number[]): Grade {
  const ok = e.items.map((item, i) => e.items[answer[i] ?? -1] === item);
  const breaksAt = ok.indexOf(false);
  if (breaksAt < 0) return right(ok);
  const marks = ok.map((_, i) => (i < breaksAt ? true : i === breaksAt ? false : null));
  if (breaksAt === 0)
    return wrong(
      "O primeiro item ainda não é esse. Procure o que não depende de nenhum outro.",
      marks,
    );
  return wrong(
    `${breaksAt === 1 ? "O 1º item está" : `Os ${breaksAt} primeiros estão`} no lugar. A ordem quebra no ${breaksAt + 1}º: o que precisa vir logo depois do ${breaksAt}º?`,
    marks,
  );
}

/** `answer`: a saída que a pessoa previu. */
export function gradePredict(e: PredictExercise, answer: string): Grade {
  if (answer.trim() === "") return incomplete("Escreva o que aparece na tela.");
  const mine = outputLines(answer);
  /** Linhas iguais desde o começo. */
  const prefix = (real: readonly string[]) => {
    const at = mine.findIndex((l, i) => l !== real[i]);
    return at < 0 ? mine.length : at;
  };
  const best = e.accept
    .map(outputLines)
    .reduce<string[]>((a, b) => (a.length > 0 && prefix(a) >= prefix(b) ? a : b), []);
  const same = prefix(best);
  if (same === mine.length && same === best.length) return right();
  if (same === mine.length)
    return wrong(
      `${same === 1 ? "A linha que você escreveu está certa" : `As ${same} linhas que você escreveu estão certas`}, mas o programa ainda imprime mais.`,
    );
  if (same === best.length)
    return wrong(
      `${same === 1 ? "A primeira linha está certa" : `As ${same} primeiras linhas estão certas`}, mas o programa para antes do que você escreveu.`,
    );
  const line = best.length > 1 || mine.length > 1 ? `a linha ${same + 1}` : "a saída";
  const [a, b] = [mine[same] ?? "", best[same] ?? ""];
  if (a.toLowerCase() === b.toLowerCase())
    return wrong(`Quase: em ${line}, confira maiúsculas e minúsculas.`);
  if (a.replace(/\s/g, "") === b.replace(/\s/g, ""))
    return wrong(`Quase: em ${line}, a diferença está nos espaços.`);
  if (same > 0)
    return wrong(
      `${same === 1 ? "A linha 1 está certa" : `Até a linha ${same} está certo`}. A linha ${same + 1} sai diferente: veja quanto vale cada variável nesse momento.`,
    );
  return wrong(
    line === "a saída"
      ? "A saída não é essa. Siga o código linha a linha e anote quanto vale cada variável."
      : "A linha 1 já sai diferente. Siga o código linha a linha e anote quanto vale cada variável.",
  );
}

export interface ReadNumber {
  /** Leituras possíveis: "1.500" pode ser mil e quinhentos ou um e meio. Vazio = ilegível. */
  values: number[];
  /** O que sobrou depois do número. */
  unit: string;
}

/** Lê número com vírgula ou ponto decimal, milhar, sinal, `e-3` e `× 10^-3`. */
export function readNumber(raw: string): ReadNumber {
  const text = raw
    .replace(/10([⁺⁻⁰¹²³⁴-⁹]+)/, "10^$1")
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .replace(/[\u2212\u2013\u2014]/g, "-")
    .replace(/[x×*·⋅]10\^([+-]?\d+)/i, "e$1");
  const m = /^([+-]?)(\d[\d.,]*|[.,]\d+)(e[+-]?\d+)?(.*)$/i.exec(text);
  if (!m) return { values: [], unit: text };
  const [, sign = "", digits = "", exp = "", unit = ""] = m;
  const seps = digits.match(/[.,]/g) ?? [];
  const grouped = /^\d{1,3}(?:[.,]\d{3})+$/.test(digits) && !/^0/.test(digits);
  let plain: string[];
  if (seps.length === 0) plain = [digits];
  else if (new Set(seps).size === 2) {
    // O último separador é o decimal; o outro é o milhar.
    const at = Math.max(digits.lastIndexOf("."), digits.lastIndexOf(","));
    plain = [`${digits.slice(0, at).replace(/[.,]/g, "")}.${digits.slice(at + 1)}`];
  } else if (seps.length > 1) plain = grouped ? [digits.replace(/[.,]/g, "")] : [];
  else {
    plain = [digits.replace(",", ".")];
    if (grouped) plain.push(digits.replace(/[.,]/, ""));
  }
  return { values: plain.map((p) => Number(`${sign}${p}${exp}`)).filter(Number.isFinite), unit };
}

/** Unidade por extenso ou abreviada: as duas dizem a mesma coisa. */
const UNIT_NAMES: readonly [RegExp, string][] = [
  [/^(seg|segundos?)$/i, "s"],
  [/^milissegundos?$/i, "ms"],
  [/^(mins?|minutos?)$/i, "min"],
  [/^(hs|hrs?|horas?)$/i, "h"],
  [/^(bytes?|Bytes?|B)$/, "byte"],
  [/^(reais|real|R\$)$/i, "R$"],
  [/^(°|º|graus?)$/i, "°"],
  [/^(%|porcento)$/i, "%"],
];
/** Teclado comum não tem `µ`: `uF` e `us` valem `µF` e `µs`. */
const unitKey = (unit: string) => {
  const key = unit
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .replace(/ohms?/i, "Ω")
    .replace(/^[uμ](?=[A-Za-zΩ]$)/, "μ");
  return UNIT_NAMES.find(([re]) => re.test(key))?.[1] ?? key;
};

/** `answer`: o que a pessoa digitou. */
export function gradeNumber(e: NumberExercise, answer: string): Grade {
  if (answer.trim() === "") return incomplete("Escreva um número.");
  const { values, unit } = readNumber(
    unitKey(e.unit) === "R$" ? answer.replace(/^\s*R\$/i, "") : answer,
  );
  if (values.length === 0) return incomplete("Escreva só o número, por exemplo 3,3.");
  if (unit !== "" && unitKey(unit).toLowerCase() !== unitKey(e.unit).toLowerCase())
    return incomplete(
      e.unit
        ? `Não reconheci "${unit}". Escreva só o número, já em ${e.unit}.`
        : `Não reconheci "${unit}". Escreva só o número.`,
    );
  const size = Math.abs(e.answer);
  /** Folga mínima para 0,1 + 0,2 não virar erro. */
  const tolerance = e.tolerance + Math.max(1, size) * 1e-9;
  const hits = (v: number, slack = tolerance) => Math.abs(v - e.answer) <= slack;
  if (values.some((v) => hits(v))) return right();
  if (values.some((v) => hits(-v)))
    return wrong("O valor bate, mas o sinal está trocado. Veja quem é subtraído de quem.");
  const powers = Array.from({ length: 24 }, (_, i) => (i < 12 ? i - 12 : i - 11));
  const slack = Math.max(tolerance, size * 0.005);
  if (size > 0 && values.some((v) => powers.some((p) => hits(v * 10 ** p, slack))))
    return wrong(
      `Os algarismos batem, a ordem de grandeza não. Confira os prefixos (mili, quilo, mega)${e.unit ? ` e responda em ${e.unit}` : ""}.`,
    );
  if (values.some((v) => hits(v, Math.max(3 * tolerance, size * 0.05))))
    return wrong("Chegou perto. Confira os arredondamentos no meio da conta.");
  return wrong(
    `Seu valor ficou ${(values[0] ?? 0) > e.answer ? "acima" : "abaixo"} do esperado. Refaça a conta conferindo a unidade de cada termo.`,
  );
}

/** `answer`: para cada par, a posição do `right` escolhido; null = vazio. */
export function gradeMatch(e: MatchExercise, answer: readonly (number | null)[]): Grade {
  const empty = e.pairs.filter((_, i) => (answer[i] ?? null) === null).length;
  if (empty > 0) return incomplete(`Falta ligar ${count(empty, "item", "itens")}.`);
  const marks = e.pairs.map((p, i) => e.pairs[answer[i] ?? -1]?.right === p.right);
  const bad = marks.filter((ok) => !ok).length;
  if (bad === 0) return right(marks);
  return wrong(
    bad === marks.length
      ? "Nenhum par bateu ainda. Comece pelo que você conhece melhor."
      : `${count(marks.length - bad, "par está certo", "pares estão certos")}. Troque os outros ${bad} entre si.`,
    marks,
  );
}

/** `answer`: números das linhas marcadas (1 = primeira). */
export function gradeFindLine(e: FindLineExercise, answer: readonly number[]): Grade {
  if (answer.length === 0) return incomplete("Marque a linha que tem o problema.");
  const marks = answer.map((l) => e.lines.includes(l));
  const hits = marks.filter(Boolean).length;
  const extra = marks.length - hits;
  if (extra === 0 && hits === e.lines.length) return right(marks);
  if (extra === 0)
    return wrong("O que você marcou está certo, mas há outra linha com problema.", marks);
  if (hits > 0)
    return wrong(
      `Você achou o problema, mas ${count(extra, "linha marcada faz", "linhas marcadas fazem")} o que deveria.`,
      marks,
    );
  return wrong(
    answer.length === 1
      ? `A linha ${answer[0]} ${
          e.lang === "texto"
            ? "não tem o problema pedido. Releia o enunciado e procure a frase que o contraria."
            : "faz o que deveria. Pergunte de cada linha: o que acontece se ela rodar com o pior valor possível?"
        }`
      : e.lang === "texto"
        ? "Nenhuma das linhas marcadas tem o problema pedido."
        : "As linhas marcadas fazem o que deveriam. O problema está em outro ponto.",
    marks,
  );
}

type TextRule = TextExercise["rules"][number];

/** O tamanho pedido é o único ponto que a plataforma confere sem risco de se enganar. */
export const fitsSize = (text: string, r: TextRule): boolean =>
  text.trim().length >= (r.minChars ?? 0) &&
  text.length <= (r.maxChars ?? Number.POSITIVE_INFINITY);

/** Regras de estrutura, na ordem do exercício: true = encontrada no texto. */
export function checkRules(text: string, rules: TextExercise["rules"]): boolean[] {
  return rules.map(
    (r) =>
      (r.must ?? []).every((re) => new RegExp(re, "imu").test(text)) &&
      !(r.mustNot ?? []).some((re) => new RegExp(re, "imu").test(text)) &&
      fitsSize(text, r),
  );
}

export interface TextAnswer {
  text: string;
  /**
   * Regras que a pessoa confirmou por conta própria. A busca é por palavras, e quem escreveu certo de
   * outro jeito não pode ficar preso.
   */
  own: readonly number[];
}

/** Confere só a estrutura. Regra confirmada pela pessoa vale, menos a de tamanho. */
export function gradeText(e: TextExercise, { text, own }: TextAnswer): Grade {
  if (text.trim() === "" || text.trim() === e.starter.trim())
    return incomplete("Escreva o seu texto.");
  const marks = checkRules(text, e.rules).map(
    (ok, i) => ok || (own.includes(i) && fitsSize(text, e.rules[i] as TextRule)),
  );
  const missing = e.rules.filter((_, i) => !marks[i]);
  const [first] = missing;
  if (!first) return right(marks);
  return wrong(
    missing.length === 1
      ? `Não achei um ponto: ${first.fix}`
      : `Não achei ${missing.length} pontos. Comece por este: ${first.fix}`,
    marks,
  );
}
