// Variáveis do shell: escopos de função, exportação, só leitura, vetores e dicionários.
export interface Var {
  value?: string;
  list?: Map<number, string>;
  map?: Map<string, string>;
  exported?: boolean;
  readonly?: boolean;
  integer?: boolean;
  lower?: boolean;
  upper?: boolean;
  /** `declare -n`: nome da variável apontada. */
  ref?: boolean;
}

/** Erro que cancela o comando atual; `fatal` encerra um script. */
export class ShellError extends Error {
  constructor(
    message: string,
    readonly fatal = false,
    readonly status = 1,
  ) {
    super(message);
  }
}

/** Conta que não fecha: em `((…))` e `[[…]]` a linha segue, com código 1. */
export class MathError extends ShellError {}

const cloneVar = (v: Var): Var => ({
  ...v,
  list: v.list && new Map(v.list),
  map: v.map && new Map(v.map),
});

export class Vars {
  scopes: Map<string, Var>[] = [new Map()];
  /** Variáveis calculadas na leitura (RANDOM, SECONDS…). */
  special: (name: string) => string | undefined = () => undefined;
  /** Vetores calculados na leitura: FUNCNAME, BASH_SOURCE e BASH_LINENO. */
  stack: (name: string) => string[] | undefined = () => undefined;
  /** Conta a expressão de `declare -i`. */
  calc: (expr: string) => string = (s) => s;
  allExport = false;

  clone(): Vars {
    const v = new Vars();
    v.scopes = this.scopes.map((s) => new Map([...s].map(([k, x]) => [k, cloneVar(x)])));
    v.allExport = this.allExport;
    return v;
  }
  get global(): Map<string, Var> {
    return this.scopes[0] as Map<string, Var>;
  }
  private raw(name: string): Var | undefined {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const v = this.scopes[i]?.get(name);
      if (v) return v;
    }
    return undefined;
  }
  /** Segue `declare -n`. */
  resolve(name: string): string {
    for (let i = 0; i < 10; i++) {
      const v = this.raw(name);
      if (!v?.ref || !v.value) return name;
      name = v.value;
    }
    return name;
  }
  find(name: string): Var | undefined {
    const calls = this.stack(name);
    if (calls) return calls.length > 0 ? { list: new Map(calls.entries()) } : undefined;
    return this.raw(this.resolve(name));
  }
  /** Valor simples: em vetor, o elemento 0. undefined se não definida. */
  get(name: string): string | undefined {
    const s = this.special(name);
    if (s !== undefined) return s;
    const v = this.find(name);
    if (!v) return undefined;
    if (v.list) return v.list.get(0);
    if (v.map) return v.map.get("0");
    return v.value;
  }
  item(name: string, key: string | number): string | undefined {
    const v = this.find(name);
    if (!v) return undefined;
    if (v.map) return v.map.get(String(key));
    if (v.list) {
      let i = Number(key);
      if (i < 0) i += Math.max(-1, ...v.list.keys()) + 1;
      return v.list.get(i);
    }
    return Number(key) === 0 || Number(key) === -1 ? v.value : undefined;
  }
  values(name: string): string[] {
    const v = this.find(name);
    if (!v) return [];
    if (v.map) return [...v.map.values()];
    if (v.list) return sorted(v.list).map(([, x]) => x);
    return v.value === undefined ? [] : [v.value];
  }
  keys(name: string): string[] {
    const v = this.find(name);
    if (!v) return [];
    if (v.map) return [...v.map.keys()];
    if (v.list) return sorted(v.list).map(([k]) => String(k));
    return v.value === undefined ? [] : ["0"];
  }

  /** Variável pronta para mudar, no escopo certo. */
  slot(name: string, local = false): Var {
    name = this.resolve(name);
    const scope = this.scopes[this.scopes.length - 1] as Map<string, Var>;
    if (local) {
      let v = scope.get(name);
      if (!v) {
        v = {};
        scope.set(name, v);
      }
      return v;
    }
    let v = this.raw(name);
    if (!v) {
      v = {};
      this.global.set(name, v);
    }
    return v;
  }
  private fit(v: Var, value: string): string {
    if (v.integer) return this.calc(value);
    return v.lower ? value.toLowerCase() : v.upper ? value.toUpperCase() : value;
  }
  check(name: string) {
    if (this.find(name)?.readonly) throw new ShellError(`${name}: readonly variable`);
  }
  set(
    name: string,
    value: string,
    o: { append?: boolean; local?: boolean; key?: string | number } = {},
  ) {
    this.check(name);
    const v = this.slot(name, o.local);
    if (this.allExport) v.exported = true;
    const join = (old: string | undefined) =>
      o.append
        ? v.integer
          ? this.calc(`(${old || 0})+(${value})`)
          : this.fit(v, (old ?? "") + value)
        : this.fit(v, value);
    if (o.key !== undefined || v.list || v.map) {
      if (v.map) {
        const k = String(o.key ?? "0");
        v.map.set(k, join(v.map.get(k)));
        return;
      }
      if (!v.list) {
        v.list = new Map(v.value === undefined ? [] : [[0, v.value]]);
        v.value = undefined;
      }
      let i = Number(o.key ?? 0);
      if (i < 0) {
        i += Math.max(-1, ...v.list.keys()) + 1;
        if (i < 0) throw new ShellError(`${name}[${o.key}]: bad array subscript`);
      }
      v.list.set(i, join(v.list.get(i)));
      return;
    }
    v.value = join(v.value);
  }
  setList(
    name: string,
    items: Iterable<[string | undefined, string]>,
    o: { append?: boolean; local?: boolean } = {},
  ) {
    this.check(name);
    const v = this.slot(name, o.local);
    if (v.map) {
      if (!o.append) v.map = new Map();
      for (const [k, x] of items) if (k !== undefined) v.map.set(k, this.fit(v, x));
      return;
    }
    const list = o.append
      ? (v.list ?? new Map<number, string>(v.value === undefined ? [] : [[0, v.value]]))
      : new Map<number, string>();
    let next = Math.max(-1, ...list.keys()) + 1;
    for (const [k, x] of items) {
      if (k !== undefined) next = Number(k);
      list.set(next++, this.fit(v, x));
    }
    v.list = list;
    v.value = undefined;
  }
  unset(name: string, key?: string) {
    this.check(name);
    name = this.resolve(name);
    if (key !== undefined) {
      const v = this.raw(name);
      if (v?.map) v.map.delete(key);
      else if (v?.list)
        v.list.delete(
          Number(key) < 0 ? Number(key) + Math.max(-1, ...v.list.keys()) + 1 : Number(key),
        );
      return;
    }
    for (let i = this.scopes.length - 1; i >= 0; i--) if (this.scopes[i]?.delete(name)) return;
  }
  names(): string[] {
    return [...new Set(this.scopes.flatMap((s) => [...s.keys()]))].sort();
  }
  exported(): Map<string, string> {
    const out = new Map<string, string>();
    for (const name of this.names()) {
      const v = this.raw(name);
      if (v?.exported && v.value !== undefined) out.set(name, v.value);
    }
    return out;
  }
}
const sorted = (m: Map<number, string>) => [...m].sort((a, b) => a[0] - b[0]);
