// diff e patch.
import { type Cmd, type CommandFn, q } from "../cmd";
import { basename, type Inode, join } from "../fs";
import type { Co } from "../kernel";
import { strftime } from "../time";
import { zoneOf } from "./files";

/** Menor sequência de edições (Myers). Devolve blocos [a0,a1,b0,b1] que mudaram. */
export function hunks(
  a: readonly string[],
  b: readonly string[],
  same: (x: string, y: string) => boolean,
): [number, number, number, number][] {
  let s = 0;
  while (s < a.length && s < b.length && same(a[s] as string, b[s] as string)) s++;
  let ea = a.length;
  let eb = b.length;
  while (ea > s && eb > s && same(a[ea - 1] as string, b[eb - 1] as string)) {
    ea--;
    eb--;
  }
  const n = ea - s;
  const m = eb - s;
  const delA = new Uint8Array(a.length);
  const insB = new Uint8Array(b.length);
  if (n === 0 || m === 0 || n + m > 6000) {
    delA.fill(1, s, ea);
    insB.fill(1, s, eb);
  } else {
    const max = n + m;
    const off = max + 1;
    let v = new Int32Array(2 * max + 3);
    const trace: Int32Array[] = [];
    let found = -1;
    for (let d = 0; d <= max && found < 0; d++) {
      trace.push(v.slice());
      const next = v;
      for (let k = -d; k <= d; k += 2) {
        let x =
          k === -d || (k !== d && (v[off + k - 1] as number) < (v[off + k + 1] as number))
            ? (v[off + k + 1] as number)
            : (v[off + k - 1] as number) + 1;
        let y = x - k;
        while (x < n && y < m && same(a[s + x] as string, b[s + y] as string)) {
          x++;
          y++;
        }
        next[off + k] = x;
        if (x >= n && y >= m) {
          found = d;
          break;
        }
      }
      v = next;
    }
    let x = n;
    let y = m;
    for (let d = found; d > 0; d--) {
      const p = trace[d] as Int32Array;
      const k = x - y;
      const down = k === -d || (k !== d && (p[off + k - 1] as number) < (p[off + k + 1] as number));
      const pk = down ? k + 1 : k - 1;
      const px = p[off + pk] as number;
      const py = px - pk;
      while (
        x > px &&
        y > py &&
        x > 0 &&
        y > 0 &&
        (down ? y > py + 1 || x > px : x > px + 1 || y > py)
      ) {
        x--;
        y--;
      }
      if (down) insB[s + py] = 1;
      else delA[s + px] = 1;
      x = px;
      y = py;
    }
  }
  // Empurra cada bloco para baixo enquanto a linha seguinte repete a primeira, como o GNU diff.
  const slide = (list: readonly string[], mark: Uint8Array) => {
    for (let i = 0; i < mark.length; i++) {
      if (!mark[i]) continue;
      let e = i;
      while (e < mark.length && mark[e]) e++;
      let st = i;
      while (e < mark.length && !mark[e] && same(list[st] as string, list[e] as string)) {
        mark[st++] = 0;
        mark[e++] = 1;
        while (e < mark.length && mark[e]) e++;
      }
      i = e;
    }
  };
  slide(a, delA);
  slide(b, insB);
  const out: [number, number, number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (!delA[i] && !insB[j]) {
      i++;
      j++;
      continue;
    }
    const [i0, j0] = [i, j];
    while (i < a.length && delA[i]) i++;
    while (j < b.length && insB[j]) j++;
    out.push([i0, i, j0, j]);
  }
  return out;
}

const range = (a: number, b: number) => (b - a <= 1 ? String(b === a ? a : b) : `${a + 1},${b}`);
const urange = (a: number, b: number) =>
  b - a === 1 ? String(a + 1) : `${b === a ? a : a + 1},${b - a}`;
const split = (s: string) => (s === "" ? [] : s.replace(/\n$/, "").split("\n"));

export const diff: CommandFn = function* (c: Cmd): Co {
  c.usageCode = 2;
  c.args.splice(0, c.args.length, ...c.args.map((a) => a.replace(/^-(\d+)$/, "-U$1")));
  const o = c.opts(
    "uU:cC:qrsiwbBNayW:Ex:ZTpd",
    {
      "unified::": "U",
      "context::": "C",
      brief: "q",
      recursive: "r",
      "report-identical-files": "s",
      "ignore-case": "i",
      "ignore-all-space": "w",
      "ignore-space-change": "b",
      "ignore-blank-lines": "B",
      "new-file": "N",
      text: "a",
      "side-by-side": "y",
      "width:": "W",
      "color::": "color",
      "exclude:": "x",
      "label:": "label",
      "strip-trailing-cr": "cr",
      "suppress-common-lines": "sup",
      "ignore-trailing-space": "Z",
      minimal: "d",
      "show-c-function": "p",
      "no-dereference": "nada",
    },
    "-elnDFIS --ed --rcs --ifdef --ignore-matching-lines --starting-file --palette --normal --left-column --line-format",
  );
  if (o.rest.length < 2)
    c.usage(
      o.rest.length === 0
        ? "missing operand after 'diff'"
        : `missing operand after ${q(o.rest[0] as string)}`,
    );
  if (o.rest.length > 2) c.usage(`extra operand ${q(o.rest[2] as string)}`);
  const color = o.list.some(
    (x) =>
      x.name === "color" &&
      (x.value === "always" || ((x.value === undefined || x.value === "auto") && c.tty())),
  );
  const paint = (s: string, code: string) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
  const unified = o.has("u") || o.has("U");
  const context = o.has("c") || o.has("C");
  const lines = Number(o.get("U") ?? o.get("C") ?? 3);
  const norm = (s: string) => {
    let t = o.has("cr") ? s.replace(/\r$/, "") : s;
    if (o.has("w")) t = t.replace(/\s+/g, "");
    else if (o.has("b")) t = t.replace(/\s+/g, " ").replace(/ $/, "");
    else if (o.has("Z")) t = t.replace(/\s+$/, "");
    return o.has("i") ? t.toLowerCase() : t;
  };
  const same = (x: string, y: string) => x === y || norm(x) === norm(y);
  let code = 0;
  const flags = c.args.filter((a) => a.startsWith("-")).join(" ");
  const read = function* (p: string): Co<{ text: string; node?: Inode }> {
    if (p === "-") return { text: yield* c.stdin() };
    return { text: c.fs.read(p), node: c.fs.stat(p) };
  };
  const compare = function* (pa: string, pb: string, header: boolean): Co<void> {
    let a: { text: string; node?: Inode };
    let b: { text: string; node?: Inode };
    try {
      a = pa === "" ? { text: "" } : yield* read(pa);
    } catch (e) {
      c.warn(`${pa}: ${c.why(e)}`);
      code = 2;
      return;
    }
    try {
      b = pb === "" ? { text: "" } : yield* read(pb);
    } catch (e) {
      c.warn(`${pb}: ${c.why(e)}`);
      code = 2;
      return;
    }
    if (a.text === b.text) {
      if (o.has("s")) c.say(`Files ${pa} and ${pb} are identical`);
      return;
    }
    if (!o.has("a") && /[\0\udc80-\udcff]/.test(a.text + b.text)) {
      c.say(`Binary files ${pa} and ${pb} differ`);
      code = Math.max(code, 1);
      return;
    }
    const la = split(a.text);
    const lb = split(b.text);
    const cutA = a.text !== "" && !a.text.endsWith("\n");
    const cutB = b.text !== "" && !b.text.endsWith("\n");
    // Falta de quebra no fim faz a última linha contar como diferente.
    const eqEnd = (x: string, y: string) => same(x, y);
    const mark = cutA !== cutB && la.length > 0 && lb.length > 0;
    const xa = mark && cutA ? [...la.slice(0, -1), `${la[la.length - 1]}\0`] : la;
    const xb = mark && cutB ? [...lb.slice(0, -1), `${lb[lb.length - 1]}\0`] : lb;
    let hs = hunks(xa, xb, eqEnd);
    if (o.has("B"))
      hs = hs.filter(
        ([i0, i1, j0, j1]) =>
          ![...la.slice(i0, i1), ...lb.slice(j0, j1)].every((l) => l.trim() === ""),
      );
    if (hs.length === 0) {
      if (o.has("s")) c.say(`Files ${pa} and ${pb} are identical`);
      return;
    }
    code = Math.max(code, 1);
    if (o.has("q")) {
      c.say(`Files ${pa} and ${pb} differ`);
      return;
    }
    if (header) c.say(paint(`diff ${flags}${flags ? " " : ""}${pa} ${pb}`, "1"));
    const NOEOL = "\\ No newline at end of file";
    const outA = (i: number, pre: string, code?: string) => {
      const l = pre + la[i];
      c.say(code ? paint(l, code) : l);
      if (i === la.length - 1 && cutA) c.say(NOEOL);
    };
    const outB = (j: number, pre: string, code?: string) => {
      const l = pre + lb[j];
      c.say(code ? paint(l, code) : l);
      if (j === lb.length - 1 && cutB) c.say(NOEOL);
    };
    const labels = o.all("label");
    const stamp = (n: Inode | undefined, p: string) =>
      strftime("%Y-%m-%d %H:%M:%S.%N %z", n?.mtime ?? (p === "" ? 0 : c.now), zoneOf(c));
    if (o.has("y")) {
      // As mesmas contas do diff da GNU, que alinha as colunas com tabulação.
      const width = Number(o.get("W") ?? 130);
      const tab = o.has("t") ? 1 : 8;
      const raw = (width >> 1) + ((tab + 3) >> 1) + (width & (tab + 3) & 1);
      const off = raw - (raw % tab);
      const half = Math.max(0, Math.min(off - 3, width - off));
      const second = half > 0 ? off : width;
      const fill = (from: number, to: number) => {
        let s = "";
        let at = from;
        for (let t = from + tab - (from % tab); tab > 1 && t <= to; t += tab) {
          s += "\t";
          at = t;
        }
        return s + " ".repeat(Math.max(0, to - at));
      };
      const show = (x: string | undefined, s: string, y: string | undefined) => {
        let l = [...(x ?? "")].slice(0, half).join("");
        let col = [...l].length;
        if (s !== " ") {
          const to = (half + second - 1) >> 1;
          l += fill(col, to) + s;
          col = Math.max(col, to) + 1;
        }
        if (y) l += fill(col, second) + [...y].slice(0, half).join("");
        c.say(l);
      };
      let i = 0;
      let j = 0;
      for (const [i0, i1, j0, j1] of [
        ...hs,
        [la.length, la.length, lb.length, lb.length] as const,
      ]) {
        for (; i < i0; i++, j++) if (!o.has("sup")) show(la[i], " ", lb[j]);
        while (i < i1 || j < j1) {
          if (i < i1 && j < j1) show(la[i++], "|", lb[j++]);
          else if (i < i1) show(la[i++], "<", undefined);
          else show(undefined, ">", lb[j++]);
        }
        void j0;
      }
      return;
    }
    if (!unified && !context) {
      for (const [i0, i1, j0, j1] of hs) {
        const kind = i0 === i1 ? "a" : j0 === j1 ? "d" : "c";
        c.say(
          paint(
            `${kind === "a" ? i0 : range(i0, i1)}${kind}${kind === "d" ? j0 : range(j0, j1)}`,
            "36",
          ),
        );
        for (let i = i0; i < i1; i++) outA(i, "< ", "31");
        if (kind === "c") c.say("---");
        for (let j = j0; j < j1; j++) outB(j, "> ", "32");
      }
      return;
    }
    const groups: (typeof hs)[] = [];
    for (const h of hs) {
      const g = groups[groups.length - 1];
      const last = g?.[g.length - 1];
      if (g && last && h[0] - last[1] <= 2 * lines) g.push(h);
      else groups.push([h]);
    }
    c.say(paint(`${unified ? "---" : "***"} ${labels[0] ?? `${pa}\t${stamp(a.node, pa)}`}`, "1"));
    c.say(paint(`${unified ? "+++" : "---"} ${labels[1] ?? `${pb}\t${stamp(b.node, pb)}`}`, "1"));
    for (const g of groups) {
      const f = g[0] as (typeof hs)[number];
      const l = g[g.length - 1] as (typeof hs)[number];
      const i0 = Math.max(0, f[0] - lines);
      const j0 = Math.max(0, f[2] - lines);
      const i1 = Math.min(la.length, l[1] + lines);
      const j1 = Math.min(lb.length, l[3] + lines);
      if (unified) {
        c.say(paint(`@@ -${urange(i0, i1)} +${urange(j0, j1)} @@`, "36"));
        let i = i0;
        for (const h of g) {
          for (; i < h[0]; i++) outA(i, " ");
          for (; i < h[1]; i++) outA(i, "-", "31");
          for (let j = h[2]; j < h[3]; j++) outB(j, "+", "32");
        }
        for (; i < i1; i++) outA(i, " ");
      } else {
        const cr = (x: number, y: number) => (y - x <= 1 ? String(y) : `${x + 1},${y}`);
        c.say("***************");
        c.say(`*** ${cr(i0, i1)} ****`);
        if (g.some((h) => h[1] > h[0])) {
          let i = i0;
          for (const h of g) {
            for (; i < h[0]; i++) outA(i, "  ");
            for (; i < h[1]; i++) outA(i, h[3] > h[2] ? "! " : "- ");
          }
          for (; i < i1; i++) outA(i, "  ");
        }
        c.say(`--- ${cr(j0, j1)} ----`);
        if (g.some((h) => h[3] > h[2])) {
          let j = j0;
          for (const h of g) {
            for (; j < h[2]; j++) outB(j, "  ");
            for (; j < h[3]; j++) outB(j, h[1] > h[0] ? "! " : "+ ");
          }
          for (; j < j1; j++) outB(j, "  ");
        }
      }
    }
  };
  const tree = function* (da: string, db: string): Co<void> {
    const na = c.fs.readdir(da);
    const nb = c.fs.readdir(db);
    for (const n of [...new Set([...na, ...nb])].sort()) {
      if (o.has("x") && o.all("x").includes(n)) continue;
      const [pa, pb] = [join(da, n), join(db, n)];
      const [ia, ib] = [na.includes(n), nb.includes(n)];
      if (!ia || !ib) {
        if (o.has("N") && !c.fs.isDir(ia ? pa : pb))
          yield* compare(ia ? pa : "", ib ? pb : "", true);
        else {
          c.say(`Only in ${ia ? da : db}: ${n}`);
          code = Math.max(code, 1);
        }
        continue;
      }
      const [xa, xb] = [c.fs.isDir(pa), c.fs.isDir(pb)];
      if (xa && xb) {
        if (o.has("r")) yield* tree(pa, pb);
        else c.say(`Common subdirectories: ${pa} and ${pb}`);
      } else if (xa !== xb) {
        c.say(
          `File ${pa} is a ${xa ? "directory" : "regular file"} while file ${pb} is a ${xb ? "directory" : "regular file"}`,
        );
        code = Math.max(code, 1);
      } else yield* compare(pa, pb, true);
    }
  };
  let [pa, pb] = o.rest as [string, string];
  for (const p of [pa, pb])
    if (p !== "-" && !c.fs.exists(p) && !(o.has("N") && c.fs.exists(p === pa ? pb : pa))) {
      c.warn(`${p}: No such file or directory`);
      code = 2;
    }
  if (code === 2) return 2;
  const [xa, xb] = [pa !== "-" && c.fs.isDir(pa), pb !== "-" && c.fs.isDir(pb)];
  if (xa && xb) yield* tree(pa, pb);
  else {
    if (xa) pa = join(pa, basename(pb));
    if (xb) pb = join(pb, basename(pa));
    yield* compare(pa, pb, false);
  }
  return code;
};

export const patch: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "p:Ri:o:bNfsE",
    {
      "strip:": "p",
      reverse: "R",
      "input:": "i",
      "output:": "o",
      "dry-run": "dry",
      backup: "b",
      forward: "N",
      force: "f",
      silent: "s",
      quiet: "s",
    },
    "-cdDeFglnrtTuvVxYzZ --merge",
  );
  const text = o.has("i")
    ? c.fs.read(o.get("i") as string)
    : o.rest[1]
      ? c.fs.read(o.rest[1])
      : yield* c.stdin();
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  const strip = o.has("p") ? Number(o.get("p")) : undefined;
  let code = 0;
  let any = false;
  const name = (raw: string) => {
    const p = (raw.split("\t")[0] as string).replace(/^(---|\+\+\+) /, "").trim();
    if (p === "/dev/null") return p;
    if (strip === undefined) return basename(p);
    return p.split("/").slice(strip).join("/");
  };
  for (let i = 0; i < lines.length; ) {
    if (!(lines[i]?.startsWith("--- ") && lines[i + 1]?.startsWith("+++ "))) {
      i++;
      continue;
    }
    any = true;
    const [oldName, newName] = [name(lines[i] as string), name(lines[i + 1] as string)];
    i += 2;
    const target =
      o.rest[0] ??
      (o.has("R") ? [oldName, newName] : [oldName, newName]).find(
        (p) => p !== "/dev/null" && c.fs.exists(p),
      ) ??
      (newName === "/dev/null" ? oldName : newName);
    const creating = !c.fs.exists(target);
    const old = creating ? "" : c.fs.read(target);
    if (
      creating &&
      (o.has("R") ? newName : oldName) !== "/dev/null" &&
      !/^@@ -0,0/.test(lines[i] ?? "")
    ) {
      c.say(
        `can't find file to patch at input line ${i + 1}\nPerhaps you used the wrong -p or --strip option?\nThe text leading up to this was:\n--------------------------\n|${lines[i - 2]}\n|${lines[i - 1]}\n--------------------------`,
      );
      c.say("File to patch: \nSkip this patch? [y] \nSkipping patch.");
      return 1;
    }
    let content = old === "" ? [] : old.replace(/\n$/, "").split("\n");
    let endNl = old === "" || old.endsWith("\n");
    if (!o.has("s")) c.say(`${o.has("dry") ? "checking" : "patching"} file ${target}`);
    let shift = 0;
    let n = 0;
    let failed = 0;
    let removed = false;
    while (i < lines.length && lines[i]?.startsWith("@@")) {
      const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(lines[i] as string);
      if (!m) c.fail(`malformed patch at line ${i + 1}: ${lines[i]}`, 2);
      n++;
      i++;
      const from: string[] = [];
      const to: string[] = [];
      while (
        i < lines.length &&
        !lines[i]?.startsWith("@@") &&
        !/^(--- |diff )/.test(lines[i] as string)
      ) {
        const l = lines[i++] as string;
        const [s, t] = [l[0] ?? " ", l.slice(1)];
        const sign = o.has("R") ? ({ "-": "+", "+": "-" }[s] ?? s) : s;
        if (sign === " ") {
          from.push(t);
          to.push(t);
        } else if (sign === "-") from.push(t);
        else if (sign === "+") to.push(t);
        else if (s === "\\") endNl = false;
      }
      const at = Number(o.has("R") ? m[3] : m[1]) - (from.length === 0 ? 0 : 1) + shift;
      const fits = (k: number) =>
        k >= 0 && k + from.length <= content.length && from.every((x, d) => content[k + d] === x);
      let where = -1;
      for (let d = 0; d <= content.length && where < 0; d++)
        where = fits(at + d) ? at + d : fits(at - d) ? at - d : -1;
      if (where < 0) {
        failed++;
        c.say(`Hunk #${n} FAILED at ${m[1]}.`);
        continue;
      }
      if (where !== at && !o.has("s"))
        c.say(
          `Hunk #${n} succeeded at ${where + 1} (offset ${where - at} line${Math.abs(where - at) === 1 ? "" : "s"}).`,
        );
      content = [...content.slice(0, where), ...to, ...content.slice(where + from.length)];
      shift += to.length - from.length;
      removed = content.length === 0 && (o.has("R") ? oldName : newName) === "/dev/null";
    }
    if (failed > 0) {
      c.say(
        `${failed} out of ${n} hunk${n === 1 ? "" : "s"} FAILED -- saving rejects to file ${target}.rej`,
      );
      code = 1;
    }
    if (o.has("dry") || (failed === n && failed > 0)) continue;
    if (o.has("b") && !creating) c.fs.write(`${target}.orig`, old);
    if (removed) c.fs.unlink(target);
    else
      c.fs.write(
        o.get("o") ?? target,
        content.length === 0 ? "" : content.join("\n") + (endNl ? "\n" : ""),
      );
  }
  if (!any) {
    c.err("patch: **** Only garbage was found in the patch input.\n");
    return 2;
  }
  return code;
};
export type { Cmd };
