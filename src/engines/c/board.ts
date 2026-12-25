import type { PinTrace } from "@/application/practice/runner";
import type { BoardSpec } from "@/domain/lesson";
import type { Bus, Machine } from "./machine";
export const CLOCK = 16_000_000;
export class Board implements Bus {
  end = 0;
  constructor(
    readonly m: Machine,
    spec: BoardSpec,
  ) {
    this.end = (spec.durationMs * CLOCK) / 1000;
  }
  read() {
    return 0;
  }
  write() {}
  service() {}
  next() {
    return Number.POSITIVE_INFINITY;
  }
  freeze() {
    this.end = Number.POSITIVE_INFINITY;
  }
  reset() {}
  traces(): PinTrace[] {
    return [];
  }
}
