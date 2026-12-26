// O que roda dentro do worker isolado junto com o programa da pessoa (motor JS).
//
// ATENÇÃO: `jsRuntime` vai como texto (`toString()`) para dentro do worker. Nada de fora dela
// pode ser usado, nem import: tudo o que precisa chega por parâmetro.
import type { Inspector } from "./inspect";

export type JsMessage =
  | { t: "out"; text: string }
  /** O programa terminou sem erro; daqui em diante são os testes. */
  | { t: "end" }
  | { t: "test"; i: number; value?: string; error?: string }
  | { t: "done" }
  | { t: "fail"; head: string; stack: string }
  | { t: "stuck"; why: "intervalo" | "promessa" };

export interface JsHost {
  send(m: JsMessage): void;
  /** Volta do laço de eventos de verdade. */
  tick(): Promise<void>;
  /** Pausa de verdade, em ms. */
  sleep(ms: number): Promise<void>;
}
type Thunk = () => unknown;

export function jsRuntime(host: JsHost, inspector: Inspector, stdin: string) {
  const g = globalThis as unknown as Record<string, unknown>;
  let muted = false;
  let sent = 0;
  let indent = "";
  let failed: { error: unknown } | null = null;
  const MAX_OUT = 200_000;

  function print(text: string) {
    if (muted) return;
    const line = `${text.replace(/^/gm, indent)}\n`;
    if (sent > MAX_OUT) return;
    sent += line.length;
    host.send({
      t: "out",
      text: sent > MAX_OUT ? `${line}(saída cortada: texto demais)\n` : line,
    });
  }
  const log = (...args: unknown[]) => print(inspector.format(args));
  const counts = new Map<string, number>();
  g.console = {
    log,
    info: log,
    debug: log,
    warn: log,
    error: log,
    trace: log,
    dir: (v: unknown) => print(inspector.inspect(v)),
    table: (data: unknown, columns?: string[]) =>
      print(inspector.table(data, columns) ?? inspector.format([data])),
    assert: (ok: unknown, ...args: unknown[]) => {
      if (!ok) print(`Assertion failed${args.length ? `: ${inspector.format(args)}` : ""}`);
    },
    count: (label = "default") => {
      const n = (counts.get(label) ?? 0) + 1;
      counts.set(label, n);
      print(`${label}: ${n}`);
    },
    countReset: (label = "default") => counts.delete(label),
    group: (...args: unknown[]) => {
      if (args.length) log(...args);
      indent += "  ";
    },
    groupCollapsed: (...args: unknown[]) => {
      if (args.length) log(...args);
      indent += "  ";
    },
    groupEnd: () => {
      indent = indent.slice(2);
    },
    clear: () => {},
    time: () => {},
    timeLog: () => {},
    timeEnd: (label = "default") => print(`${label}: 0ms`),
  };

  // Relógio acelerado: `setTimeout` de 2 s não faz a pessoa esperar 2 s, e a ordem dos eventos é
  // sempre a mesma. O tempo só anda quando não sobra nada para rodar.
  interface Timer {
    id: number;
    at: number;
    every: number | null;
    run: () => void;
  }
  let now = 0;
  let nextId = 1;
  let timers: Timer[] = [];
  const RealDate = Date;
  const start = RealDate.now();
  const schedule = (every: boolean) =>
    function timer(fn: unknown, ms?: unknown, ...args: unknown[]) {
      const wait = Math.max(every ? 1 : 0, Number(ms) || 0);
      const run = () => {
        if (typeof fn === "function") fn(...args);
      };
      const id = nextId++;
      timers.push({ id, at: now + wait, every: every ? wait : null, run });
      return id;
    };
  const cancel = (id: unknown) => {
    timers = timers.filter((t) => t.id !== id);
  };
  g.setTimeout = schedule(false);
  g.setInterval = schedule(true);
  g.clearTimeout = cancel;
  g.clearInterval = cancel;
  g.setImmediate = (fn: unknown, ...args: unknown[]) =>
    (g.setTimeout as (...a: unknown[]) => number)(fn, 0, ...args);
  g.requestAnimationFrame = (fn: (t: number) => void) =>
    (g.setTimeout as (...a: unknown[]) => number)(() => fn(now), 16);
  g.cancelAnimationFrame = cancel;
  const fakeDate = function (this: unknown, ...args: unknown[]) {
    if (!new.target) return new RealDate(start + now).toString();
    const real = args.length
      ? Reflect.construct(RealDate, args, new.target)
      : Reflect.construct(RealDate, [start + now], new.target);
    return real;
  } as unknown as DateConstructor;
  Object.setPrototypeOf(fakeDate, RealDate);
  Object.defineProperty(fakeDate, "name", { value: "Date" });
  Object.defineProperty(fakeDate, "prototype", { value: RealDate.prototype });
  RealDate.prototype.constructor = fakeDate;
  fakeDate.now = () => start + Math.floor(now);
  g.Date = fakeDate;
  try {
    Object.defineProperty(g, "performance", {
      value: { now: () => now, mark: () => {}, measure: () => {}, timeOrigin: start },
      configurable: true,
    });
  } catch {
    // Navegador que não deixa trocar: o tempo de verdade serve.
  }

  // Entrada padrão: `prompt` devolve uma linha por vez, e null no fim, como no navegador.
  const lines = stdin === "" ? [] : stdin.replace(/\n$/, "").split("\n");
  g.prompt = () => lines.shift() ?? null;
  g.alert = (text?: unknown) => print(String(text ?? ""));
  g.confirm = () => true;
  // O canal com a plataforma não é do programa da pessoa.
  for (const name of ["postMessage", "close", "importScripts", "onmessage"])
    try {
      Object.defineProperty(g, name, { value: undefined, configurable: true, writable: true });
    } catch {
      // Já ausente.
    }

  const onReject = (error: unknown) => {
    failed ??= { error };
  };
  g.__rejeitou = onReject;
  if (typeof g.addEventListener === "function")
    (g.addEventListener as (t: string, f: (e: unknown) => void) => void)(
      "unhandledrejection",
      (e) => {
        const event = e as { preventDefault(): void; reason: unknown };
        event.preventDefault();
        onReject(event.reason);
      },
    );

  const breathe = async () => {
    await host.tick();
    await host.tick();
  };
  /** Roda o próximo cronômetro. Devolve falso quando não há nenhum. */
  function step(): boolean {
    let next: Timer | undefined;
    for (const t of timers)
      if (!next || t.at < next.at || (t.at === next.at && t.id < next.id)) next = t;
    if (!next) return false;
    now = Math.max(now, next.at);
    const current = next;
    if (current.every === null) cancel(current.id);
    else current.at = now + current.every;
    current.run();
    return true;
  }
  const check = () => {
    if (failed) throw failed.error;
  };
  /** Mais voltas que isto é cronômetro sem fim, não programa. */
  const MAX_STEPS = 5_000;

  async function settle(work: unknown): Promise<unknown> {
    let state: { value: unknown } | { error: unknown } | null = null;
    Promise.resolve(work).then(
      (value) => {
        state = { value };
      },
      (error: unknown) => {
        state = { error };
      },
    );
    let steps = 0;
    let waited = 0;
    for (;;) {
      await breathe();
      const s = state as { value: unknown } | { error: unknown } | null;
      if (s) {
        if ("error" in s) throw s.error;
        return s.value;
      }
      check();
      if (step()) {
        if (++steps > MAX_STEPS) throw stuck("intervalo");
      } else {
        // Pode ser algo de fora do relógio, como `crypto.subtle`: espera um pouco de verdade.
        await host.sleep(5);
        waited += 5;
        if (waited > 1_000) throw stuck("promessa");
      }
    }
  }
  const stuck = (why: "intervalo" | "promessa") => ({ __parado: why });

  async function idle() {
    for (let steps = 0; ; steps++) {
      await breathe();
      check();
      if (steps > MAX_STEPS) throw stuck("intervalo");
      if (!step()) return;
    }
  }

  function headOf(error: unknown): string {
    if (error instanceof Error) {
      const name = String(error.name || "Error");
      return error.message ? `${name}: ${error.message}` : name;
    }
    return `Uncaught ${inspector.inspect(error)}`;
  }
  function report(error: unknown) {
    const why = (error as { __parado?: "intervalo" | "promessa" } | null)?.__parado;
    if (why) host.send({ t: "stuck", why });
    else
      host.send({
        t: "fail",
        head: headOf(error),
        stack: error instanceof Error ? String(error.stack ?? "") : "",
      });
  }

  function asJson(value: unknown): string {
    try {
      const text = JSON.stringify(value);
      return text === undefined ? inspector.inspect(value) : text;
    } catch {
      return inspector.inspect(value);
    }
  }

  return {
    async run(program: Thunk) {
      let tests: Thunk[] | undefined;
      try {
        tests = (await settle(program())) as Thunk[] | undefined;
        if (!Array.isArray(tests)) throw new SyntaxError("Illegal return statement");
        await idle();
      } catch (error) {
        report(error);
        return;
      }
      host.send({ t: "end" });
      muted = true;
      for (const [i, test] of tests.entries()) {
        try {
          host.send({ t: "test", i, value: asJson(await settle(test())) });
        } catch (error) {
          const why = (error as { __parado?: string } | null)?.__parado;
          host.send({
            t: "test",
            i,
            error: why ? "a Promise não terminou" : headOf(error),
          });
          failed = null;
        }
      }
      host.send({ t: "done" });
    },
  };
}
