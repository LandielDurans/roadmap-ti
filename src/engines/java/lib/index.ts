// Biblioteca padrão que o motor conhece, em código Java, e o que o JDK tem e o motor não simula.
import { KNOWN_PACKAGES, MISSING, MISSING_FIELDS } from "./jdk";
import { LANG } from "./lang";
import { MATH } from "./math";
import { MORE } from "./more";
import { STREAM } from "./stream";
import { TIME } from "./time";
import { UTIL } from "./util";

export const LIB: Record<string, string> = {
  ...LANG,
  ...UTIL,
  ...STREAM,
  ...MATH,
  ...TIME,
  ...MORE,
};
export { KNOWN_PACKAGES, MISSING, MISSING_FIELDS };
