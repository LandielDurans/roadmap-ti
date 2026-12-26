// Expansão do histórico, como a do readline: `!!`, `!$`, `!n`, `!texto`, `^a^b^` e os modificadores.

/** Palavras de uma linha antiga: aspas mantêm o pedaço junto. */
const words = (s: string): string[] => s.match(/(?:[^\s"']|"[^"]*"|'[^']*')+/g) ?? [];

/** `:0`, `:^`, `:$`, `:*`, `:2-4`, `:2*`, `:2-`. undefined quando a palavra não existe. */
function pick(event: string, spec: string): string | undefined {
  const w = words(event);
  const end = w.length - 1;
  if (spec === "*") return w.slice(1).join(" ");
  const at = (s: string) => (s === "^" ? 1 : s === "$" ? end : Number(s));
  const m = /^([\^$\d]*)(-?)([$\d]*)(\*?)$/.exec(spec) as RegExpExecArray;
  const from = m[1] ? at(m[1]) : 0;
  const to = m[4] ? end : m[3] ? at(m[3]) : m[2] ? end - 1 : from;
  return from > end || to > end ? undefined : w.slice(from, to + 1).join(" ");
}

export type Expanded = { text: string; printOnly?: boolean } | { error: string };
/** `open`: a aspa que ficou aberta na linha anterior. */
export function expandHistory(typed: string, history: readonly string[], open?: string): Expanded {
  // `^a^b` é um apelido de `!!:s^a^b`.
  const quick = typed.startsWith("^");
  const line = quick ? `!!:s${typed}` : typed;
  let out = "";
  let single = open === "'";
  let double = open === '"';
  let printOnly = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i] as string;
    if (c === "\\" && !single) {
      out += c + (line[++i] ?? "");
      continue;
    }
    if (c === "'" && !double) single = !single;
    if (c === '"' && !single) double = !double;
    // Comentário vai até o fim da linha.
    if (c === "#" && !single && !double && /^$|\s/.test(line[i - 1] ?? ""))
      return { text: out + line.slice(i), printOnly };
    const next = line[i + 1] ?? "";
    if (
      c !== "!" ||
      single ||
      next === "" ||
      /[\s=(]/.test(next) ||
      (double && next === '"') ||
      // `$!`, `${!nome}` e `[!a-z]` são do próprio shell, e não do histórico.
      (i > 1 && line[i - 1] === "$") ||
      (i > 1 && line.slice(i - 2, i) === "${" && line.indexOf("}", i) > 0) ||
      (i > 0 && line[i - 1] === "[" && line.indexOf("]", i) > 0)
    ) {
      out += c;
      continue;
    }
    const m = /^!(?:(!)|(-?\d+)|(?=[$^*])|\?([^?]+)\??|([^\s:;&|<>()$'"]+))/.exec(line.slice(i));
    if (!m) {
      out += c;
      continue;
    }
    const found = m[2]
      ? history[Number(m[2]) < 0 ? history.length + Number(m[2]) : Number(m[2]) - 1]
      : m[3]
        ? history.findLast((h) => h.includes(m[3] as string))
        : m[4]
          ? history.findLast((h) => h.startsWith(m[4] as string))
          : history[history.length - 1];
    if (found === undefined) return { error: `${m[0]}: event not found` };
    let event = found;
    i += m[0].length;
    const spec = /^(?::?([$^*])|:(\d+(?:-[$\d]*|\*)?|-[$\d]+))/.exec(line.slice(i));
    if (spec) {
      const w = pick(event, (spec[1] ?? spec[2]) as string);
      if (w === undefined) return { error: `${spec[0]}: bad word specifier` };
      event = w;
      i += spec[0].length;
    }
    for (;;) {
      const rest = line.slice(i);
      const mod = /^:([htrep])/.exec(rest);
      const sub = /^:(g|a)?s(.)/.exec(rest);
      if (mod) {
        const slash = event.lastIndexOf("/");
        const dot = event.lastIndexOf(".");
        if (mod[1] === "h" && slash >= 0) event = event.slice(0, slash);
        else if (mod[1] === "t") event = event.slice(slash + 1);
        else if (mod[1] === "r" && dot >= 0) event = event.slice(0, dot);
        else if (mod[1] === "e" && dot >= 0) event = event.slice(dot);
        else if (mod[1] === "p") printOnly = true;
        i += mod[0].length;
      } else if (sub) {
        const [old = "", neu = ""] = rest.slice(sub[0].length).split(sub[2] as string);
        const size = sub[0].length + old.length + neu.length + 1;
        const whole = rest.slice(0, size);
        if (old === "" || !event.includes(old)) return { error: `${whole}: substitution failed` };
        const put = neu.replace(/&/g, () => old);
        event = sub[1] ? event.split(old).join(put) : event.replace(old, () => put);
        i += size + (rest[size] === sub[2] ? 1 : 0);
      } else break;
    }
    out += event;
    i--;
  }
  return { text: out, printOnly };
}
