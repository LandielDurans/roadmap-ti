// Formata valores como o `console.log` do Node, para a saída daqui ser igual à do terminal da
// pessoa. Porte das partes usadas de lib/internal/util/inspect.js e cli_table.js do Node.js
// (MIT, Copyright Node.js contributors). Conferido contra `util.format` em inspect.test.ts.
//
// ATENÇÃO: esta função vai como texto (`toString()`) para dentro do worker e da página isolada.
// Nada de fora dela pode ser usado aqui, nem import.

export interface Inspector {
  /** Como `util.format(...args)`. */
  format(args: readonly unknown[]): string;
  /** Como `util.inspect(value)`. */
  inspect(value: unknown): string;
  /** Texto de `console.table`, ou null quando o valor não vira tabela. */
  table(data: unknown, columns?: readonly string[]): string | null;
}

export function createInspector(): Inspector {
  type Key = string | symbol;
  type Bag = Record<Key, unknown>;
  interface Ctx {
    seen: unknown[];
    circular: Map<unknown, number> | undefined;
    indent: number;
    currentDepth: number;
    depth: number;
    breakLength: number;
    maxArray: number;
  }
  const newCtx = (over: Partial<Ctx> = {}): Ctx => ({
    seen: [],
    circular: undefined,
    indent: 0,
    currentDepth: 0,
    depth: 2,
    breakLength: 80,
    maxArray: 100,
    ...over,
  });
  const COMPACT = 3;
  const hasOwn = (o: object, k: Key) => Object.hasOwn(o, k);
  const enumerable = (o: object, k: Key) => Object.prototype.propertyIsEnumerable.call(o, k);

  function quote(raw: string): string {
    let q = "'";
    if (raw.includes("'")) {
      if (!raw.includes('"')) q = '"';
      else if (!raw.includes("`") && !raw.includes("${")) q = "`";
    }
    let out = "";
    for (const ch of raw) {
      const code = ch.codePointAt(0) ?? 0;
      if (ch === q || ch === "\\") out += `\\${ch}`;
      else if (ch === "\n") out += "\\n";
      else if (ch === "\t") out += "\\t";
      else if (ch === "\r") out += "\\r";
      else if (ch === "\b") out += "\\b";
      else if (ch === "\f") out += "\\f";
      else if (ch === "\v") out += "\\v";
      else if (code < 32 || (code > 126 && code < 160))
        out += `\\x${code.toString(16).toUpperCase().padStart(2, "0")}`;
      else if (code >= 0xd800 && code <= 0xdfff) out += `\\u${code.toString(16).toUpperCase()}`;
      else out += ch;
    }
    return q + out + q;
  }

  /** Largura em colunas: ideogramas e emoji ocupam duas, marcas combinantes, nenhuma. */
  function width(s: string): number {
    let n = 0;
    for (const ch of s.normalize("NFC")) {
      const c = ch.codePointAt(0) ?? 0;
      if (/\p{Mn}|\p{Me}|\p{Cf}/u.test(ch)) continue;
      const wide =
        (c >= 0x1100 && c <= 0x115f) ||
        (c >= 0x2e80 && c <= 0xa4cf && c !== 0x303f) ||
        (c >= 0xac00 && c <= 0xd7a3) ||
        (c >= 0xf900 && c <= 0xfaff) ||
        (c >= 0xfe30 && c <= 0xfe6f) ||
        (c >= 0xff00 && c <= 0xff60) ||
        (c >= 0xffe0 && c <= 0xffe6) ||
        (c >= 0x1f300 && c <= 0x1f64f) ||
        (c >= 0x1f900 && c <= 0x1f9ff) ||
        (c >= 0x20000 && c <= 0x3fffd);
      n += wide ? 2 : 1;
    }
    return n;
  }

  const num = (n: number) => (Object.is(n, -0) ? "-0" : `${n}`);

  function primitive(ctx: Ctx, v: unknown): string {
    if (typeof v === "string") {
      if (v.length > 16 && v.length > ctx.breakLength - ctx.indent - 4)
        return v
          .split(/(?<=\n)/)
          .map(quote)
          .join(` +\n${" ".repeat(ctx.indent + 2)}`);
      return quote(v);
    }
    if (typeof v === "number") return num(v);
    if (typeof v === "bigint") return `${v}n`;
    return String(v);
  }

  function constructorName(value: object): string | null {
    let o: object | null = value;
    while (o) {
      const d = Object.getOwnPropertyDescriptor(o, "constructor");
      if (d && typeof d.value === "function" && d.value.name !== "" && value instanceof d.value)
        return String(d.value.name);
      o = Object.getPrototypeOf(o) as object | null;
    }
    return null;
  }

  function prefix(ctor: string | null, tag: string, fallback: string, size = ""): string {
    if (ctor === null) {
      if (tag !== "" && fallback !== tag) return `[${fallback}${size}: null prototype] [${tag}] `;
      return `[${fallback}${size}: null prototype] `;
    }
    if (tag !== "" && ctor !== tag) return `${ctor}${size} [${tag}] `;
    return `${ctor}${size} `;
  }

  function ownKeys(value: object): Key[] {
    const symbols = Object.getOwnPropertySymbols(value).filter((s) => enumerable(value, s));
    return [...Object.keys(value), ...symbols];
  }
  const nonIndex = (value: object) =>
    ownKeys(value).filter((k) => typeof k === "symbol" || !/^(?:0|[1-9]\d*)$/.test(k));

  function functionBase(fn: object & { name?: unknown }, ctor: string | null, tag: string): string {
    const source = Function.prototype.toString.call(fn);
    const name = typeof fn.name === "string" ? fn.name : "";
    if (/^class[\s{]/.test(source) && source.endsWith("}")) {
      let base = `class ${(hasOwn(fn, "name") && name) || "(anonymous)"}`;
      if (ctor !== "Function" && ctor !== null) base += ` [${ctor}]`;
      if (tag !== "" && ctor !== tag) base += ` [${tag}]`;
      const parent = Object.getPrototypeOf(fn) as { name?: string } | null;
      if (ctor === null) base += " extends [null prototype]";
      else if (parent?.name) base += ` extends ${parent.name}`;
      return `[${base}]`;
    }
    const type = /^(?:Async)?(?:Generator)?Function$/.test(tag) ? tag : "Function";
    let base = `[${type}`;
    if (ctor === null) base += " (null prototype)";
    base += name === "" ? " (anonymous)]" : `: ${name}]`;
    if (ctor !== type && ctor !== null) base += ` ${ctor}`;
    if (tag !== "" && ctor !== tag) base += ` [${tag}]`;
    return base;
  }

  function errorBase(ctx: Ctx, err: Error, ctor: string | null, keys: Key[]): string {
    // A pilha tem caminhos internos do motor; mostra só "Tipo: mensagem", como no navegador.
    let head: string;
    try {
      head = Error.prototype.toString.call(err);
    } catch {
      head = "Error";
    }
    for (const k of ["stack", "message", "name"]) {
      const i = keys.indexOf(k);
      if (i !== -1 && head.includes(String((err as unknown as Bag)[k] ?? ""))) keys.splice(i, 1);
      else if (i !== -1 && k === "stack") keys.splice(i, 1);
    }
    if (hasOwn(err, "cause") && !keys.includes("cause")) keys.push("cause");
    if (hasOwn(err, "errors") && !keys.includes("errors")) keys.push("errors");
    const name = typeof err.name === "string" ? err.name : "Error";
    if (ctor && name === "Error" && ctor !== "Error" && head.startsWith("Error"))
      head = ctor + head.slice(5);
    const text = `[${head}]`;
    return ctx.indent === 0 ? text : text.replace(/\n/g, `\n${" ".repeat(ctx.indent)}`);
  }

  function property(ctx: Ctx, value: object, depth: number, key: Key, item: boolean): string {
    const desc = Object.getOwnPropertyDescriptor(value, key) ?? {
      value: (value as Bag)[key],
      enumerable: true,
    };
    let text: string;
    if (desc.value !== undefined) {
      ctx.indent += 2;
      text = formatValue(ctx, desc.value, depth);
      ctx.indent -= 2;
    } else if (desc.get) text = desc.set ? "[Getter/Setter]" : "[Getter]";
    else if (desc.set) text = "[Setter]";
    else text = "undefined";
    if (item) return text;
    let name: string;
    if (typeof key === "symbol") name = String(key);
    else if (key === "__proto__") name = "['__proto__']";
    else name = /^[a-zA-Z_][a-zA-Z_0-9]*$/.test(key) ? key : quote(key);
    if (desc.enumerable === false) name = `[${name}]`;
    return `${name}: ${text}`;
  }

  const more = (n: number) => `... ${n} more item${n > 1 ? "s" : ""}`;

  function items(ctx: Ctx, value: readonly unknown[], depth: number): string[] {
    const out: string[] = [];
    const total = value.length;
    let i = 0;
    while (i < total && out.length < ctx.maxArray) {
      if (!hasOwn(value, String(i))) {
        let hole = i;
        while (hole < total && !hasOwn(value, String(hole))) hole++;
        out.push(`<${hole - i} empty item${hole - i > 1 ? "s" : ""}>`);
        i = hole;
        continue;
      }
      out.push(property(ctx, value, depth, String(i), true));
      i++;
    }
    if (i < total) out.push(more(total - i));
    return out;
  }

  function group(ctx: Ctx, output: string[], value: unknown): string[] {
    let total = 0;
    let maxLen = 0;
    const count = ctx.maxArray < output.length ? output.length - 1 : output.length;
    const lens: number[] = [];
    for (let i = 0; i < count; i++) {
      const len = width(output[i] ?? "");
      lens[i] = len;
      total += len + 2;
      if (maxLen < len) maxLen = len;
    }
    const actualMax = maxLen + 2;
    if (actualMax * 3 + ctx.indent >= ctx.breakLength || !(total / actualMax > 5 || maxLen <= 6))
      return output;
    const bias = Math.sqrt(actualMax - total / output.length);
    const biasedMax = Math.max(actualMax - 3 - bias, 1);
    const columns = Math.min(
      Math.round(Math.sqrt(2.5 * biasedMax * count) / biasedMax),
      Math.floor((ctx.breakLength - ctx.indent) / actualMax),
      COMPACT * 4,
      15,
    );
    if (columns <= 1) return output;
    const lineMax: number[] = [];
    for (let i = 0; i < columns; i++) {
      let max = 0;
      for (let j = i; j < output.length; j += columns) max = Math.max(max, lens[j] ?? 0);
      lineMax.push(max + 2);
    }
    const numeric =
      value === undefined ||
      output.every((_, i) => {
        const v = (value as readonly unknown[])[i];
        return typeof v === "number" || typeof v === "bigint";
      });
    const out: string[] = [];
    for (let i = 0; i < count; i += columns) {
      const max = Math.min(i + columns, count);
      let line = "";
      let j = i;
      for (; j < max - 1; j++) {
        const cell = `${output[j]}, `;
        const pad = (lineMax[j - i] ?? 0) + (output[j] ?? "").length - (lens[j] ?? 0);
        line += numeric ? cell.padStart(pad, " ") : cell.padEnd(pad, " ");
      }
      const last = output[j] ?? "";
      line += numeric
        ? last.padStart((lineMax[j - i] ?? 0) + last.length - (lens[j] ?? 0) - 2, " ")
        : last;
      out.push(line);
    }
    if (count < output.length) out.push(output[count] ?? "");
    return out;
  }

  function reduce(
    ctx: Ctx,
    entries: string[],
    base: string,
    open: string,
    close: string,
    isArray: boolean,
    depth: number,
    value: unknown,
  ): string {
    const lead = base ? `${base} ` : "";
    const output = isArray && entries.length > 6 ? group(ctx, entries, value) : entries;
    if (ctx.currentDepth - depth < COMPACT && output.length === entries.length) {
      const start = output.length + ctx.indent + open.length + base.length + 10;
      const size = output.reduce((n, s) => n + s.length, output.length + start);
      const fits =
        ctx.breakLength === Number.POSITIVE_INFINITY ||
        (output.length * 2 + start <= ctx.breakLength && size <= ctx.breakLength);
      if (fits && !base.includes("\n")) {
        const line = output.join(", ");
        if (!line.includes("\n")) return `${lead}${open} ${line} ${close}`;
      }
    }
    const pad = `\n${" ".repeat(ctx.indent)}`;
    return `${lead}${open}${pad}  ${output.join(`,${pad}  `)}${pad}${close}`;
  }

  function formatValue(ctx: Ctx, value: unknown, depth: number): string {
    if (value === null || (typeof value !== "object" && typeof value !== "function"))
      return primitive(ctx, value);
    if (ctx.seen.includes(value)) {
      ctx.circular ??= new Map();
      let index = ctx.circular.get(value);
      if (index === undefined) {
        index = ctx.circular.size + 1;
        ctx.circular.set(value, index);
      }
      return `[Circular *${index}]`;
    }
    return formatObject(ctx, value as object, depth);
  }

  function formatObject(ctx: Ctx, value: object, level: number): string {
    const ctor = constructorName(value);
    let tag = "";
    try {
      const t = (value as Bag)[Symbol.toStringTag];
      if (typeof t === "string" && t !== "" && !enumerable(value, Symbol.toStringTag)) tag = t;
    } catch {
      // Getter que lança: segue sem a etiqueta.
    }
    let base = "";
    let open = "{";
    let close = "}";
    let isArray = false;
    let keys = ownKeys(value);
    let body: (depth: number) => string[] = () => [];
    let groupOn: unknown;

    if (Array.isArray(value)) {
      const p =
        ctor !== "Array" || tag !== "" ? prefix(ctor, tag, "Array", `(${value.length})`) : "";
      keys = nonIndex(value);
      open = `${p}[`;
      close = "]";
      if (value.length === 0 && keys.length === 0) return `${open}]`;
      isArray = true;
      groupOn = value;
      body = (d) => items(ctx, value, d);
    } else if (value instanceof Set) {
      const p = prefix(ctor, tag, "Set", `(${value.size})`);
      if (value.size === 0 && keys.length === 0) return `${p}{}`;
      open = `${p}{`;
      body = (d) => {
        ctx.indent += 2;
        const out = [...value].slice(0, ctx.maxArray).map((v) => formatValue(ctx, v, d));
        if (value.size > ctx.maxArray) out.push(more(value.size - ctx.maxArray));
        ctx.indent -= 2;
        return out;
      };
    } else if (value instanceof Map) {
      const p = prefix(ctor, tag, "Map", `(${value.size})`);
      if (value.size === 0 && keys.length === 0) return `${p}{}`;
      open = `${p}{`;
      body = (d) => {
        ctx.indent += 2;
        const out = [...value]
          .slice(0, ctx.maxArray)
          .map(([k, v]) => `${formatValue(ctx, k, d)} => ${formatValue(ctx, v, d)}`);
        if (value.size > ctx.maxArray) out.push(more(value.size - ctx.maxArray));
        ctx.indent -= 2;
        return out;
      };
    } else if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
      const typed = value as unknown as ArrayLike<number | bigint>;
      keys = nonIndex(value);
      open = `${prefix(ctor, tag, "TypedArray", `(${typed.length})`)}[`;
      close = "]";
      if (typed.length === 0 && keys.length === 0) return `${open}]`;
      isArray = true;
      groupOn = typed;
      body = () => {
        const out = Array.from({ length: Math.min(ctx.maxArray, typed.length) }, (_, i) =>
          primitive(ctx, typed[i]),
        );
        if (typed.length > ctx.maxArray) out.push(more(typed.length - ctx.maxArray));
        return out;
      };
    } else if (/^(?:Map|Set) (?:Iterator|Entries)$/.test(tag)) {
      open = `[${tag}] {`;
    } else if (typeof value === "function") {
      base = functionBase(value, ctor, tag);
      if (keys.length === 0) return base;
    } else if (value instanceof RegExp) {
      base = RegExp.prototype.toString.call(value);
      if (keys.length === 0 || level > ctx.depth) return base;
    } else if (value instanceof Date) {
      base = Number.isNaN(value.getTime()) ? String(value) : value.toISOString();
      if (keys.length === 0) return base;
    } else if (value instanceof Error) {
      base = errorBase(ctx, value, ctor, keys);
      if (keys.length === 0) return base;
    } else if (value instanceof Promise) {
      open = `${prefix(ctor, tag, "Promise")}{`;
      body = () => ["<pending>"];
    } else if (value instanceof WeakSet || value instanceof WeakMap) {
      open = `${prefix(ctor, tag, "WeakMap")}{`;
      body = () => ["<items unknown>"];
    } else if (value instanceof ArrayBuffer) {
      open = `${prefix(ctor, tag, "ArrayBuffer")}{`;
      body = () => {
        const bytes = [...new Uint8Array(value).slice(0, ctx.maxArray)];
        const hex = bytes.map((b) => b.toString(16).padStart(2, "0")).join(" ");
        return [`[Uint8Contents]: <${hex}>`, `[byteLength]: ${value.byteLength}`];
      };
    } else if (
      value instanceof Number ||
      value instanceof String ||
      value instanceof Boolean ||
      value instanceof BigInt ||
      value instanceof Symbol
    ) {
      const inner = value.valueOf();
      const type = String(Object.prototype.toString.call(value)).slice(8, -1);
      base = `[${type}${type === ctor ? "" : ` (${ctor})`}: ${primitive(newCtx(), inner)}]`;
      if (typeof inner === "string") keys = nonIndex(value);
      if (keys.length === 0) return base;
    } else if (ctor === "Object") {
      if (Object.prototype.toString.call(value) === "[object Arguments]") {
        open = "[Arguments] [";
        close = "]";
        isArray = true;
        const list = Array.from(value as unknown as ArrayLike<unknown>);
        keys = nonIndex(value);
        groupOn = list;
        if (list.length === 0) return "[Arguments] []";
        body = (d) => items(ctx, list, d);
      } else if (tag !== "") open = `${prefix(ctor, tag, "Object")}{`;
      if (keys.length === 0 && !isArray) return `${open}}`;
    } else if (typeof URL === "function" && value instanceof URL && level <= ctx.depth) {
      return value.href;
    } else {
      const p = prefix(ctor, tag, "Object");
      if (keys.length === 0) return `${p}{}`;
      open = `${p}{`;
    }

    if (level > ctx.depth) {
      const name = prefix(ctor, tag, Array.isArray(value) ? "Array" : "Object").slice(0, -1);
      return ctor === null ? name : `[${name}]`;
    }
    const depth = level + 1;
    ctx.seen.push(value);
    ctx.currentDepth = depth;
    const output = body(depth);
    for (const k of keys) output.push(property(ctx, value, depth, k, false));
    const ref = ctx.circular?.get(value);
    if (ref !== undefined) base = base === "" ? `<ref *${ref}>` : `<ref *${ref}> ${base}`;
    ctx.seen.pop();
    return reduce(ctx, output, base, open, close, isArray, depth, groupOn);
  }

  const inspect = (v: unknown) => formatValue(newCtx(), v, 0);

  function format(args: readonly unknown[]): string {
    const first = args[0];
    let used = 0;
    let str = "";
    let join = "";
    if (typeof first === "string") {
      if (args.length === 1) return first;
      let last = 0;
      for (let i = 0; i < first.length - 1; i++) {
        if (first[i] !== "%") continue;
        const next = first[++i];
        if (next === "%") {
          str += first.slice(last, i);
          last = i + 1;
          continue;
        }
        if (used + 1 === args.length || !next || !"sjdOoifc".includes(next)) continue;
        const arg = args[++used];
        let text = "";
        if (next === "s") {
          const plain =
            typeof arg !== "object" ||
            arg === null ||
            (typeof (arg as Bag).toString === "function" &&
              (arg as Bag).toString !== Object.prototype.toString &&
              (arg as Bag).toString !== Array.prototype.toString &&
              (arg as Bag).toString !== Date.prototype.toString &&
              (arg as Bag).toString !== Error.prototype.toString);
          if (typeof arg === "bigint") text = `${arg}n`;
          else if (typeof arg === "number") text = num(arg);
          else text = plain ? String(arg) : formatValue(newCtx({ depth: 0 }), arg, 0);
        } else if (next === "j") {
          try {
            text = JSON.stringify(arg) ?? "undefined";
          } catch {
            text = "[Circular]";
          }
        } else if (next === "O" || next === "o") text = inspect(arg);
        else if (next !== "c") {
          if (typeof arg === "bigint" && next !== "f") text = `${arg}n`;
          else if (typeof arg === "symbol") text = "NaN";
          else if (next === "d") text = num(Number(arg));
          else if (next === "i") text = num(Number.parseInt(String(arg), 10));
          else text = num(Number.parseFloat(String(arg)));
        }
        if (last !== i - 1) str += first.slice(last, i - 1);
        str += text;
        last = i + 1;
      }
      if (last !== 0) {
        used++;
        join = " ";
        if (last < first.length) str += first.slice(last);
      }
    }
    while (used < args.length) {
      const v = args[used];
      str += join;
      str += typeof v === "string" ? v : inspect(v);
      join = " ";
      used++;
    }
    return str;
  }

  function table(data: unknown, columns?: readonly string[]): string | null {
    if (data === null || typeof data !== "object") return null;
    const cell = (v: unknown) => {
      const deep = v !== null && typeof v === "object" && !Array.isArray(v);
      const ctx = newCtx({
        depth: deep && Object.keys(v as object).length > 2 ? -1 : 0,
        maxArray: 3,
        breakLength: Number.POSITIVE_INFINITY,
      });
      return formatValue(ctx, v, 0);
    };
    let head: string[];
    let cols: (readonly (string | undefined)[])[];
    if (data instanceof Map) {
      const all = [...data];
      head = ["(iteration index)", "Key", "Values"];
      cols = [all.map((_, i) => String(i)), all.map(([k]) => cell(k)), all.map(([, v]) => cell(v))];
    } else if (data instanceof Set) {
      const all = [...data];
      head = ["(iteration index)", "Values"];
      cols = [all.map((_, i) => String(i)), all.map(cell)];
    } else {
      const index = Object.keys(data);
      const map = new Map<string, (string | undefined)[]>();
      const values: (string | undefined)[] = [];
      let primitives = false;
      for (const [i, key] of index.entries()) {
        const row = (data as Bag)[key];
        const simple = row === null || (typeof row !== "object" && typeof row !== "function");
        if (simple && !columns) {
          primitives = true;
          values[i] = cell(row);
          continue;
        }
        for (const k of columns ?? Object.keys(row as object)) {
          const col = map.get(k) ?? [];
          map.set(k, col);
          col[i] = simple || !hasOwn(row as object, k) ? "" : cell((row as Bag)[k]);
        }
      }
      head = ["(index)", ...map.keys(), ...(primitives ? ["Values"] : [])];
      cols = [index, ...map.values(), ...(primitives ? [values] : [])];
    }
    const height = Math.max(...cols.map((c) => c.length));
    const widths = head.map((h, c) => {
      const cells = Array.from({ length: height }, (_, r) => width(cols[c]?.[r] ?? ""));
      return Math.max(width(h), ...cells);
    });
    const line = (cells: readonly string[]) =>
      `│ ${cells.map((t, c) => t + " ".repeat((widths[c] ?? 0) - width(t))).join(" │ ")} │`;
    const rule = (l: string, m: string, r: string) =>
      l + widths.map((w) => "─".repeat(w + 2)).join(m) + r;
    const rows = Array.from({ length: height }, (_, r) => line(cols.map((c) => c[r] ?? "")));
    return [
      rule("┌", "┬", "┐"),
      line(head),
      rule("├", "┼", "┤"),
      ...rows,
      rule("└", "┴", "┘"),
    ].join("\n");
  }

  return { format, inspect, table };
}
