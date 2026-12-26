// Só para testes: compila a biblioteca inteira, que em uso normal é compilada sob demanda.
import { F } from "./ast";
import { clinitOf, codeOf, setNatives } from "./codegen";
import { NATIVES } from "./natives";
import {
  type ClassSym,
  core,
  erasure,
  isSubtype,
  type MethodSym,
  type TVar,
  type Type,
} from "./types";
import { boot, libClass, libNames, unitScopeOf } from "./universe";
import { initBoxes } from "./values";

/** Uma linha por problema encontrado. Vazio = tudo certo. */
export function checkLibrary(only?: (full: string) => boolean): string[] {
  boot();
  initBoxes();
  setNatives(NATIVES);
  const out: string[] = [];
  const attempt = (c: ClassSym, what: string, f: () => unknown): void => {
    const log = unitScopeOf(c).log;
    try {
      f();
    } catch (e) {
      const text = e instanceof Error ? e.message : String(e);
      if (log.diags.length === 0) out.push(`${what}: ${text}`);
    }
    for (const d of log.diags) out.push(`${d.src.file}:${d.src.line(d.pos)}: ${d.original}`);
    log.diags.length = 0;
  };
  const visit = (c: ClassSym): void => {
    attempt(c, `${c.full} (membros)`, () => c.members());
    attempt(c, `${c.full} (static)`, () => clinitOf(c));
    const ms = [...c.ctors, ...[...c.methods.values()].flat()];
    for (const m of ms) {
      if (m.owner !== c || (m.isAbstract && !m.decl?.body)) continue;
      if (c.isInterface && !m.decl?.body && !(m.flags & F.NATIVE)) continue;
      attempt(c, `${c.full}.${m.name}`, () => codeOf(m));
    }
    for (const k of c.classes.values()) visit(k);
  };
  for (const n of libNames()) {
    if (only && !only(n)) continue;
    const c = libClass(n);
    if (c) visit(c);
  }
  return out;
}

export interface LibMember {
  sig: string;
  mods: string;
  arity: string;
  own: boolean;
}
export interface LibClass {
  mods: string;
  bounds: string;
  sealed: boolean;
  supers: string[];
  ms: Map<string, LibMember>;
  fs: Map<string, string>;
  inner: string[];
}
/** Membros públicos da biblioteca, no formato que `scripts/java-jdk-index.mjs` compara com o JDK. */
export function describeLibrary(): Map<string, LibClass> {
  boot();
  const out = new Map<string, LibClass>();
  const visit = (c: ClassSym): void => {
    const names = new Map<TVar, string>();
    for (const [i, t] of c.header().tparams.entries()) names.set(t, `C${i}`);
    for (let o = c.outer; o; o = o.outer)
      for (const [i, t] of o.tparams.entries()) names.set(t, `O${i}`);
    const show = (t: Type): string => {
      switch (t.tag) {
        case "prim":
          return t.name;
        case "tvar":
          return names.get(t) ?? t.name;
        case "array":
          return `${show(t.elem)}[]`;
        case "class":
          return `${t.sym.full}${t.args.length > 0 ? `<${t.args.map(show).join(",")}>` : ""}`;
        case "wild":
          return t.kind === "super"
            ? `? super ${show(t.bound as Type)}`
            : t.bound && show(t.bound) !== "java.lang.Object"
              ? `? extends ${show(t.bound)}`
              : "?";
        case "inter":
          return t.parts.map(show).join("&");
        default:
          return t.tag;
      }
    };
    const bounds = (ts: readonly TVar[]): string =>
      ts.length === 0
        ? ""
        : `<${ts
            .map((t) =>
              show(t.upper)
                .replace(/^java\.lang\.Object$/, "")
                .replace(/^java\.lang\.Object&/, ""),
            )
            .join(";")}>`;
    const mods = (f: number): string =>
      `${f & F.STATIC ? "s" : ""}${f & F.ABSTRACT ? "a" : ""}${f & F.PROTECTED ? "p" : ""}${f & F.FINAL ? "f" : ""}`;
    const info: LibClass = {
      mods: `${mods(c.flags & ~F.ABSTRACT)}${c.isAbstract ? "a" : ""}`,
      bounds: bounds(c.tparams),
      sealed: (c.flags & F.SEALED) !== 0,
      supers: [...c.allSupers()].map((s) => s.full),
      ms: new Map(),
      fs: new Map(),
      inner: [...c.classes.keys()],
    };
    const visible = (f: number): boolean => c.isInterface || (f & (F.PUBLIC | F.PROTECTED)) !== 0;
    const add = (m: MethodSym, own: boolean): void => {
      if (
        m.name.startsWith("$") ||
        !(m.owner.isInterface ? !(m.flags & F.PRIVATE) : m.flags & (F.PUBLIC | F.PROTECTED))
      )
        return;
      for (const [i, t] of m.tparams.entries()) names.set(t, `M${i}`);
      const key = `${m.isCtor ? "new" : m.name}(${m.params.map((p) => show(erasure(p))).join(",")})`;
      if (info.ms.has(key)) return;
      const thr = m.throws
        .filter(
          (t) => !isSubtype(t, core().RuntimeException.type) && !isSubtype(t, core().Error.type),
        )
        .map(show)
        .sort()
        .join(",");
      info.ms.set(key, {
        own,
        mods: mods(m.flags),
        arity: `${m.params.length}${m.varargs ? "+" : ""}`,
        sig: `${bounds(m.tparams)}${m.isCtor ? "" : show(m.ret)}(${m.params.map(show).join(",")})${thr}`,
      });
    };
    c.members();
    if (c.kind !== "enum") for (const k of c.ctors) add(k, true);
    for (const s of c.isInterface ? [...c.allSupers(), core().Object] : c.allSupers())
      for (const m of [...s.members().methods.values()].flat())
        if (s === c || !(s.isInterface ? m.isStatic : c.isInterface && m.flags & F.PROTECTED))
          add(m, s === c);
    for (const f of c.fields.values())
      if (!f.name.startsWith("$") && visible(f.flags)) info.fs.set(f.name, show(f.type));
    out.set(c.full, info);
    for (const k of c.classes.values())
      if (!k.name.startsWith("$") && (c.isInterface || k.flags & (F.PUBLIC | F.PROTECTED)))
        visit(k);
  };
  for (const n of libNames()) {
    if (/\.\$/.test(n)) continue;
    const c = libClass(n);
    if (c) visit(c);
  }
  return out;
}
