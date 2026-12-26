// Modos de arquivo: texto do `ls`, notação simbólica e octal.
import type { Inode } from "../fs";

const LETTER: Record<Inode["kind"], string> = {
  f: "-",
  d: "d",
  l: "l",
  c: "c",
  b: "b",
  p: "p",
  s: "s",
};
export const permString = (mode: number): string => {
  const t = (n: number, special: boolean, ch: string) =>
    `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${special ? (n & 1 ? ch : ch.toUpperCase()) : n & 1 ? "x" : "-"}`;
  return (
    t(mode >> 6, (mode & 0o4000) !== 0, "s") +
    t(mode >> 3, (mode & 0o2000) !== 0, "s") +
    t(mode, (mode & 0o1000) !== 0, "t")
  );
};
export const modeString = (n: Inode): string => LETTER[n.kind] + permString(n.mode);
export const octal = (mode: number): string => mode.toString(8).padStart(4, "0");

/** Aplica "755", "u+x", "go-rwx,a+r"… undefined se a notação for inválida. */
export function applyMode(
  spec: string,
  old: number,
  isDir: boolean,
  umask: number,
): number | undefined {
  const oct = /^([-+=]?)([0-7]+)$/.exec(spec);
  if (oct) {
    const [, op, digits = ""] = oct;
    const n = Number.parseInt(digits, 8);
    if (n > 0o7777) return undefined;
    if (op === "+") return old | n;
    if (op === "-") return old & ~n;
    // Regra do GNU: em pasta, até 4 dígitos põem SUID e SGID, mas não tiram. Com 5 ou `=`, tiram.
    return isDir && op === "" && digits.length < 5 ? n | (old & 0o6000) : n;
  }
  let mode = old;
  for (const clause of spec.split(",")) {
    const m = /^([ugoa]*)((?:[-+=](?:[rwxXst]*|[ugo]))+)$/.exec(clause);
    if (!m) return undefined;
    const who = m[1] ?? "";
    const all = who === "" || who.includes("a");
    let mask = 0;
    if (all || who.includes("u")) mask |= 0o4700;
    if (all || who.includes("g")) mask |= 0o2070;
    if (all || who.includes("o")) mask |= 0o0007;
    if (all || who.includes("o") || who === "") mask |= 0o1000;
    for (const a of (m[2] ?? "").matchAll(/([-+=])([rwxXst]*|[ugo])(?=[-+=]|$)/g)) {
      const perms = a[2] ?? "";
      let bits = 0;
      if (/^[ugo]$/.test(perms)) {
        const v = (mode >> { u: 6, g: 3, o: 0 }[perms as "u"]) & 7;
        bits = (v << 6) | (v << 3) | v;
      } else
        for (const p of perms) {
          if (p === "r") bits |= 0o444;
          if (p === "w") bits |= 0o222;
          if (p === "x" || (p === "X" && (isDir || mode & 0o111))) bits |= 0o111;
          if (p === "s") bits |= 0o6000;
          if (p === "t") bits |= 0o1000;
        }
      bits &= mask;
      // Sem dizer de quem é, a umask protege o que ela esconde.
      if (who === "") bits &= ~umask;
      if (a[1] === "+") mode |= bits;
      else if (a[1] === "-") mode &= ~bits;
      else {
        const clear = mask & (isDir ? 0o1777 : 0o7777);
        mode = (mode & ~(clear & 0o7777)) | bits;
      }
    }
  }
  return mode;
}
