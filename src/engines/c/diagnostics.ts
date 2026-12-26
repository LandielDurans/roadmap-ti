// Problemas que o motor conta à pessoa. Cada um vira um `RunStatus` diferente (ver index.ts).

/** De onde veio o texto: código da pessoa, código escondido do exercício, teste ou cabeçalho. */
export type Origin = "pessoa" | "setup" | "teste" | "motor";

export interface Loc {
  line: number;
  col: number;
  from: Origin;
}

/** Não compila. `original` é a mensagem do gcc, para a pessoa aprender a ler. */
export class CompileError extends Error {
  constructor(
    message: string,
    readonly original: string,
    readonly loc?: Loc,
  ) {
    super(message);
  }
}

/** C que pode estar certo, mas que este motor não simula. Nunca é erro da pessoa. */
export class Unsupported extends Error {
  constructor(
    message: string,
    public loc?: Loc,
  ) {
    super(message);
  }
}

/** Comportamento indefinido, `abort`, `assert`… Para o programa na linha em que aconteceu. */
export class Fault extends Error {
  constructor(
    message: string,
    readonly original: string,
    public loc?: Loc,
  ) {
    super(message);
  }
}

/** Passou do limite de passos ou de saída. */
export class Timeout extends Error {
  constructor(
    message: string,
    public loc?: Loc,
  ) {
    super(message);
  }
}

/** `exit(n)`. */
export class Exit extends Error {
  constructor(readonly code: number) {
    super(`exit ${code}`);
  }
}

/** Acabou o tempo da simulação da placa. É o fim normal de um firmware. */
export class SimEnd extends Error {}

/** Reset da placa, pelo cão de guarda ou pedido pelo programa. */
export class BoardReset extends Error {
  /** `motive`: bit de `RCC->CSR` que conta o motivo. */
  constructor(readonly motive: number) {
    super("reset");
  }
}

export interface Warning {
  message: string;
  line?: number;
  original?: string;
}
