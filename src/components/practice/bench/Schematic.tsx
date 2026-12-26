"use client";
import type { ReactNode } from "react";
import type { CircuitSpec } from "@/domain/lesson";
import {
  LED_MAX_A,
  type MeasureInfo,
  measure,
  RESISTOR_MAX_W,
  TO92_MAX_W,
} from "@/engines/electronics/circuits";
import { formatSI } from "@/engines/electronics/units";

type XY = readonly [x: number, y: number];

// ---------- Símbolos ----------

const ZIGZAG = "M0 0h6l3-7 6 14 6-14 6 14 6-14 6 14 3-7h6";

/** Resistor de 48 de comprimento. `heat` é a potência sobre o limite de 1/4 W. */
function Resistor({ at, vertical, heat = 0 }: { at: XY; vertical?: boolean; heat?: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})${vertical ? " rotate(90)" : ""}`}>
      <ellipse
        className="bench-heat"
        cx={24}
        rx={32}
        ry={18}
        style={{ opacity: Math.min(0.9, heat * 0.8) }}
      />
      <path className="bench-symbol" d={ZIGZAG} />
    </g>
  );
}
function Capacitor({ at, ghost }: { at: XY; ghost?: boolean }) {
  return (
    <path
      className={ghost ? "bench-symbol bench-ghost" : "bench-symbol"}
      transform={`translate(${at[0]} ${at[1]})`}
      d="M-13-4H13M-13 4H13"
    />
  );
}
const Ground = ({ at }: { at: XY }) => (
  <path
    className="bench-symbol"
    transform={`translate(${at[0]} ${at[1]})`}
    d="M0 0v8M-11 8H11M-7 12.5H7M-3 17H3"
  />
);
function Source({ at, label }: { at: XY; label: string }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <circle className="bench-symbol" r={16} />
      <path className="bench-symbol" d="M-4-7H4M0-11V-3M-4 7H4" />
      <text className="bench-v" x={24} y={5}>
        {label}
      </text>
    </g>
  );
}
const Node = ({ at }: { at: XY }) => (
  <circle className="bench-node" cx={at[0]} cy={at[1]} r={3.5} />
);
const Terminal = ({ at }: { at: XY }) => (
  <circle className="bench-terminal" cx={at[0]} cy={at[1]} r={4.5} />
);

function Label({
  at,
  name,
  value,
  anchor = "start",
  tone,
}: {
  at: XY;
  name?: string;
  value: string;
  anchor?: "start" | "middle" | "end";
  tone?: "live" | "bad";
}) {
  return (
    <text x={at[0]} y={at[1]} textAnchor={anchor}>
      {name ? <tspan className="bench-n">{name} </tspan> : null}
      <tspan className={`bench-v${tone ? ` bench-${tone}` : ""}`}>{value}</tspan>
    </text>
  );
}

/** Fio com corrente: os pontos andam mais depressa quando passa mais corrente. */
function Wire({ d, amps = 0 }: { d: string; amps?: number }) {
  // De 10 µA a 100 mA em quatro degraus por década, para não reiniciar a animação a cada passo.
  const level = amps < 1e-6 ? 0 : Math.min(1, Math.max(0.05, (Math.log10(amps) + 5) / 4));
  const seconds = level ? Math.round((2.6 - 2.2 * level) * 8) / 8 : 0;
  return (
    <>
      <path className="bench-wire" d={d} />
      {seconds ? (
        <path className="bench-flow" d={d} style={{ animationDuration: `${seconds}s` }} />
      ) : null}
    </>
  );
}

/** Ponta de prova: onde encosta e para que lado sai o cabo. */
interface Tip {
  at: XY;
  to: XY;
}
/** Onde pôr as pontas: vermelha e preta para tensão, amperímetro em série, ou o componente. */
interface Probe {
  red?: Tip;
  black?: Tip;
  amp?: XY;
  halo?: XY;
}
const RIGHT_DOWN: XY = [22, 14];
const RIGHT_UP: XY = [22, -14];
const LEFT_UP: XY = [-26, -14];
const LEFT_DOWN: XY = [-26, 12];
/** Tensão entre um nó e o GND, com os cabos indo para o mesmo lado. */
const across = (x: number, top: number, bottom: number): Probe => ({
  red: { at: [x, top], to: RIGHT_DOWN },
  black: { at: [x, bottom], to: RIGHT_UP },
});

function Lead({ tip, color }: { tip: Tip; color: "red" | "black" }) {
  const [dx, dy] = tip.to;
  return (
    <g
      className={`bench-tip bench-tip-${color}`}
      transform={`translate(${tip.at[0]} ${tip.at[1]})`}
    >
      <path d={`M0 0Q${dx * 0.55} ${dy} ${dx} ${dy}`} />
      <circle r={5} />
    </g>
  );
}
function Probes({ probe }: { probe: Probe | undefined }) {
  if (!probe) return null;
  return (
    <g className="bench-probes">
      {probe.halo ? (
        <circle className="bench-halo" cx={probe.halo[0]} cy={probe.halo[1]} r={31} />
      ) : null}
      {probe.amp ? (
        <g transform={`translate(${probe.amp[0]} ${probe.amp[1]})`}>
          <circle className="bench-amp" r={12} />
          <text y={5} textAnchor="middle">
            A
          </text>
        </g>
      ) : null}
      {probe.black ? <Lead tip={probe.black} color="black" /> : null}
      {probe.red ? <Lead tip={probe.red} color="red" /> : null}
    </g>
  );
}

// ---------- Esquemas ----------

interface View {
  height: number;
  label: string;
  probes: Record<string, Probe>;
  body: ReactNode;
}
type Values = Readonly<Record<string, number>>;
const ohms = (v: number) => formatSI(v, "Ω", 3, true);
const volts = (v: number) => formatSI(v, "V", 3, true);

/** Cor aproximada do LED pelo VF: vermelho perto de 1,8 V, azul e branco perto de 3 V. */
const ledColor = (vf: number) =>
  vf < 2.05 ? "#ff4d3d" : vf < 2.35 ? "#ffc53d" : vf < 2.8 ? "#5ee06a" : "#6db4ff";

function view(c: CircuitSpec, v: Values): View {
  const m = measure(c, v);
  const got = (id: string) => m[id] ?? 0;
  const part = (id: string) => v[id] ?? 0;
  switch (c.model) {
    case "divisor": {
      const i = got("current");
      const loaded = c.loadOhms !== undefined;
      return {
        height: 206,
        label: `Divisor de tensão: fonte de ${volts(c.vin)}, R1 de ${ohms(part("r1"))}, R2 de ${ohms(part("r2"))}${loaded ? `, carga de ${ohms(c.loadOhms ?? 0)}` : ""}. VOUT em ${formatSI(got("vout"), "V")}.`,
        probes: {
          vout: across(172, 104, 184),
          vopen: across(172, 104, 184),
          current: { amp: [92, 24] },
          pr1: { halo: [150, 58] },
          pr2: { halo: [150, 150] },
          rth: across(172, 104, 184),
        },
        body: (
          <>
            <Wire d="M40 88V24H150V34M150 82V126M150 174V184H40V120" amps={i} />
            <Wire
              d={loaded ? "M150 104H250V126M250 174V184H150" : "M150 104H258M258 184H150"}
              amps={loaded ? got("vout") / (c.loadOhms ?? 1) : 0}
            />
            <Source at={[40, 104]} label={volts(c.vin)} />
            <Resistor at={[150, 34]} vertical heat={got("pr1") / RESISTOR_MAX_W} />
            <Resistor at={[150, 126]} vertical heat={got("pr2") / RESISTOR_MAX_W} />
            {loaded ? <Resistor at={[250, 126]} vertical /> : null}
            {loaded ? null : (
              <>
                <Terminal at={[262, 104]} />
                <Terminal at={[262, 184]} />
              </>
            )}
            <Node at={[150, 104]} />
            <Ground at={[150, 184]} />
            <Label at={[134, 54]} anchor="end" name="R1" value="" />
            <Label at={[134, 71]} anchor="end" value={ohms(part("r1"))} />
            <Label at={[134, 146]} anchor="end" name="R2" value="" />
            <Label at={[134, 163]} anchor="end" value={ohms(part("r2"))} />
            {loaded ? (
              <>
                <Label at={[236, 146]} anchor="end" name="carga" value="" />
                <Label at={[236, 163]} anchor="end" value={ohms(c.loadOhms ?? 0)} />
              </>
            ) : null}
            <Label at={[176, 58]} name="VOUT" value="" />
            <text className="bench-big" x={176} y={82}>
              {formatSI(got("vout"), "V")}
            </text>
          </>
        ),
      };
    }
    case "led": {
      const i = got("current");
      const burned = i > LED_MAX_A;
      const color = ledColor(c.vf);
      // O olho responde perto da raiz da luz: 1 mA já se vê, 20 mA não parece 20 vezes mais.
      const light = burned ? 0 : Math.min(1, Math.sqrt(i / 0.02));
      return {
        height: 206,
        label: `LED com VF de ${volts(c.vf)} em ${volts(c.vin)}, com resistor de ${ohms(part("r"))}. Corrente de ${formatSI(i, "A")}. ${burned ? "O LED queimou." : light < 0.15 ? "O LED quase não acende." : "O LED acende."}`,
        probes: {
          current: { amp: [66, 34] },
          vr: { red: { at: [90, 34], to: LEFT_DOWN }, black: { at: [154, 34], to: RIGHT_DOWN } },
          pr: { halo: [122, 34] },
        },
        body: (
          <>
            <defs>
              <radialGradient id="bench-led">
                <stop offset="0" stopColor={color} stopOpacity={1} />
                <stop offset="0.35" stopColor={color} stopOpacity={0.55} />
                <stop offset="1" stopColor={color} stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle
              cx={214}
              cy={104}
              r={84}
              fill="url(#bench-led)"
              style={{ opacity: light }}
              className="bench-glow"
            />
            <Wire d="M40 88V34H98M146 34H214V95M214 113V184H40V120" amps={burned ? 0 : i} />
            <Source at={[40, 104]} label={volts(c.vin)} />
            <Resistor at={[98, 34]} heat={burned ? 0 : got("pr") / RESISTOR_MAX_W} />
            <g transform="translate(214 104)">
              <path
                className="bench-symbol"
                d="M-11-9H11L0 9ZM-11 9H11"
                style={{
                  fill: burned ? "#1a1512" : color,
                  fillOpacity: burned ? 1 : 0.15 + light * 0.85,
                }}
              />
              {burned ? (
                <path className="bench-crack" d="m-9-12 7 9-5 4 9 10" />
              ) : (
                <path
                  className="bench-symbol bench-rays"
                  d="m15-6 9-6m-6 0 6 0 0 6M15 5l9-6m-6 0 6 0 0 6"
                />
              )}
            </g>
            <Ground at={[127, 184]} />
            <Label at={[122, 16]} anchor="middle" name="R" value={ohms(part("r"))} />
            {burned ? null : (
              <Label at={[122, 66]} anchor="middle" value={formatSI(got("pr"), "W")} />
            )}
            <Label at={[194, 100]} anchor="end" name="VF" value={volts(c.vf)} />
            {burned ? null : (
              <Label at={[194, 119]} anchor="end" value={formatSI(i, "A")} tone="live" />
            )}
            {burned ? (
              <Label
                at={[127, 156]}
                anchor="middle"
                value={`Queimou com ${formatSI(i, "A")}`}
                tone="bad"
              />
            ) : null}
          </>
        ),
      };
    }
    case "rc-passa-baixa": {
      const h = got("vprobe") / c.vin;
      return {
        height: 190,
        label: `Filtro RC: R de ${ohms(part("r"))} em série, C de ${formatSI(part("c"), "F", 3, true)} para o GND. Corte em ${formatSI(got("fc"), "Hz")}.`,
        probes: {
          gain: across(236, 74, 158),
          vprobe: across(236, 74, 158),
          fc: across(236, 74, 158),
          settle: across(236, 74, 158),
          tau: across(236, 74, 158),
          rout: { halo: [114, 74] },
        },
        body: (
          <>
            <Wire d="M30 74H90M138 74H270M192 74V112M192 120V158M30 158H270" />
            <Terminal at={[26, 74]} />
            <Terminal at={[26, 158]} />
            <Terminal at={[274, 74]} />
            <Terminal at={[274, 158]} />
            <Resistor at={[90, 74]} />
            <Capacitor at={[192, 116]} />
            <Node at={[192, 74]} />
            <Ground at={[114, 158]} />
            <Label at={[114, 58]} anchor="middle" name="R" value={ohms(part("r"))} />
            <Label
              at={[176, 121]}
              anchor="end"
              name="C"
              value={formatSI(part("c"), "F", 3, true)}
            />
            <Ripple x={14} amount={1} label="entrada" />
            <Ripple x={216} amount={h} label="saída" />
          </>
        ),
      };
    }
    case "pull-up": {
      return {
        height: 206,
        label: `Linha com pull-up de ${ohms(part("r"))} para ${volts(c.vdd)} e ${c.busPf} picofarads de capacitância. Sobe em ${formatSI(got("riseTime"), "s")}.`,
        probes: {
          riseTime: across(178, 104, 184),
          sink: { amp: [84, 104] },
        },
        body: (
          <>
            <Wire d="M150 28V38M150 86V104H40M150 104H270M224 104V140M224 148V184H54M54 184V162" />
            <Wire d="M150 104H54V130M54 162V184" amps={got("sink")} />
            <path className="bench-symbol" d="M132 28H168" />
            <Resistor at={[150, 38]} vertical />
            <g transform="translate(54 146)">
              {/* MOSFET canal N de dreno aberto: só sabe puxar a linha para o GND. */}
              <path
                className="bench-symbol"
                d="M-26 0H-14M-14-10V10M-9-12V-5M-9-3V3M-9 5V12M-9-8H0V-16M-9 8H0V16M-9 0H0V8"
              />
            </g>
            <rect className="bench-device" x={14} y={122} width={64} height={48} rx={6} />
            <Capacitor at={[224, 144]} ghost />
            <Node at={[150, 104]} />
            <Ground at={[150, 184]} />
            <Label at={[176, 33]} name="VDD" value={volts(c.vdd)} />
            <Label at={[168, 67]} name="RP" value={ohms(part("r"))} />
            <Label at={[88, 144]} name="dispositivo" value="" />
            <Label at={[88, 161]} value={formatSI(got("sink"), "A")} tone="live" />
            <Label at={[244, 142]} value={`${c.busPf}`} />
            <Label at={[244, 158]} name="pF" value="" />
            <Label at={[282, 96]} anchor="end" name={c.line ?? "SDA ou SCL"} value="" />
          </>
        ),
      };
    }
    case "transistor-chave": {
      const hot = got("pq") / TO92_MAX_W;
      return {
        height: 212,
        label: `Transistor NPN como chave: pino de ${volts(c.vdrive)}, resistor de base de ${ohms(part("rb"))}, carga de ${ohms(c.loadOhms)} em ${volts(c.vcc)}. Carga com ${formatSI(got("ic"), "A")}, VCE de ${formatSI(got("vce"), "V")}.`,
        probes: {
          ic: { amp: [192, 98] },
          ib: { amp: [150, 134] },
          vce: { red: { at: [192, 106], to: LEFT_UP }, black: { at: [192, 168], to: LEFT_DOWN } },
          saturation: { halo: [184, 134] },
          pq: { halo: [184, 134] },
        },
        body: (
          <>
            <Wire d="M192 24V34M192 82V112M192 156V186" amps={got("ic")} />
            <Wire d="M48 134H82M130 134H166" amps={got("ib")} />
            <path className="bench-symbol" d="M174 24H210" />
            <rect className="bench-symbol" x={180} y={34} width={24} height={48} rx={2} />
            <rect
              className="bench-loadfill"
              x={180}
              y={34}
              width={24}
              height={48}
              rx={2}
              style={{ opacity: Math.min(1, got("ic") / (c.vcc / c.loadOhms)) * 0.6 }}
            />
            <circle
              className="bench-heat"
              cx={184}
              cy={134}
              r={36}
              style={{ opacity: Math.min(0.95, Math.sqrt(hot) * 0.95) }}
            />
            <g transform="translate(184 134)">
              <circle className="bench-symbol" r={19} />
              <path className="bench-symbol" d="M-18 0H-6M-6-11V11M-6-5 8-13V-22M-6 5 8 13V22" />
              <path className="bench-arrow" d="M8 13 -0.500 13.500 4 6Z" />
            </g>
            <Resistor at={[82, 134]} />
            <rect className="bench-pin" x={18} y={122} width={30} height={24} rx={3} />
            <Ground at={[192, 184]} />
            <Label at={[16, 113]} name="pino" value="" />
            <Label at={[12, 164]} value={volts(c.vdrive)} />
            <Label at={[110, 160]} anchor="middle" name="RB" value={ohms(part("rb"))} />
            <Label at={[218, 28]} name="VCC" value={volts(c.vcc)} />
            <Label at={[212, 55]} name="carga" value="" />
            <Label at={[212, 72]} value={ohms(c.loadOhms)} />
            <Label at={[212, 100]} value={formatSI(got("ic"), "A")} tone="live" />
            <Label at={[222, 131]} name="VCE" value="" />
            <Label at={[222, 148]} value={formatSI(got("vce"), "V")} />
            <Label at={[106, 114]} anchor="middle" value={formatSI(got("ib"), "A")} tone="live" />
          </>
        ),
      };
    }
  }
}

/** Sinal lento com ruído em cima; `amount` é quanto do ruído sobra. */
function Ripple({ x, amount, label }: { x: number; amount: number; label: string }) {
  const points = Array.from({ length: 71 }, (_, i) => {
    const slow = -8 * Math.sin((i / 70) * Math.PI);
    return `${x + i} ${(30 + slow + 7 * amount * Math.sin(i * 0.9)).toFixed(1)}`;
  });
  return (
    <g>
      <path className="bench-trace bench-ch1" d={`M${points.join("L")}`} />
      <Label at={[x, 54]} name={label} value="" />
    </g>
  );
}

export function Schematic({
  circuit,
  values,
  selected,
}: {
  circuit: CircuitSpec;
  values: Values;
  selected: MeasureInfo;
}) {
  const v = view(circuit, values);
  return (
    <svg
      className="bench-schematic"
      viewBox={`0 0 296 ${v.height}`}
      role="img"
      aria-label={v.label}
    >
      {v.body}
      <Probes probe={v.probes[selected.id]} />
    </svg>
  );
}
