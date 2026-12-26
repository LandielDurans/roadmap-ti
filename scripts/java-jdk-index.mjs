// Confere a biblioteca do motor Java contra o JDK 21 instalado e refaz `lib/jdk.ts`.
//
//   node scripts/java-jdk-index.mjs            só confere: mostra o que não bate com o JDK
//   node scripts/java-jdk-index.mjs --grava    também grava src/engines/java/lib/jdk.ts
//
// `lib/jdk.ts` lista o que o JDK tem e o motor não simula. É o que permite responder "este editor
// não simula X" em vez de dizer que o código da pessoa está errado.
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** Diferenças conhecidas, que a pessoa não percebe ou que são de propósito. */
const ACCEPTED = [
  /^não existe no JDK: java\.lang\.IO$/, // Java 25, para o arquivo compacto
  /^java\.util\.(IllegalFormatException|EnumSet): é sealed/,
  /^java\.sql\.SQLException: falta o supertipo java\.lang\.Iterable/,
  /^java\.lang\.Enum\.new\(\)/,
  /^java\.time\.Year: falta o supertipo/, // só `Year.isLeap`
  // Interfaces que ninguém implementa à mão: o motor deixa abstrato o que o JDK dá pronto.
  /^java\.(util\.(stream\.\w*Stream|Sorted(Set|Map))|time\.chrono\.ChronoLocalDate)\.\w+\(.*modificadores jdk "", motor "a"$/,
];

const DUMP = String.raw`
import java.lang.reflect.*;
import java.net.URI;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class Dump {
  static final Set<String> want = new HashSet<>();
  static StringBuilder out = new StringBuilder();
  static Map<TypeVariable<?>, String> names = new HashMap<>();
  static void name(TypeVariable<?>[] vs, String p) { for (int i = 0; i < vs.length; i++) names.put(vs[i], p + i); }
  static String t(Type t) {
    if (t instanceof Class<?> c) return c.isArray() ? t(c.getComponentType()) + "[]" : c.getName().replace('$', '.');
    if (t instanceof GenericArrayType g) return t(g.getGenericComponentType()) + "[]";
    if (t instanceof TypeVariable<?> v) return names.getOrDefault(v, v.getName());
    if (t instanceof ParameterizedType p) return ((Class<?>) p.getRawType()).getName().replace('$', '.') + "<" + Arrays.stream(p.getActualTypeArguments()).map(Dump::t).collect(Collectors.joining(",")) + ">";
    if (t instanceof WildcardType w) { if (w.getLowerBounds().length > 0) return "? super " + t(w.getLowerBounds()[0]); return w.getUpperBounds()[0] == Object.class ? "?" : "? extends " + t(w.getUpperBounds()[0]); }
    return t.toString();
  }
  static String bounds(TypeVariable<?>[] vs) { return vs.length == 0 ? "" : "<" + Arrays.stream(vs).map(v -> { String b = Arrays.stream(v.getBounds()).filter(x -> x != Object.class).map(Dump::t).collect(Collectors.joining("&")); return b; }).collect(Collectors.joining(";")) + ">"; }
  static String mods(int m) { return (Modifier.isStatic(m) ? "s" : "") + (Modifier.isAbstract(m) ? "a" : "") + (Modifier.isProtected(m) ? "p" : "") + (Modifier.isFinal(m) ? "f" : ""); }
  static String er(Class<?>[] ps) { return Arrays.stream(ps).map(Dump::t).collect(Collectors.joining(",")); }
  static boolean vis(int m) { return Modifier.isPublic(m) || Modifier.isProtected(m); }
  static void one(String kind, String cls, String name, Executable e, Type rt, boolean own) {
    name(e.getTypeParameters(), "M");
    String ret = rt == null ? "" : t(rt);
    String throwz = Arrays.stream(e.getGenericExceptionTypes()).map(Dump::t).filter(x -> !unchecked(x)).sorted().collect(Collectors.joining(","));
    Type[] g = e.getGenericParameterTypes(); if (g.length != e.getParameterCount()) g = e.getParameterTypes();
    out.append(kind + "\t" + cls + "\t" + name + "\t" + e.getParameterCount() + (e.isVarArgs() ? "+" : "") + "\t" + er(e.getParameterTypes()) + "\t" + mods(e.getModifiers()) + "\t" + bounds(e.getTypeParameters()) + ret + "(" + Arrays.stream(g).map(Dump::t).collect(Collectors.joining(",")) + ")" + throwz + "\t" + (own ? 1 : 0) + "\n");
  }
  static boolean unchecked(String n) { try { Class<?> c = Class.forName(n); return RuntimeException.class.isAssignableFrom(c) || Error.class.isAssignableFrom(c); } catch (Throwable t) { return false; } }
  static void dump(Class<?> c) {
    String n = c.getName().replace('$', '.');
    for (Class<?> o = c; o != null; o = o.getEnclosingClass()) name(o.getTypeParameters(), o == c ? "C" : "O");
    out.append("C\t" + n + "\t" + mods(c.getModifiers()) + "\t" + bounds(c.getTypeParameters()) + "\t" + (c.getGenericSuperclass() == null ? "" : t(c.getGenericSuperclass())) + "\t" + Arrays.stream(c.getGenericInterfaces()).map(Dump::t).collect(Collectors.joining(" ")) + "\t" + (c.isSealed() ? "sealed" : "") + "\n");
    for (Constructor<?> k : c.getDeclaredConstructors()) if (vis(k.getModifiers()) && !k.isSynthetic() && !c.isEnum()) one("K", n, "new", k, null, true);
    Set<String> seen = new HashSet<>();
    List<Method> ms = new ArrayList<>(List.of(c.getDeclaredMethods())); ms.addAll(List.of(c.getMethods())); ms.sort(Comparator.comparing(Method::isSynthetic));
    if (c.isInterface()) ms.addAll(List.of(Object.class.getMethods()));
    for (Class<?> s = c.getSuperclass(); s != null; s = s.getSuperclass()) for (Method m : s.getDeclaredMethods()) if (Modifier.isProtected(m.getModifiers())) ms.add(m);
    for (Method m : ms) { if (!vis(m.getModifiers())) continue; if (!seen.add(m.getName() + "(" + er(m.getParameterTypes()) + ")")) continue; boolean own = m.getDeclaringClass() == c && !m.isSynthetic(); one("M", n, m.getName(), m, own ? m.getGenericReturnType() : m.getReturnType(), own); }
    for (Field f : c.getDeclaredFields()) if (vis(f.getModifiers()) && !f.isSynthetic()) out.append("F\t" + n + "\t" + f.getName() + "\t" + t(f.getGenericType()) + "\t" + mods(f.getModifiers()) + "\n");
    for (Class<?> x : c.getDeclaredClasses()) if (vis(x.getModifiers())) { out.append("I\t" + n + "\t" + x.getSimpleName() + "\n"); if (want.contains(x.getName().replace('$', '.'))) dump(x); }
  }
  public static void main(String[] a) throws Exception {
    want.addAll(Files.readAllLines(Path.of(a[0])));
    FileSystem fs = FileSystems.getFileSystem(URI.create("jrt:/"));
    for (String mod : List.of("java.base", "java.sql", "java.net.http", "java.logging", "java.desktop", "java.xml", "java.compiler")) {
      Set<String> exported = java.lang.module.ModuleFinder.ofSystem().find(mod).orElseThrow().descriptor().exports().stream().filter(e -> !e.isQualified()).map(e -> e.source()).collect(Collectors.toSet());
      for (String p : new TreeSet<>(exported)) {
        List<String> cs = new ArrayList<>();
        try (Stream<Path> s = Files.list(fs.getPath("modules", mod, p.replace('.', '/')))) {
          for (Path f : (Iterable<Path>) s::iterator) { String x = f.getFileName().toString(); if (!x.endsWith(".class") || x.contains("$") || x.equals("package-info.class")) continue; String n = x.substring(0, x.length() - 6); if (mod.equals("java.desktop") && !p.equals("javax.swing") && !p.equals("java.awt")) continue; Class<?> c = Class.forName(p + "." + n, false, ClassLoader.getPlatformClassLoader()); if (Modifier.isPublic(c.getModifiers())) cs.add(n); }
        }
        Collections.sort(cs); out.append("P\t" + p + "\t" + String.join(" ", cs) + "\n");
      }
    }
    for (String n : Files.readAllLines(Path.of(a[0]))) { if (n.isEmpty()) continue; try { Class<?> c = Class.forName(n); dump(c); } catch (ClassNotFoundException e) { if (Character.isLowerCase(n.charAt(Math.max(0, n.lastIndexOf('.', n.lastIndexOf('.') - 1) + 1)))) out.append("X\t" + n + "\n"); } }
    Files.writeString(Path.of(a[1]), out.toString());
  }
}
`;

const tmp = await mkdtemp(join(process.env.COMPARE_TMP ?? tmpdir(), "jdk-index-"));
try {
  const { rolldown } = await import("rolldown");
  const b = await rolldown({
    input: join(ROOT, "src/engines/java/testing.ts"),
    resolve: { alias: { "@": join(ROOT, "src") } },
  });
  await b.write({ file: join(tmp, "lib.mjs"), format: "esm" });
  const { describeLibrary } = await import(pathToFileURL(join(tmp, "lib.mjs")).href);
  const mine = describeLibrary();
  await writeFile(join(tmp, "names.txt"), [...mine.keys()].join("\n"));
  await writeFile(join(tmp, "Dump.java"), DUMP);
  execFileSync("java", [join(tmp, "Dump.java"), join(tmp, "names.txt"), join(tmp, "out.tsv")], {
    stdio: "inherit",
  });
  const { readFile } = await import("node:fs/promises");
  const rows = (await readFile(join(tmp, "out.tsv"), "utf8")).split("\n").map((l) => l.split("\t"));
  await report(mine, rows);
} finally {
  await rm(tmp, { recursive: true, force: true });
}

async function report(mine, rows) {
  const problems = [];
  const packages = {};
  const missing = {};
  const fields = {};
  const jdk = new Map();
  for (const r of rows) {
    if (r[0] === "P") packages[r[1]] = r[2] ?? "";
    else if (r[0] === "X") problems.push(`não existe no JDK: ${r[1]}`);
    else if (r[0] === "C") jdk.set(r[1], { head: r, ms: new Map(), fs: new Map(), inner: [] });
    else if (r[0] === "K" || r[0] === "M") jdk.get(r[1]).ms.set(`${r[2]}(${r[4]})`, r);
    else if (r[0] === "F") jdk.get(r[1]).fs.set(r[2], r);
    else if (r[0] === "I") jdk.get(r[1]).inner.push(r[2]);
  }
  for (const [full, j] of jdk) {
    const m = mine.get(full);
    if (!m) continue;
    const [, , mods, bounds, sup, ifs, sealed] = j.head;
    const flags = (s) => s.replace(/[fs]/g, "");
    if (flags(mods) !== flags(m.mods))
      problems.push(`${full}: modificadores jdk "${mods}", motor "${m.mods}"`);
    if (bounds !== m.bounds)
      problems.push(`${full}: parâmetros de tipo jdk ${bounds}, motor ${m.bounds}`);
    if (sealed && !m.sealed) problems.push(`${full}: é sealed no JDK`);
    const have = new Set(m.supers);
    for (const s of [sup, ...ifs.split(" ")])
      if (s && mine.has(s.replace(/<.*/, "")) && !have.has(s.replace(/<.*/, "")))
        problems.push(`${full}: falta o supertipo ${s}`);
    for (const [key, x] of m.ms) {
      const r = j.ms.get(key);
      if (!r) {
        // Herdado com tipo genérico: o JDK guarda a versão já específica.
        const twin = [...j.ms.values()].some(
          (o) => o[2] === key.slice(0, key.indexOf("(")) && o[3] === x.arity,
        );
        if (x.own || !twin) problems.push(`${full}.${key}: o JDK não tem`);
      }
      if (r) {
        const same = (s) => s.replace("p", "").replace("f", "");
        if (x.own && r[7] === "1" && r[6] !== x.sig)
          problems.push(`${full}.${key}\n    jdk   ${r[6]}\n    motor ${x.sig}`);
        if (x.own && r[7] === "1" && same(r[5]) !== same(x.mods))
          problems.push(`${full}.${key}: modificadores jdk "${r[5]}", motor "${x.mods}"`);
        if (x.own && r[3] !== x.arity)
          problems.push(`${full}.${key}: aridade jdk ${r[3]}, motor ${x.arity}`);
      }
    }
    const miss = new Set();
    for (const [key, r] of j.ms)
      if (!m.ms.has(key) && !(r[7] === "0" && missingAbove(jdk, mine, full, key)))
        miss.add(`${r[2]}/${r[3]}`);
    if (miss.size > 0) missing[full] = [...miss].sort().join(" ");
    for (const [f, t] of m.fs) {
      const r = j.fs.get(f);
      if (!r) problems.push(`${full}.${f}: o JDK não tem o campo`);
      else if (r[3] !== t) problems.push(`${full}.${f}: tipo jdk ${r[3]}, motor ${t}`);
    }
    const mf = [...j.fs.keys(), ...j.inner].filter((f) => !m.fs.has(f) && !m.inner.includes(f));
    if (mf.length > 0) fields[full] = mf.sort().join(" ");
  }
  const left = problems.filter((p) => !ACCEPTED.some((re) => re.test(p)));
  console.log(left.join("\n"));
  if (left.length > 0) process.exitCode = 1;
  console.log(
    `\n${left.length} diferenças; ${Object.keys(missing).length} classes com membros não simulados.`,
  );
  if (process.argv.includes("--falta"))
    for (const [k, v] of Object.entries(missing)) console.log(`${k}: ${v}`);
  if (process.argv.includes("--falta"))
    for (const [k, v] of Object.entries(fields)) console.log(`campos ${k}: ${v}`);
  if (process.argv.includes("--grava")) {
    const obj = (name, doc, o) =>
      `/** ${doc} */\nexport const ${name}: Record<string, string> = {\n${Object.entries(o)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
        .join("\n")}\n};\n`;
    const text = `// Gerado por \`node scripts/java-jdk-index.mjs --grava\` a partir do JDK 21. Não edite.\n${obj("KNOWN_PACKAGES", "Classes públicas de cada pacote do JDK.", packages)}${obj("MISSING", "Métodos (`nome/quantos argumentos`) que o JDK tem e a biblioteca do motor não.", missing)}${obj("MISSING_FIELDS", "Campos e classes internas que o JDK tem e a biblioteca do motor não.", fields)}`;
    await writeFile(join(ROOT, "src/engines/java/lib/jdk.ts"), text);
    execFileSync(
      join(ROOT, "node_modules/.bin/biome"),
      ["format", "--write", "src/engines/java/lib/jdk.ts"],
      { cwd: ROOT, stdio: "ignore" },
    );
  }
}
/** O método vem de um supertipo que já o registra como não simulado: não precisa repetir. */
function missingAbove(jdk, mine, full, key) {
  return (mine.get(full)?.supers ?? []).some(
    (s) => s !== full && jdk.get(s)?.ms.get(key)?.[7] === "1" && !mine.get(s)?.ms.has(key),
  );
}
