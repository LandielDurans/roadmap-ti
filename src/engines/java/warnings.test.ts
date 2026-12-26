// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createRunner } from ".";

const runner = createRunner();
const warn = async (body: string, rest = "") => {
  const r = await runner.run({
    code: `public class Main {\n    public static void main(String[] args) {\n${body}\n    }\n${rest}}\n`,
    tests: [],
  });
  expect(["ok", "tempo-esgotado"]).toContain(r.status);
  return r.warnings ?? [];
};

describe("avisos do motor Java", () => {
  it.each([
    ["int x = 1;\nif (x > 5);\n{ x = 2; }", 4, "[empty] empty statement after if"],
    [
      "int x = 1;\nswitch (x) {\ncase 1:\nx++;\ncase 2:\nx--;\n}",
      7,
      "[fallthrough] possible fall-through into case",
    ],
  ])("os do javac -Xlint, com o texto dele: %s", async (body, line, lint) => {
    const w = await warn(body);
    expect(w).toHaveLength(1);
    expect(w[0]).toMatchObject({ line, original: `Main.java:${line}: warning: ${lint}` });
    expect(w[0]?.message).toMatch(new RegExp(`^Linha ${line}: `));
  });

  it.each([
    ['String a = "a", b = "b";\nboolean c = a == b;', 4, "`equals`"],
    ['String a = "a";\nboolean c = a == "b" || a == "c";', 4, "`equals`"],
    ["Integer a = 1, b = 2;\nboolean c = a != b;", 4, "`Integer`"],
    ["int a = 7, b = 2;\ndouble m = a / b;", 4, "parte decimal"],
    ["int a = 7, b = 2;\ndouble m = 1.5 + (double) (a / b);", 4, "parte decimal"],
    ["double m = 7 / 2;", 3, "parte decimal"],
    ["int s = 0;\nfor (int i = 0; i < 3; i++);\n{ s++; }", 4, "`for`"],
    ["int s = 9;\nwhile (s-- > 0);", 4, "`while`"],
  ])("os que a IDE daria: %s", async (body, line, text) => {
    const w = await warn(body);
    expect(w).toHaveLength(1);
    expect(w[0]?.line).toBe(line);
    expect(w[0]?.message).toContain(text);
  });

  it.each([
    'String a = "a";\nboolean c = a == null || a.equals("b");',
    "Integer a = 1;\nboolean c = a == 1;",
    "Object a = 1, b = 2;\nboolean c = a == b;",
    "int a = 7, b = 2;\ndouble m = (double) a / b;\nint q = a / b;\ndouble d = 10 / 2;\ndouble e = a / 2.0;",
    "int x = 1;\nswitch (x) {\ncase 1:\ncase 2:\nx++;\nbreak;\ncase 3: { x = 0; break; }\ndefault:\nx--;\n}",
    "int x = 1;\nint y = switch (x) { case 1 -> 2; default -> 3; };\nif (x > 1) { }",
  ])("código sem problema não recebe aviso: %s", async (body) => {
    expect(await warn(body)).toEqual([]);
  });

  it("olha métodos, construtores, campos, lambdas e classes internas", async () => {
    const w = await warn(
      "Runnable r = () -> { if (args.length > 9); };",
      '    static double m = 7 / 2;\n    static class A {\n        boolean f(String s) { return s == "a"; }\n    }\n    enum E { X { boolean g(String s) { return s != "b"; } } }\n',
    );
    expect(w.map((x) => x.line)).toEqual([3, 5, 7, 9]);
  });

  it("não reprova: o teste continua passando, com o aviso ao lado", async () => {
    const r = await runner.run({
      code: 'static boolean igual(String a) {\n    return a == "x";\n}',
      tests: [{ name: "literal", expr: 'igual("x")', expect: "true" }],
    });
    expect(r.tests[0]?.pass).toBe(true);
    expect(r.warnings?.[0]?.line).toBe(2);
  });

  it("código escondido do exercício não gera aviso", async () => {
    const r = await runner.run({
      setup: "class S {\n    boolean f(String a, String b) { return a == b; }\n}\n",
      code: "static int um() { return 1; }",
      tests: [{ name: "um", expr: "um()", expect: "1" }],
    });
    expect(r.warnings).toBeUndefined();
  });

  it("executar um arquivo sem `main` explica por que nada saiu", async () => {
    const r = await runner.run({ code: "static int um() { return 1; }", tests: [] });
    expect(r.status).toBe("ok");
    expect(r.warnings?.[0]?.message).toContain("não tem `main`");
  });
});
