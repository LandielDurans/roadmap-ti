// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RunRequest } from "@/application/practice/runner";
import { createRunner } from ".";

const runner = createRunner();
const run = (code: string, more: Partial<RunRequest> = {}) =>
  runner.run({ code, tests: [], ...more });
/** Corpo de um `main` numa classe `Main`. */
const main = (body: string, imports = "") =>
  `${imports}public class Main {\n    public static void main(String[] args) {\n${body}\n    }\n}\n`;

describe("formas aceitas", () => {
  it("classe Main com main", async () => {
    const r = await run(main('System.out.println("Olá");'));
    expect(r).toEqual({ status: "ok", stdout: "Olá\n", tests: [] });
  });

  it("várias classes, com o main fora da Main", async () => {
    const r = await run(
      "class Conta { double saldo = 10; }\nclass App { public static void main(String[] a) { System.out.println(new Conta().saldo); } }",
    );
    expect(r.stdout).toBe("10.0\n");
  });

  it("arquivo compacto, com void main() e métodos soltos", async () => {
    const r = await run(
      "int dobro(int x) { return x * 2; }\nvoid main() {\n    System.out.println(dobro(21));\n    List<Integer> l = List.of(1);\n    System.out.println(l);\n}",
      { tests: [{ name: "dobro", expr: "dobro(4)", expect: "8" }] },
    );
    expect(r.tests).toEqual([{ name: "dobro", pass: true }]);
    expect((await run("void main() { System.out.println(1); }")).stdout).toBe("1\n");
  });

  it("só métodos static, testados por expressão", async () => {
    const r = await run("static int soma(int a, int b) {\n    return a + b;\n}", {
      tests: [
        { name: "soma dois números", expr: "soma(2, 3)", expect: "5" },
        { name: "aceita negativos", expr: "soma(-2, -3)", expect: "-5" },
      ],
    });
    expect(r.status).toBe("ok");
    expect(r.tests.map((t) => t.pass)).toEqual([true, true]);
  });

  it("só classes, sem main nem Main", async () => {
    const r = await run("record Ponto(int x, int y) { int soma() { return x + y; } }", {
      tests: [
        { name: "toString", expr: "new Ponto(1, 2)", expect: "Ponto[x=1, y=2]" },
        { name: "soma", expr: "new Ponto(1, 2).soma()", expect: "3" },
        { name: "igualdade", expr: "new Ponto(1, 2).equals(new Ponto(1, 2))", expect: "true" },
      ],
    });
    expect(r.tests.every((t) => t.pass)).toBe(true);
  });

  it("expressão em bloco, para preparar objetos antes de conferir", async () => {
    const r = await run(
      "class Conta { private int saldo; void deposita(int v) { saldo += v; } int saldo() { return saldo; } }",
      {
        tests: [
          {
            name: "dois depósitos",
            expr: "{ Conta c = new Conta(); c.deposita(10); c.deposita(5); return c.saldo(); }",
            expect: "15",
          },
          {
            name: "importados sem escrever import",
            expr: "new ArrayList<>(List.of(3, 1)).size()",
            expect: "2",
          },
        ],
      },
    );
    expect(r.tests.map((t) => [t.pass, t.got])).toEqual([
      [true, undefined],
      [true, undefined],
    ]);
  });

  it("bloco de teste com variável usada várias vezes, lambda e try/catch", async () => {
    const r = await run("class Fila { int n; int entra() { return ++n; } }", {
      tests: [
        {
          name: "junta com texto",
          expr: '{ Fila f = new Fila(); return f.entra() + " " + f.entra() + " " + f.entra(); }',
          expect: "1 2 3",
        },
        {
          name: "lambda usa a variável do bloco",
          expr: "{ Fila f = new Fila(); Supplier<Integer> s = () -> f.entra() + f.entra(); return s.get() + s.get(); }",
          expect: "10",
        },
        {
          name: "espera a exceção",
          expr: '{ try { List.of(1).add(2); return "aceitou"; } catch (UnsupportedOperationException e) { return "recusou"; } }',
          expect: "recusou",
        },
      ],
    });
    expect(r.tests.map((t) => [t.pass, t.got])).toEqual(Array(3).fill([true, undefined]));
  });

  it("o teste enxerga o que é private na classe Main", async () => {
    const r = await run("public class Main { private static int x = 7; }", {
      tests: [{ name: "x", expr: "x", expect: "7" }],
    });
    expect(r.tests[0]?.pass).toBe(true);
  });

  it("cada teste começa com os campos static do zero", async () => {
    const t = { expr: "proximo()", expect: "1" };
    const r = await run("static int n = 0;\nstatic int proximo() { return ++n; }", {
      tests: [
        { name: "a", ...t },
        { name: "b", ...t },
      ],
    });
    expect(r.tests.map((x) => x.pass)).toEqual([true, true]);
  });

  it("setup fica escondido: a linha do erro continua sendo a do código da pessoa", async () => {
    const setup = "import java.util.*;\nclass Produto {\n    int preco = 3;\n}\n";
    const bad = await run('public class Main {\n    int x = "a";\n}', { setup });
    expect(bad.error?.line).toBe(2);
    expect(bad.error?.original).toContain("Main.java:2: error: incompatible types");
    const boom = await run(main("int[] v = new int[2];\nv[2] = 1;"), { setup });
    expect(boom.error?.line).toBe(4);
    const ok = await run("static int f() { return new Produto().preco; }", {
      setup,
      tests: [{ name: "usa o setup", expr: "f()", expect: "3" }],
    });
    expect(ok.tests[0]?.pass).toBe(true);
  });

  it("código vazio não quebra", async () => {
    expect((await run("")).status).toBe("ok");
    expect((await run("   \n// nada\n")).status).toBe("ok");
    const r = await run("", { tests: [{ name: "imprime", stdout: "oi" }] });
    expect(r.tests[0]).toMatchObject({ pass: false, expected: "oi" });
    expect(r.tests[0]?.got).toContain("não tem um método `main`");
  });

  it("aceita quebra de linha do Windows", async () => {
    const r = await run(
      'class Main {\r\n  static void main(String[] a) {\r\n    int x = "1";\r\n  }\r\n}',
    );
    expect(r.error?.line).toBe(3);
  });
});

describe("respostas dos testes", () => {
  it("saída comparada sem ligar para espaço no fim da linha", async () => {
    const r = await run(main('System.out.print("a \\nb\\n\\n");'), {
      tests: [{ name: "saída", stdout: "a\nb" }],
    });
    expect(r.tests).toEqual([{ name: "saída", pass: true }]);
  });

  it("mostra esperado, recebido e dica quando não passa", async () => {
    const r = await run("static int f() { return 1; }", {
      tests: [{ name: "f", expr: "f()", expect: "2", hint: "olhe o retorno" }],
    });
    expect(r.status).toBe("ok");
    expect(r.tests[0]).toEqual({
      name: "f",
      pass: false,
      expected: "2",
      got: "1",
      hint: "olhe o retorno",
    });
  });

  it("método que falta vira explicação no teste, não erro de compilação do código", async () => {
    const r = await run("static int som(int a) { return a; }", {
      tests: [{ name: "soma", expr: "soma(1)", expect: "1" }],
    });
    expect(r.status).toBe("ok");
    expect(r.tests[0]?.got).toContain("o teste não encaixou no seu código");
    expect(r.tests[0]?.got).toMatch(/\bsom\b/);
  });

  it("a expressão do teste passa pela mesma conferência que o código da pessoa", async () => {
    const forma = (kind: string) =>
      `${kind} interface Forma permits Circulo, Quadrado {}\nrecord Circulo(int r) implements Forma {}\nrecord Quadrado(int l) implements Forma {}\n`;
    const tests = [
      {
        name: "o switch cobre todas as formas, sem default",
        expr: '{ Forma f = new Circulo(1); return switch (f) { case Circulo c -> "circulo"; case Quadrado q -> "quadrado"; }; }',
        expect: "circulo",
      },
    ];
    expect((await run(forma("sealed"), { tests })).tests[0]?.pass).toBe(true);
    const open = await run(forma("").replace(" permits Circulo, Quadrado", ""), { tests });
    expect(open.status).toBe("ok");
    expect(open.tests[0]).toMatchObject({ pass: false });
    expect(open.tests[0]?.got).toContain("o teste não encaixou no seu código");
    expect(open.tests[0]?.got).toMatch(/cobr/);
  });

  it.each([
    ["variável sem valor", "{ int k; return k; }"],
    ["caminho sem return", "{ if (x() > 1) return 1; }"],
    [
      "exceção verificada que ninguém lança",
      "{ try { return x(); } catch (java.io.IOException e) { return 2; } }",
    ],
    ["código inalcançável", "{ return 1; int k = 2; }"],
    [
      "captura de variável que muda",
      "{ int n = 0; n++; Supplier<Integer> s = () -> n; return s.get(); }",
    ],
  ])("teste que o javac recusa não encaixa: %s", async (_, expr) => {
    const r = await run("static int x() { return 1; }", {
      tests: [
        { name: "recusado", expr, expect: "1" },
        { name: "o seguinte roda", expr: "x()", expect: "1" },
      ],
    });
    expect(r.tests[0]?.got).toContain("o teste não encaixou no seu código");
    expect(r.tests[1]?.pass).toBe(true);
  });

  it("System.err aparece em Executar e não conta no teste, nem por printStackTrace", async () => {
    const code = main(
      'System.out.println("fim");\ntry { Integer.parseInt("x"); } catch (NumberFormatException e) { e.printStackTrace(); }',
    );
    const r = await run(code, { tests: [{ name: "só a saída", stdout: "fim" }] });
    expect(r.tests[0]?.pass).toBe(true);
    expect((await run(code)).stdout).toBe(
      'fim\njava.lang.NumberFormatException: For input string: "x"\n\tat Main.main(Main.java:4)\n',
    );
  });

  it("exceção em um teste não impede os outros", async () => {
    const r = await run("static int f(int x) { return 10 / x; }", {
      tests: [
        { name: "zero", expr: "f(0)", expect: "0" },
        { name: "dois", expr: "f(2)", expect: "5" },
      ],
    });
    expect(r.status).toBe("erro-execucao");
    expect(r.error).toMatchObject({ line: 1 });
    expect(r.error?.original).toContain("java.lang.ArithmeticException: / by zero");
    expect(r.tests.map((t) => t.pass)).toEqual([false, true]);
  });

  it("entrada própria de cada teste", async () => {
    const code = main(
      "Scanner s = new Scanner(System.in);\nSystem.out.println(s.nextInt() + s.nextInt());",
      "import java.util.Scanner;\n",
    );
    const r = await run(code, {
      tests: [
        { name: "a", stdin: "1 2", stdout: "3" },
        { name: "b", stdin: "10\n20\n", stdout: "30" },
      ],
    });
    expect(r.tests.map((t) => t.pass)).toEqual([true, true]);
    expect(r.stdout).toBe("3\n");
  });
});

describe("erros que ensinam", () => {
  const error = async (code: string) => (await run(code)).error;

  it.each([
    [
      'int x = "10";',
      /esperava `int`, mas recebeu `String`/,
      "incompatible types: String cannot be converted to int",
    ],
    ["int x = 1.5;", /perd|casas/, "possible lossy conversion from double to int"],
    ["int x; System.out.println(x);", /valor/, "variable x might not have been initialized"],
    ["System.out.println(y);", /`y`/, "cannot find symbol"],
    ["final int x = 1; x = 2;", /final/, "cannot assign a value to final variable x"],
    ["int x = 1", /;/, "';' expected"],
    ["Thread.sleep(1);", /Thread/, undefined],
  ])("%s", async (body, pt, original) => {
    const e = await error(main(body));
    expect(e?.message).toMatch(pt);
    expect(e?.line).toBe(3);
    if (original) expect(e?.original).toContain(`Main.java:3: error: `);
    if (original) expect(e?.original).toContain(original);
  });

  it("método que promete valor e não devolve", async () => {
    const e = await error("static int f(int x) {\n    if (x > 0) return 1;\n}");
    expect(e?.line).toBe(3);
    expect(e?.original).toContain("missing return statement");
  });

  it("exceção verificada sem tratamento", async () => {
    const e = await error('static void f() {\n    throw new Exception("x");\n}');
    expect(e?.line).toBe(2);
    expect(e?.original).toContain(
      "unreported exception Exception; must be caught or declared to be thrown",
    );
  });

  it.each([
    ["String s = null;\ns.length();", 4, 'NullPointerException: Cannot invoke "String.length()"'],
    ["int[] v = {1};\nint i = 1;\nv[i]++;", 5, "Index 1 out of bounds for length 1"],
    ['Object o = "a";\nInteger i = (Integer) o;', 4, "ClassCastException"],
    ['Integer.parseInt("1a");', 3, 'NumberFormatException: For input string: "1a"'],
    [
      "List<Integer> l = new ArrayList<>(List.of(1, 2, 3));\nfor (int x : l) l.remove(0);",
      4,
      "ConcurrentModificationException",
    ],
    ["List.of(1).add(2);", 3, "UnsupportedOperationException"],
  ])("exceção com tipo, texto e linha: %s", async (body, line, original) => {
    const r = await run(main(body).replace("public class", "import java.util.*; public class"));
    expect(r.status).toBe("erro-execucao");
    expect(r.error?.line).toBe(line);
    expect(r.error?.original).toContain(original);
    expect(r.error?.original).toContain(`(Main.java:${line})`);
    expect(r.error?.message).toMatch(new RegExp(`^Linha ${line}: `));
  });

  it.each([
    ['throw new UnsupportedOperationException("ainda não");', /"ainda não"/, /coleç/],
    [
      'Optional.empty().orElseThrow(() -> new NoSuchElementException("pedido 3"));',
      /"pedido 3"/,
      /coleç/,
    ],
    ["throw new NullPointerException();", /lançou `NullPointerException`/, /vale `null`/],
  ])(
    "exceção lançada pela própria pessoa não recebe a causa mais comum: %s",
    async (body, yes, no) => {
      const text = (await error(`import java.util.*; ${main(body)}`))?.message;
      expect(text).toMatch(yes);
      expect(text).not.toMatch(no);
    },
  );

  it.each([
    ["List.of(1).add(2);", /coleção não aceita mudança/],
    ["Stream.of(1).toList().add(2);", /coleção não aceita mudança/],
    ["Optional.empty().orElseThrow();", /`Optional` está vazio/],
    ["Object o = null; o.hashCode();", /`o` vale `null`/],
  ])("lançada pelo Java, recebe a explicação: %s", async (body, pt) => {
    const e = await error(`import java.util.*; import java.util.stream.*; ${main(body)}`);
    expect(e?.message).toMatch(pt);
  });

  it("no arquivo compacto, `_` já vale no lugar de um nome, como no Java 25", async () => {
    const r = await run(
      'void main() {\n    try { Integer.parseInt("x"); } catch (NumberFormatException _) { System.out.println("não é número"); }\n}',
    );
    expect(r.stdout).toBe("não é número\n");
    const old = await error(main("try { } catch (RuntimeException _) { }"));
    expect(old?.message).toMatch(/Java 22/);
  });

  it("System.exit com código diferente de zero é erro; com zero, não", async () => {
    expect((await run(main('System.out.println("a"); System.exit(0);'))).status).toBe("ok");
    const r = await run(main('System.out.println("a"); System.exit(3);'));
    expect(r.status).toBe("erro-execucao");
    expect(r.stdout).toBe("a\n");
    expect(r.error?.message).toContain("System.exit(3)");
  });
});

describe("o que confunde quem está começando", () => {
  it.each([
    [
      'String a = "oi", b = new String("oi"); System.out.println((a == b) + " " + a.equals(b));',
      "false true",
    ],
    ['System.out.println(7 / 2 + " " + 7 / 2.0 + " " + -7 / 2 + " " + -7 % 2);', "3 3.5 -3 -1"],
    ["System.out.println(Integer.MAX_VALUE + 1);", "-2147483648"],
    [
      'Integer a = 127, b = 127, c = 128, d = 128; System.out.println((a == b) + " " + (c == d));',
      "true false",
    ],
    ["System.out.println(0.1 + 0.2);", "0.30000000000000004"],
    [
      'int x = 1; switch (x) { case 1: System.out.print("um "); case 2: System.out.print("dois"); }',
      "um dois",
    ],
    ["System.out.println('a' + 1); System.out.println((char) ('a' + 1));", "98\nb"],
    ['System.out.println(1 + 2 + "3" + 4 + 5);', "3345"],
    ['String s = "abc"; s.toUpperCase(); System.out.println(s);', "abc"],
    ['System.out.println((int) 3.99 + " " + Math.round(2.5) + " " + (byte) 200);', "3 3 -56"],
  ])("%s", async (body, out) => {
    expect((await run(main(body))).stdout.trimEnd()).toBe(out);
  });

  it("equals sem hashCode: o HashSet guarda os dois", async () => {
    const code = (hash: string) => `import java.util.*;
class P { int x; P(int x) { this.x = x; }
  @Override public boolean equals(Object o) { return o instanceof P p && p.x == x; } ${hash} }
${main("System.out.println(new HashSet<>(List.of(new P(1))).contains(new P(1)));")}`;
    expect((await run(code(""))).stdout).toBe("false\n");
    expect((await run(code("@Override public int hashCode() { return x; }"))).stdout).toBe(
      "true\n",
    );
  });
});

describe("nunca trava a página", () => {
  it("laço infinito termina com aviso", async () => {
    const r = await run(main("int x = 0;\nwhile (true) { x++; }"));
    expect(r.status).toBe("tempo-esgotado");
    expect(r.error?.message).toContain("laço que nunca termina");
  }, 20_000);

  it("laço infinito em volta de try/catch também termina", async () => {
    const r = await run(
      main("while (true) { try { throw new RuntimeException(); } catch (RuntimeException e) { } }"),
    );
    expect(r.status).toBe("tempo-esgotado");
  }, 20_000);

  it("cede a vez à página enquanto roda, e para quando o sinal é cancelado", async () => {
    const ctl = new AbortController();
    let beats = 0;
    const beat = setInterval(() => {
      beats++;
      if (beats === 3) ctl.abort();
    }, 1);
    const r = await run(main("while (true) { }"), { signal: ctl.signal });
    clearInterval(beat);
    expect(r.status).toBe("tempo-esgotado");
    expect(r.error?.message).toBe("Execução interrompida.");
    expect(beats).toBeLessThan(200);
  });

  it("cede a vez mesmo quando cada passo é uma cópia enorme", async () => {
    // Contando só passos, este laço prenderia a página por minutos antes da primeira pausa.
    const ctl = new AbortController();
    setTimeout(() => ctl.abort(), 300);
    const r = await run(
      main(
        "int[] a = new int[20_000_000]; int[] b = new int[20_000_000]; while (true) { System.arraycopy(a, 0, b, 0, a.length); }",
      ),
      { signal: ctl.signal },
    );
    expect(r.error?.message).toBe("Execução interrompida.");
  }, 20_000);

  it("sinal já cancelado não roda nada", async () => {
    const r = await run(main('System.out.println("oi");'), { signal: AbortSignal.abort() });
    expect(r.status).toBe("tempo-esgotado");
    expect(r.stdout).toBe("");
  });

  it("o recebido vai sem crases, porque a tela o mostra como texto puro", async () => {
    const r = await run("static int f(int x) {\n    return x / 0;\n}", {
      tests: [
        { name: "tipo", expr: 'f("a")', expect: "1" },
        { name: "exceção", expr: "f(1)", expect: "1" },
      ],
    });
    expect(r.tests.map((t) => t.pass)).toEqual([false, false]);
    for (const t of r.tests) expect(t.got).not.toContain("`");
  });

  it("recursão sem fim é StackOverflowError, como na JVM", async () => {
    const r = await run("static int f(int x) {\n    return f(x + 1);\n}", {
      tests: [{ name: "f", expr: "f(1)", expect: "1" }],
    });
    expect(r.status).toBe("erro-execucao");
    expect(r.error?.line).toBe(2);
    expect(r.error?.original).toContain("java.lang.StackOverflowError");
  });

  it("saída sem fim e memória sem fim também param", async () => {
    const out = await run(
      main('while (true) System.out.println("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");'),
    );
    expect(out.status).toBe("tempo-esgotado");
    expect(out.stdout.length).toBeLessThan(300_000);
    const mem = await run(
      main(
        "List<int[]> l = new ArrayList<>(); while (true) l.add(new int[1000]);",
        "import java.util.*;\n",
      ),
    );
    expect(["tempo-esgotado", "erro-execucao"]).toContain(mem.status);
  }, 20_000);

  it("expressão regular explosiva não trava", async () => {
    const r = await run(
      main('System.out.println("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!".matches("(a+)+b"));'),
    );
    expect(["ok", "tempo-esgotado"]).toContain(r.status);
  }, 20_000);

  it("código fundo demais não derruba o motor", async () => {
    const r = await run(main(`int x = ${"(".repeat(20_000)}1${")".repeat(20_000)};`));
    expect(["ok", "nao-suportado"]).toContain(r.status);
    expect((await run(main("System.out.println(1);"))).stdout).toBe("1\n");
  });

  it("duas execuções ao mesmo tempo não se misturam", async () => {
    const code = (n: number) =>
      main(`int s = 0; for (int i = 0; i < 200000; i++) s += ${n}; System.out.println(s);`);
    const [a, b] = await Promise.all([run(code(1)), run(code(2))]);
    expect([a.stdout, b.stdout]).toEqual(["200000\n", "400000\n"]);
  });
});

describe("o que o motor não simula", () => {
  it.each([
    ["Thread t = new Thread(() -> { });", "Thread"],
    ["java.nio.file.Files.readString(null);", "java.nio.file"],
    ['var f = new java.io.File("a");', "java.io.File"],
    ['"a".getClass().getDeclaredMethods();', "getDeclaredMethods"],
  ])("%s", async (body, what) => {
    const r = await run(main(body));
    expect(r.status).toBe("nao-suportado");
    expect(r.error?.message).toContain(what);
    expect(r.error?.message).toContain("Seu código pode estar certo");
    expect(r.error?.line).toBe(3);
  });

  it.each([
    "import java.net.http.HttpClient;",
    "import java.util.concurrent.ExecutorService;",
    "import java.sql.Connection;",
    "import org.springframework.boot.SpringApplication;",
    "import jakarta.persistence.Entity;",
  ])("%s", async (line) => {
    const r = await run(`${line}\n${main("")}`);
    expect(r.status).toBe("nao-suportado");
    expect(r.error?.line).toBe(1);
  });

  it("import de classe que não existe é erro mesmo", async () => {
    const r = await run(`import java.util.Lista;\n${main("")}`);
    expect(r.status).toBe("erro-compilacao");
    expect(r.error?.original).toContain("cannot find symbol");
  });
});

describe("contrato do motor", () => {
  afterEach(() => vi.restoreAllMocks());

  it("nunca rejeita, com lixo ou código pela metade", async () => {
    const samples = [
      "}",
      "class",
      '"',
      "'",
      "/*",
      "class A {",
      "@",
      "1 +",
      "\u0000",
      "é",
      "class A { int x = }",
      "((((",
      "import",
      "->",
      "int[] a = {1,",
    ];
    for (const code of samples) {
      const r = await run(code);
      expect(["erro-compilacao", "nao-suportado", "ok"]).toContain(r.status);
      if (r.status !== "ok") expect(r.error?.message).toBeTruthy();
    }
  });

  it("não usa eval nem new Function (a página tem CSP)", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const files = readdirSync(__dirname, { recursive: true, encoding: "utf8" }).filter(
      (f) => f.endsWith(".ts") && !f.endsWith(".test.ts"),
    );
    expect(files.length).toBeGreaterThan(15);
    for (const f of files)
      expect(readFileSync(join(__dirname, f), "utf8")).not.toMatch(/\beval\(|\bnew Function\(/);
  });
});
