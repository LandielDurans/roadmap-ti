import { describe, expect, it } from "vitest";
import type {
  FillExercise,
  FindLineExercise,
  MatchExercise,
  NumberExercise,
  OrderExercise,
  PredictExercise,
  QuizExercise,
  TextExercise,
} from "@/domain/lesson";
import {
  checkRules,
  type Grade,
  gradeFill,
  gradeFindLine,
  gradeMatch,
  gradeNumber,
  gradeOrder,
  gradePredict,
  gradeQuiz,
  gradeText,
  readNumber,
  shuffledIndexes,
  squash,
} from "./grading";

const base = {
  id: "ex",
  title: "T",
  prompt: "P",
  level: "pratica" as const,
  hints: ["dica"],
  explain: "por quê",
};

describe("embaralhar", () => {
  it("é uma permutação, igual a cada visita e nunca a ordem certa", () => {
    for (let n = 2; n <= 9; n++)
      for (let k = 0; k < 300; k++) {
        const order = shuffledIndexes(n, `exercicio-${k}`);
        expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
        expect(order).toEqual(shuffledIndexes(n, `exercicio-${k}`));
        expect(order.some((v, i) => v !== i)).toBe(true);
      }
  });
  it("ids diferentes dão ordens diferentes", () => {
    const seen = new Set(
      Array.from({ length: 60 }, (_, k) => shuffledIndexes(4, `e-${k}`).join("")),
    );
    expect(seen.size).toBeGreaterThan(15);
  });
  it("um item ou nenhum não trava", () => {
    expect(shuffledIndexes(1, "x")).toEqual([0]);
    expect(shuffledIndexes(0, "x")).toEqual([]);
  });
});

describe("quiz", () => {
  const single: QuizExercise = {
    ...base,
    kind: "quiz",
    options: [
      { text: "a", correct: false, feedback: "a não, porque X" },
      { text: "b", correct: true, feedback: "b sim" },
      { text: "c", correct: false, feedback: "c não" },
    ],
  };
  const many: QuizExercise = {
    ...single,
    options: single.options.map((o, i) => ({ ...o, correct: i !== 2 })),
  };
  it("uma certa: o erro explica a opção escolhida, sem contar qual é a certa", () => {
    expect(gradeQuiz(single, [])).toMatchObject({ status: "incompleto" });
    expect(gradeQuiz(single, [0])).toEqual({
      status: "errado",
      message: "a não, porque X",
      marks: [false],
    });
    expect(gradeQuiz(single, [1])).toMatchObject({ status: "certo", marks: [true] });
  });
  it("várias certas: precisa de todas e de nenhuma a mais", () => {
    expect(gradeQuiz(many, [1, 0]).status).toBe("certo");
    expect(gradeQuiz(many, [0])).toMatchObject({ status: "errado", marks: [true] });
    expect(gradeQuiz(many, [0]).message).toMatch(/ainda falta/);
    expect(gradeQuiz(many, [0, 1, 2])).toMatchObject({
      status: "errado",
      marks: [true, true, false],
    });
  });
});

describe("lacunas", () => {
  const fill = (
    accept: string[],
    lang: FillExercise["lang"] = "java",
    ignoreCase?: boolean,
  ): FillExercise => ({
    ...base,
    kind: "lacunas",
    lang,
    template: "{{1}}",
    blanks: [{ accept, ignoreCase }],
  });
  const ok = (e: FillExercise, text: string) => gradeFill(e, [text]).status === "certo";

  it("espaço sem efeito não conta", () => {
    for (const t of ["i < n", "i<n", "  i  <  n ", "i <n"])
      expect(ok(fill(["i < n"]), t)).toBe(true);
    expect(ok(fill(["List<List<String>>"]), "List<List<String> >")).toBe(false);
    expect(ok(fill(["int x"]), "intx")).toBe(false);
    expect(ok(fill(["a - -b"]), "a--b")).toBe(false);
    expect(ok(fill(["x = -1"]), "x=-1")).toBe(true);
  });
  it("dentro das aspas, todo espaço conta", () => {
    expect(ok(fill(['join(", ")']), 'join( ", " )')).toBe(true);
    expect(ok(fill(['join(", ")']), 'join(",")')).toBe(false);
    expect(ok(fill([String.raw`"a\" b"`]), String.raw`"a\"b"`)).toBe(false);
  });
  it("no terminal e no CSS o espaço separa coisas diferentes", () => {
    expect(ok(fill(["ls -l"], "bash"), "ls-l")).toBe(false);
    expect(ok(fill(["ls -l"], "bash"), " ls   -l ")).toBe(true);
    expect(ok(fill([".menu .item"], "css"), ".menu.item")).toBe(false);
  });
  it("aspas curvas e travessão do teclado do celular", () => {
    expect(ok(fill(['"oi"']), "\u201coi\u201d")).toBe(true);
    expect(ok(fill(["--all"], "bash"), "\u2014all")).toBe(true);
  });
  it("maiúscula só não conta quando o exercício diz; senão, o retorno avisa", () => {
    expect(ok(fill(["SELECT"], "sql", true), "select")).toBe(true);
    const g = gradeFill(fill(["String"]), ["string"]);
    expect(g.status).toBe("errado");
    expect(g.message).toMatch(/maiúscula/);
  });
  it("aponta a lacuna que falta e a que não bate", () => {
    const e: FillExercise = {
      ...base,
      kind: "lacunas",
      lang: "java",
      template: "{{1}} {{2}} {{3}}",
      blanks: [{ accept: ["a"] }, { accept: ["b", "bb"] }, { accept: ["c"] }],
    };
    expect(gradeFill(e, ["a", " ", ""])).toEqual({
      status: "incompleto",
      message: "Falta preencher as lacunas 2 e 3.",
      marks: [],
    });
    const g = gradeFill(e, ["a", "x", "c"]);
    expect(g).toMatchObject({ status: "errado", marks: [true, false, true] });
    expect(g.message).toContain("lacuna 2");
    expect(gradeFill(e, ["a", "bb", "c"]).status).toBe("certo");
    expect(gradeFill(e, ["x", "y", "c"]).message).toContain("1 e 2");
    expect(gradeFill(e, ["x", "y", "z"]).message).toMatch(/Nenhuma/);
  });
  it("squash não muda o que já está limpo", () => {
    expect(squash("for (int i = 0; i < n; i++)", "java")).toBe("for(int i=0;i<n;i++)");
    expect(squash("echo  a  b", "bash")).toBe("echo a b");
  });
});

describe("ordenar", () => {
  const e: OrderExercise = { ...base, kind: "ordenar", items: ["a", "b", "c", "d"] };
  it("diz até onde está certo e onde quebra", () => {
    expect(gradeOrder(e, [0, 1, 2, 3])).toMatchObject({ status: "certo" });
    const g = gradeOrder(e, [0, 1, 3, 2]);
    expect(g).toMatchObject({ status: "errado", marks: [true, true, false, null] });
    expect(g.message).toMatch(/2 primeiros.*3º/);
    expect(gradeOrder(e, [1, 0, 2, 3])).toMatchObject({ marks: [false, null, null, null] });
    expect(gradeOrder(e, [0, 2, 1, 3]).message).toMatch(/^O 1º item está/);
  });
});

describe("prever", () => {
  const e = (...accept: string[]): PredictExercise => ({
    ...base,
    kind: "prever",
    lang: "java",
    code: "",
    accept,
  });
  const g = (accept: string, mine: string): Grade => gradePredict(e(accept), mine);
  it("espaço no fim da linha e linha vazia no fim não contam; quebra de linha conta", () => {
    expect(g("1\n2", "1  \r\n2\n\n").status).toBe("certo");
    expect(g("1\n2", "1 2").status).toBe("errado");
    expect(g("  x", "x").status).toBe("errado");
    expect(gradePredict(e("a", "b"), "b").status).toBe("certo");
    expect(g("1", "  ").status).toBe("incompleto");
  });
  it("aponta a linha, sem mostrar a saída certa", () => {
    const g1 = g("10\n20\n30", "10\n21\n30");
    expect(g1.message).toMatch(/linha 1 está certa.*linha 2/i);
    expect(g1.message).not.toContain("20");
    expect(g("10\n20\n30", "10\n20").message).toMatch(/imprime mais/);
    expect(g("10", "10\n20").message).toMatch(/para antes/);
    expect(g("Olá, Ana", "olá, ana").message).toMatch(/maiúsculas/);
    expect(g("[1, 2]", "[1,2]").message).toMatch(/espaços/);
    expect(g("10\n20", "11\n20").message).toMatch(/linha 1 já/);
    expect(g("true", "false").message).toMatch(/saída não é essa/);
  });
});

describe("numero", () => {
  const e = (answer: number, tolerance: number, unit: string): NumberExercise => ({
    ...base,
    kind: "numero",
    answer,
    tolerance,
    unit,
  });
  it.each([
    ["3,3", [3.3]],
    ["3.3", [3.3]],
    ["1.234,5", [1234.5]],
    ["1,234.5", [1234.5]],
    ["1.500", [1.5, 1500]],
    ["1.234.567", [1234567]],
    ["0,500", [0.5]],
    ["-2", [-2]],
    ["\u22122,5", [-2.5]],
    ["4,7e3", [4700]],
    ["4,7 × 10³", [4700]],
    ["4,7*10^-3", [0.0047]],
    ["5x1000", [5]],
    [",5", [0.5]],
    ["1.23.4", []],
    ["abc", []],
  ])("lê %s", (raw, values) => {
    expect(readNumber(raw).values).toEqual(values);
  });
  it("vírgula, ponto, unidade escrita e tolerância", () => {
    const r = e(330, 5, "Ω");
    for (const t of ["330", "330 Ω", "330 ohms", "330 \u2126", "327,5", "3,3e2"])
      expect(gradeNumber(r, t).status, t).toBe("certo");
    expect(gradeNumber(r, "336").status).toBe("errado");
    expect(gradeNumber(e(0.3, 0, ""), "0,3").status).toBe("certo");
    expect(gradeNumber(e(1500, 0, "Hz"), "1.500 hz").status).toBe("certo");
    for (const t of ["47", "47 µF", "47 \u03bcF", "47 uF", "47uf"])
      expect(gradeNumber(e(47, 0, "µF"), t).status, t).toBe("certo");
    expect(gradeNumber(e(47, 0, "µF"), "47 F").status).toBe("incompleto");
    for (const [unit, text] of [
      ["s", "15 segundos"],
      ["segundos", "15 s"],
      ["minutos", "15 min"],
      ["h", "15 horas"],
      ["bytes", "15 B"],
      ["reais", "R$ 15,00"],
      ["graus", "15°"],
      ["%", "15 por cento"],
    ] as const)
      expect(gradeNumber(e(15, 0, unit), text).status, text).toBe("certo");
    for (const [unit, text] of [
      ["s", "15 ms"],
      ["minutos", "15 s"],
      ["bytes", "15 b"],
      ["V", "R$ 15"],
    ] as const)
      expect(gradeNumber(e(15, 0, unit), text).status, text).toBe("incompleto");
  });
  it("o que não dá para ler não conta como erro", () => {
    expect(gradeNumber(e(5, 0, "V"), "").status).toBe("incompleto");
    expect(gradeNumber(e(5, 0, "V"), "cinco").status).toBe("incompleto");
    expect(gradeNumber(e(5, 0, "V"), "5000 mV")).toMatchObject({ status: "incompleto" });
    expect(gradeNumber(e(5, 0, "V"), "5000 mV").message).toContain("já em V");
    expect(gradeNumber(e(5, 0, "V"), "10/2").status).toBe("incompleto");
  });
  it("reconhece sinal trocado, ordem de grandeza, arredondamento e direção", () => {
    const v = e(-3.3, 0.05, "V");
    expect(gradeNumber(v, "3,3").message).toMatch(/sinal/);
    expect(gradeNumber(e(0.005, 0.0001, "A"), "5").message).toMatch(/ordem de grandeza/);
    expect(gradeNumber(e(300, 5, "Ω"), "0,3").message).toMatch(/ordem de grandeza/);
    expect(gradeNumber(e(300, 5, "Ω"), "310").message).toMatch(/perto/);
    expect(gradeNumber(e(300, 5, "Ω"), "660").message).toMatch(/acima/);
    expect(gradeNumber(e(300, 5, "Ω"), "110").message).toMatch(/abaixo/);
    expect(gradeNumber(e(0, 0, ""), "7").message).toMatch(/acima/);
  });
});

describe("associar", () => {
  const e: MatchExercise = {
    ...base,
    kind: "associar",
    pairs: [
      { left: "1", right: "um" },
      { left: "2", right: "dois" },
      { left: "3", right: "três" },
    ],
  };
  it("conta o que falta e marca par por par", () => {
    expect(gradeMatch(e, [0, null, null])).toMatchObject({
      status: "incompleto",
      message: "Falta ligar 2 itens.",
    });
    expect(gradeMatch(e, [0, 2, 1])).toMatchObject({
      status: "errado",
      marks: [true, false, false],
    });
    expect(gradeMatch(e, [1, 2, 0]).message).toMatch(/Nenhum/);
    expect(gradeMatch(e, [0, 1, 2]).status).toBe("certo");
  });
});

describe("achar-linha", () => {
  const e = (...lines: number[]): FindLineExercise => ({
    ...base,
    kind: "achar-linha",
    lang: "java",
    code: "a\nb\nc\nd",
    lines,
  });
  it("só acerta com exatamente as linhas do problema", () => {
    expect(gradeFindLine(e(2), []).status).toBe("incompleto");
    expect(gradeFindLine(e(2), [2]).status).toBe("certo");
    expect(gradeFindLine(e(2, 4), [4, 2]).status).toBe("certo");
    expect(gradeFindLine(e(2), [3])).toMatchObject({ status: "errado", marks: [false] });
    expect(gradeFindLine(e(2), [3]).message).toContain("linha 3");
    expect(gradeFindLine({ ...e(2), lang: "texto" }, [3]).message).not.toMatch(/rodar/);
    expect(gradeFindLine(e(2, 4), [2]).message).toMatch(/há outra linha/);
    expect(gradeFindLine(e(2, 4), [2, 3, 4]).message).toMatch(/1 linha marcada faz/);
  });
});

describe("texto", () => {
  const e: TextExercise = {
    ...base,
    kind: "texto",
    starter: "Revise.",
    model: "Você é revisora. Formato: lista.",
    rules: [
      { name: "papel", must: ["^voc[eê] é"], fix: "Diga quem revisa." },
      { name: "sem elogio", mustNot: ["parabéns"], fix: "Tire o elogio." },
      { name: "tamanho", minChars: 10, maxChars: 60, fix: "Entre 10 e 60 caracteres." },
    ],
  };
  it("confere regra por regra e explica a primeira que falta", () => {
    expect(checkRules(e.model, e.rules)).toEqual([true, true, true]);
    expect(checkRules("PARABÉNS", e.rules)).toEqual([false, false, false]);
    expect(checkRules("oi\nVocê é revisora", e.rules)).toEqual([true, true, true]);
    const grade = (text: string, own: number[] = []) => gradeText(e, { text, own });
    expect(grade(e.model).status).toBe("certo");
    expect(grade("Olá, isto é longo o bastante")).toEqual({
      status: "errado",
      message: "Não achei um ponto: Diga quem revisa.",
      marks: [false, true, true],
    });
    expect(grade("oi").message).toMatch(/Não achei 2 pontos/);
    expect(grade(" ").status).toBe("incompleto");
    expect(grade(" Revise. ").status).toBe("incompleto");
  });
  it("quem escreveu certo de outro jeito confirma o ponto; o tamanho continua valendo", () => {
    const text = "Aja como revisora experiente.";
    expect(gradeText(e, { text, own: [] }).status).toBe("errado");
    expect(gradeText(e, { text, own: [0] })).toEqual({
      status: "certo",
      message: "",
      marks: [true, true, true],
    });
    expect(gradeText(e, { text: "curto", own: [0, 2] }).status).toBe("errado");
    expect(gradeText(e, { text: "", own: [0, 1, 2] }).status).toBe("incompleto");
  });
});
