// Verificação de tipos. Percorre o código, resolve nomes, escolhe métodos e anota a árvore para a
// geração de código. Os textos em inglês são os do `javac`; os em português explicam o erro.
import type {
  Block,
  Call,
  Case,
  ClassDecl,
  Const,
  EnumConst,
  Expr,
  FieldAcc,
  FieldDecl,
  IncDec,
  InitBlock,
  Lambda,
  LocalVar,
  MethodDecl,
  Modifiers,
  MRef,
  Name,
  NewE,
  Pattern,
  Stmt,
  SwitchE,
  Try,
  TypeNode,
} from "./ast";
import { F } from "./ast";
import { convPrim, foldBinary, foldUnary, normLong } from "./consts";
import { canComplete, hasBreak } from "./flow";
import { MISSING_FIELDS } from "./lib";
import {
  type Arg,
  type Cand,
  Infer,
  type LambdaView,
  overrides,
  type Prep,
  plural,
  Resolver,
  sameParams,
} from "./resolve";
import { Log, Unsupported } from "./source";
import {
  applyInst,
  arrayT,
  asSuper,
  BOOL,
  boxed,
  CHAR,
  type ClassSym,
  type ClassT,
  capture,
  classOf,
  classT,
  core,
  DOUBLE,
  deref,
  descriptor,
  ERR,
  eqT,
  erasure,
  FLOAT,
  INT,
  isCastable,
  isConvertible,
  isIntegral,
  isNumeric,
  isPrim,
  isRaw,
  isString,
  isSubtype,
  LONG,
  lub,
  MethodSym,
  memberType,
  NULL,
  type PrimT,
  Printer,
  show,
  subst,
  type TVar,
  type Type,
  unboxed,
  upward,
  type VarSym,
  VOID,
  type Wild,
} from "./types";
import {
  classByFullName,
  classEnv,
  classModifiers,
  closest,
  declare,
  type Env,
  type Fn,
  findClass,
  findTVar,
  hasLib,
  isKnownJdk,
  kindName,
  location,
  methodEnv,
  methodSrc,
  resolveType,
  Scope,
  sigText,
  suggestClass,
  type UnitScope,
} from "./universe";

/** Uso de variável local dentro de lambda ou classe interna, conferido depois do fluxo. */
export interface CaptureRef {
  sym: VarSym;
  pos: number;
  inner: boolean;
}
interface MRefQual {
  type: Type;
  isType: boolean;
  isSuper: boolean;
}
type Qual =
  | { t: "expr"; type: Type }
  | { t: "type"; type: Type }
  | { t: "pkg"; name: string }
  | { t: "super"; type: Type; cls: ClassSym };

const child = (env: Env): Env => ({ ...env, scope: new Scope(env.scope, env.scope.fn) });
const num = (t: Type): PrimT | null => {
  const u = unboxed(t);
  return u && isNumeric(u) ? u : null;
};
const promote1 = (t: PrimT): PrimT => (t === LONG || t === DOUBLE || t === FLOAT ? t : INT);
const promote2 = (a: PrimT, b: PrimT): PrimT =>
  a === DOUBLE || b === DOUBLE
    ? DOUBLE
    : a === FLOAT || b === FLOAT
      ? FLOAT
      : a === LONG || b === LONG
        ? LONG
        : INT;
const strip = (e: Expr): Expr => {
  let x = e;
  while (x.k === "Paren") x = x.e;
  return x;
};

/** Do mais escondido ao mais aberto. */
const level = (f: number): number =>
  f & F.PUBLIC ? 3 : f & F.PROTECTED ? 2 : f & F.PRIVATE ? 0 : 1;
/** O acesso de uma declaração, com a palavra que o `javac` usa. */
const accessName = (f: number): string =>
  f & F.PUBLIC ? "public" : f & F.PROTECTED ? "protected" : "package";

export class Attr {
  readonly res: Resolver;
  readonly captures: CaptureRef[] = [];
  /** Classes locais e anônimas encontradas, para a análise de fluxo e a geração de código. */
  readonly locals: ClassSym[] = [];
  private readonly localUses: { c: ClassSym; fn: Fn }[] = [];
  /** `Fora$1`, `Fora$2`, `Fora$1Local`: um contador por classe de fora e nome. */
  private readonly innerCount = new Map<string, number>();
  private innerName(env: Env, name: string): string {
    const key = `${env.cls.bin}$${name}`;
    const n = (this.innerCount.get(key) ?? 0) + 1;
    this.innerCount.set(key, n);
    return `${env.cls.bin}$${n}${name}`;
  }

  constructor(
    readonly unit: UnitScope,
    /** Trocado antes de verificar os testes do exercício, para separar os erros deles. */
    public log: Log,
  ) {
    this.res = new Resolver(this);
  }
  err(env: Env, pos: number, original: string, pt: string): void {
    this.log.add(env.src, pos, original, pt);
  }

  // =====================================================================================
  // Classes e métodos
  // =====================================================================================
  attribClass(c: ClassSym): void {
    c.members();
    const d = c.decl as ClassDecl;
    const env = classEnv(c);
    this.checkClass(c, d, env);
    for (const k of d.consts) this.enumConst(c, k, env);
    for (const m of d.members) {
      switch (m.k) {
        case "FieldDecl":
          this.bounds(m.tn, env);
          this.annotations(m.mods, env);
          this.fieldInit(c, m, env);
          break;
        case "Init":
          this.initBlock(c, m, env);
          break;
        case "MethodDecl":
          if (m.sym) this.attribMethod(m.sym);
          break;
        case "ClassDecl":
          if (m.sym) this.attribClass(m.sym);
          break;
      }
    }
  }
  enumConst(c: ClassSym, k: EnumConst, env = classEnv(c)): void {
    const fenv: Env = { ...env, isStatic: true, fieldInit: k.sym };
    k.init = {
      k: "New",
      tn: {
        k: "TName",
        parts: [{ name: c.name, pos: k.pos }],
        pos: k.pos,
        start: k.pos,
        end: k.pos,
        t: c.type,
      },
      args: k.args,
      body: k.body,
      pos: k.pos,
      start: k.start,
      end: k.end,
    };
    this.newExpr(k.init, fenv, c);
  }
  fieldInit(_c: ClassSym, m: FieldDecl, env: Env): void {
    if (!m.sym || !m.init) return;
    const fenv = this.bodyEnv({
      ...env,
      isStatic: (m.sym.flags & F.STATIC) !== 0,
      fieldInit: m.sym,
    });
    this.varInit(m.init, fenv, m.sym.type);
  }
  initBlock(c: ClassSym, m: InitBlock, env = classEnv(c)): void {
    this.block(m.body, this.bodyEnv({ ...env, isStatic: m.isStatic, ret: { type: null } }));
  }
  private bodyEnv(env: Env): Env {
    const fn: Fn = { parent: env.scope.fn };
    return { ...env, scope: new Scope(env.scope, fn) };
  }
  attribMethod(m: MethodSym): void {
    const d = m.decl as MethodDecl;
    const c = m.owner;
    let env = this.bodyEnv(methodEnv(m, classEnv(c)));
    env = { ...env, src: methodSrc(m), ret: { type: m.ret } };
    if (d.compact) {
      d.params = [];
      for (const f of c.comps) {
        const p: VarSym = {
          name: f.name,
          type: f.type,
          kind: "param",
          flags: 0,
          pos: d.pos,
          idx: 0,
          init: true,
          scope: env.scope.fn,
        };
        env.scope.vars.set(f.name, p);
        d.params.push({
          tn: { k: "TVar", pos: d.pos, start: d.pos, end: d.pos },
          name: f.name,
          varargs: false,
          final: false,
          sym: p,
          pos: d.pos,
          start: d.pos,
          end: d.pos,
        });
      }
      env.ret = { type: null };
    } else
      for (const [i, p] of d.params.entries()) {
        const s: VarSym = {
          name: p.name,
          type: m.params[i] as Type,
          kind: "param",
          flags: p.final ? F.FINAL : 0,
          pos: p.pos,
          idx: 0,
          init: true,
          scope: env.scope.fn,
        };
        p.sym = s;
        this.bounds(p.tn, env);
        if (p.name !== "_") this.declareVar(s, env, p.pos);
      }
    this.bounds(d.ret, env);
    if (!m.auto) this.checkOverride(c, m, env);
    if (!m.auto && c.kind === "record" && !(m.flags & F.PUBLIC) && m.params.length === 0)
      if (c.comps.some((f) => f.name === m.name))
        this.err(
          env,
          d.pos,
          `invalid accessor method in record ${c.name}\n  (accessor method must be public)`,
          `\`${m.name}()\` é o método de leitura do componente \`${m.name}\`, e num record ele é sempre \`public\`. Escreva \`public\` na frente.`,
        );
    this.checkBody(m, d, env);
    this.annotations(d.mods, env);
    if (m.isCtor && d.body) this.checkCtorStart(m, d, env);
    if (d.body) this.stmts(d.body.body, env);
  }
  private checkBody(m: MethodSym, d: MethodDecl, env: Env): void {
    if (!d.ret) return;
    const f = m.flags;
    const itf = m.owner.isInterface;
    if (d.body && m.isAbstract && !itf)
      this.err(
        env,
        d.pos,
        "abstract methods cannot have a body",
        `método abstrato não tem corpo: troque as chaves de \`${d.name}\` por \`;\`, ou tire o \`abstract\`.`,
      );
    else if (d.body && itf && !(f & (F.DEFAULT | F.STATIC | F.PRIVATE)))
      this.err(
        env,
        d.body.pos,
        "interface abstract methods cannot have body",
        "método de interface com corpo precisa de `default` (ou `static`) na frente.",
      );
    else if (!d.body && !m.isAbstract)
      this.err(
        env,
        d.pos,
        "missing method body, or declare abstract",
        `o método \`${d.name}\` não tem corpo. Abra chaves com o código dele, ou marque como \`abstract\`.`,
      );
  }
  /** Construtor sem `this(...)`/`super(...)`: existe um `super()` escondido. */
  private checkCtorStart(m: MethodSym, d: MethodDecl, env: Env): void {
    const first = (d.body as Block).body[0];
    const call = first?.k === "ExprStmt" && first.e.k === "Call" ? first.e : null;
    if (call && !call.obj && (call.name === "this" || call.name === "super")) return;
    const c = m.owner;
    if (c.kind === "record" && !m.auto) {
      const canon =
        d.compact ||
        (m.params.length === c.comps.length &&
          m.params.every((p, i) => eqT(p, (c.comps[i] as VarSym).type)));
      if (canon) this.checkCanonical(m, d, env);
      else
        this.err(
          env,
          d.pos,
          "constructor is not canonical, so its first statement must invoke another constructor of class " +
            c.name,
          `num record, todo construtor extra precisa começar chamando o principal com \`this(...)\`.`,
        );
      return;
    }
    if (c.kind === "class") this.implicitSuper(c, env, (d.body as Block).pos);
  }
  /** O construtor principal do record, escrito pela pessoa, tem regras próprias (JLS 8.10.4). */
  private checkCanonical(m: MethodSym, d: MethodDecl, env: Env): void {
    const c = m.owner;
    const bad = (why: string, pt: string): void =>
      this.err(env, d.pos, `invalid canonical constructor in record ${c.name}\n  (${why})`, pt);
    if (level(m.flags) < level(c.flags)) {
      const was = accessName(c.flags);
      bad(
        `attempting to assign stronger access privileges; was ${was}`,
        c.outer?.isInterface
          ? `tudo que fica dentro de uma interface é \`public\`, inclusive o record \`${c.name}\`, e o construtor principal não pode ser mais escondido que ele. Escreva \`public ${c.name}\`.`
          : `o construtor principal não pode ser mais escondido que o record: \`${c.name}\` é \`${was}\`${was === "package" ? ", ou seja, visível no pacote, então tire a palavra de acesso do construtor" : `, então escreva \`${was} ${c.name}\``}.`,
      );
    }
    if (d.tparams.length > 0)
      bad(
        "canonical constructor must not declare type variables",
        "o construtor principal de um record não declara tipos genéricos próprios: use os do record.",
      );
    if (d.compact) return;
    if (d.params.some((p, i) => p.name !== c.comps[i]?.name))
      bad(
        "invalid parameter names in canonical constructor",
        `o construtor principal precisa usar os mesmos nomes dos componentes, na mesma ordem: ${c.comps.map((f) => `\`${f.name}\``).join(", ")}.`,
      );
    if (d.throws.length > 0)
      bad(
        "throws clause not allowed for canonical constructor",
        "o construtor principal de um record não pode ter `throws`. Lance uma exceção não verificada, como `IllegalArgumentException`.",
      );
  }
  private implicitSuper(c: ClassSym, env: Env, pos: number): void {
    const sup = c.sup;
    if (!sup || sup.sym === core().Object) return;
    const s = sup.sym.members();
    if (s.ctors.some((k) => k.params.length === 0 && !(k.flags & F.PRIVATE && !nest(k.owner, c))))
      return;
    const cands = s.ctors.map((k) => this.res.candidate(k, sup, true));
    const fake: Call = {
      k: "Call",
      name: "super",
      namePos: pos,
      targs: [],
      args: [],
      pos,
      start: pos,
      end: pos,
    };
    // Classe da biblioteca sem construtor disponível: o erro certo já foi relatado.
    if (cands.length === 0) return;
    const n = this.log.diags.length;
    this.res.select(cands, [], env, { name: s.name, pos, isNew: true, site: sup }, fake);
    const added = this.log.diags[n];
    if (added)
      added.pt = `\`${s.name}\` não tem construtor sem parâmetros, então o construtor de \`${c.name}\` precisa começar com \`super(...)\`, passando o que \`${s.name}\` exige.`;
  }

  /** Anotação com nome errado (`@Overide`) é erro de compilação. */
  private annotations(m: Modifiers | undefined, env: Env): void {
    for (const a of m?.annos ?? []) {
      if (KNOWN_ANNOS.has(a.name)) continue;
      const near = closest(a.name, [...KNOWN_ANNOS]);
      const n = this.log.diags.length;
      const t = resolveType(
        {
          k: "TName",
          parts: [{ name: a.name, pos: a.at }],
          pos: a.at,
          start: a.at,
          end: a.at + a.name.length,
        },
        env,
      );
      const added = this.log.diags[n];
      if (added && near)
        added.pt = `não existe a anotação \`@${a.name}\`. Você quis dizer \`@${near}\`?`;
      if (t.tag === "class")
        this.err(
          env,
          a.at,
          `incompatible types: ${t.sym.name} cannot be converted to Annotation`,
          `\`${t.sym.name}\` é uma classe comum, não uma anotação.`,
        );
    }
  }
  private checkClass(c: ClassSym, d: ClassDecl, env: Env): void {
    this.annotations(d.mods, env);
    if (c.anon) {
      this.checkAbstract(c, d, env);
      this.checkInherited(c, d, env);
      return;
    }
    for (const tn of [d.ext, ...d.impls]) this.bounds(tn, env);
    // Selada.
    for (const s of c.sup ? [c.sup, ...c.ifs] : c.ifs) {
      const p = s.sym;
      if (!(p.flags & F.SEALED)) continue;
      if (!p.permits.includes(c)) {
        this.err(
          env,
          d.pos,
          `class is not allowed to extend sealed class: ${p.name} (as it is not listed in its 'permits' clause)`,
          `\`${p.name}\` é selada e não lista \`${c.name}\` no \`permits\`. Inclua \`${c.name}\` lá, se ela faz parte do conjunto.`,
        );
      } else if (
        !(c.flags & (F.FINAL | F.SEALED | F.NONSEALED)) &&
        c.kind !== "record" &&
        c.kind !== "enum"
      )
        this.err(
          env,
          d.pos,
          c.isInterface
            ? "sealed or non-sealed modifiers expected"
            : "sealed, non-sealed or final modifiers expected",
          `quem herda de um tipo selado precisa dizer se a hierarquia continua: marque \`${c.name}\` como \`final\`, \`sealed\` ou \`non-sealed\`.`,
        );
    }
    if (c.flags & F.SEALED && c.permits.length === 0)
      this.err(
        env,
        d.pos,
        "sealed class must have subclasses",
        `\`${c.name}\` é selada, mas nenhuma classe herda dela.`,
      );
    if (d.mods.annos.some((a) => a.name === "FunctionalInterface")) this.checkFunctional(c, d, env);
    this.checkAbstract(c, d, env);
    this.checkInherited(c, d, env);
    // Construtor implícito.
    this.checkClash(c, d, env);
    const k = c.ctors[0];
    if (k?.auto === "ctor" && d.kind === "class") this.implicitSuper(c, env, d.pos);
  }
  /** Método herdado da classe de cima que atende uma interface, mas com acesso ou retorno errado. */
  private checkInherited(c: ClassSym, d: ClassDecl, env: Env): void {
    if (c.isInterface) return;
    for (const s of c.allSupers()) {
      if (!s.isInterface) continue;
      for (const list of s.members().methods.values())
        for (const o of list) {
          if (!o.isAbstract) continue;
          const m = implOf(c, o);
          if (!m || m === o || m.owner === c || m.owner.isInterface || m.owner.isSubclassOf(s))
            continue;
          this.checkOverridePair(c, m, o, { pos: d.pos, throws: [] }, env);
        }
    }
  }
  /** Duas interfaces trazem o mesmo método, e pelo menos uma traz o corpo dele. */
  private checkClash(c: ClassSym, d: ClassDecl, env: Env): void {
    if (c.ifs.length < (c.isInterface ? 2 : 1)) return;
    const all: MethodSym[] = [];
    for (const s of c.allSupers())
      if (s.isInterface && s !== c)
        for (const list of s.members().methods.values())
          for (const m of list) if (!m.isStatic && !(m.flags & F.PRIVATE)) all.push(m);
    for (const m of all) {
      if (m.isAbstract) continue;
      const o = all.find(
        (x) =>
          x !== m &&
          x.name === m.name &&
          x.params.length === m.params.length &&
          !x.owner.isSubclassOf(m.owner) &&
          !m.owner.isSubclassOf(x.owner) &&
          sameParams(x, m, c.type),
      );
      if (!o) continue;
      // Uma interface mais específica, ou a própria classe, já resolveu.
      if (
        all.some(
          (x) =>
            x.name === m.name &&
            x.owner !== m.owner &&
            x.owner !== o.owner &&
            x.params.length === m.params.length &&
            (x.owner.isSubclassOf(m.owner) || x.owner.isSubclassOf(o.owner)) &&
            sameParams(x, m, c.type),
        )
      )
        continue;
      let own = false;
      for (let s: ClassSym | null = c; s && !own; s = s.sup?.sym ?? null)
        own = (s.members().methods.get(m.name) ?? []).some(
          (x) => x.params.length === m.params.length && sameParams(x, m, c.type),
        );
      if (own) continue;
      const [a, b] = all.indexOf(m) < all.indexOf(o) ? [m, o] : [o, m];
      const kinds = o.isAbstract ? "abstract and default" : "unrelated defaults";
      this.err(
        env,
        d.pos,
        `types ${a.owner.name} and ${b.owner.name} are incompatible;\n  ${kindName(c)} ${c.name} inherits ${kinds} for ${sigText(m)} from types ${a.owner.name} and ${b.owner.name}`,
        `\`${a.owner.name}\` e \`${b.owner.name}\` trazem o mesmo método \`${m.name}\`. Escreva \`${m.name}\` em \`${c.name}\` para dizer qual vale; dá para chamar um deles com \`${m.owner.name}.super.${m.name}(...)\`.`,
      );
      return;
    }
  }
  private checkFunctional(c: ClassSym, d: ClassDecl, env: Env): void {
    const abs = [...c.allSupers()]
      .filter((s) => s !== core().Object)
      .flatMap((s) => [...s.members().methods.values()].flat())
      .filter((m) => m.isAbstract);
    if (descriptor(c.type)) return;
    const a = d.mods.annos.find((x) => x.name === "FunctionalInterface");
    const why =
      abs.length === 0
        ? `no abstract method found in interface ${c.name}`
        : `multiple non-overriding abstract methods found in interface ${c.name}`;
    this.err(
      env,
      a?.pos ?? d.pos,
      `Unexpected @FunctionalInterface annotation\n  ${c.name} is not a functional interface\n    ${why}`,
      `uma interface funcional tem exatamente um método abstrato, e \`${c.name}\` tem ${abs.length}.`,
    );
  }
  private checkOverride(c: ClassSym, m: MethodSym, env: Env): void {
    const d = m.decl as MethodDecl;
    let found = false;
    if (!m.isCtor) {
      for (const s of c.allSupers()) {
        if (s === c) continue;
        for (const o of s.members().methods.get(m.name) ?? []) {
          if (o.flags & F.PRIVATE || !overrides(m, o)) continue;
          if (o.isStatic && s.isInterface) continue;
          if (m.isStatic && o.isStatic) continue;
          if (this.checkOverridePair(c, m, o, d, env)) found = true;
        }
      }
    }
    const anno = d.mods.annos.find((a) => a.name === "Override");
    if (
      anno &&
      c.kind === "record" &&
      d.params.length === 0 &&
      c.comps.some((f) => f.name === m.name)
    )
      found = true;
    if (anno && (!found || m.isStatic)) {
      const names = [...c.allSupers()]
        .filter((s) => s !== c)
        .flatMap((s) => [...s.members().methods.keys()]);
      const same = names.includes(m.name);
      const near = same ? null : closest(m.name, names);
      this.err(
        env,
        anno.pos,
        m.isStatic
          ? "static methods cannot be annotated with @Override"
          : "method does not override or implement a method from a supertype",
        m.isStatic
          ? "método `static` não é sobrescrito, então o `@Override` não vale."
          : `\`@Override\` diz que \`${m.name}\` já existe no tipo de cima, mas não existe com essa assinatura.${
              same
                ? " O nome está certo: confira os parâmetros."
                : near
                  ? ` Você quis dizer \`${near}\`?`
                  : ""
            }`,
      );
    }
  }
  private checkOverridePair(
    c: ClassSym,
    m: MethodSym,
    o: MethodSym,
    d: Pick<MethodDecl, "pos" | "throws">,
    env: Env,
  ): boolean {
    const verb = o.owner.isInterface && !m.owner.isInterface ? "implement" : "override";
    const head = `${sigText(m)} in ${m.owner.anon ? `<anonymous ${m.owner.bin}>` : m.owner.name} cannot ${verb} ${sigText(o)} in ${o.owner.name}`;
    const fail = (pos: number, why: string, pt: string): void =>
      this.err(env, pos, `${head}\n  ${why}`, pt);
    if (m.isStatic || o.isStatic) {
      fail(
        d.pos,
        m.isStatic ? "overriding method is static" : "overridden method is static",
        `\`${m.name}\` é \`static\` em um lugar e não no outro. Os dois precisam combinar.`,
      );
      return true;
    }
    if (o.flags & F.FINAL) {
      fail(
        d.pos,
        "overridden method is final",
        `\`${m.name}\` é \`final\` em \`${o.owner.name}\`, então não pode ser sobrescrito.`,
      );
      return true;
    }
    if (level(m.flags) < level(o.flags)) {
      const was = accessName(o.flags);
      fail(
        d.pos,
        `attempting to assign weaker access privileges; was ${was}`,
        `quem sobrescreve não pode esconder o método: \`${m.name}\` é \`${was}\` em \`${o.owner.name}\`, então aqui também precisa ser \`${was}\`.${o.owner.isInterface ? " Método de interface é sempre `public`." : ""}`,
      );
      return true;
    }
    const oret0 = memberType(c.type, o.owner, o.ret);
    const oret = o.tparams.length === m.tparams.length ? subst(oret0, o.tparams, m.tparams) : oret0;
    const ok =
      isPrim(m.ret) || isPrim(oret)
        ? eqT(m.ret, oret)
        : isSubtype(m.ret, oret) || isSubtype(erasure(m.ret), erasure(oret));
    if (!ok) {
      fail(
        d.pos,
        `return type ${show(m.ret)} is not compatible with ${show(oret)}`,
        `\`${m.name}\` devolve \`${show(oret)}\` em \`${o.owner.name}\`; aqui precisa devolver o mesmo tipo (ou um subtipo dele).`,
      );
      return false;
    }
    for (const t of m.throws) {
      if (!isChecked(t)) continue;
      if (o.throws.some((x) => isSubtype(t, memberType(c.type, o.owner, x)))) continue;
      fail(
        d.pos,
        `overridden method does not throw ${show(t)}`,
        `\`${o.owner.name}.${o.name}\` não declara \`${show(t)}\`, então quem sobrescreve também não pode declarar. Trate a exceção dentro do método.`,
      );
      return true;
    }
    return true;
  }
  private checkAbstract(c: ClassSym, d: ClassDecl, env: Env): void {
    if (c.isInterface || (c.flags & F.ABSTRACT) !== 0) return;
    if (c.kind === "enum" && d.consts.length > 0 && d.consts.every((k) => k.body)) {
      return; // cada constante é conferida no próprio corpo
    }
    const m = firstUnimplemented(c);
    if (!m) return;
    const p = new Printer();
    const site = asSuper(c.type, m.owner) ?? m.owner.type;
    const ps = m.params.map((t) => p.str(memberType(site, m.owner, t))).join(",");
    const name = c.anon ? `<anonymous ${c.bin}>` : c.name;
    this.err(
      env,
      d.pos,
      `${name} is not abstract and does not override abstract method ${m.name}(${ps}) in ${m.owner.name}`,
      `${c.anon ? "esta classe" : `\`${c.name}\``} promete ser um \`${m.owner.name}\`, mas falta escrever o método \`${p.str(memberType(site, m.owner, m.ret))} ${m.name}(${ps.split(",").join(", ")})\`.${m.owner.isInterface ? " Lembre que ele precisa ser `public`." : ""}`,
    );
  }

  /** `Caixa<String>` com `class Caixa<T extends Number>`: confere os limites de cada argumento. */
  private bounds(tn: TypeNode | null | undefined, env: Env): void {
    if (!tn || env.src.isLib) return;
    switch (tn.k) {
      case "TArray":
        this.bounds(tn.elem, env);
        return;
      case "TWild":
        this.bounds(tn.bound, env);
        return;
      case "TUnion":
        for (const t of tn.alts) this.bounds(t, env);
        return;
      case "TInter":
        for (const t of tn.parts) this.bounds(t, env);
        return;
      case "TName":
        break;
      default:
        return;
    }
    const part = tn.parts.at(-1);
    if (!part?.args || part.args.length === 0) return;
    const t = resolveType(tn, env);
    if (t.tag !== "class") return;
    for (const [i, a] of part.args.entries()) {
      this.bounds(a, env);
      const tv = t.sym.tparams[i];
      const x = t.args[i];
      if (!tv || !x || x.tag === "err") continue;
      const up = subst(tv.upper, t.sym.allT, t.args);
      const arg = x.tag === "wild" ? (x.kind === "extends" ? x.bound : undefined) : x;
      if (!arg || (x.tag === "wild" ? isCastable(arg, up) : isSubtype(arg, up))) continue;
      const p = new Printer();
      this.err(
        env,
        a.pos,
        `type argument ${p.str(x)} is not within bounds of type-variable ${p.str(tv)}`,
        `\`${t.sym.name}\` só aceita tipos que sejam \`${show(tv.upper)}\`, e \`${show(x)}\` não é.`,
      );
    }
  }

  // =====================================================================================
  // Variáveis
  // =====================================================================================
  private declareVar(s: VarSym, env: Env, pos: number): void {
    if (s.name === "_") return;
    for (let x: Scope | null = env.scope; x && !(x.fn.cls && x.vars.size === 0); x = x.parent) {
      if (x.vars.has(s.name)) {
        this.err(
          env,
          pos,
          `variable ${s.name} is already defined in ${this.where(env)}`,
          `já existe uma variável \`${s.name}\` neste ponto do método. Para mudar o valor dela, não repita o tipo: \`${s.name} = ...;\`. Se é outra, dê outro nome.`,
        );
        break;
      }
    }
    env.scope.vars.set(s.name, s);
  }
  private where(env: Env): string {
    const m = env.meth;
    if (!m) return `${kindName(env.cls)} ${env.cls.name}`;
    const p = new Printer();
    const tp = m.tparams.length > 0 ? `<${m.tparams.map((t) => p.str(t)).join(",")}>` : "";
    return `${m.isCtor ? "constructor" : "method"} ${tp}${sigText(m)}${p.where()}`;
  }
  private bindAll(vars: readonly VarSym[] | undefined, env: Env): Env {
    if (!vars || vars.length === 0) return env;
    const e = child(env);
    for (const v of vars) e.scope.vars.set(v.name, v);
    return e;
  }
  /** Conversão com estreitamento de constante (`byte b = 10`). */
  assignable(e: Expr, s: Type, t0: Type): boolean {
    const t = deref(t0);
    if (isConvertible(s, t)) return true;
    const u = t.tag === "prim" ? t : unboxed(t);
    if (e.cv === undefined || !u || s.tag !== "prim") return false;
    if (t.tag !== "prim" && !["Byte", "Short", "Character"].includes(show(t))) return false;
    if (!["int", "short", "char", "byte"].includes(s.name)) return false;
    const v = e.cv as number;
    return (
      (u.name === "byte" && v >= -128 && v <= 127) ||
      (u.name === "short" && v >= -32768 && v <= 32767) ||
      (u.name === "char" && v >= 0 && v <= 65535)
    );
  }
  /** Verifica `e` contra `target` e relata a incompatibilidade. */
  into(e: Expr, env: Env, target: Type, wrap = ""): Type {
    const x = strip(e);
    if (x.k === "Switch" && x.isExpr) {
      this.switchE(x, env, target);
      this.typeParens(e, target);
      return target;
    }
    if (x.k === "ArrInit") return this.arrInit(x, env, target);
    return this.intoArg(this.prep(e, env), env, target, wrap);
  }
  private typeParens(e: Expr, t: Type): void {
    let x = e;
    while (x.k === "Paren") {
      x.type = t;
      x = x.e;
    }
    x.type = t;
  }
  private intoArg(a: Arg, env: Env, target: Type, wrap = ""): Type {
    switch (a.k) {
      case "t":
        if (!this.assignable(a.e, a.t, target)) {
          const p = new Printer();
          const m = this.res.mismatch(a.t, target, a.e.pos, p);
          this.err(
            env,
            m.pos,
            `incompatible types: ${wrap}${wrap && m.en.includes("\n") ? m.en : m.en}${p.where()}`,
            m.pt,
          );
        }
        return a.t;
      case "par": {
        const t = this.intoArg(a.in, env, target, wrap);
        a.e.type = innerOf(a.in);
        return t;
      }
      case "cond":
        this.intoArg(a.a, env, target, "bad type in conditional expression\n    ");
        this.intoArg(a.b, env, target, "bad type in conditional expression\n    ");
        a.e.type = target;
        return target;
      case "call": {
        const t = this.res.finish(a.prep, target);
        if (t.tag !== "err" && !isConvertible(t, target)) {
          const p = new Printer();
          const m = this.res.mismatch(t, target, a.e.pos, p);
          this.err(env, m.pos, `incompatible types: ${wrap}${m.en}${p.where()}`, m.pt);
        }
        return t;
      }
      case "lam":
        this.res.lambda(a.e, a.env, target, null);
        return target;
      case "mref":
        this.res.mref(a.e, a.env, target, null);
        return target;
    }
  }
  finishArg(a: Arg, formal: Type): void {
    if (a.k === "t") {
      // `switch` como argumento: cada resultado vira o tipo do parâmetro, sem passar por um comum.
      const x = strip(a.e);
      if (x.k === "Switch" && x.isExpr && a.t.tag === "prim" && formal.tag === "class")
        this.typeParens(a.e, formal);
      return;
    }
    this.intoArg(a, a.k === "lam" || a.k === "mref" ? a.env : this.envOfArg(a), formal);
  }
  private envOfArg(a: Arg): Env {
    if (a.k === "call") return a.prep.env;
    if (a.k === "par") return this.envOfArg(a.in);
    if (a.k === "cond") return this.envOfArg(a.a.k === "t" ? a.b : a.a);
    if (a.k === "lam" || a.k === "mref") return a.env;
    return this.lastEnv;
  }
  private lastEnv!: Env;

  /** Expressão sem tipo esperado. */
  expr(e: Expr, env: Env): Type {
    return this.alone(this.prep(e, env), env);
  }
  private alone(a: Arg, env: Env): Type {
    switch (a.k) {
      case "t":
        return a.t;
      case "par": {
        const t = this.alone(a.in, env);
        a.e.type = t;
        return t;
      }
      case "call":
        return this.res.finish(a.prep, null);
      case "cond": {
        const x = this.alone(a.a, env);
        const y = this.alone(a.b, env);
        const t = x.tag === "err" || y.tag === "err" ? ERR : capture(lub([boxed(x), boxed(y)]));
        a.e.type = t;
        return t;
      }
      case "lam":
        this.err(
          env,
          a.e.pos,
          "lambda expression not expected here",
          "uma lambda sozinha não tem tipo: ela precisa ser guardada numa variável de interface funcional ou passada para um método que espera uma.",
        );
        a.e.type = ERR;
        return ERR;
      case "mref":
        this.err(
          env,
          a.e.pos,
          "method reference not expected here",
          "uma referência a método sozinha não tem tipo: ela precisa ir para um lugar que espera uma interface funcional.",
        );
        a.e.type = ERR;
        return ERR;
    }
  }
  /** Valor de verdade: precisa ser `boolean`. */
  private cond(e: Expr, env: Env): void {
    const x = strip(e);
    if (x.k === "Assign" && x.op === "=") {
      const t = this.expr(e, env);
      if (t.tag !== "err" && unboxed(t) !== BOOL) {
        const p = new Printer();
        const m = this.res.mismatch(t, BOOL, x.pos, p);
        this.err(
          env,
          x.pos,
          `incompatible types: ${m.en}${p.where()}`,
          "um `=` só guarda valor. Para comparar, use `==` (ou `equals`, em objetos).",
        );
      }
      return;
    }
    this.into(e, env, BOOL);
  }

  // =====================================================================================
  // Comandos
  // =====================================================================================
  block(b: Block, env: Env): void {
    this.stmts(b.body, child(env));
  }
  /** Percorre os comandos no próprio escopo recebido. */
  stmts(list: readonly Stmt[], env: Env): void {
    for (const s of list) this.stmt(s, env);
  }
  /** Comando sozinho (corpo de `if`, `for`): ganha escopo próprio. */
  private sub(s: Stmt, env: Env): void {
    this.stmt(s, s.k === "Block" ? env : child(env));
  }
  private loop(env: Env): Env {
    return { ...env, jumps: { parent: env.jumps, kind: "loop" } };
  }
  stmt(s: Stmt, env: Env): void {
    this.lastEnv = env;
    switch (s.k) {
      case "Block":
        this.block(s, env);
        return;
      case "LocalVar":
        this.localVar(s, env);
        return;
      case "LocalClass":
        this.localClass(s.decl, env);
        return;
      case "ExprStmt":
        this.expr(s.e, env);
        return;
      case "If": {
        this.cond(s.c, env);
        this.sub(s.a, this.bindAll(s.c.bt, env));
        if (s.b) this.sub(s.b, this.bindAll(s.c.bf, env));
        if (s.c.bf && !canComplete(s.a)) for (const v of s.c.bf) env.scope.vars.set(v.name, v);
        if (s.c.bt && s.b && !canComplete(s.b))
          for (const v of s.c.bt) env.scope.vars.set(v.name, v);
        return;
      }
      case "While":
        this.cond(s.c, env);
        this.sub(s.body, this.loop(this.bindAll(s.c.bt, env)));
        if (s.c.bf && !hasBreak(s.body)) for (const v of s.c.bf) env.scope.vars.set(v.name, v);
        return;
      case "DoWhile":
        this.sub(s.body, this.loop(env));
        this.cond(s.c, env);
        return;
      case "For": {
        const e = child(env);
        this.stmts(s.init, e);
        if (s.c) this.cond(s.c, e);
        const be = this.bindAll(s.c?.bt, e);
        for (const u of s.upd) this.expr(u, be);
        this.sub(s.body, this.loop(be));
        return;
      }
      case "ForEach":
        this.forEach(s, env);
        return;
      case "Return":
        this.ret(s, env);
        return;
      case "Yield":
        if (!env.yields) {
          this.err(
            env,
            s.pos,
            "yield outside of switch expression",
            "`yield` só vale dentro de um `switch` usado como expressão.",
          );
          this.expr(s.e, env);
        } else env.yields.onYield(s.e, env);
        return;
      case "Break":
      case "Continue":
        this.jump(s.k === "Break", s.label, s.pos, env);
        return;
      case "Throw": {
        this.into(s.e, env, core().Throwable.type);
        return;
      }
      case "Try":
        this.tryS(s, env);
        return;
      case "Labeled":
        this.stmt(s.body, {
          ...env,
          jumps: { parent: env.jumps, kind: "label", label: s.label },
        });
        return;
      case "Empty":
        return;
      case "Assert":
        this.cond(s.c, env);
        if (s.msg) this.expr(s.msg, env);
        return;
      case "Sync": {
        this.expr(s.e, env);
        this.block(s.body, env);
        return;
      }
      case "Switch":
        this.switchS(s, env);
        return;
    }
  }
  private jump(isBreak: boolean, label: string | undefined, pos: number, env: Env): void {
    const word = isBreak ? "break" : "continue";
    for (let j = env.jumps; j; j = j.parent) {
      if (j.kind === "swexpr") {
        this.err(
          env,
          pos,
          `attempt to ${word} out of a switch expression`,
          `\`${word}\` não pode sair de um \`switch\` que devolve valor. Use \`yield\` para devolver o valor do caso.`,
        );
        return;
      }
      if (label) {
        if (j.kind === "label" && j.label === label) return;
      } else if (j.kind === "loop" || (isBreak && j.kind === "switch")) return;
    }
    if (label)
      this.err(
        env,
        pos,
        `undefined label: ${label}`,
        `não existe um laço com o rótulo \`${label}\` em volta.`,
      );
    else
      this.err(
        env,
        pos,
        isBreak ? "break outside switch or loop" : "continue outside of loop",
        isBreak
          ? "`break` só vale dentro de um laço ou de um `switch`. Para sair do método, use `return`."
          : "`continue` só vale dentro de um laço.",
      );
  }
  private ret(s: Extract<Stmt, { k: "Return" }>, env: Env): void {
    if (env.yields && !env.ret?.lambda) {
      for (let j = env.jumps; j; j = j.parent)
        if (j.kind === "swexpr") {
          this.err(
            env,
            s.pos,
            "attempt to return out of a switch expression",
            "`return` não pode sair de dentro de um `switch` que devolve valor. Use `yield`.",
          );
          return;
        }
    }
    const r = env.ret;
    if (!r || r.type === null) {
      this.err(
        env,
        s.pos,
        env.meth?.decl?.compact
          ? "invalid compact constructor in record " +
              env.cls.name +
              "\n  (return statement not allowed in compact constructor)"
          : "return outside method",
        "`return` não pode aparecer aqui, porque isto não é um método.",
      );
      if (s.e) this.expr(s.e, env);
      return;
    }
    if (r.onReturn) {
      r.onReturn(s, env);
      return;
    }
    if (r.type === VOID) {
      if (s.e) {
        this.expr(s.e, env);
        this.err(
          env,
          s.e.pos,
          "incompatible types: unexpected return value",
          env.meth?.isCtor
            ? "construtor não devolve valor."
            : `o método \`${env.meth?.name ?? ""}\` foi declarado \`void\`, então não devolve valor. Troque \`void\` pelo tipo do resultado, ou tire o valor do \`return\`.`,
        );
      }
      return;
    }
    if (!s.e) {
      this.err(
        env,
        s.pos,
        "incompatible types: missing return value",
        `o método \`${env.meth?.name ?? ""}\` precisa devolver um \`${show(r.type)}\`, e este \`return\` está vazio.`,
      );
      return;
    }
    this.into(s.e, env, r.type);
  }

  private newLocal(
    name: string,
    type: Type,
    env: Env,
    pos: number,
    flags = 0,
    init = true,
  ): VarSym {
    return {
      name,
      type,
      kind: "local",
      flags,
      pos,
      idx: 0,
      init,
      scope: env.scope.fn,
    };
  }
  private localVar(s: LocalVar, env: Env): void {
    if (s.tn.k === "TVar") {
      this.varInfer(s, env);
      return;
    }
    const t = resolveType(s.tn, env);
    this.bounds(s.tn, env);
    if (t === VOID) {
      this.err(env, s.tn.pos, "illegal start of expression", "`void` não é tipo de variável.");
    }
    const v = this.newLocal(s.name, t, env, s.pos, s.final ? F.FINAL : 0, s.init !== undefined);
    s.sym = v;
    this.declareVar(v, env, s.pos);
    if (s.init) {
      this.varInit(s.init, env, t);
      if (s.final) this.constOf(v, s.init);
    }
  }
  /** Variável final com valor constante vira constante. */
  private constOf(v: VarSym, init: Expr): void {
    if (init.cv === undefined || init.type === undefined) return;
    if (v.type.tag === "prim")
      v.cv = convPrim(
        init.cv,
        init.type.tag === "prim" ? init.type.name : v.type.name,
        v.type.name,
      );
    else if (isString(v.type) && typeof init.cv === "string") v.cv = init.cv;
  }
  private varInit(init: Expr, env: Env, t: Type): void {
    if (init.k === "ArrInit") this.arrInit(init, env, t);
    else this.into(init, env, t);
  }
  private varInfer(s: LocalVar, env: Env): void {
    const bad = (why: string, pt: string): void => {
      this.err(
        env,
        s.pos,
        `cannot infer type for local variable ${s.name}\n  (${why})`,
        `\`var\` descobre o tipo pelo valor inicial, e aqui ${pt}`,
      );
      const v = this.newLocal(s.name, ERR, env, s.pos);
      s.sym = v;
      this.declareVar(v, env, s.pos);
    };
    if (!s.init) {
      bad(
        "cannot use 'var' on variable without initializer",
        "não há valor. Escreva o tipo por extenso ou dê um valor inicial.",
      );
      return;
    }
    const x = strip(s.init);
    if (x.k === "ArrInit") {
      bad(
        "array initializer needs an explicit target-type",
        "as chaves sozinhas não dizem o tipo. Use `new int[] {...}`.",
      );
      return;
    }
    if (x.k === "Lambda") {
      bad(
        "lambda expression needs an explicit target-type",
        "a lambda não diz a interface. Escreva o tipo, como `Function<Integer, Integer>`.",
      );
      return;
    }
    if (x.k === "MRef") {
      bad(
        "method reference needs an explicit target-type",
        "a referência a método não diz a interface. Escreva o tipo por extenso.",
      );
      return;
    }
    if (usesName(s.init, s.name)) {
      bad("cannot use 'var' on self-referencing variable", "o valor usa a própria variável.");
      return;
    }
    const t = this.expr(s.init, env);
    if (t.tag === "null") {
      bad("variable initializer is 'null'", "`null` não tem tipo. Escreva o tipo por extenso.");
      return;
    }
    if (t === VOID) {
      bad("variable initializer is 'void'", "o método chamado não devolve valor.");
      return;
    }
    const v = this.newLocal(s.name, upward(applyInst(t)), env, s.pos, s.final ? F.FINAL : 0);
    s.sym = v;
    this.declareVar(v, env, s.pos);
    if (s.final) this.constOf(v, s.init);
  }
  private localClass(d: ClassDecl, env: Env): void {
    for (let x: Scope | null = env.scope; x; x = x.parent)
      if (x.classes?.has(d.name)) {
        this.err(
          env,
          d.pos,
          `class ${d.name} is already defined in ${this.where(env)}`,
          `já existe uma classe \`${d.name}\` neste método.`,
        );
        return;
      }
    classModifiers(d, env, "local");
    const c = declare(d, env.cls, env.unit, env.cls.pkg, {
      env,
      name: this.innerName(env, d.name),
      anon: false,
    });
    c.lib = env.src.isLib;
    env.scope.classes ??= new Map();
    env.scope.classes.set(d.name, c);
    if (this.quiet) return;
    this.sealedSubs([c]);
    this.locals.push(c);
    if (c.sup) this.usesLocal(c.sup.sym, classEnv(c).scope.fn);
    this.attribClass(c);
  }
  /** Interface selada sem `permits`: as subclasses são as do mesmo arquivo. */
  sealedSubs(classes: readonly ClassSym[]): void {
    for (const c of classes) {
      c.header();
      for (const s of c.sup ? [c.sup, ...c.ifs] : c.ifs) {
        const p = s.sym;
        if (p.flags & F.SEALED && !p.decl?.permits && !p.permits.includes(c)) p.permits.push(c);
      }
      this.sealedSubs([...c.classes.values()]);
    }
  }
  private forEach(s: Extract<Stmt, { k: "ForEach" }>, env: Env): void {
    const t = upward(this.expr(s.e, env));
    let elem: Type = ERR;
    if (t.tag === "array") elem = t.elem;
    else if (t.tag !== "err") {
      const it = asSuper(capture(t), core().Iterable);
      if (it) elem = it.args.length === 0 ? core().Object.type : upward(it.args[0] as Type);
      else {
        const p = new Printer();
        this.err(
          env,
          s.e.pos,
          `for-each not applicable to expression type\n  required: array or java.lang.Iterable\n  found:    ${p.str(t)}${p.where()}`,
          `o \`for (x : algo)\` percorre arrays e coleções, e \`${p.str(t)}\` não é nenhum dos dois.${asSuper(t, core().String) ? " Para os caracteres de um texto, use `texto.toCharArray()`." : ""}`,
        );
      }
    }
    if (elem.tag === "wild")
      elem = elem.kind === "extends" ? (elem.bound as Type) : core().Object.type;
    const e = child(env);
    const v = s.v;
    const vt = v.tn.k === "TVar" ? elem : resolveType(v.tn, env);
    s.elem = elem;
    const sym = this.newLocal(v.name, vt, e, v.pos, v.final ? F.FINAL : 0, false);
    v.sym = sym;
    this.declareVar(sym, e, v.pos);
    if (!isConvertible(elem, vt)) {
      const p = new Printer();
      const m = this.res.mismatch(elem, vt, s.e.pos, p);
      this.err(
        env,
        s.e.pos,
        `incompatible types: ${m.en}${p.where()}`,
        `cada elemento é \`${p.str(elem)}\`, mas a variável do laço é \`${p.str(vt)}\`.`,
      );
    }
    this.sub(s.body, this.loop(e));
  }
  private tryS(s: Try, env: Env): void {
    const e = child(env);
    for (const r of s.res) {
      let t: Type;
      if (r.k === "LocalVar") {
        this.localVar(r, e);
        if (r.sym) {
          r.sym.flags |= F.FINAL;
          r.sym.resource = true;
        }
        t = r.sym?.type ?? ERR;
      } else {
        t = this.expr(r.e, e);
        const x = strip(r.e);
        if (x.k !== "Name" && x.k !== "Field")
          this.err(
            env,
            r.pos,
            "the try-with-resources resource must either be a variable declaration or an expression denoting a reference to a final or effectively final variable",
            "entre os parênteses do `try` vai uma declaração, como `var arq = abrir()`, ou uma variável que não muda.",
          );
      }
      if (t.tag !== "err" && !asSuper(t, core().AutoCloseable)) {
        const p = new Printer();
        this.err(
          env,
          r.k === "LocalVar" ? r.pos : r.e.pos,
          `incompatible types: try-with-resources not applicable to variable type\n    (${p.str(t)} cannot be converted to AutoCloseable)${p.where()}`,
          `para usar no \`try (...)\`, \`${p.str(t)}\` precisa implementar \`AutoCloseable\`, porque o Java chama \`close()\` no fim.`,
        );
      }
    }
    this.block(s.body, e);
    for (const c of s.catches) {
      const ce = child(env);
      const alts = c.v.tn.k === "TUnion" ? c.v.tn.alts : [c.v.tn];
      const types = alts.map((a) => resolveType(a, env));
      c.types = types;
      for (const [i, t] of types.entries()) {
        const n = alts[i] as TypeNode;
        if (t.tag !== "err" && !asSuper(t, core().Throwable))
          this.err(
            env,
            n.pos,
            `incompatible types: ${show(t)} cannot be converted to Throwable`,
            `\`catch\` só recebe exceções, e \`${show(t)}\` não é uma.`,
          );
        for (const [j, u] of types.entries())
          if (
            i !== j &&
            t.tag === "class" &&
            u.tag === "class" &&
            t.sym !== u.sym &&
            isSubtype(t, u)
          )
            this.err(
              env,
              n.pos,
              `Alternatives in a multi-catch statement cannot be related by subclassing\n    Alternative ${show(t)} is a subclass of alternative ${show(u)}`,
              `\`${show(t)}\` já está incluída em \`${show(u)}\`: deixe só a mais geral.`,
            );
      }
      const vt = types.length === 1 ? (types[0] as Type) : lub(types);
      const v = this.newLocal(c.v.name, vt, ce, c.v.pos, c.v.final ? F.FINAL : 0);
      c.v.sym = v;
      this.declareVar(v, ce, c.v.pos);
      this.stmts(c.body.body, child(ce));
    }
    if (s.fin) this.block(s.fin, env);
  }

  // ---------- switch ----------
  private switchS(s: SwitchE, env: Env): void {
    const e: Env = { ...env, jumps: { parent: env.jumps, kind: "switch" } };
    this.switchBody(s, e, (c, ce) => this.stmts(c.body, ce));
  }
  private switchE(s: SwitchE, env: Env, target: Type | null): Type {
    const results: { e: Expr; a: Arg; env: Env }[] = [];
    const msg = "bad type in switch expression\n    ";
    const onYield = (y: Expr, ye: Env): void => {
      if (target) this.into(y, ye, target, msg);
      else results.push({ e: y, a: this.prep(y, ye), env: ye });
    };
    const e: Env = {
      ...env,
      jumps: { parent: env.jumps, kind: "swexpr" },
      yields: { onYield },
    };
    let any = false;
    this.switchBody(s, e, (c, ce) => {
      if (c.expr) {
        any = true;
        onYield(c.expr, ce);
      } else this.stmts(c.body, ce);
    });
    if (!any && !hasYield(s))
      this.err(
        env,
        s.pos,
        "switch expression does not have any result expressions",
        "nenhum caso deste `switch` devolve valor.",
      );
    if (target) {
      s.type = target;
      return target;
    }
    const ts = results.map((r) => this.alone(r.a, r.env));
    s.type = unify(ts);
    return s.type;
  }
  private switchBody(s: SwitchE, env: Env, body: (c: Case, env: Env) => void): void {
    const st = upward(this.expr(s.sel, env));
    const patterns = s.cases.some((c) => c.labels.some((l) => l.k === "pat"));
    const u = unboxed(st);
    const cls = classOf(st);
    const isEnum = cls?.kind === "enum" && st.tag === "class";
    if (st.tag === "err") s.mode = "int";
    else if (u && ["int", "char", "short", "byte"].includes(u.name) && !patterns) s.mode = "int";
    else if (isString(st) && !patterns) s.mode = "string";
    else if (isEnum && !patterns) s.mode = "enum";
    else if (st.tag === "prim") {
      s.mode = "int";
      const p = st.name;
      this.err(
        env,
        s.selPos,
        st === VOID ? "illegal start of type" : `selector type ${p} is not allowed`,
        `o \`switch\` não aceita \`${p}\`. Ele funciona com \`int\`, \`char\`, \`String\`, enum e tipos de referência com padrões. Use \`if\`.`,
      );
    } else s.mode = "pattern";
    const seen = new Set<Const>();
    let hasDefault = false;
    let hasNull = false;
    const prior: { t: Type; guard: boolean }[] = [];
    const scope = child(env);
    let prev: Case | undefined;
    let total = false;
    const both = (pos: number): void =>
      this.err(
        env,
        pos,
        "switch has both an unconditional pattern and a default label",
        "um dos casos já aceita qualquer valor, então o `default` sobra. Deixe só um dos dois.",
      );
    // O `javac` confere quem encobre quem depois de olhar todos os casos.
    const late: (() => void)[] = [];
    for (const c of s.cases) {
      if (c.isDefault) {
        if (hasDefault)
          this.err(env, c.pos, "duplicate default label", "o `switch` tem mais de um `default`.");
        else if (total) both(c.pos);
        hasDefault = true;
      }
      const ce = c.arrow ? child(env) : child(scope);
      const binds: VarSym[] = [];
      if (c.labels.length > 1 && c.labels.some((l) => l.k === "null"))
        this.err(
          env,
          c.pos,
          "invalid case label combination",
          "`null` fica sozinho no `case`, ou junto do `default`: `case null, default`.",
        );
      for (const l of c.labels) {
        if (l.k === "null") {
          if (hasNull)
            this.err(env, c.pos, "duplicate case label", "o caso `null` aparece duas vezes.");
          hasNull = true;
          if (st.tag === "prim")
            this.err(
              env,
              c.pos,
              `incompatible types: <null> cannot be converted to ${show(st)}`,
              "um primitivo nunca é `null`.",
            );
          continue;
        }
        if (l.k === "pat") {
          this.pattern(l.p, ce, st, binds);
          const pt = l.p.tt ?? ERR;
          if (prev && !c.arrow && canCompleteCase(prev) && binds.length > 0)
            this.err(
              env,
              l.p.pos,
              "illegal fall-through to a pattern",
              "o caso anterior continua neste, e aí a variável do padrão não teria valor. Termine o anterior com `break`.",
            );
          if (prior.some((q) => !q.guard && isSubtype(erasure(pt), erasure(q.t))))
            late.push(() =>
              this.err(
                env,
                l.p.start,
                "this case label is dominated by a preceding case label",
                "este caso nunca seria escolhido: um caso acima já aceita tudo o que ele aceita. Coloque o mais específico primeiro.",
              ),
            );
          if (
            l.p.k === "TypePat" &&
            pt.tag !== "err" &&
            st.tag !== "err" &&
            !(c.guard && !(c.guard.k === "Lit" && c.guard.val === true)) &&
            isSubtype(erasure(boxed(st)), erasure(pt))
          ) {
            if (hasDefault) both(l.p.pos);
            total = true;
          }
          if (l.p.k === "TypePat")
            prior.push({
              t: pt,
              guard: c.guard !== undefined && !(c.guard.k === "Lit" && c.guard.val === true),
            });
          continue;
        }
        this.caseConst(l, c.pos, s, st, cls, ce, env, seen, prior, late);
      }
      const ge = this.bindAll(binds, ce);
      if (c.guard) this.cond(c.guard, ge);
      const be = this.bindAll(c.guard?.bt, ge);
      if (c.arrow) body(c, be);
      else {
        // Nos grupos `case X:`, as declarações valem até o fim do switch.
        const shared: Env = { ...be, scope: scope.scope };
        if (binds.length > 0 || c.guard?.bt) body(c, child(be));
        else body(c, shared);
      }
      prev = c;
    }
    for (const f of late) f();
    s.exhaustive = hasDefault;
    if (!hasDefault && patterns && hasNull) s.exhaustive = false;
  }
  private caseConst(
    l: { k: "expr"; e: Expr; sym?: VarSym },
    casePos: number,
    s: SwitchE,
    st: Type,
    cls: ClassSym | null,
    ce: Env,
    env: Env,
    seen: Set<Const>,
    prior: { t: Type; guard: boolean }[],
    late: (() => void)[],
  ): void {
    const dup = (k: Const): void => {
      if (seen.has(k))
        this.err(env, casePos, "duplicate case label", "este valor já apareceu em outro `case`.");
      seen.add(k);
    };
    const dominated = (t: Type): void => {
      if (prior.some((q) => !q.guard && isSubtype(boxed(t), erasure(q.t))))
        late.push(() =>
          this.err(
            env,
            l.e.pos,
            "this case label is dominated by a preceding case label",
            "este caso nunca seria escolhido: um caso acima já aceita este valor.",
          ),
        );
    };
    if (l.e.k === "Name" && (s.mode === "enum" || cls?.kind === "enum") && cls) {
      const f = cls.members().fields.get(l.e.name);
      if (f?.ordinal !== undefined) {
        l.sym = f;
        l.e.sym = f;
        l.e.type = f.type;
        dup(`enum:${f.name}`);
        dominated(f.type);
        return;
      }
      const near = closest(
        l.e.name,
        cls.consts.map((k) => k.name),
      );
      this.err(
        env,
        l.e.pos,
        "an enum switch case label must be the unqualified name of an enumeration constant",
        `\`${cls.name}\` não tem o valor \`${l.e.name}\`.${near ? ` Você quis dizer \`${near}\`?` : ""}`,
      );
      l.e.type = ERR;
      return;
    }
    const t = this.expr(l.e, ce);
    if (t.tag === "err") return;
    if (l.e.k === "Field" && l.e.sym?.ordinal !== undefined) {
      l.sym = l.e.sym;
      dup(`enum:${l.e.sym.name}`);
      dominated(t);
      return;
    }
    if (l.e.cv === undefined) {
      this.err(
        env,
        l.e.pos,
        s.mode === "string"
          ? "constant string expression required"
          : "constant expression required",
        "o valor do `case` precisa ser fixo: um literal ou uma constante `static final`. Para comparar com variável, use `if`.",
      );
      return;
    }
    const target = s.mode === "string" ? core().String.type : (unboxed(st) ?? st);
    if (
      s.mode === "pattern" && !unboxed(st)
        ? !(isString(t) && isString(st))
        : !this.assignable(l.e, t, target)
    ) {
      this.err(
        env,
        l.e.pos,
        s.mode === "pattern"
          ? `constant label of type ${show(t)} is not compatible with switch selector type ${show(st)}`
          : `incompatible types: ${this.res.mismatch(t, st, l.e.pos).en}`,
        `o \`switch\` compara \`${show(st)}\`, e este \`case\` é \`${show(t)}\`.`,
      );
      return;
    }
    dominated(t);
    dup(typeof l.e.cv === "string" ? `s:${l.e.cv}` : l.e.cv);
  }
  /** Verifica um padrão contra o tipo do valor e coleta as variáveis que ele cria. */
  private pattern(p: Pattern, env: Env, matched: Type, out: VarSym[]): void {
    if (p.k === "TypePat") {
      const t = p.tn.k === "TVar" ? upward(matched) : resolveType(p.tn, env);
      p.tt = t;
      this.checkInstance(matched, t, p.tn.pos, env, p.pos);
      const v = this.newLocal(p.name, t, env, p.pos);
      p.sym = v;
      if (p.name !== "_") {
        this.declareVar(v, env, p.pos);
        out.push(v);
      }
      return;
    }
    let t = resolveType(p.tn, env);
    p.tt = t;
    if (t.tag !== "class" || t.sym.kind !== "record") {
      if (t.tag !== "err")
        this.err(
          env,
          p.pos,
          `deconstruction patterns can only be applied to records, ${show(t)} is not a record`,
          `só um \`record\` pode ser aberto com \`${show(t)}(...)\`.`,
        );
      for (const s of p.subs) this.pattern(s, env, ERR, out);
      return;
    }
    if (isRaw(t)) {
      // `case Caixa(var x)`: descobre os argumentos pelo tipo do valor.
      const sup = this.inferRecord(t.sym, matched);
      if (sup) t = sup;
      p.tt = t;
    }
    this.checkInstance(matched, t, p.tn.pos, env, p.pos);
    p.cls = t.sym;
    const site = capture(t);
    const comps = t.sym
      .members()
      .comps.map((c) => upward(memberType(site, (t as ClassT).sym, c.type)));
    p.comps = comps;
    if (comps.length !== p.subs.length) {
      const pr = new Printer();
      this.err(
        env,
        p.pos,
        `incorrect number of nested patterns\n  required: ${pr.list(comps)}\n  found:    ${p.subs.map((s) => (s.tn.k === "TVar" ? "Object" : show(resolveType(s.tn, env)))).join(",")}`,
        `\`${t.sym.name}\` tem ${plural(comps.length, "componente")}, e o padrão abriu ${p.subs.length}.`,
      );
      for (const s of p.subs) this.pattern(s, env, ERR, out);
      return;
    }
    for (const [i, s] of p.subs.entries()) this.pattern(s, env, comps[i] as Type, out);
  }
  private inferRecord(sym: ClassSym, matched: Type): ClassT | null {
    if (matched.tag !== "class") return null;
    const ctx = new Infer();
    const vs = ctx.fresh(sym.allT);
    const self: ClassT = { tag: "class", sym, args: vs };
    const m = capture(matched);
    if (m.tag !== "class") return null;
    const sup = asSuper(self, m.sym);
    if (sup && m.args.length > 0) isSubtype(sup, m);
    else if (sup === null) return null;
    for (const v of vs) ctx.resolve(v);
    return upward(applyInst(self)) as ClassT;
  }
  private checkInstance(s: Type, t: Type, tpos: number, env: Env, pos: number): void {
    if (s.tag === "err" || t.tag === "err") return;
    if (s.tag === "prim" || t.tag === "prim") {
      if (s.tag === "prim" && t.tag === "prim" && eqT(s, t)) return;
      const p = new Printer();
      if (s.tag === "prim")
        this.err(
          env,
          pos,
          `unexpected type\n  required: reference\n  found:    ${p.str(s)}`,
          `\`instanceof\` pergunta o tipo de um objeto, e \`${p.str(s)}\` é primitivo: o tipo dele já é conhecido.`,
        );
      else
        this.err(
          env,
          tpos,
          `unexpected type\n  required: class or array\n  found:    ${p.str(t)}`,
          `\`instanceof\` compara com uma classe, e \`${p.str(t)}\` é primitivo.`,
        );
      return;
    }
    if (!isCastable(s, t)) {
      const p = new Printer();
      this.err(
        env,
        pos,
        `incompatible types: ${p.str(s)} cannot be converted to ${p.str(t)}${p.where()}`,
        `um \`${p.str(s)}\` nunca é um \`${p.str(t)}\`, então a pergunta não faz sentido.`,
      );
      return;
    }
    // Argumentos de tipo somem na execução.
    if (t.tag === "class" && t.args.some((a) => !(a.tag === "wild" && a.kind === "?"))) {
      const base = asSuper(t, classOf(s) ?? core().Object);
      const safe =
        isSubtype(s, t) ||
        (base !== null &&
          s.tag === "class" &&
          s.args.length > 0 &&
          this.inferRecord(t.sym, s) !== null &&
          eqT(this.inferRecord(t.sym, s) as Type, t));
      if (!safe) {
        const p = new Printer();
        this.err(
          env,
          pos,
          `${p.str(s)} cannot be safely cast to ${p.str(t)}${p.where()}`,
          `na execução, o Java não sabe o que há entre \`<\` e \`>\`. Use \`${t.sym.name}<?>\`.`,
        );
      }
    }
  }

  // =====================================================================================
  // Expressões
  // =====================================================================================
  prep(e: Expr, env: Env): Arg {
    this.lastEnv = env;
    switch (e.k) {
      case "Paren": {
        const a = this.prep(e.e, env);
        e.cv = e.e.cv;
        e.bt = e.e.bt;
        e.bf = e.e.bf;
        if (a.k === "t") {
          e.type = a.t;
          return { k: "t", e, t: a.t };
        }
        return { k: "par", e, in: a };
      }
      case "Lambda":
        return { k: "lam", e, env };
      case "MRef":
        return { k: "mref", e, env };
      case "Cond":
        return this.condE(e, env);
      case "Call":
        return this.call(e, env);
      case "New":
        return this.newExpr(e, env, null);
      default: {
        const t = this.plain(e, env);
        e.type = t;
        return { k: "t", e, t };
      }
    }
  }
  private condE(e: Extract<Expr, { k: "Cond" }>, env: Env): Arg {
    this.cond(e.c, env);
    const a = this.prep(e.a, this.bindAll(e.c.bt, env));
    const b = this.prep(e.b, this.bindAll(e.c.bf, env));
    if (a.k === "t" && b.k === "t") {
      const done = (t: Type): Arg => {
        e.type = t;
        if (
          e.c.cv !== undefined &&
          e.a.cv !== undefined &&
          e.b.cv !== undefined &&
          isPrimOrString(t)
        ) {
          const pick = e.c.cv ? e.a : e.b;
          e.cv =
            t.tag === "prim" && pick.type?.tag === "prim"
              ? convPrim(pick.cv as Const, pick.type.name, t.name)
              : pick.cv;
        }
        return { k: "t", e, t };
      };
      if (a.t.tag === "err" || b.t.tag === "err") return done(ERR);
      if (a.t === VOID || b.t === VOID) {
        this.err(
          env,
          (a.t === VOID ? e.a : e.b).pos,
          "incompatible types: bad type in conditional expression\n    void cannot be converted to Object",
          "os dois lados do `? :` precisam devolver valor, e este método é `void`.",
        );
        return done(ERR);
      }
      const ua = unboxed(a.t);
      const ub = unboxed(b.t);
      if (ua && ub) {
        if (ua === BOOL && ub === BOOL) return done(BOOL);
        if (ua !== BOOL && ub !== BOOL) {
          if (ua === ub) return done(isPrim(a.t) || isPrim(b.t) ? ua : a.t);
          // Constante int que cabe no tipo menor fica no tipo menor.
          if (e.b.cv !== undefined && ub === INT && ua !== LONG && this.assignable(e.b, INT, ua))
            return done(ua);
          if (e.a.cv !== undefined && ua === INT && ub !== LONG && this.assignable(e.a, INT, ub))
            return done(ub);
          if (
            (ua.name === "byte" && ub.name === "short") ||
            (ua.name === "short" && ub.name === "byte")
          )
            return done(ua.name === "short" ? ua : ub);
          return done(promote2(ua, ub));
        }
      }
      // `cond ? numero : null` tem o tipo do wrapper, mesmo quando se espera um primitivo.
      if (ua && b.t.tag === "null") return done(boxed(a.t));
      if (ub && a.t.tag === "null") return done(boxed(b.t));
    }
    return { k: "cond", e, a, b };
  }

  /** Expressões que não dependem do tipo esperado. */
  private plain(e: Expr, env: Env): Type {
    switch (e.k) {
      case "Lit":
        return this.lit(e);
      case "Name":
        return this.nameVar(e, env);
      case "Field":
        return this.fieldAcc(e, env);
      case "Index": {
        const at = this.expr(e.arr, env);
        this.arrayIndex(e.idx, env);
        if (at.tag === "err") return ERR;
        if (at.tag !== "array") {
          const p = new Printer();
          this.err(
            env,
            e.pos,
            `array required, but ${p.str(at)} found${p.where()}`,
            asSuper(at, core().String)
              ? "os colchetes só funcionam em array. Para o caractere de um texto, use `texto.charAt(i)`."
              : asSuper(at, core().Iterable)
                ? "os colchetes só funcionam em array. Numa lista, use `lista.get(i)`."
                : `os colchetes só funcionam em array, e isto é \`${p.str(at)}\`.`,
          );
          return ERR;
        }
        return capture(at.elem);
      }
      case "Unary":
        return this.unary(e, env);
      case "IncDec":
        return this.incDec(e, env);
      case "Binary":
        return this.binary(e, env);
      case "Assign":
        return this.assign(e, env);
      case "InstOf": {
        const t = this.expr(e.e, env);
        if (e.pat) {
          const out: VarSym[] = [];
          this.pattern(e.pat, child(env), t, out);
          e.bt = out;
          e.tt = e.pat.tt;
        } else if (e.tn) {
          e.tt = resolveType(e.tn, env);
          this.checkInstance(t, e.tt, e.tn.pos, env, e.e.pos);
        }
        return BOOL;
      }
      case "Cast":
        return this.cast(e, env);
      case "NewArr": {
        let t = resolveType(e.elem, env);
        for (const d of e.dims) this.arrayIndex(d, env);
        for (let i = 0; i < e.dims.length + e.extra; i++) t = arrayT(t);
        if (t.tag === "array") {
          const base = baseElem(t);
          if (
            base.tag === "tvar" ||
            (base.tag === "class" && base.args.some((a) => !(a.tag === "wild" && a.kind === "?")))
          ) {
            this.err(
              env,
              e.pos,
              "generic array creation",
              "Java não cria array de tipo genérico, porque o tipo some na execução. Use uma `List`, ou crie `Object[]` e converta.",
            );
          }
        }
        if (e.init) this.arrInit(e.init, env, t);
        return t;
      }
      case "ArrInit":
        for (const x of e.elems) this.expr(x, env);
        this.err(
          env,
          e.pos,
          "illegal initializer for <none>",
          "a lista entre chaves só vale ao declarar um array: `int[] v = {1, 2, 3};`.",
        );
        return ERR;
      case "Switch":
        return this.switchE(e, env, null);
      case "This": {
        if (e.q) {
          const q = this.qual(e.q, env);
          const c = q.t === "type" ? classOf(q.type) : null;
          if (!c) return ERR;
          e.cls = c;
          this.needThis(env);
          for (let x: Env | null = env; x; x = x.outer) if (x.cls === c) return c.type;
          this.err(
            env,
            e.pos,
            `not an enclosing class: ${c.name}`,
            `\`${c.name}\` não envolve esta classe.`,
          );
          return ERR;
        }
        if (env.isStatic || env.prologue) {
          this.staticThis("this", e.pos, env);
          return ERR;
        }
        this.needThis(env);
        return env.cls.type;
      }
      case "Super":
        this.err(env, e.pos, "'.' expected", "`super` só vale seguido de `.membro`.");
        return ERR;
      case "ClassLit": {
        const t = resolveType(e.tn, env);
        e.tt = t;
        return classT(core().Class, [boxed(erasure(t))]);
      }
      default:
        return ERR;
    }
  }
  private staticThis(word: string, pos: number, env: Env): void {
    if (env.prologue && !env.isStatic)
      this.err(
        env,
        pos,
        `cannot reference ${word} before supertype constructor has been called`,
        "os argumentos de `super(...)` e `this(...)` são calculados antes de o objeto existir, então não podem usar campos nem métodos dele.",
      );
    else
      this.err(
        env,
        pos,
        `non-static variable ${word} cannot be referenced from a static context`,
        `num método \`static\` não existe objeto atual, então não há \`${word}\`.`,
      );
  }
  /** Marca as lambdas em volta como dependentes de `this`. */
  needThis(env: Env): void {
    for (let f: Fn | null = env.scope.fn; f && !f.cls; f = f.parent)
      if (f.lambda) f.lambda.usesThis = true;
  }
  private lit(e: Extract<Expr, { k: "Lit" }>): Type {
    if (e.val !== null) e.cv = typeof e.val === "bigint" ? normLong(e.val) : e.val;
    switch (e.lit) {
      case "int":
        return INT;
      case "long":
        return LONG;
      case "float":
        return FLOAT;
      case "double":
        return DOUBLE;
      case "char":
        return CHAR;
      case "boolean":
        return BOOL;
      case "null":
        return NULL;
      case "String":
        return core().String.type;
    }
  }
  private arrayIndex(e: Expr, env: Env): void {
    this.into(e, env, INT);
  }
  private arrInit(e: Extract<Expr, { k: "ArrInit" }>, env: Env, t: Type): Type {
    e.type = t;
    if (t.tag !== "array") {
      for (const x of e.elems) if (x.k !== "ArrInit") this.expr(x, env);
      if (t.tag !== "err")
        this.err(
          env,
          e.pos,
          `illegal initializer for ${show(t)}`,
          `a lista entre chaves cria um array, e a variável é \`${show(t)}\`. Para array, o tipo leva colchetes: \`${show(t)}[]\`.`,
        );
      return ERR;
    }
    for (const x of e.elems) {
      if (x.k === "ArrInit") this.arrInit(x, env, t.elem);
      else this.into(x, env, t.elem);
    }
    return t;
  }

  // ---------- Nomes ----------
  /** Campo por nome, na classe e nos tipos de cima. */
  findField(c: ClassSym, name: string): VarSym | null {
    const f = c.members().fields.get(name);
    if (f) return f;
    for (const s of c.sup ? [c.sup, ...c.ifs] : c.ifs) {
      const r = this.findField(s.sym, name);
      if (r) return r;
    }
    return null;
  }
  private fieldVisible(f: VarSym, env: Env): boolean {
    return !f.owner?.lib || env.src.isLib || (f.flags & (F.PUBLIC | F.PROTECTED)) !== 0;
  }
  private lookupVar(e: Name, env: Env): VarSym | null {
    const name = e.name;
    let st = false;
    for (let x: Env | null = env; x; x = x.outer) {
      for (let s: Scope | null = x.scope; s; s = s.parent) {
        const v = s.vars.get(name);
        if (!v) continue;
        this.captureVar(v, s.fn, env, e.pos);
        return v;
      }
      const f = this.findField(x.cls, name);
      if (f && this.fieldVisible(f, env)) {
        if (!(f.flags & F.STATIC)) {
          if (st || x.isStatic) {
            this.err(
              env,
              e.pos,
              `non-static variable ${name} cannot be referenced from a static context`,
              `\`${name}\` é um campo de cada objeto, e um método \`static\` não tem objeto atual. Crie um objeto e use \`objeto.${name}\`, ou torne o campo \`static\`.`,
            );
            e.type = ERR;
            return f;
          }
          if (x.prologue && x === env) this.staticThis(name, e.pos, env);
          this.needThis(env);
          e.recv = x.cls;
        }
        return f;
      }
      if (x.isStatic || (x.cls.flags & F.STATIC && !x.cls.local)) st = true;
    }
    for (const s of env.unit.statics) {
      if (s.name !== "*" && s.name !== name) continue;
      const f = this.findField(s.cls, name);
      if (f && f.flags & F.STATIC && this.fieldVisible(f, env)) return f;
    }
    return null;
  }
  private captureVar(v: VarSym, home: Fn, env: Env, pos: number): void {
    let f: Fn | null = env.scope.fn;
    if (f === home) return;
    let inner: boolean | null = null;
    for (; f && f !== home && inner === null; f = f.parent) {
      if (f.lambda) inner = false;
      else if (f.cls) inner = true;
    }
    if (v.cv === undefined) this.addCaps(v, home, env.scope.fn);
    if (inner !== null) this.captures.push({ sym: v, pos, inner });
  }
  private varType(f: VarSym, site: Type): Type {
    if (!f.owner || f.flags & F.STATIC) return f.type;
    return memberType(site, f.owner, f.type);
  }
  /** Constante de um campo `static final` (ou `final`), calculada na primeira vez. */
  private fieldConst(f: VarSym): Const | undefined {
    if (f.cv !== undefined || f.kind !== "field") return f.cv;
    if (!(f.flags & F.FINAL) || !isPrimOrString(f.type)) return undefined;
    const d = f.owner?.decl?.members.find((m) => m.k === "FieldDecl" && m.sym === f);
    if (d?.k !== "FieldDecl" || !d.init || !looksConst(d.init)) return undefined;
    if (this.computing.has(f)) return undefined;
    this.computing.add(f);
    const env = this.bodyEnv({
      ...classEnv(f.owner as ClassSym),
      isStatic: (f.flags & F.STATIC) !== 0,
    });
    this.expr(d.init, env);
    this.computing.delete(f);
    this.constOf(f, d.init);
    return f.cv;
  }
  private readonly computing = new Set<VarSym>();

  private nameVar(e: Name, env: Env): Type {
    const v = this.lookupVar(e, env);
    if (!v) {
      this.noVar(e, env);
      return ERR;
    }
    e.sym = v;
    if (e.type?.tag === "err" && v.kind === "field" && !(v.flags & F.STATIC) && !e.recv) return ERR;
    e.cv = this.fieldConst(v);
    if (v.kind === "field") this.checkForward(v, e, env);
    const t =
      v.kind === "field" && v.owner ? this.varType(v, e.recv?.type ?? v.owner.type) : v.type;
    return capture(t);
  }
  /** Campo usado no próprio inicializador, antes de existir. */
  private checkForward(v: VarSym, e: Name, env: Env): void {
    const cur = env.fieldInit;
    if (!cur || cur.owner !== v.owner || v.owner?.lib || env.cls !== v.owner) return;
    if ((cur.flags & F.STATIC) !== (v.flags & F.STATIC)) return;
    if (env.scope.fn.lambda || this.assignTarget === e) return;
    if (v === cur)
      this.err(
        env,
        e.pos,
        "self-reference in initializer",
        `\`${v.name}\` está sendo usado para calcular o próprio valor.`,
      );
    else if (v.pos > cur.pos && v.pos > e.pos)
      this.err(
        env,
        e.pos,
        "illegal forward reference",
        `\`${v.name}\` é declarado mais abaixo, então ainda não tem valor aqui. Mude a ordem dos campos.`,
      );
  }
  private assignTarget: Expr | null = null;

  private namesInScope(env: Env): string[] {
    const out: string[] = [];
    for (let x: Env | null = env; x; x = x.outer) {
      for (let s: Scope | null = x.scope; s; s = s.parent) out.push(...s.vars.keys());
      for (const c of x.cls.allSupers())
        if (!c.lib || env.src.isLib) out.push(...c.members().fields.keys());
    }
    return out;
  }
  private noVar(e: Name, env: Env): void {
    const near = closest(e.name, this.namesInScope(env));
    let hint: string;
    if (near) hint = ` Você quis dizer \`${near}\`?`;
    else if (/^[A-Z]/.test(e.name)) hint = suggestClass(e.name) || " Falta declarar ou importar?";
    else
      hint =
        " Declare antes de usar, com o tipo na frente, e lembre que uma variável criada dentro de chaves some quando elas fecham.";
    const m = this.res.methodsOf(env.cls.type, e.name, env)[0];
    if (!near && m)
      hint = ` \`${e.name}\` é um método: para chamar, use parênteses, \`${e.name}(...)\`.`;
    this.err(
      env,
      e.pos,
      `cannot find symbol\n  symbol:   variable ${e.name}\n  location: ${location(env)}`,
      `não existe nada chamado \`${e.name}\` aqui.${hint}`,
    );
  }
  /** Qualificador antes do ponto: expressão, tipo ou pacote. */
  qual(e: Expr, env: Env, pkgOk = false): Qual {
    if (e.k === "Name") {
      const v = this.lookupVar(e, env);
      if (v) {
        const t = this.nameVar(e, env);
        e.type = t;
        return { t: "expr", type: t };
      }
      const tv = findTVar(e.name, env);
      if (tv) return { t: "type", type: tv.v };
      let c: ClassSym | null;
      try {
        c = findClass(e.name, env);
      } catch (x) {
        if (x instanceof Unsupported) throw new Unsupported(x.what, env.src, e.pos);
        throw x;
      }
      if (c) {
        e.cls = c.header();
        return { t: "type", type: classT(c) };
      }
      if (pkgOk) return { t: "pkg", name: e.name };
      this.noVar(e, env);
      e.type = ERR;
      return { t: "expr", type: ERR };
    }
    if (e.k === "Field") {
      const q = this.qual(e.obj, env, true);
      if (q.t === "pkg") {
        const full = `${q.name}.${e.name}`;
        const c = hasLib(full) ? classByFullName(full) : null;
        if (c) {
          e.cls = c.header();
          return { t: "type", type: classT(c) };
        }
        if (isKnownJdk(full)) throw new Unsupported(`\`${full}\``, env.src, e.pos);
        if (pkgOk) return { t: "pkg", name: full };
        if (/^(java|javax|org|com|io|jakarta)(\.|$)/.test(q.name))
          throw new Unsupported(`\`${full}\``, env.src, e.pos);
        const root = q.name.split(".")[0] as string;
        const near = closest(root, [
          "System",
          "Math",
          "String",
          "Integer",
          ...this.namesInScope(env),
        ]);
        this.err(
          env,
          e.pos,
          `package ${q.name} does not exist`,
          `não existe nada chamado \`${root}\` aqui.${near ? ` Você quis dizer \`${near}\`?` : ""}`,
        );
        e.type = ERR;
        return { t: "expr", type: ERR };
      }
      if (q.t === "type" && q.type.tag === "class") {
        const inner = q.type.sym.header();
        const f = this.findField(inner, e.name);
        if (!f || !this.fieldVisible(f, env)) {
          let k: ClassSym | undefined;
          for (const s of inner.allSupers()) k ??= s.classes.get(e.name);
          if (k) {
            e.cls = k.header();
            return { t: "type", type: classT(k) };
          }
        }
      }
      const t = this.select(e, q, env);
      e.type = t;
      return { t: "expr", type: t };
    }
    if (e.k === "Super") {
      let c = env.cls;
      if (e.q) {
        const q = this.qual(e.q, env);
        const k = q.t === "type" ? classOf(q.type) : null;
        if (!k) return { t: "expr", type: ERR };
        if (k.isInterface) {
          e.cls = k;
          this.needThis(env);
          return { t: "super", type: asSuper(env.cls.type, k) ?? k.type, cls: k };
        }
        c = k;
      }
      if (env.isStatic || env.prologue) {
        this.staticThis("super", e.pos, env);
        return { t: "expr", type: ERR };
      }
      this.needThis(env);
      e.cls = c;
      const s = c.sup ?? core().Object.type;
      e.type = s;
      return { t: "super", type: s, cls: s.sym };
    }
    return { t: "expr", type: this.expr(e, env) };
  }
  private fieldAcc(e: FieldAcc, env: Env): Type {
    return this.select(e, this.qual(e.obj, env, true), env);
  }
  /** `qualificador.nome` como valor. */
  private select(e: FieldAcc, q: Qual, env: Env): Type {
    if (q.t === "pkg") {
      if (/^(java|javax|org|com|io|jakarta)(\.|$)/.test(q.name))
        throw new Unsupported(`\`${q.name}.${e.name}\``, env.src, e.pos);
      const near = closest(q.name, ["System", "Math", "Integer", ...this.namesInScope(env)]);
      const single = !q.name.includes(".");
      this.err(
        env,
        single ? e.obj.pos : e.pos,
        single
          ? `cannot find symbol\n  symbol:   variable ${q.name}\n  location: ${location(env)}`
          : `package ${q.name} does not exist`,
        `não existe nada chamado \`${q.name}\` aqui.${near ? ` Você quis dizer \`${near}\`?` : suggestClass(q.name)}`,
      );
      return ERR;
    }
    const site = q.type;
    if (site.tag === "err") return ERR;
    if (site.tag === "null") {
      this.err(env, e.pos, "<null> cannot be dereferenced", "`null` não tem campos.");
      return ERR;
    }
    if (site.tag === "prim") {
      this.err(
        env,
        e.pos,
        `${show(site)} cannot be dereferenced`,
        `\`${show(site)}\` é um tipo primitivo: guarda só o valor, sem campos nem métodos, então não aceita ponto.`,
      );
      return ERR;
    }
    if (site.tag === "array") {
      if (e.name === "length" && q.t === "expr") {
        e.len = true;
        return INT;
      }
      this.noMember(e, "variable", e.name, site, env, "Array só tem o campo `length`.");
      return ERR;
    }
    const c = classOf(site);
    if (!c) return ERR;
    const f = this.findField(c, e.name);
    if (!f || !this.fieldVisible(f, env)) {
      const miss = [...c.allSupers()].some((s) =>
        ` ${MISSING_FIELDS[s.full] ?? ""} `.includes(` ${e.name} `),
      );
      if (miss) throw new Unsupported(`\`${c.name}.${e.name}\``, env.src, e.pos);
      const ms = this.res.methodsOf(site, e.name, env);
      const near = closest(
        e.name,
        [...c.allSupers()].flatMap((s) =>
          [...s.members().fields.values()]
            .filter((x) => this.fieldVisible(x, env))
            .map((x) => x.name),
        ),
      );
      this.noMember(
        e,
        "variable",
        e.name,
        site,
        env,
        ms.length > 0
          ? `\`${e.name}\` é um método, então leva parênteses: \`${e.name}()\`.`
          : near
            ? `Você quis dizer \`${near}\`?`
            : "",
      );
      return ERR;
    }
    e.sym = f;
    this.checkFieldAccess(f, env, e.pos);
    if (q.t === "type" && !(f.flags & F.STATIC)) {
      this.err(
        env,
        e.pos,
        `non-static variable ${f.name} cannot be referenced from a static context`,
        `\`${f.name}\` pertence a cada objeto de \`${c.name}\`. Use um objeto, não o nome da classe.`,
      );
      return ERR;
    }
    e.cv = f.flags & F.STATIC ? this.fieldConst(f) : undefined;
    return capture(this.varType(f, site));
  }
  private checkFieldAccess(f: VarSym, env: Env, pos: number): void {
    const o = f.owner;
    if (!o || !(f.flags & F.PRIVATE) || nest(o, env.cls)) return;
    const getter = o.kind === "record" ? `${f.name}()` : null;
    this.err(
      env,
      pos,
      `${f.name} has private access in ${o.name}`,
      `\`${f.name}\` é \`private\` em \`${o.name}\`: só o código dentro dela enxerga. ${getter ? `No record, leia com \`${getter}\`.` : "Use um método público da classe."}`,
    );
  }
  checkAccessible(m: MethodSym, env: Env, pos: number): void {
    if (!(m.flags & F.PRIVATE) || nest(m.owner, env.cls) || m.owner.lib) return;
    const n = m.isCtor ? m.owner.name : m.name;
    this.err(
      env,
      pos,
      `${sigText(m)} has private access in ${m.owner.name}`,
      m.isCtor
        ? `o construtor de \`${n}\` é \`private\`: só a própria classe cria objetos. Procure um método \`static\` que faça isso.`
        : `\`${n}\` é \`private\` em \`${m.owner.name}\`, então não pode ser chamado daqui.`,
    );
  }
  typeLoc(site: Type, p = new Printer()): string {
    const c = classOf(site);
    const t = p.str(site);
    if (site.tag === "array") return `class ${t}`;
    return `${c?.isInterface ? "interface" : "class"} ${t}${p.where()}`;
  }
  /** "location: variable x of type T" ou "location: class T". */
  private locOf(obj: Expr | undefined, site: Type, p: Printer): string {
    const x = obj;
    if (x && (x.k === "Name" || x.k === "Field") && x.sym)
      return `variable ${x.sym.name} of type ${p.str(site)}${p.where()}`;
    return this.typeLoc(site, p);
  }
  private noMember(
    e: { obj?: Expr; pos: number },
    kind: string,
    name: string,
    site0: Type,
    env: Env,
    hint: string,
  ): void {
    let site = site0;
    if (!e.obj || !(e.obj.k === "Name" || e.obj.k === "Field") || !e.obj.sym)
      while (site.tag === "tvar") site = site.upper;
    const p = new Printer();
    this.err(
      env,
      e.pos,
      e.obj?.k === "This" || e.obj?.k === "Super"
        ? `cannot find symbol\n  symbol: ${kind} ${name}`
        : `cannot find symbol\n  symbol:   ${kind} ${name}\n  location: ${this.locOf(e.obj, site, p)}`,
      `\`${show(site)}\` não tem ${kind === "variable" ? "um campo" : "um método"} \`${name}\`. ${hint}`.trimEnd(),
    );
  }

  // ---------- Operadores ----------
  private badBinary(e: { pos: number; op: string }, a: Type, b: Type, env: Env, pt?: string): Type {
    const p = new Printer();
    this.err(
      env,
      e.pos,
      `bad operand types for binary operator '${e.op}'\n  first type:  ${p.str(a)}\n  second type: ${p.str(b)}${p.where()}`,
      pt ?? `o operador \`${e.op}\` não funciona entre \`${p.str(a)}\` e \`${p.str(b)}\`.`,
    );
    return ERR;
  }
  private binary(e: Extract<Expr, { k: "Binary" }>, env: Env): Type {
    // Cadeias longas de `+` não podem estourar a pilha do JavaScript.
    if (e.l.k === "Binary" && e.l.l.k === "Binary") {
      const chain: Extract<Expr, { k: "Binary" }>[] = [];
      let x: Expr = e;
      while (x.k === "Binary") {
        chain.push(x);
        x = x.l;
      }
      if (chain.length > 200) {
        for (let i = chain.length - 1; i > 0; i--) {
          const c = chain[i] as (typeof chain)[number];
          c.type ??= this.binary1(c, env);
        }
      }
    }
    return this.binary1(e, env);
  }
  private binary1(e: Extract<Expr, { k: "Binary" }>, env: Env): Type {
    const op = e.op;
    const a = e.l.k === "Binary" && e.l.type ? e.l.type : this.expr(e.l, env);
    const renv =
      op === "&&" ? this.bindAll(e.l.bt, env) : op === "||" ? this.bindAll(e.l.bf, env) : env;
    const b = this.expr(e.r, renv);
    if (op === "&&") {
      e.bt = join(e.l.bt, e.r.bt);
    } else if (op === "||") e.bf = join(e.l.bf, e.r.bf);
    if (a.tag === "err" || b.tag === "err") {
      return ["==", "!=", "<", ">", "<=", ">=", "&&", "||"].includes(op)
        ? BOOL
        : op === "+" && (isString(a) || isString(b))
          ? core().String.type
          : ERR;
    }
    const t = this.binaryType(e, op, a, b, env);
    if (t.tag !== "err" && e.l.cv !== undefined && e.r.cv !== undefined && e.ot)
      e.cv = foldBinary(op, e.l.cv, e.r.cv, e.ot, a, b);
    return t;
  }
  /** Tipo do resultado; grava em `e.ot` o tipo em que a conta acontece. */
  private binaryType(
    e: { ot?: Type; pos: number; op: string; l?: Expr; r?: Expr },
    op: string,
    a: Type,
    b: Type,
    env: Env,
  ): Type {
    const na = num(a);
    const nb = num(b);
    const both = na && nb ? promote2(na, nb) : null;
    switch (op) {
      case "+":
        if (isString(a) || isString(b)) {
          if (a === VOID || b === VOID) {
            this.err(
              env,
              (a === VOID ? e.l : e.r)?.pos ?? e.pos,
              "'void' type not allowed here",
              "um método `void` não devolve valor, então não há o que juntar ao texto.",
            );
            return ERR;
          }
          e.ot = core().String.type;
          return core().String.type;
        }
        if (both) {
          e.ot = both;
          return both;
        }
        return this.badBinary({ pos: e.pos, op }, a, b, env);
      case "-":
      case "*":
      case "/":
      case "%":
        if (both) {
          e.ot = both;
          return both;
        }
        return this.badBinary(
          { pos: e.pos, op },
          a,
          b,
          env,
          isString(a) || isString(b)
            ? `\`${op}\` só faz conta com números, e um dos lados é texto. O único operador que aceita \`String\` é o \`+\`.`
            : undefined,
        );
      case "<<":
      case ">>":
      case ">>>": {
        if (na && nb && isIntegral(na) && isIntegral(nb)) {
          e.ot = promote1(na);
          return e.ot;
        }
        return this.badBinary({ pos: e.pos, op }, a, b, env);
      }
      case "<":
      case ">":
      case "<=":
      case ">=":
        if (both) {
          e.ot = both;
          return BOOL;
        }
        return this.badBinary(
          { pos: e.pos, op },
          a,
          b,
          env,
          isString(a) || isString(b)
            ? `textos não são comparados com \`${op}\`. Use \`a.compareTo(b) ${op} 0\`.`
            : isPrim(a) && isPrim(b) && (a === BOOL || b === BOOL)
              ? `\`${op}\` compara números. Para um intervalo, escreva duas comparações: \`a < x && x < b\`.`
              : undefined,
        );
      case "&&":
      case "||":
        if (unboxed(a) === BOOL && unboxed(b) === BOOL) {
          e.ot = BOOL;
          return BOOL;
        }
        return this.badBinary(
          { pos: e.pos, op },
          a,
          b,
          env,
          `os dois lados de \`${op}\` precisam ser \`boolean\`. Escreva a comparação inteira de cada lado: \`x == 1 ${op} x == 2\`.`,
        );
      case "&":
      case "|":
      case "^":
        if (unboxed(a) === BOOL && unboxed(b) === BOOL) {
          e.ot = BOOL;
          return BOOL;
        }
        if (na && nb && isIntegral(na) && isIntegral(nb)) {
          e.ot = promote2(na, nb);
          return e.ot;
        }
        return this.badBinary({ pos: e.pos, op }, a, b, env);
      default: {
        // == e !=
        if (a === VOID || b === VOID) return this.badBinary({ pos: e.pos, op }, a, b, env);
        if (isPrim(a) || isPrim(b)) {
          if (both) {
            e.ot = both;
            return BOOL;
          }
          if (unboxed(a) === BOOL && unboxed(b) === BOOL) {
            e.ot = BOOL;
            return BOOL;
          }
          return this.badBinary(
            { pos: e.pos, op },
            a,
            b,
            env,
            a.tag === "null" || b.tag === "null"
              ? `\`${show(a.tag === "null" ? b : a)}\` é primitivo e nunca é \`null\`.`
              : `não dá para comparar \`${show(a)}\` com \`${show(b)}\`: são tipos sem relação.`,
          );
        }
        if (!isCastable(a, b)) {
          const p = new Printer();
          this.err(
            env,
            e.pos,
            `incomparable types: ${p.str(a)} and ${p.str(b)}${p.where()}`,
            `\`${p.str(a)}\` e \`${p.str(b)}\` nunca são o mesmo objeto, então a comparação não faz sentido.`,
          );
          return ERR;
        }
        e.ot = core().Object.type;
        return BOOL;
      }
    }
  }
  private unary(e: Extract<Expr, { k: "Unary" }>, env: Env): Type {
    const t = this.expr(e.e, env);
    if (e.op === "!") {
      e.bt = e.e.bf;
      e.bf = e.e.bt;
    }
    if (t.tag === "err") return e.op === "!" ? BOOL : ERR;
    let r: PrimT | null = null;
    if (e.op === "!") r = unboxed(t) === BOOL ? BOOL : null;
    else {
      const n = num(t);
      if (n && (e.op !== "~" || isIntegral(n))) r = promote1(n);
    }
    if (!r) {
      const p = new Printer();
      this.err(
        env,
        e.pos,
        `bad operand type ${p.str(t)} for unary operator '${e.op}'${p.where()}`,
        e.op === "!"
          ? `\`!\` nega um \`boolean\`, e isto é \`${p.str(t)}\`.`
          : `\`${e.op}\` funciona com número, e isto é \`${p.str(t)}\`.`,
      );
      return ERR;
    }
    if (e.e.cv !== undefined && t.tag === "prim")
      e.cv = foldUnary(e.op, convPrim(e.e.cv, t.name, r.name), r);
    return r;
  }
  /** Confere que `e` pode receber valor. */
  private lvalue(e: Expr, env: Env, value: string): Type {
    const x = strip(e);
    const save = this.assignTarget;
    this.assignTarget = x;
    const t = this.expr(e, env);
    this.assignTarget = save;
    if (t.tag === "err" && (x.k === "Name" || x.k === "Field")) return ERR;
    if (x.k === "Name" || x.k === "Field") {
      if (x.k === "Field" && x.len) {
        this.finalErr("length", env, x.pos, "o tamanho de um array não muda depois de criado.");
        return t;
      }
      const v = x.sym;
      if (!v) return ERR;
      x.cv = undefined;
      if (v.flags & F.FINAL) this.checkFinal(v, x, env);
      return t;
    }
    if (x.k === "Index") return t;
    if (t.tag !== "err" || x.k === "Lit")
      this.err(
        env,
        x.pos,
        `unexpected type\n  required: variable\n  found:    value`,
        `só dá para ${value} uma variável, um campo ou uma posição de array.`,
      );
    return ERR;
  }
  private finalErr(name: string, env: Env, pos: number, pt?: string, isStatic = false): void {
    this.err(
      env,
      pos,
      `cannot assign a value to ${isStatic ? "static " : ""}final variable ${name}`,
      pt ?? `\`${name}\` é \`final\`: recebe valor uma vez só e não muda mais.`,
    );
  }
  private checkFinal(v: VarSym, x: Name | FieldAcc, env: Env): void {
    if (v.resource) {
      this.err(
        env,
        x.pos,
        `auto-closeable resource ${v.name} may not be assigned`,
        "a variável do `try (...)` não pode mudar, porque o Java precisa fechar o recurso original.",
      );
      return;
    }
    if (v.kind !== "field") {
      // Parâmetro e variável do `for` são conferidos no fluxo.
      if (v.kind === "param") return;
      if (v.init) this.finalErr(v.name, env, x.pos);
      else if (v.scope !== env.scope.fn) this.finalErr(v.name, env, x.pos);
      return;
    }
    const viaThis = x.k === "Name" || (x.obj.k === "This" && !x.obj.q);
    const isStatic = (v.flags & F.STATIC) !== 0;
    const inInit =
      env.cls === v.owner &&
      !env.scope.fn.lambda &&
      (env.meth ? env.meth.isCtor && !isStatic : env.isStatic === isStatic);
    if (v.init || !viaThis || !inInit) {
      const rec =
        v.owner?.kind === "record" ? ` Num record, crie outro objeto com o valor novo.` : "";
      this.finalErr(
        v.name,
        env,
        x.pos,
        `\`${v.name}\` é \`final\`: recebe valor ${v.init ? "na declaração" : "no construtor"} e não muda mais.${rec}`,
        isStatic,
      );
    } else if (env.meth?.decl?.compact)
      this.finalErr(
        v.name,
        env,
        x.pos,
        `no construtor compacto, mude o parâmetro (\`${v.name} = ...\`), não o campo: o Java copia para o campo no fim.`,
      );
  }
  private incDec(e: IncDec, env: Env): Type {
    const t = this.lvalue(e.e, env, "incrementar");
    if (t.tag === "err") return ERR;
    if (!num(t)) {
      const p = new Printer();
      this.err(
        env,
        e.pos,
        `bad operand type ${p.str(t)} for unary operator '${e.op}'${p.where()}`,
        `\`${e.op}\` soma ou tira 1 de um número, e isto é \`${p.str(t)}\`.`,
      );
      return ERR;
    }
    return t;
  }
  private assign(e: Extract<Expr, { k: "Assign" }>, env: Env): Type {
    const t = this.lvalue(e.l, env, "guardar valor em");
    if (e.op === "=") {
      if (t.tag === "err") {
        const x = strip(e.r);
        if (x.k !== "Lambda" && x.k !== "MRef" && x.k !== "ArrInit") this.expr(e.r, env);
        return ERR;
      }
      const target = t.tag === "class" ? this.declaredType(e.l, t) : t;
      if (e.r.k === "ArrInit") {
        this.err(
          env,
          e.r.pos,
          "illegal start of expression",
          "a lista entre chaves só vale na declaração. Aqui use `new int[] {...}`.",
        );
        return ERR;
      }
      this.into(e.r, env, target);
      return t;
    }
    const r = this.expr(e.r, env);
    if (t.tag === "err" || r.tag === "err") return t;
    const o = { ot: undefined as Type | undefined, pos: e.pos, op: e.op };
    const res = this.binaryType(o, e.op, t, r, env);
    if (res.tag === "err") return ERR;
    e.ot = o.ot;
    const u = t.tag === "prim" ? t : unboxed(t);
    const ok = isString(res)
      ? isConvertible(res, t)
      : u
        ? isCastable(res, u) &&
          (t.tag === "prim" || eqT(boxed(res), t) || (isPrim(res) && res === u))
        : isConvertible(res, t);
    if (!ok) {
      const p = new Printer();
      const m = this.res.mismatch(res, t, e.r.pos, p);
      this.err(env, m.pos, `incompatible types: ${m.en}${p.where()}`, m.pt);
    }
    return t;
  }
  /** Tipo declarado (sem captura) do que está à esquerda do `=`. */
  private declaredType(e: Expr, t: Type): Type {
    const x = strip(e);
    if (x.k === "Name" && x.sym) {
      const f = x.sym;
      return f.kind === "field" && f.owner ? this.varType(f, x.recv?.type ?? f.owner.type) : f.type;
    }
    if (x.k === "Field" && x.sym) return this.varType(x.sym, x.obj.type ?? x.sym.type);
    if (x.k === "Index" && x.arr.type?.tag === "array") return x.arr.type.elem;
    return t;
  }
  private cast(e: Extract<Expr, { k: "Cast" }>, env: Env): Type {
    const t = resolveType(e.tn, env);
    e.tt = t;
    const x = strip(e.e);
    if (t.tag === "err") {
      if (x.k !== "Lambda" && x.k !== "MRef") this.expr(e.e, env);
      return ERR;
    }
    if (x.k === "Lambda" || x.k === "MRef") {
      this.into(e.e, env, t);
      return t;
    }
    this.bounds(e.tn, env);
    const s = this.expr(e.e, env);
    if (s.tag === "err") return t;
    if (!isCastable(s, t)) {
      const p = new Printer();
      const m = this.res.mismatch(s, t, e.pos, p);
      const en = `${p.str(s)} cannot be converted to ${p.str(t)}`;
      let pt = `não há conversão de \`${p.str(s)}\` para \`${p.str(t)}\`.`;
      if (isString(s) && t.tag === "prim")
        pt = `cast não transforma texto em número. ${m.pt.slice(m.pt.indexOf("Texto"))}`;
      else if (isString(t)) pt = "cast não transforma em texto. Use `String.valueOf(valor)`.";
      this.err(env, e.e.pos, `incompatible types: ${en}${p.where()}`, pt);
      return t;
    }
    if (e.e.cv !== undefined && s.tag === "prim" && t.tag === "prim")
      e.cv = convPrim(e.e.cv, s.name, t.name);
    else if (e.e.cv !== undefined && isString(t) && isString(s)) e.cv = e.e.cv;
    return capture(t);
  }

  // ---------- Chamadas ----------
  private prepArgs(args: readonly Expr[], env: Env): Arg[] {
    return args.map((a) => {
      if (a.k === "ArrInit") {
        this.expr(a, env);
        return { k: "t", e: a, t: ERR };
      }
      return this.prep(a, env);
    });
  }
  private errArg(e: Expr, t: Type = ERR): Arg {
    e.type = t;
    return { k: "t", e, t };
  }
  suggestMethod(site: Type, name: string, env: Env): string {
    const names = new Set<string>();
    const c = classOf(site);
    if (!c) return "";
    for (const s of c.allSupers())
      for (const [n, ms] of s.members().methods)
        if (ms.some((m) => !s.lib || env.src.isLib || m.flags & F.PUBLIC)) names.add(n);
    const near = closest(name, names);
    if (near) return ` Você quis dizer \`${near}\`?`;
    if (this.findField(c, name)) return ` \`${name}\` é um campo: use sem os parênteses.`;
    if (name === "length" && asSuper(site, core().Iterable))
      return " Em coleção, o tamanho é `size()`.";
    if (name === "size" && isString(site)) return " Em texto, o tamanho é `length()`.";
    return "";
  }
  private call(e: Call, env: Env): Arg {
    if (!e.obj && (e.name === "this" || e.name === "super")) return this.ctorCall(e, env);
    let site: Type;
    let isType = false;
    let cands: Cand[];
    const pos = e.obj ? e.namePos : e.namePos;
    if (!e.obj) {
      const args0 = this.prepArgs(e.args, env);
      let st = false;
      let home: Env | null = null;
      cands = [];
      for (let x: Env | null = env; x; x = x.outer) {
        cands = this.res.methodsOf(x.cls.type, e.name, env);
        if (cands.length > 0) {
          home = x;
          if (x.isStatic) st = true;
          break;
        }
        if (x.isStatic || (x.cls.flags & F.STATIC && !x.cls.local)) st = true;
      }
      if (!home) {
        for (const s of env.unit.statics) {
          if (s.name !== "*" && s.name !== e.name) continue;
          cands.push(...this.res.methodsOf(s.cls.type, e.name, env).filter((c) => c.m.isStatic));
        }
      }
      if (cands.length === 0) {
        if (args0.some((a) => a.k === "t" && a.t.tag === "err")) return this.errArg(e);
        const p = new Printer();
        const near = this.suggestLocalMethod(e.name, env);
        const cls = findClassQuiet(e.name, env);
        this.err(
          env,
          pos,
          `cannot find symbol\n  symbol:   method ${e.name}(${args0.length === 0 ? "" : this.res.argTypes(args0, p)})\n  location: ${location(env)}`,
          `não existe um método \`${e.name}\` aqui.${cls ? ` \`${e.name}\` é uma classe: para criar um objeto, use \`new ${e.name}(...)\`.` : near}`,
        );
        return this.errArg(e);
      }
      site = home ? home.cls.type : (cands[0] as Cand).m.owner.type;
      e.recv = home?.cls;
      const prep = this.res.select(cands, args0, env, { name: e.name, pos, isNew: false, site }, e);
      if (!prep) return this.errArg(e, this.res.errRet);
      if (!prep.m.isStatic) {
        if (st) {
          this.err(
            env,
            pos,
            `non-static method ${sigText(prep.m)} cannot be referenced from a static context`,
            `\`${e.name}\` é um método de objeto, e um método \`static\` (como o \`main\`) não tem objeto atual. Torne \`${e.name}\` \`static\`, ou crie um objeto e chame por ele.`,
          );
          return this.errArg(e, ERR);
        }
        if (env.prologue && home === env) this.staticThis(sigText(prep.m), pos, env);
        this.needThis(env);
      }
      return this.finishPrep(e, prep, env);
    }
    // Argumentos antes do objeto, como o `javac`: muda qual erro aparece primeiro numa corrente.
    const args = this.prepArgs(e.args, env);
    const q = this.qual(e.obj, env, e.obj.k === "Field");
    if (q.t === "pkg") {
      const near = closest(q.name, ["System", "Math", "Integer", ...this.namesInScope(env)]);
      this.err(
        env,
        e.obj.pos,
        `package ${q.name.slice(0, q.name.lastIndexOf("."))} does not exist`,
        `não existe nada chamado \`${q.name.split(".")[0]}\` aqui.${near ? ` Você quis dizer \`${near}\`?` : ""}`,
      );
      return this.errArg(e);
    }
    site = q.type;
    isType = q.t === "type";
    if (site.tag === "err") return this.errArg(e);
    if (site.tag === "prim") {
      this.err(
        env,
        pos,
        `${show(site)} cannot be dereferenced`,
        site === VOID
          ? "o método anterior não devolve nada (`void`), então não há em quem chamar o próximo."
          : `\`${show(site)}\` é primitivo e não tem métodos.${e.name === "equals" ? " Para comparar, use `==`." : e.name === "toString" ? " Use `String.valueOf(valor)`." : ""}`,
      );
      return this.errArg(e);
    }
    if (site.tag === "null") {
      this.err(env, pos, "<null> cannot be dereferenced", "`null` não tem métodos.");
      return this.errArg(e);
    }
    e.site = site;
    cands = this.res.methodsOf(site, e.name, env);
    if (cands.length === 0) {
      if (args.some((a) => a.k === "t" && a.t.tag === "err")) return this.errArg(e);
      this.res.checkMissing([], e.name, args.length, site, env, pos);
      const p = new Printer();
      const at = args.length === 0 ? "" : this.res.argTypes(args, p);
      const hint =
        site.tag === "array"
          ? e.name === "length"
            ? "Em array, o tamanho é o campo `length`, sem parênteses."
            : "Array quase não tem métodos: use a classe `Arrays`."
          : this.suggestMethod(site, e.name, env).trim();
      this.noMember({ obj: e.obj, pos }, "method", `${e.name}(${at})`, site, env, hint);
      return this.errArg(e);
    }
    const prep = this.res.select(cands, args, env, { name: e.name, pos, isNew: false, site }, e);
    if (!prep) return this.errArg(e, this.res.errRet);
    this.checkAccessible(prep.m, env, pos);
    if (!isType && e.obj && e.obj.k !== "Super" && prep.m.isStatic && prep.m.owner.isInterface) {
      this.err(
        env,
        e.pos,
        `illegal static interface method call\n  the receiver expression should be replaced with the type qualifier '${show(site)}'`,
        `\`${e.name}\` é um método \`static\` da interface: chame pelo nome dela, \`${prep.m.owner.name}.${e.name}(...)\`.`,
      );
      return this.errArg(e);
    }
    if (isType && !prep.m.isStatic) {
      this.err(
        env,
        pos,
        `non-static method ${sigText(prep.m)} cannot be referenced from a static context`,
        `\`${e.name}\` é um método de objeto de \`${show(site)}\`. Chame por um objeto, não pelo nome da classe.`,
      );
      return this.errArg(e);
    }
    if (q.t === "super" && prep.m.isAbstract) {
      this.err(
        env,
        pos,
        `abstract method ${sigText(prep.m)} in ${prep.m.owner.name} cannot be accessed directly`,
        `\`${e.name}\` é abstrato em \`${prep.m.owner.name}\`: não há corpo para o \`super\` chamar.`,
      );
      return this.errArg(e);
    }
    if (e.name === "getClass" && e.args.length === 0) {
      const w: Wild = { tag: "wild", kind: "extends", bound: erasure(site) };
      prep.ret = classT(core().Class, [w]);
    }
    if (e.name === "clone" && site.tag === "array") {
      const t = this.res.finish(prep, null);
      e.thr = [];
      e.type = site;
      return { k: "t", e, t: t.tag === "err" ? t : site };
    }
    return this.finishPrep(e, prep, env);
  }
  private suggestLocalMethod(name: string, env: Env): string {
    const names = new Set<string>();
    for (let x: Env | null = env; x; x = x.outer)
      for (const s of x.cls.allSupers())
        if (!s.lib) for (const n of s.members().methods.keys()) names.add(n);
    const near = closest(name, names);
    if (near) return ` Você quis dizer \`${near}\`?`;
    return name === "println" || name === "print" || name === "printf"
      ? ` Para imprimir, use \`System.out.${name}(...)\`.`
      : " Confira a escrita, ou crie o método na classe.";
  }
  private finishPrep(e: Call | NewE, prep: Prep, env: Env): Arg {
    const targs = e.k === "Call" ? e.targs : [];
    if (targs.length > 0 && prep.tparams.length === targs.length) {
      const ts = targs.map((t) => resolveType(t, env));
      const from = prep.tparams;
      prep.params = prep.params.map((t) => subst(t, from, ts));
      prep.ret = subst(prep.ret, from, ts);
      prep.tparams = [];
    }
    if (prep.tparams.length > 0 && mentions(prep.ret, prep.tparams)) return { k: "call", e, prep };
    const t = this.res.finish(prep, null);
    return { k: "t", e, t };
  }
  /** Depois de escolhido o método e resolvidos os tipos: exceções que a chamada lança. */
  afterCall(prep: Prep, insts: readonly Type[]): void {
    const e = prep.e;
    const m = prep.m;
    e.thr = m.throws.map((t) => {
      const x = m.isStatic || m.isCtor ? t : memberType(prep.site, m.owner, t);
      return insts.length > 0 ? subst(x, prep.tparams, insts) : erasure(x);
    });
  }
  private ctorCall(e: Call, env: Env): Arg {
    const c = env.cls;
    const first = env.meth?.decl?.body?.body[0];
    const ok = env.meth?.isCtor && first?.k === "ExprStmt" && first.e === e;
    if (!ok || !env.meth) {
      this.err(
        env,
        e.pos,
        `call to ${e.name} must be first statement in constructor`,
        `\`${e.name}(...)\` precisa ser a primeira linha do construtor.`,
      );
      return this.errArg(e, VOID);
    }
    if (env.meth.decl?.compact) {
      this.err(
        env,
        e.pos,
        `invalid compact constructor in record ${c.name}\n  (canonical constructor must not contain explicit constructor invocation)`,
        "o construtor compacto não chama outro construtor.",
      );
      return this.errArg(e, VOID);
    }
    const penv: Env = { ...env, prologue: true };
    const args = this.prepArgs(e.args, penv);
    const site = e.name === "this" ? c.type : (c.sup ?? core().Object.type);
    if (c.kind === "enum" && e.name === "super") {
      this.err(
        env,
        e.pos,
        `call to super not allowed in enum constructor`,
        "enum não chama `super`.",
      );
      return this.errArg(e, VOID);
    }
    const cands = this.ctorsOf(site.sym, env).map((m) => this.res.candidate(m, site, true));
    const prep = this.res.select(
      cands,
      args,
      penv,
      { name: site.sym.name, pos: e.pos, isNew: true, site },
      e,
    );
    if (!prep) return this.errArg(e, VOID);
    this.checkAccessible(prep.m, env, e.pos);
    prep.ret = VOID;
    if (e.name === "this" && prep.m === env.meth)
      this.err(
        env,
        env.meth.decl?.pos ?? e.pos,
        "recursive constructor invocation",
        "o construtor está chamando a si mesmo com `this(...)`.",
      );
    this.res.finish(prep, null);
    return { k: "t", e, t: VOID };
  }
  ctorsOf(c: ClassSym, env: Env): MethodSym[] {
    return c
      .members()
      .ctors.filter((m) => !c.lib || env.src.isLib || m.flags & (F.PUBLIC | F.PROTECTED));
  }

  // ---------- new ----------
  newExpr(e: NewE, env: Env, enumOf: ClassSym | null): Arg {
    let t: Type;
    if (enumOf) t = enumOf.type;
    else if (e.outer) {
      const ot = this.expr(e.outer, env);
      const oc = classOf(ot);
      const inner = oc?.classes.get(e.tn.parts[0]?.name ?? "");
      if (!inner) {
        t = resolveType(e.tn, env);
      } else {
        const targs = (e.tn.parts[0]?.args ?? []).map((a) => resolveType(a, env));
        const oa = asSuper(ot, oc as ClassSym)?.args ?? [];
        t = { tag: "class", sym: inner.header(), args: [...targs, ...oa] };
      }
    } else t = resolveType(e.tn, env);
    const args = this.prepArgs(e.args, env);
    if (t.tag === "err") return this.errArg(e);
    if (t.tag !== "class") {
      const pr = new Printer();
      this.err(
        env,
        e.tn.pos,
        `unexpected type\n  required: class\n  found:    type parameter ${pr.str(t)}${pr.where()}`,
        `\`${show(t)}\` é um parâmetro de tipo: em tempo de execução o Java não sabe qual classe é, então não consegue criar o objeto.`,
      );
      return this.errArg(e);
    }
    this.bounds(e.tn, env);
    const c = t.sym.members();
    const last = e.tn.parts[e.tn.parts.length - 1];
    if (c.kind === "enum" && !enumOf) {
      this.err(
        env,
        e.pos,
        "enum classes may not be instantiated",
        `os valores de \`${c.name}\` já existem: use \`${c.name}.${c.consts[0]?.name ?? "VALOR"}\`.`,
      );
      return this.errArg(e);
    }
    if (!e.body && c.isAbstract && !enumOf) {
      const impls: Record<string, string> = {
        List: "ArrayList",
        Map: "HashMap",
        Set: "HashSet",
        Queue: "ArrayDeque",
        Deque: "ArrayDeque",
        Collection: "ArrayList",
      };
      this.err(
        env,
        e.pos,
        `${c.name} is abstract; cannot be instantiated`,
        `\`${c.name}\` é ${c.isInterface ? "uma interface" : "abstrata"}: não dá para criar um objeto dela direto.${impls[c.name] ? ` Use uma implementação, como \`new ${impls[c.name]}<>()\`.` : " Crie um objeto de uma classe concreta."}`,
      );
      return this.errArg(e);
    }
    if (c.inner && !e.outer && !c.local) this.needOuter(c, env, e.pos);
    else if (c.local && c.inner) this.needThis(env);
    // Objeto de classe local repassa as variáveis capturadas.
    this.usesLocal(c, env.scope.fn);
    e.cls = c;
    if (enumOf && e.body) return this.anon(e, env, t, args);
    if (e.body) {
      if (last?.diamond) {
        const prep = this.selectNew(e, env, t, args, true);
        if (!prep) return this.errArg(e);
        // O corpo só é verificado depois de descobertos os argumentos de tipo.
        if (prep.tparams.length > 0) return { k: "call", e, prep };
        this.res.finish(prep, null);
      }
      return this.anon(e, env, t, args);
    }
    if (last?.diamond && t.sym.tparams.length === 0) {
      this.err(
        env,
        e.tn.pos,
        `cannot infer type arguments for ${c.name}\n  reason: cannot use '<>' with non-generic class ${c.name}`,
        `\`${c.name}\` não é genérica, então não leva \`<>\`.`,
      );
      return this.errArg(e);
    }
    const prep = this.selectNew(e, env, t, args, last?.diamond ?? false);
    if (!prep) return this.errArg(e, last?.diamond ? ERR : t);
    if (prep.tparams.length > 0 && last?.diamond) return { k: "call", e, prep };
    const r = this.res.finish(prep, null);
    e.type = r;
    return { k: "t", e, t: r };
  }
  usesLocal(c: ClassSym, fn: Fn): void {
    if (c.local && !c.anon) this.localUses.push({ c, fn });
  }
  /** Quem cria (ou estende) uma classe local precisa ter à mão o que ela capturou. */
  closeCaptures(): void {
    for (let changed = true; changed; ) {
      changed = false;
      for (const { c, fn } of this.localUses)
        for (const v of [...c.caps.keys()])
          if (this.addCaps(v, (v.scope as Fn | undefined) ?? null, fn)) changed = true;
    }
  }
  private addCaps(v: VarSym, home: Fn | null, from: Fn): boolean {
    let changed = false;
    for (let f: Fn | null = from; f && f !== home; f = f.parent) {
      if (f.lambda) {
        f.lambda.caps ??= new Set();
        if (!f.lambda.caps.has(v)) changed = true;
        f.lambda.caps.add(v);
      }
      if (f.cls && !f.cls.caps.has(v)) {
        changed = true;
        f.cls.caps.set(v, {
          name: `val$${v.name}`,
          type: v.type,
          kind: "field",
          flags: F.FINAL,
          owner: f.cls,
          pos: v.pos,
          idx: 0,
          init: true,
        });
      }
    }
    return changed;
  }
  private needOuter(c: ClassSym, env: Env, pos: number): void {
    let st = false;
    for (let x: Env | null = env; x; x = x.outer) {
      if (x.isStatic) st = true;
      if (x.cls === c.outer || x.cls.isSubclassOf(c.outer as ClassSym)) {
        if (st) break;
        this.needThis(env);
        return;
      }
      if (x.cls.flags & F.STATIC && !x.cls.local) st = true;
    }
    this.err(
      env,
      pos,
      st
        ? "non-static variable this cannot be referenced from a static context"
        : `an enclosing instance that contains ${c.full} is required`,
      `\`${c.name}\` é uma classe interna sem \`static\`: cada objeto dela precisa de um objeto de \`${c.outer?.name}\`. Declare como \`static class ${c.name}\`, ou coloque fora da outra classe.`,
    );
  }
  private selectNew(e: NewE, env: Env, t: ClassT, args: Arg[], diamond: boolean): Prep | null {
    const c = t.sym;
    let cands: Cand[];
    if (c.isInterface) {
      const k = new MethodSym("<init>", c, F.PUBLIC);
      cands = [diamond ? this.res.diamond(k) : this.res.candidate(k, t, true)];
    } else
      cands = this.ctorsOf(c, env).map((m) =>
        diamond ? this.res.diamond(m) : this.res.candidate(m, t, true),
      );
    if (cands.length === 0) {
      this.res.checkMissing([], "<init>", args.length, t, env, e.pos);
      const priv = c.ctors[0];
      if (priv)
        this.err(
          env,
          e.pos,
          `${sigText(priv)} has private access in ${c.name}`,
          `o construtor de \`${c.name}\` é \`private\`: use os métodos \`static\` da classe para criar objetos.`,
        );
      return null;
    }
    const prep = this.res.select(
      cands,
      args,
      env,
      { name: c.name, pos: e.pos, isNew: true, site: t },
      e,
    );
    if (prep) this.checkAccessible(prep.m, env, e.pos);
    return prep;
  }
  anon(e: NewE, env: Env, t: ClassT, args: Arg[]): Arg {
    if (this.quiet) return this.errArg(e, t);
    const d = e.body as ClassDecl;
    const c = declare(d, env.cls, env.unit, env.cls.pkg, {
      env,
      name: this.innerName(env, ""),
      anon: true,
    });
    c.lib = env.src.isLib;
    if (t.sym.isInterface) {
      c.sup = core().Object.type;
      c.ifs = [t];
    } else c.sup = t;
    c.stage = 2;
    e.cls = c;
    // Construtor oculto: repassa os argumentos para o da classe de cima.
    const k = new MethodSym("<init>", c, 0);
    k.auto = "ctor";
    if (t.sym.isInterface) {
      if (args.length > 0)
        this.err(
          env,
          e.pos,
          "anonymous class implements interface; cannot have arguments",
          "interface não tem construtor, então não recebe argumentos.",
        );
      e.sym = k;
    } else {
      const cands = this.ctorsOf(t.sym, env).map((m) => this.res.candidate(m, t, true));
      const prep = this.res.select(
        cands,
        args,
        env,
        { name: t.sym.name, pos: e.pos, isNew: true, site: t },
        e,
      );
      if (prep) {
        this.res.finish(prep, null);
        k.params = prep.m.params;
        k.pnames = prep.m.pnames;
        k.flags |= prep.m.flags & F.VARARGS;
        k.native = undefined;
        this.superOf.set(k, prep.m);
      }
      e.sym = k;
    }
    c.members();
    c.ctors = [k];
    this.locals.push(c);
    if (c.sup) this.usesLocal(c.sup.sym, classEnv(c).scope.fn);
    this.attribClass(c);
    e.type = c.type;
    return { k: "t", e, t: c.type };
  }
  /** Construtor oculto de classe anônima → construtor da classe de cima. */
  readonly superOf = new Map<MethodSym, MethodSym>();

  // ---------- Lambda ----------
  /** Examinando uma lambda só para escolher o método: nada do que acontece ali fica. */
  private quiet = false;
  private readonly views = new WeakMap<Lambda, LambdaView>();
  /**
   * Lambda com os tipos escritos (ou sem parâmetros) vista antes de existir um tipo esperado. O que
   * ela devolve separa, por exemplo, `f(Runnable)` de `f(Supplier<T>)`. Erros do corpo são
   * relatados depois, quando ele é verificado de verdade.
   */
  view(e: Lambda, env: Env): LambdaView {
    const known = this.views.get(e);
    if (known) return known;
    const { log, quiet, lastEnv } = this;
    const { unit } = env;
    const unitLog = unit.log;
    const sizes = [this.captures.length, this.locals.length, this.localUses.length] as const;
    const names = new Map(this.innerCount);
    const out: LambdaView = { params: [], rets: [] };
    this.quiet = true;
    this.log = new Log();
    unit.log = this.log;
    try {
      out.params = this.lambdaParamTypes(e, env);
      const lenv = this.lambdaEnv(e, env, out.params);
      if (e.body.k !== "Block") out.rets.push(this.prep(e.body, lenv));
      else {
        lenv.ret = {
          type: ERR,
          lambda: e,
          onReturn: (r, renv) => {
            if (r.e) out.rets.push(this.prep(r.e, renv));
          },
        };
        this.stmts(e.body.body, lenv);
      }
    } finally {
      this.log = log;
      unit.log = unitLog;
      this.quiet = quiet;
      this.lastEnv = lastEnv;
      [this.captures.length, this.locals.length, this.localUses.length] = sizes;
      this.innerCount.clear();
      for (const [k, n] of names) this.innerCount.set(k, n);
    }
    this.views.set(e, out);
    return out;
  }
  lambdaParamTypes(e: Lambda, env: Env): Type[] {
    return e.params.map((p) => {
      const t = p.tn ? resolveType(p.tn, env) : ERR;
      this.bounds(p.tn, env);
      return t;
    });
  }
  private lambdaEnv(e: Lambda, env: Env, ptypes: readonly Type[]): Env {
    const fn: Fn = { parent: env.scope.fn, lambda: e };
    e.caps = new Set();
    const lenv: Env = {
      ...env,
      scope: new Scope(env.scope, fn),
      yields: null,
      jumps: null,
    };
    e.syms = e.params.map((p, i) => {
      const v: VarSym = {
        name: p.name,
        type: ptypes[i] as Type,
        kind: "param",
        flags: p.final ? F.FINAL : 0,
        pos: p.pos,
        idx: 0,
        init: true,
        scope: fn,
      };
      this.declareVar(v, lenv, p.pos);
      return v;
    });
    return lenv;
  }
  lambdaBody(e: Lambda, env: Env, ptypes: readonly Type[], ret: Type, ctx: Infer): void {
    const lenv = this.lambdaEnv(e, env, ptypes);
    const isVoid = ret === VOID;
    if (e.body.k !== "Block") {
      if (isVoid) this.expr(e.body, lenv);
      else this.lambdaReturn(e.body, lenv, ret, ctx);
      if (ctx.pending.length > 0 && !ctx.vars.length) this.res.solve(ctx);
      return;
    }
    lenv.ret = {
      type: ret,
      lambda: e,
      onReturn: (r, renv) => {
        if (isVoid) {
          if (r.e) {
            this.expr(r.e, renv);
            this.err(
              renv,
              r.e.pos,
              "incompatible types: bad return type in lambda expression\n    unexpected return value",
              "aqui a lambda não deve devolver valor.",
            );
          }
          return;
        }
        if (!r.e)
          this.err(
            renv,
            r.pos,
            "incompatible types: bad return type in lambda expression\n    missing return value",
            "a lambda precisa devolver um valor neste `return`.",
          );
        else this.lambdaReturn(r.e, renv, ret, ctx);
      },
    };
    this.stmts(e.body.body, lenv);
  }
  private lambdaReturn(e: Expr, env: Env, ret0: Type, ctx: Infer): void {
    const ret = applyInst(ret0);
    const wrap = "bad return type in lambda expression\n    ";
    if (!hasIVar(ret)) {
      this.into(e, env, ret, wrap);
      return;
    }
    const a = this.prep(e, env);
    if (a.k === "t" && a.t === VOID) {
      const p = new Printer();
      this.err(
        env,
        e.pos,
        `incompatible types: inference variable ${p.str(ret)} has incompatible bounds`,
        "a lambda precisa devolver um valor, e este método é `void`.",
      );
      return;
    }
    const d = this.res.commitReturn(a, ret, ctx);
    // Limites que se contradizem são relatados uma vez, na chamada inteira.
    if (d && !ctx.fail) this.err(env, d.pos, `incompatible types: ${wrap}${d.en}`, d.pt);
  }

  // ---------- Referência a método ----------
  /** Por ambiente: a mesma referência pode ser vista na escolha do método e depois para valer. */
  private readonly quals = new WeakMap<MRef, Map<Env, MRefQual>>();
  mrefQualifier(e: MRef, env: Env): MRefQual {
    let byEnv = this.quals.get(e);
    if (!byEnv) {
      byEnv = new Map();
      this.quals.set(e, byEnv);
    }
    const known = byEnv.get(env);
    if (known) return known;
    e.env = env;
    let r: MRefQual;
    if (e.tn) r = { type: resolveType(e.tn, env), isType: true, isSuper: false };
    else {
      const q = this.qual(e.obj as Expr, env);
      if (q.t === "pkg") r = { type: ERR, isType: false, isSuper: false };
      else r = { type: q.type, isType: q.t === "type", isSuper: q.t === "super" };
      if (r.type.tag === "prim") {
        this.err(
          env,
          e.dots,
          `${show(r.type)} cannot be dereferenced`,
          "tipo primitivo não tem métodos.",
        );
        r = { ...r, type: ERR };
      }
      if (
        r.isType &&
        r.type.tag === "class" &&
        e.name === "new" &&
        r.type.sym.inner &&
        !r.type.sym.local
      )
        this.needOuter(r.type.sym, env, e.pos);
    }
    byEnv.set(env, r);
    return r;
  }
}

// ---------- Ajudantes ----------
const innerOf = (a: Arg): Type | undefined => (a.k === "t" ? a.t : a.e.type);
const join = (a?: VarSym[], b?: VarSym[]): VarSym[] | undefined =>
  a && b ? [...a, ...b] : (a ?? b);
const isPrimOrString = (t: Type): boolean => isPrim(t) || isString(t);
const baseElem = (t: Type): Type => (t.tag === "array" ? baseElem(t.elem) : t);
export function outermost(c: ClassSym): ClassSym {
  let x = c;
  while (x.outer) x = x.outer;
  return x;
}
/** As duas classes estão dentro da mesma classe de topo (enxergam os `private` uma da outra). */
export const nest = (a: ClassSym, b: ClassSym): boolean => outermost(a) === outermost(b);
export function isChecked(t: Type): boolean {
  const c = core();
  return (
    asSuper(t, c.Throwable) !== null && !asSuper(t, c.RuntimeException) && !asSuper(t, c.Error)
  );
}
function hasIVar(t: Type): boolean {
  if (t.tag === "ivar") return !t.inst || hasIVar(t.inst);
  if (t.tag === "class") return t.args.some(hasIVar);
  if (t.tag === "array") return hasIVar(t.elem);
  if (t.tag === "wild") return t.bound !== undefined && hasIVar(t.bound);
  return false;
}
function mentions(t: Type, vs: readonly TVar[]): boolean {
  if (t.tag === "tvar") return vs.includes(t);
  if (t.tag === "class") return t.args.some((a) => mentions(a, vs));
  if (t.tag === "array") return mentions(t.elem, vs);
  if (t.tag === "wild") return t.bound !== undefined && mentions(t.bound, vs);
  if (t.tag === "inter") return t.parts.some((p) => mentions(p, vs));
  return false;
}
function unify(ts: readonly Type[]): Type {
  if (ts.length === 0 || ts.some((t) => t.tag === "err")) return ERR;
  const first = ts[0] as Type;
  if (ts.every((t) => eqT(t, first))) return first;
  const us = ts.map(unboxed);
  if (us.every((u) => u === BOOL)) return BOOL;
  if (us.every((u) => u !== null && isNumeric(u))) return (us as PrimT[]).reduce(promote2);
  return capture(lub(ts.map(boxed)));
}
function looksConst(e: Expr): boolean {
  switch (e.k) {
    case "Lit":
      return e.lit !== "null";
    case "Name":
      return true;
    case "Field":
      return looksConst(e.obj);
    case "Paren":
    case "Unary":
      return looksConst(e.e);
    case "Cast":
      return looksConst(e.e);
    case "Binary":
      return looksConst(e.l) && looksConst(e.r);
    case "Cond":
      return looksConst(e.c) && looksConst(e.a) && looksConst(e.b);
    default:
      return false;
  }
}
/** Percorre a árvore procurando um uso do nome (sem entrar em classes). */
function usesName(n: unknown, name: string): boolean {
  if (!n || typeof n !== "object") return false;
  if (Array.isArray(n)) return n.some((x) => usesName(x, name));
  const o = n as { k?: string; name?: string };
  if (o.k === "Name" && o.name === name) return true;
  if (o.k === "ClassDecl" || o.k === "Lambda") return false;
  return Object.entries(o).some(
    ([key, v]) =>
      typeof v === "object" && !["type", "sym", "cls", "tt"].includes(key) && usesName(v, name),
  );
}
function hasYield(s: SwitchE): boolean {
  return s.cases.some((c) => c.expr !== undefined || findYield(c.body));
}
function findYield(n: unknown): boolean {
  if (!n || typeof n !== "object") return false;
  if (Array.isArray(n)) return n.some(findYield);
  const o = n as {
    k?: string;
    body?: unknown;
    a?: unknown;
    b?: unknown;
    catches?: unknown;
    cases?: unknown;
    fin?: unknown;
  };
  if (o.k === "Yield") return true;
  if (o.k === "Switch" && (n as SwitchE).isExpr) return false;
  if (o.k === "ExprStmt" || o.k === "LocalClass" || o.k === "LocalVar") return false;
  return [
    o.body,
    o.k === "If" ? o.a : null,
    o.k === "If" ? o.b : null,
    o.catches,
    o.cases,
    o.fin,
  ].some(findYield);
}
function canCompleteCase(c: Case): boolean {
  if (c.arrow) return false;
  return (
    canComplete({ k: "Block", body: c.body, pos: 0, start: 0, end: 0 }) &&
    !c.body.some((s) => s.k === "Break")
  );
}
function findClassQuiet(name: string, env: Env): ClassSym | null {
  try {
    return findClass(name, env);
  } catch {
    return null;
  }
}

/** O retorno de `x` serve para o de `m`, visto a partir de `site`? */
function sameReturn(x: MethodSym, m: MethodSym, site: Type): boolean {
  const base = asSuper(site, m.owner);
  const r0 = base ? memberType(base, m.owner, m.ret) : m.ret;
  const r = x.tparams.length === m.tparams.length ? subst(r0, m.tparams, x.tparams) : r0;
  const own = asSuper(site, x.owner);
  const a = own ? memberType(own, x.owner, x.ret) : x.ret;
  if (isPrim(a) || isPrim(r)) return eqT(a, r);
  return isSubtype(a, r) || isSubtype(erasure(a), erasure(r));
}
/** Implementação de `m` para objetos da classe `c` (JVM: seleção de método virtual). */
export function implOf(c: ClassSym, m: MethodSym): MethodSym | null {
  const n = m.params.length;
  if (m.flags & F.PRIVATE) return m;
  for (let k: ClassSym | null = c; k; k = k.sup?.sym ?? null) {
    for (const x of k.members().methods.get(m.name) ?? []) {
      if (x === m && !x.isAbstract) return x;
      if (x.isStatic || x.params.length !== n || (x.flags & F.PRIVATE && x !== m)) continue;
      if (x === m) return x.isAbstract ? null : x;
      if (sameParams(x, m, c.type)) return x.isAbstract || !sameReturn(x, m, c.type) ? null : x;
    }
  }
  let best: MethodSym | null = null;
  for (const s of c.allSupers()) {
    if (!s.isInterface) continue;
    for (const x of s.members().methods.get(m.name) ?? []) {
      if (x.isStatic || x.isAbstract || x.params.length !== n) continue;
      if (x !== m && !sameParams(x, m, c.type)) continue;
      if (!best || x.owner.isSubclassOf(best.owner)) best = x;
    }
  }
  if (best) {
    // Uma interface mais específica pode ter redeclarado o método como abstrato.
    for (const s of c.allSupers())
      if (s.isInterface && s !== best.owner && s.isSubclassOf(best.owner))
        for (const x of s.members().methods.get(m.name) ?? [])
          if (x.isAbstract && x.params.length === n && sameParams(x, m, c.type)) return null;
  }
  return best;
}
const KNOWN_ANNOS = new Set([
  "Override",
  "Deprecated",
  "SuppressWarnings",
  "FunctionalInterface",
  "SafeVarargs",
]);
function firstUnimplemented(c: ClassSym): MethodSym | null {
  // Como no `javac`: em cada tipo, o último método declarado aparece primeiro.
  for (const s of c.allSupers()) {
    if (!s.isAbstract && s !== c && s.kind !== "enum") continue;
    for (const list of [...s.members().methods.values()].reverse())
      for (const m of [...list].reverse()) {
        if (!m.isAbstract || m.isStatic) continue;
        if (s === c && c.kind !== "enum") return m;
        if (!implOf(c, m)) return m;
      }
  }
  return null;
}
