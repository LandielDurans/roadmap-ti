// Árvore sintática do subconjunto de Java. `pos` segue a convenção do `javac` (o ponto que ele
// marca com `^`), para que linha e coluna dos erros coincidam. Os campos opcionais são preenchidos
// na verificação de tipos.
import type { ClassSym, MethodSym, Type, VarSym } from "./types";

export type Const = number | bigint | string | boolean;

interface Base {
  pos: number;
  /** Início do trecho, usado em mensagens e no texto de referência nula. */
  start: number;
  end: number;
}

// ---------- Tipos escritos no código ----------
export interface TName extends Base {
  k: "TName";
  parts: { name: string; pos: number; args?: TypeNode[]; diamond?: boolean }[];
  t?: Type;
}
export interface TPrim extends Base {
  k: "TPrim";
  name: string;
}
export interface TArray extends Base {
  k: "TArray";
  elem: TypeNode;
}
export interface TWild extends Base {
  k: "TWild";
  kind: "?" | "extends" | "super";
  bound?: TypeNode;
}
export interface TVarInfer extends Base {
  k: "TVar";
}
export interface TUnion extends Base {
  k: "TUnion";
  alts: TypeNode[];
}
export interface TInter extends Base {
  k: "TInter";
  parts: TypeNode[];
}
export type TypeNode = TName | TPrim | TArray | TWild | TVarInfer | TUnion | TInter;

// ---------- Expressões ----------
interface ExprBase extends Base {
  type?: Type;
  /** Valor constante em tempo de compilação. */
  cv?: Const;
  /** Variáveis de padrão que existem quando a expressão é verdadeira / falsa. */
  bt?: VarSym[];
  bf?: VarSym[];
}
export interface Lit extends ExprBase {
  k: "Lit";
  lit: "int" | "long" | "float" | "double" | "char" | "String" | "boolean" | "null";
  val: Const | null;
}
export interface Name extends ExprBase {
  k: "Name";
  name: string;
  sym?: VarSym;
  /** Classe (atual ou externa) em que o campo foi achado. */
  recv?: ClassSym;
  /** Preenchido quando o nome é um tipo ou pacote (qualificador). */
  cls?: ClassSym;
  tvar?: Type;
  pkg?: string;
}
export interface FieldAcc extends ExprBase {
  k: "Field";
  obj: Expr;
  name: string;
  sym?: VarSym;
  cls?: ClassSym;
  pkg?: string;
  /** `array.length` */
  len?: boolean;
}
export interface IndexE extends ExprBase {
  k: "Index";
  arr: Expr;
  idx: Expr;
}
export interface Call extends ExprBase {
  k: "Call";
  obj?: Expr;
  name: string;
  namePos: number;
  targs: TypeNode[];
  args: Expr[];
  sym?: MethodSym;
  /** Chamada com número variável de argumentos nesta invocação. */
  va?: boolean;
  /** Classe cujo objeto recebe a chamada sem qualificador. */
  recv?: ClassSym;
  /** Tipo do receptor, para a mensagem de referência nula. */
  site?: Type;
  /** Exceções que esta chamada pode lançar. */
  thr?: Type[];
}
export interface NewE extends ExprBase {
  k: "New";
  outer?: Expr;
  tn: TName;
  args: Expr[];
  body?: ClassDecl;
  sym?: MethodSym;
  va?: boolean;
  cls?: ClassSym;
  thr?: Type[];
}
export interface NewArr extends ExprBase {
  k: "NewArr";
  elem: TypeNode;
  dims: Expr[];
  extra: number;
  init?: ArrInit;
}
export interface ArrInit extends ExprBase {
  k: "ArrInit";
  elems: Expr[];
}
export interface Unary extends ExprBase {
  k: "Unary";
  op: "+" | "-" | "!" | "~";
  e: Expr;
}
export interface IncDec extends ExprBase {
  k: "IncDec";
  op: "++" | "--";
  prefix: boolean;
  e: Expr;
}
export interface Binary extends ExprBase {
  k: "Binary";
  op: string;
  l: Expr;
  r: Expr;
  /** Tipo em que a conta é feita. */
  ot?: Type;
}
export interface Assign extends ExprBase {
  k: "Assign";
  /** "=" ou o operador composto sem o "=" ("+", "<<"…). */
  op: string;
  l: Expr;
  r: Expr;
  ot?: Type;
}
export interface Cond extends ExprBase {
  k: "Cond";
  c: Expr;
  a: Expr;
  b: Expr;
}
export interface InstOf extends ExprBase {
  k: "InstOf";
  e: Expr;
  tn?: TypeNode;
  pat?: Pattern;
  tt?: Type;
}
export interface Cast extends ExprBase {
  k: "Cast";
  tn: TypeNode;
  e: Expr;
  tt?: Type;
}
export interface Lambda extends ExprBase {
  k: "Lambda";
  params: { name: string; pos: number; tn?: TypeNode; final?: boolean }[];
  explicit: boolean;
  body: Expr | Block;
  syms?: VarSym[];
  desc?: MethodSym;
  /** Tipo que a lambda precisa devolver. */
  ret?: Type;
  caps?: Set<VarSym>;
  usesThis?: boolean;
  code?: unknown;
}
export interface MRef extends ExprBase {
  k: "MRef";
  /** Posição do `::`. */
  dots: number;
  obj?: Expr;
  tn?: TypeNode;
  name: string;
  targs: TypeNode[];
  desc?: MethodSym;
  ptypes?: Type[];
  ret?: Type;
  sym?: MethodSym;
  mode?: "static" | "bound" | "unbound" | "new" | "newarr" | "super";
  newType?: Type;
  va?: boolean;
  mret?: Type;
  thr?: Type[];
  /** Classe que envolve a referência (para `this::m` e membros internos). */
  env?: unknown;
  code?: unknown;
}
export interface SwitchE extends ExprBase {
  k: "Switch";
  sel: Expr;
  /** Posição do parêntese da expressão testada. */
  selPos: number;
  cases: Case[];
  isExpr: boolean;
  mode?: "int" | "string" | "enum" | "pattern";
  exhaustive?: boolean;
  /** Sem `default` e completo: caso impossível lança MatchException. */
  bodyEnd: number;
}
export interface This extends ExprBase {
  k: "This";
  q?: Expr;
  cls?: ClassSym;
}
export interface Super extends ExprBase {
  k: "Super";
  q?: Expr;
  cls?: ClassSym;
}
export interface ClassLit extends ExprBase {
  k: "ClassLit";
  tn: TypeNode;
  tt?: Type;
}
export interface Paren extends ExprBase {
  k: "Paren";
  e: Expr;
}
/** Marcador para um trecho que não pôde ser lido como expressão. */
export type Expr =
  | Lit
  | Name
  | FieldAcc
  | IndexE
  | Call
  | NewE
  | NewArr
  | ArrInit
  | Unary
  | IncDec
  | Binary
  | Assign
  | Cond
  | InstOf
  | Cast
  | Lambda
  | MRef
  | SwitchE
  | This
  | Super
  | ClassLit
  | Paren;

// ---------- Padrões ----------
export interface TypePat extends Base {
  k: "TypePat";
  tn: TypeNode;
  name: string;
  sym?: VarSym;
  tt?: Type;
}
export interface RecPat extends Base {
  k: "RecPat";
  tn: TypeNode;
  subs: Pattern[];
  tt?: Type;
  cls?: ClassSym;
  comps?: Type[];
}
export type Pattern = TypePat | RecPat;

export interface Case extends Base {
  /** Vazio com `isDefault` quando é só `default`. */
  labels: ({ k: "expr"; e: Expr; sym?: VarSym } | { k: "pat"; p: Pattern } | { k: "null" })[];
  isDefault: boolean;
  guard?: Expr;
  arrow: boolean;
  body: Stmt[];
  /** `case X -> expressão;` */
  expr?: Expr;
}

// ---------- Comandos ----------
export interface Block extends Base {
  k: "Block";
  body: Stmt[];
}
export interface LocalVar extends Base {
  k: "LocalVar";
  tn: TypeNode;
  name: string;
  init?: Expr;
  final: boolean;
  sym?: VarSym;
  /** Início da declaração. */
  dpos: number;
}
export interface LocalClass extends Base {
  k: "LocalClass";
  decl: ClassDecl;
}
export interface ExprStmt extends Base {
  k: "ExprStmt";
  e: Expr;
}
export interface If extends Base {
  k: "If";
  c: Expr;
  a: Stmt;
  b?: Stmt;
}
export interface While extends Base {
  k: "While";
  c: Expr;
  body: Stmt;
}
export interface DoWhile extends Base {
  k: "DoWhile";
  c: Expr;
  body: Stmt;
}
export interface For extends Base {
  k: "For";
  init: Stmt[];
  c?: Expr;
  upd: Expr[];
  body: Stmt;
}
export interface ForEach extends Base {
  k: "ForEach";
  v: LocalVar;
  e: Expr;
  body: Stmt;
  elem?: Type;
}
export interface Return extends Base {
  k: "Return";
  e?: Expr;
}
export interface Yield extends Base {
  k: "Yield";
  e: Expr;
}
export interface Break extends Base {
  k: "Break";
  label?: string;
}
export interface Continue extends Base {
  k: "Continue";
  label?: string;
}
export interface Throw extends Base {
  k: "Throw";
  e: Expr;
}
export interface Try extends Base {
  k: "Try";
  res: (LocalVar | ExprStmt)[];
  body: Block;
  catches: { v: LocalVar; body: Block; pos: number; types?: Type[] }[];
  fin?: Block;
}
export interface Labeled extends Base {
  k: "Labeled";
  label: string;
  body: Stmt;
}
export interface Empty extends Base {
  k: "Empty";
}
export interface Assert extends Base {
  k: "Assert";
  c: Expr;
  msg?: Expr;
}
export interface Sync extends Base {
  k: "Sync";
  e: Expr;
  body: Block;
}
export type Stmt =
  | Block
  | LocalVar
  | LocalClass
  | ExprStmt
  | If
  | While
  | DoWhile
  | For
  | ForEach
  | Return
  | Yield
  | Break
  | Continue
  | Throw
  | Try
  | Labeled
  | Empty
  | Assert
  | Sync
  /** `switch` usado como comando. */
  | (SwitchE & Base);

// ---------- Declarações ----------
export interface Modifiers {
  flags: number;
  /** `pos` é a do `@`; `at`, a do nome. */
  annos: { name: string; pos: number; at: number }[];
  pos: number;
}
export interface TypeParam {
  name: string;
  pos: number;
  bounds: TypeNode[];
}
export interface Param extends Base {
  tn: TypeNode;
  name: string;
  varargs: boolean;
  final: boolean;
  sym?: VarSym;
}
export interface FieldDecl extends Base {
  k: "FieldDecl";
  mods: Modifiers;
  tn: TypeNode;
  name: string;
  init?: Expr;
  sym?: VarSym;
}
export interface MethodDecl extends Base {
  k: "MethodDecl";
  mods: Modifiers;
  tparams: TypeParam[];
  /** Ausente em construtor. */
  ret?: TypeNode;
  name: string;
  params: Param[];
  throws: TypeNode[];
  body?: Block;
  /** Construtor compacto de record. */
  compact?: boolean;
  sym?: MethodSym;
}
export interface InitBlock extends Base {
  k: "Init";
  isStatic: boolean;
  body: Block;
}
export interface EnumConst extends Base {
  name: string;
  args: Expr[];
  body?: ClassDecl;
  sym?: VarSym;
  init?: NewE;
}
export type Member = FieldDecl | MethodDecl | InitBlock | ClassDecl;
export interface ClassDecl extends Base {
  k: "ClassDecl";
  kind: "class" | "interface" | "enum" | "record" | "annotation";
  mods: Modifiers;
  name: string;
  tparams: TypeParam[];
  ext?: TypeNode;
  impls: TypeNode[];
  permits?: TypeNode[];
  comps: Param[];
  consts: EnumConst[];
  members: Member[];
  sym?: ClassSym;
  /** Posição da chave que fecha. */
  bodyEnd: number;
  /** Classe implícita do arquivo compacto (`void main()` solto). */
  implicit?: boolean;
}
export interface Import extends Base {
  name: string;
  star: boolean;
  isStatic: boolean;
  isModule: boolean;
}
export interface Unit {
  pkg?: string;
  imports: Import[];
  classes: ClassDecl[];
}

export const F = {
  PUBLIC: 1,
  PRIVATE: 2,
  PROTECTED: 4,
  STATIC: 8,
  FINAL: 16,
  ABSTRACT: 32,
  NATIVE: 64,
  SYNC: 128,
  DEFAULT: 256,
  SEALED: 512,
  NONSEALED: 1024,
  VARARGS: 2048,
  TRANSIENT: 4096,
  VOLATILE: 8192,
  STRICTFP: 16384,
} as const;
