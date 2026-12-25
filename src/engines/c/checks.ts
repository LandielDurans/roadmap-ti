import type { PinCheck } from "@/domain/lesson";
import type { Board } from "./board";
export function checkPin(
  _b: Board,
  _c: PinCheck,
  hint?: string,
): { pass: boolean; expected: string; got: string; hint?: string } {
  return { pass: false, expected: "", got: "", hint };
}
