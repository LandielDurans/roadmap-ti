// Datas da máquina: `strftime`, fusos e as expressões que o `date -d` entende.
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const MON = MONTHS.map((m) => m.slice(0, 3));
export const DAY = DAYS.map((d) => d.slice(0, 3));
const two = (n: number) => String(n).padStart(2, "0");

const formats = new Map<string, Intl.DateTimeFormat | null>();
/** Diferença do fuso para UTC, em minutos, naquele instante. */
export function tzOffset(tz: string, at: number): number {
  if (tz === "" || /^(?:Etc\/)?(?:UTC|UCT|GMT|Zulu)0?$|^:?$/.test(tz)) return 0;
  const posix =
    /^[A-Za-z]{3,}([-+]?\d{1,2})(?::(\d\d))?$/.exec(tz) ??
    /^<[^>]+>([-+]?\d{1,2})(?::(\d\d))?$/.exec(tz);
  if (posix)
    return -(Number(posix[1]) * 60 + Math.sign(Number(posix[1]) || 1) * Number(posix[2] ?? 0));
  let f = formats.get(tz);
  if (f === undefined) {
    try {
      f = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
      });
    } catch {
      f = null;
    }
    formats.set(tz, f);
  }
  if (!f) return 0;
  const p: Record<string, number> = {};
  for (const x of f.formatToParts(at)) p[x.type] = Number(x.value);
  const local = Date.UTC(p.year ?? 0, (p.month ?? 1) - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((local - Math.floor(at / 1000) * 1000) / 60_000);
}
/** Fusos com arquivo em /usr/share/zoneinfo e no `timedatectl list-timezones`. */
export const ZONES =
  "Africa/Johannesburg Africa/Lagos America/Araguaina America/Argentina/Buenos_Aires America/Bahia America/Belem America/Bogota America/Campo_Grande America/Chicago America/Cuiaba America/Fortaleza America/Los_Angeles America/Maceio America/Manaus America/Mexico_City America/New_York America/Noronha America/Porto_Velho America/Recife America/Rio_Branco America/Santarem America/Santiago America/Sao_Paulo America/Toronto Asia/Kolkata Asia/Shanghai Asia/Tokyo Australia/Sydney Etc/UTC Europe/Berlin Europe/Lisbon Europe/London Europe/Madrid Europe/Paris UTC".split(
    " ",
  );
export function validZone(tz: string): boolean {
  if (/^(?:Etc\/)?UTC$/.test(tz)) return true;
  if (!/^[A-Z][A-Za-z]+(\/[A-Za-z_+-]+)+\d*$/.test(tz)) return false;
  tzOffset(tz, 0);
  return formats.get(tz) !== null;
}
function zoneName(tz: string, off: number): string {
  if (off === 0) return "UTC";
  const m = /^([A-Za-z]{3,})[-+]?\d/.exec(tz);
  if (m) return m[1] as string;
  const h = Math.abs(off) / 60;
  return `${off < 0 ? "-" : "+"}${two(Math.floor(h))}${h % 1 ? two((h % 1) * 60) : ""}`;
}
const numeric = (off: number, sep = "") =>
  `${off < 0 ? "-" : "+"}${two(Math.floor(Math.abs(off) / 60))}${sep}${two(Math.abs(off) % 60)}`;

/** Número da semana ISO e o ano a que ela pertence. */
function isoWeek(d: Date): [number, number] {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = t.getUTCFullYear();
  return [Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86400_000 + 1) / 7), y];
}

export function strftime(fmt: string, ms: number, tz = "UTC"): string {
  const off = tzOffset(tz, ms);
  const d = new Date(ms + off * 60_000);
  const [Y, m, day, H, M, S, w] = [
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate(),
    d.getUTCHours(),
    d.getUTCMinutes(),
    d.getUTCSeconds(),
    d.getUTCDay(),
  ];
  const yday = Math.floor((Date.UTC(Y, m, day) - Date.UTC(Y, 0, 1)) / 86400_000) + 1;
  const h12 = H % 12 || 12;
  return fmt.replace(
    /%([-_0^#]*)(\d*)(:{0,2})([a-zA-Z%+])/g,
    (all, flags: string, wid: string, colon: string, c: string) => {
      const num = (n: number, size: number, fill = "0") => {
        if (flags.includes("-")) return String(n);
        const f = flags.includes("_") ? " " : flags.includes("0") ? "0" : fill;
        return String(n).padStart(wid ? Number(wid) : size, f);
      };
      const text = (s: string) => {
        const t = flags.includes("^")
          ? s.toUpperCase()
          : flags.includes("#")
            ? s === s.toUpperCase()
              ? s.toLowerCase()
              : s.toUpperCase()
            : s;
        return wid ? t.padStart(Number(wid), flags.includes("0") ? "0" : " ") : t;
      };
      const sub = (f: string) => text(strftime(f, ms, tz));
      switch (c) {
        case "a":
          return text(DAY[w] as string);
        case "A":
          return text(DAYS[w] as string);
        case "b":
        case "h":
          return text(MON[m] as string);
        case "B":
          return text(MONTHS[m] as string);
        case "c":
          return sub("%a %b %e %H:%M:%S %Y");
        case "C":
          return num(Math.floor(Y / 100), 2);
        case "d":
          return num(day, 2);
        case "D":
        case "x":
          return sub("%m/%d/%y");
        case "e":
          return num(day, 2, " ");
        case "F":
          return sub("%Y-%m-%d");
        case "g":
          return num(isoWeek(d)[1] % 100, 2);
        case "G":
          return num(isoWeek(d)[1], 4);
        case "H":
          return num(H, 2);
        case "I":
          return num(h12, 2);
        case "j":
          return num(yday, 3);
        case "k":
          return num(H, 2, " ");
        case "l":
          return num(h12, 2, " ");
        case "m":
          return num(m + 1, 2);
        case "M":
          return num(M, 2);
        case "n":
          return "\n";
        case "N": {
          const ns = `${String(((ms % 1000) + 1000) % 1000).padStart(3, "0")}000000`;
          return ns.slice(0, wid ? Number(wid) : 9);
        }
        case "p":
          return flags.includes("#") ? (H < 12 ? "am" : "pm") : text(H < 12 ? "AM" : "PM");
        case "P":
          return H < 12 ? "am" : "pm";
        case "q":
          return String(Math.floor(m / 3) + 1);
        case "r":
          return sub("%I:%M:%S %p");
        case "R":
          return sub("%H:%M");
        case "s":
          return String(Math.floor(ms / 1000));
        case "S":
          return num(S, 2);
        case "t":
          return "\t";
        case "T":
        case "X":
          return sub("%H:%M:%S");
        case "u":
          return String(w || 7);
        case "U":
          return num(Math.floor((yday + 6 - w) / 7), 2);
        case "V":
          return num(isoWeek(d)[0], 2);
        case "w":
          return String(w);
        case "W":
          return num(Math.floor((yday + 6 - ((w + 6) % 7)) / 7), 2);
        case "y":
          return num(Y % 100, 2);
        case "Y":
          return num(Y, 1);
        case "z":
          return numeric(off, colon ? ":" : "");
        case "Z":
          return text(zoneName(tz, off));
        case "%":
          return "%";
        default:
          return all;
      }
    },
  );
}

const UNITS: Record<string, number> = {
  sec: 1,
  second: 1,
  min: 60,
  minute: 60,
  hour: 3600,
  day: 86400,
  week: 604800,
  fortnight: 1209600,
};

/** Entende o que o GNU `date -d` entende no dia a dia. undefined se não reconhece. */
export function parseDate(text: string, now: number, tz = "UTC"): number | undefined {
  let s = ` ${text.trim().toLowerCase()} `;
  const at = /^ @(-?\d+(?:\.\d+)?) $/.exec(s);
  if (at) return Number(at[1]) * 1000;
  const off = tzOffset(tz, now);
  const d = new Date(now + off * 60_000);
  let zone: number | undefined;
  let hasTime = false;
  let hasDate = false;
  let used = text.trim() === "";
  const take = (re: RegExp, f: (m: RegExpExecArray) => void) => {
    const m = re.exec(s);
    if (!m) return false;
    s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`;
    used = true;
    f(m);
    return true;
  };
  const setTime = (h: number, mi: number, se: number, ms = 0) => {
    hasTime = true;
    d.setUTCHours(h, mi, se, ms);
  };
  let bad = false;
  const setDate = (y: number, mo: number, da: number) => {
    hasDate = true;
    if (mo < 1 || mo > 12 || da < 1 || da > new Date(Date.UTC(y, mo, 0)).getUTCDate()) bad = true;
    d.setUTCFullYear(y, mo - 1, da);
  };
  const month = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
  const mon = (x: string | undefined) =>
    MON.findIndex((n) => n.toLowerCase() === x?.slice(0, 3)) + 1;
  take(/ (\d{4})-(\d{1,2})-(\d{1,2})(?=[ t])/, (m) =>
    setDate(Number(m[1]), Number(m[2]), Number(m[3])),
  ) ||
    take(/ (\d{4})(\d\d)(\d\d) /, (m) => setDate(Number(m[1]), Number(m[2]), Number(m[3]))) ||
    take(/ (\d{1,2})\/(\d{1,2})\/(\d{4}) /, (m) =>
      setDate(Number(m[3]), Number(m[1]), Number(m[2])),
    ) ||
    take(new RegExp(` (\\d{1,2})[ -]${month}(?:[ -](\\d{4}))? `), (m) =>
      setDate(Number(m[3] ?? d.getUTCFullYear()), mon(m[2]), Number(m[1])),
    ) ||
    take(new RegExp(` ${month} (\\d{1,2})(?:,? +(\\d{4}))?(?= )`), (m) =>
      setDate(Number(m[3] ?? d.getUTCFullYear()), mon(m[1]), Number(m[2])),
    );
  take(/[ t](\d{1,2}):(\d\d)(?::(\d\d)(?:[.,](\d+))?)? ?(am|pm)?/, (m) => {
    let h = Number(m[1]);
    if (m[5] === "pm" && h < 12) h += 12;
    if (m[5] === "am" && h === 12) h = 0;
    if (h > 23 || Number(m[2]) > 59) bad = true;
    setTime(h, Number(m[2]), Number(m[3] ?? 0), Number(`0.${m[4] ?? 0}`) * 1000);
  });
  if (
    hasTime &&
    take(/ ?([-+])(\d\d):?(\d\d)? /, (m) => {
      zone = (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
    })
  )
    s = ` ${s}`;
  take(/ ?\b(utc|gmt|z)\b/, () => {
    zone = 0;
  });
  take(/ (\d{4}) (?=$)/, (m) => {
    if (hasDate) d.setUTCFullYear(Number(m[1]));
    else bad = true;
  });
  let shift = 0;
  let months = 0;
  while (
    take(
      / ([-+]?\s?\d+|a|an|next|last|this) *(sec|second|min|minute|hour|day|week|fortnight|month|year)s?( ago)?(?= )/,
      (m) => {
        const word = (m[1] ?? "").replace(/\s/g, "");
        let n =
          word === "next" || word === "a" || word === "an"
            ? 1
            : word === "last"
              ? -1
              : word === "this"
                ? 0
                : Number(word);
        if (m[3]) n = -n;
        const u = m[2] as string;
        if (u === "month") months += n;
        else if (u === "year") months += 12 * n;
        else shift += n * (UNITS[u] ?? 0);
      },
    )
  );
  take(/ (yesterday)(?= )/, () => {
    shift -= 86400;
  });
  take(/ (tomorrow)(?= )/, () => {
    shift += 86400;
  });
  take(/ (today|now)(?= )/, () => {});
  take(/ (noon)(?= )/, () => setTime(12, 0, 0));
  take(/ (midnight)(?= )/, () => setTime(0, 0, 0));
  take(/ (next|last|this)? ?(sun|mon|tue|wed|thu|fri|sat)[a-z]*,?(?= )/, (m) => {
    if (hasDate) return;
    const want = DAY.findIndex((x) => x.toLowerCase() === m[2]);
    let diff = (want - d.getUTCDay() + 7) % 7;
    if (m[1] === "next" && diff === 0) diff = 7;
    if (m[1] === "last") diff = diff === 0 ? -7 : diff - 7;
    shift += diff * 86400;
    if (!hasTime) setTime(0, 0, 0);
  });
  if (s.trim() !== "" || !used || bad) return undefined;
  if (hasDate && !hasTime) d.setUTCHours(0, 0, 0, 0);
  if (months !== 0) d.setUTCMonth(d.getUTCMonth() + months);
  // Dias somam no calendário local, para atravessar mudança de fuso sem mudar a hora.
  const local = d.getTime() + shift * 1000;
  if (text.trim() === "") return local - ((local + off * 60_000) % 86400_000);
  const guess = zone ?? tzOffset(tz, local - off * 60_000);
  return local - guess * 60_000;
}
