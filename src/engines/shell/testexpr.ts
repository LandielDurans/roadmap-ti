// `test`, `[` e as perguntas sobre arquivos de `[[ ]]`.
import { byCode } from "./fs";
import type { Proc } from "./kernel";

export function unaryTest(p: Proc, op: string, v: string): boolean | undefined {
  const f = p.files;
  const n = () => f.look(v);
  switch (op) {
    case "-z":
      return v === "";
    case "-n":
      return v !== "";
    case "-e":
    case "-a":
      return n() !== undefined;
    case "-f":
      return n()?.kind === "f";
    case "-d":
      return n()?.kind === "d";
    case "-h":
    case "-L":
      return f.look(v, false)?.kind === "l";
    case "-b":
      return n()?.kind === "b";
    case "-c":
      return n()?.kind === "c";
    case "-p":
      return n()?.kind === "p";
    case "-S":
      return n()?.kind === "s";
    case "-s": {
      const x = n();
      return x !== undefined && p.k.fs.size(x) > 0;
    }
    case "-r":
      return f.can(v, 4);
    case "-w":
      return f.can(v, 2);
    case "-x":
      return f.can(v, 1);
    case "-u":
      return ((n()?.mode ?? 0) & 0o4000) !== 0;
    case "-g":
      return ((n()?.mode ?? 0) & 0o2000) !== 0;
    case "-k":
      return ((n()?.mode ?? 0) & 0o1000) !== 0;
    case "-O":
      return n()?.uid === p.uid;
    case "-G":
      return n()?.gid === p.gid;
    case "-N": {
      const x = n();
      return x !== undefined && x.mtime > x.atime;
    }
    case "-t":
      return p.k.isTty(p, Number(v));
    default:
      return undefined;
  }
}

export function compareTest(p: Proc, a: string, op: string, b: string): boolean | undefined {
  const f = p.files;
  switch (op) {
    case "=":
    case "==":
      return a === b;
    case "!=":
      return a !== b;
    case "<":
      return byCode(a, b) < 0;
    case ">":
      return byCode(a, b) > 0;
    case "-nt": {
      const [x, y] = [f.look(a), f.look(b)];
      return x !== undefined && (y === undefined || x.mtime > y.mtime);
    }
    case "-ot": {
      const [x, y] = [f.look(a), f.look(b)];
      return y !== undefined && (x === undefined || x.mtime < y.mtime);
    }
    case "-ef": {
      const [x, y] = [f.look(a), f.look(b)];
      return x !== undefined && x === y;
    }
    default:
      return undefined;
  }
}

/** Expressão inteira de `test`. Lança Error com a mensagem do bash. */
export function evalTest(
  p: Proc,
  args: readonly string[],
  isSet: (n: string) => boolean = () => false,
): boolean {
  const int = (s: string): bigint => {
    if (!/^\s*[-+]?\d+\s*$/.test(s)) throw new Error(`${s}: integer expression expected`);
    return BigInt(s.trim().replace(/^\+/, ""));
  };
  const binary = (a: string, op: string, b: string): boolean | undefined => {
    const m = /^-(eq|ne|lt|le|gt|ge)$/.exec(op);
    if (!m) return compareTest(p, a, op, b);
    const [x, y] = [int(a), int(b)];
    return { eq: x === y, ne: x !== y, lt: x < y, le: x <= y, gt: x > y, ge: x >= y }[m[1] as "eq"];
  };
  const isBinary = (op: string | undefined) =>
    op !== undefined && /^(=|==|!=|<|>|-(eq|ne|lt|le|gt|ge|nt|ot|ef))$/.test(op);
  const unary = (op: string, v: string): boolean => {
    const r = op === "-v" ? isSet(v) : op === "-o" ? false : unaryTest(p, op, v);
    if (r === undefined) throw new Error(`${op}: unary operator expected`);
    return r;
  };
  const short = (a: readonly string[]): boolean | undefined => {
    const [x, y, z] = a as [string, string, string];
    switch (a.length) {
      case 0:
        return false;
      case 1:
        return x !== "";
      case 2:
        return x === "!" ? y === "" : unary(x, y);
      case 3:
        if (isBinary(y)) return binary(x, y, z);
        if (y === "-a") return x !== "" && z !== "";
        if (y === "-o") return x !== "" || z !== "";
        if (x === "!") return !short([y, z]);
        if (x === "(" && z === ")") return y !== "";
        throw new Error(`${y}: binary operator expected`);
      case 4:
        if (x === "!") return !short(a.slice(1));
        if (x === "(" && a[3] === ")") return short(a.slice(1, 3));
        return undefined;
      default:
        return undefined;
    }
  };
  const quick = short(args);
  if (quick !== undefined) return quick;
  let i = 0;
  const or = (): boolean => {
    let v = and();
    while (args[i] === "-o") {
      i++;
      const b = and();
      v = v || b;
    }
    return v;
  };
  const and = (): boolean => {
    let v = term();
    while (args[i] === "-a") {
      i++;
      const b = term();
      v = v && b;
    }
    return v;
  };
  const term = (): boolean => {
    const a = args[i];
    if (a === undefined) throw new Error("argument expected");
    if (a === "!") {
      i++;
      return !term();
    }
    if (a === "(") {
      i++;
      const v = or();
      if (args[i] !== ")") throw new Error("`)' expected");
      i++;
      return v;
    }
    if (isBinary(args[i + 1])) {
      i += 3;
      return binary(a, args[i - 2] as string, args[i - 1] ?? "") ?? false;
    }
    if (/^-[a-zA-Z]$/.test(a) && args[i + 1] !== undefined) {
      i += 2;
      return unary(a, args[i - 1] as string);
    }
    i++;
    return a !== "";
  };
  const v = or();
  if (i < args.length) throw new Error("too many arguments");
  return v;
}
