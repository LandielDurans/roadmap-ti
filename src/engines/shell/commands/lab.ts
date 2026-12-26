// `lab`: só existe na conferência dos objetivos. Conta o que a pessoa fez que não fica no disco.
import type { Cmd } from "../cmd";
import { toJs } from "../regex";

export function lab(c: Cmd): number {
  const s = c.k.lab;
  const [what, arg = ""] = c.args;
  if (!s) c.fail("só funciona dentro de um objetivo", 127);
  const show = (v: string | undefined): number => {
    if (v === undefined) return 1;
    c.say(v);
    return 0;
  };
  switch (what) {
    case "var":
      return show(s.vars(arg));
    case "exported":
      return s.exported(arg) ? 0 : 1;
    case "alias":
      return show(s.alias(arg));
    case "func":
      return s.func(arg) ? 0 : 1;
    case "cwd":
      return show(s.cwd);
    case "user":
      return show(s.user);
    case "jobs":
      return show(String(s.jobs));
    case "out":
      c.out(s.out);
      return 0;
    case "ran": {
      const re = toJs(arg, { ere: true });
      const x = new RegExp(re.source, re.flags);
      return s.typed.some((l) => x.test(l)) ? 0 : 1;
    }
    default:
      c.fail(`use: lab var|exported|alias|func|cwd|user|jobs|out|ran (recebi "${what ?? ""}")`, 2);
  }
}
