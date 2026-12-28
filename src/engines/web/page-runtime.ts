// O que roda dentro da página da pessoa (iframe isolado) e na moldura que a segura.
//
// ATENÇÃO: `pageRuntime` e `shellRuntime` vão como texto (`toString()`) para dentro dos iframes.
// Nada de fora delas pode ser usado, nem import: tudo o que precisam chega por parâmetro.
import type { Inspector } from "@/engines/js/inspect";

export type PageMessage =
  | { type: "log"; level: "log" | "aviso" | "erro"; text: string }
  /** Erro sem tratamento. `lines` são as linhas da pilha, no documento montado. */
  | { type: "error"; head: string; lines: number[]; loop: boolean }
  | { type: "loaded"; ranJs: boolean }
  | { type: "result"; ok: boolean; error?: string }
  | { type: "width"; px: number }
  /** O código mandou a página para outro endereço, e a política bloqueou. Quem avisa é a moldura. */
  | { type: "left" };

/** Corpo de um teste, com os ajudantes na ordem de `HELPERS`. */
export type PageCheck = (...helpers: unknown[]) => Promise<unknown>;
export const HELPERS = [
  "$",
  "$$",
  "css",
  "box",
  "contrast",
  "click",
  "type",
  "key",
  "width",
  "wait",
  "textOf",
  "linesOf",
  "nameOf",
  "settle",
] as const;

export function pageRuntime(inspector: Inspector, opts: { hasJs: boolean; loopMs: number }) {
  const w = window as unknown as Record<string, unknown>;
  const later = window.setTimeout.bind(window);
  const send = (m: PageMessage) => parent.postMessage(m, "*");
  let lines = 0;
  const say = (level: "log" | "aviso" | "erro", text: string) => {
    if (++lines > 500) return;
    send({ type: "log", level, text: lines === 500 ? "(saída cortada: texto demais)" : text });
  };
  const logger =
    (level: "log" | "aviso" | "erro") =>
    (...args: unknown[]) =>
      say(level, inspector.format(args));
  const log = logger("log");
  Object.assign(console, {
    log,
    info: log,
    debug: log,
    warn: logger("aviso"),
    error: logger("erro"),
    dir: (v: unknown) => say("log", inspector.inspect(v)),
    table: (data: unknown, cols?: string[]) =>
      say("log", inspector.table(data, cols) ?? inspector.format([data])),
    group: log,
    groupEnd: () => {},
  });

  // Laço infinito: cada volta confere há quanto tempo a página não respira.
  let breath = performance.now();
  let laps = 0;
  setInterval(() => {
    breath = performance.now();
  }, 40);
  w.__volta = () => {
    if (++laps & 63) return;
    if (performance.now() - breath > opts.loopMs) throw new RangeError("__laco_sem_fim");
  };

  /** Linhas da pilha ("about:srcdoc:12:5"), da mais interna para a mais externa. */
  const docLines = (error: unknown, fallback?: number): number[] => {
    const stack = error instanceof Error ? String(error.stack ?? "") : "";
    const found = [...stack.matchAll(/srcdoc:(\d+):\d+/g)].map((m) => Number(m[1]));
    return fallback ? [...found, fallback] : found;
  };
  const fail = (error: unknown, fallback?: number, text?: string) => {
    let head = text ?? "";
    if (error instanceof Error || error instanceof DOMException)
      head = error.message ? `${error.name}: ${error.message}` : error.name;
    else if (error !== undefined && error !== null) head = `Uncaught ${inspector.inspect(error)}`;
    send({
      type: "error",
      head,
      lines: docLines(error, fallback),
      loop: head.includes("__laco_sem_fim"),
    });
  };
  const known = new Set<string>();
  const barred = (url: string, shown: string) => {
    if (known.has(url)) return;
    known.add(url);
    say("aviso", `Bloqueado: ${shown}. Aqui dentro nada entra nem sai pela rede.`);
  };
  addEventListener(
    "error",
    (e) => {
      const t = e.target;
      if (t instanceof HTMLElement) {
        const shown = t.getAttribute("src") ?? t.getAttribute("href") ?? t.tagName.toLowerCase();
        const url = (t as { src?: unknown }).src ?? (t as { href?: unknown }).href;
        barred(typeof url === "string" ? url : shown, shown);
        return;
      }
      fail(e.error, e.lineno, e.message);
    },
    true,
  );
  addEventListener("unhandledrejection", (e) => {
    e.preventDefault();
    fail(e.reason);
  });
  document.addEventListener("securitypolicyviolation", (e) => {
    // O erro do próprio elemento, que mostra o endereço como foi escrito, pode vir logo depois.
    later(() => barred(e.blockedURI, e.blockedURI), 60);
  });

  // Num documento de origem opaca estes acessos lançam erro. A versão em memória deixa a pessoa
  // praticar, e some quando a página recarrega.
  const memory = (): Storage => {
    const data = new Map<string, string>();
    return {
      get length() {
        return data.size;
      },
      key: (i) => [...data.keys()][i] ?? null,
      getItem: (k) => data.get(String(k)) ?? null,
      setItem: (k, v) => void data.set(String(k), String(v)),
      removeItem: (k) => void data.delete(String(k)),
      clear: () => data.clear(),
    };
  };
  for (const name of ["localStorage", "sessionStorage"])
    Object.defineProperty(window, name, { value: memory(), configurable: true });
  w.alert = (text?: unknown) => say("log", `alert: ${String(text ?? "")}`);
  w.confirm = (text?: unknown) => {
    say("log", `confirm: ${String(text ?? "")} (respondido: sim)`);
    return true;
  };
  w.prompt = (text?: unknown, value?: unknown) => {
    say("log", `prompt: ${String(text ?? "")} (respondido: ${String(value ?? "nada")})`);
    return value === undefined ? null : String(value);
  };

  // Sair da página deixaria a prévia em branco.
  addEventListener("click", (e) => {
    const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!link || e.defaultPrevented) return;
    const href = link.getAttribute("href") ?? "";
    e.preventDefault();
    if (href.startsWith("#")) {
      const target = href.length > 1 ? document.getElementById(href.slice(1)) : document.body;
      target?.scrollIntoView();
      if (target && target !== document.body) {
        if (!target.matches("a,button,input,select,textarea,[tabindex]"))
          target.setAttribute("tabindex", "-1");
        target.focus();
      }
    } else say("log", `Link para ${href}: a prévia não sai desta página.`);
  });
  addEventListener("submit", (e) => {
    if (e.defaultPrevented) return;
    // `method="dialog"` só fecha a janela: não recarrega nada.
    const method =
      e.submitter?.getAttribute("formmethod") ?? (e.target as Element).getAttribute("method");
    if (method?.toLowerCase() === "dialog") return;
    e.preventDefault();
    say("aviso", "O formulário ia recarregar a página. Trate o evento e chame preventDefault().");
  });

  // ---------- Ajudantes dos testes ----------
  const wait = (ms = 0) => new Promise<void>((ok) => later(ok, ms));
  const $ = (sel: string) => document.querySelector(sel);
  const $$ = (sel: string) => [...document.querySelectorAll(sel)];
  const need = (el: unknown): HTMLElement => {
    const found = typeof el === "string" ? $(el) : el;
    if (found instanceof HTMLElement || found instanceof SVGElement) return found as HTMLElement;
    throw new Error("elemento não encontrado");
  };
  const css = (el: unknown, prop: string, pseudo?: string) => {
    const name = prop.startsWith("--")
      ? prop
      : prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    return getComputedStyle(need(el), pseudo).getPropertyValue(name).trim();
  };
  const box = (el: unknown) => need(el).getBoundingClientRect();

  type Rgba = [number, number, number, number];
  let pen: CanvasRenderingContext2D | null = null;
  function toRgba(color: string): Rgba {
    const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(color);
    if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
    // oklch(), color-mix() e afins: quem converte é o próprio navegador.
    if (!pen) {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      pen = canvas.getContext("2d", { willReadFrequently: true });
    }
    if (!pen) return [0, 0, 0, 1];
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = color;
    pen.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 255] = pen.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  }
  const over = (top: Rgba, under: Rgba): Rgba => {
    const mix = (a: number, b: number) => a * top[3] + b * (1 - top[3]);
    return [mix(top[0], under[0]), mix(top[1], under[1]), mix(top[2], under[2]), 1];
  };
  const luminance = (c: Rgba) => {
    const part = (v: number) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * part(c[0]) + 0.7152 * part(c[1]) + 0.0722 * part(c[2]);
  };
  /**
   * Contraste WCAG do texto com o fundo atrás dele. Em degradê, vale o pior ponto.
   * `opacity` mistura o elemento inteiro, fundo e texto, com o que está atrás dele.
   */
  const contrast = (el: unknown) => {
    const node = need(el);
    const chain: Element[] = [];
    for (let e: Element | null = node; e; e = e.parentElement) chain.unshift(e);
    /** Pares [texto, fundo] como saem na tela, com `behind` atrás do elemento `i`. */
    const paint = (i: number, behind: Rgba): [Rgba, Rgba][] => {
      const style = getComputedStyle(chain[i] as Element);
      let backs = [over(toRgba(style.backgroundColor), behind)];
      const image = style.backgroundImage;
      if (image.includes("gradient")) {
        const stops = image.match(/(?:rgba?|oklch|oklab|lch|lab|hsla?|color)\([^()]*\)/g) ?? [];
        const under = backs;
        if (stops.length) backs = stops.flatMap((c) => under.map((b) => over(toRgba(c), b)));
      }
      const pairs = backs.flatMap((b): [Rgba, Rgba][] =>
        i === chain.length - 1 ? [[over(toRgba(style.color), b), b]] : paint(i + 1, b),
      );
      const alpha = Number(style.opacity);
      if (!(alpha < 1)) return pairs;
      const fade = (c: Rgba) => over([c[0], c[1], c[2], alpha], behind);
      return pairs.map(([ink, back]) => [fade(ink), fade(back)]);
    };
    return Math.min(
      ...paint(0, [255, 255, 255, 1]).map(([ink, back]) => {
        const a = luminance(ink);
        const b = luminance(back);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      }),
    );
  };

  const focusable = () =>
    $$("a[href],button,input,select,textarea,summary,[tabindex]").filter(
      (e): e is HTMLElement =>
        e instanceof HTMLElement &&
        e.tabIndex >= 0 &&
        !e.matches(":disabled") &&
        e.getClientRects().length > 0,
    );
  const click = (el: unknown) => {
    const node = need(el);
    const init = { bubbles: true, cancelable: true, composed: true, view: window };
    node.dispatchEvent(new PointerEvent("pointerdown", init));
    node.dispatchEvent(new MouseEvent("mousedown", init));
    const target = node.closest<HTMLElement>("a[href],button,input,select,textarea,[tabindex]");
    if (target && !target.matches(":disabled")) target.focus();
    node.dispatchEvent(new PointerEvent("pointerup", init));
    node.dispatchEvent(new MouseEvent("mouseup", init));
    if (typeof node.click === "function") node.click();
    else node.dispatchEvent(new MouseEvent("click", init));
    return wait(0);
  };
  const type = (el: unknown, text: string) => {
    const node = need(el);
    node.focus();
    if (node instanceof HTMLSelectElement) node.value = text;
    else if (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement) {
      node.value = "";
      const typed =
        !(node instanceof HTMLInputElement) ||
        !/^(?:date|time|color|range|month|week)/.test(node.type);
      if (!typed) node.value = text;
      else
        for (const ch of text) {
          node.dispatchEvent(new KeyboardEvent("keydown", { key: ch, bubbles: true }));
          node.value += ch;
          node.dispatchEvent(new InputEvent("input", { data: ch, bubbles: true }));
          node.dispatchEvent(new KeyboardEvent("keyup", { key: ch, bubbles: true }));
        }
    } else throw new Error("só dá para digitar em campo de formulário");
    if (!(node instanceof HTMLInputElement && node.value !== "" && text === ""))
      node.dispatchEvent(new Event("input", { bubbles: true }));
    node.dispatchEvent(new Event("change", { bubbles: true }));
    return wait(0);
  };
  const key = (el: unknown, name: string) => {
    const node = need(el);
    if (node !== document.activeElement) node.focus();
    const init = { key: name, bubbles: true, cancelable: true, composed: true };
    const go = node.dispatchEvent(new KeyboardEvent("keydown", init));
    // Evento sintético não aciona o comportamento do navegador; estes são os que as aulas usam.
    if (go) {
      const presses = name === "Enter" ? "button,a[href],summary" : "button,summary";
      const toggles = "input[type=checkbox],input[type=radio]";
      if ((name === "Enter" || name === " ") && node.matches(presses)) node.click();
      else if (name === " " && node.matches(toggles)) node.click();
      else if (name === "Enter" && node instanceof HTMLInputElement) node.form?.requestSubmit();
      else if (name === "Tab") {
        const all = focusable();
        all[(all.indexOf(node) + 1) % Math.max(all.length, 1)]?.focus();
      } else if (name === "Escape") {
        const dialog = document.querySelector<HTMLDialogElement>("dialog:modal");
        if (dialog?.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.close();
      }
    }
    node.dispatchEvent(new KeyboardEvent("keyup", init));
    return wait(0);
  };
  const width = async (px: number) => {
    if (window.innerWidth !== px) {
      const done = new Promise<void>((ok) =>
        addEventListener("resize", () => ok(), { once: true }),
      );
      send({ type: "width", px });
      // Com a máquina cheia, o aviso de mudança de largura demora.
      await Promise.race([done, wait(4_000)]);
    }
    await wait(30);
  };

  const visible = (e: Element) =>
    e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const squeeze = (s: string) => s.replace(/\s+/g, " ").trim();
  /** Texto que se vê, como foi escrito: `text-transform` não o muda, e o escondido não conta. */
  const textOf = (el: unknown) => {
    const walk = document.createTreeWalker(need(el), NodeFilter.SHOW_TEXT);
    let out = "";
    for (let n = walk.nextNode(); n; n = walk.nextNode())
      if (n.parentElement && visible(n.parentElement)) out += ` ${n.nodeValue}`;
    return squeeze(out);
  };
  /** O texto dividido nas linhas em que aparece. */
  const linesOf = (el: unknown) => {
    const walk = document.createTreeWalker(need(el), NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const out: { bottom: number; text: string }[] = [];
    for (let n = walk.nextNode(); n; n = walk.nextNode())
      for (let i = 0; i < (n.nodeValue ?? "").length; i++) {
        range.setStart(n, i);
        range.setEnd(n, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width === 0) continue;
        const last = out.at(-1);
        // Letra que começa abaixo do meio da linha atual abre outra linha.
        if (last && r.top < last.bottom - r.height / 2) {
          last.text += n.nodeValue?.[i];
          last.bottom = Math.max(last.bottom, r.bottom);
        } else out.push({ bottom: r.bottom, text: n.nodeValue?.[i] ?? "" });
      }
    return out.map((l) => l.text.trim());
  };
  /** Nome que o leitor de tela anuncia, nos casos que as aulas usam. */
  const nameOf = (el: unknown): string => {
    const node = need(el);
    const own = (e: Element, inside: boolean): string => {
      const label = squeeze(e.getAttribute("aria-label") ?? "");
      if (label) return label;
      if (e instanceof HTMLImageElement) return squeeze(e.alt);
      if (inside && (e.getAttribute("aria-hidden") === "true" || !e.checkVisibility())) return "";
      if (e instanceof SVGElement) return squeeze(e.querySelector("title")?.textContent ?? "");
      return squeeze(
        [...e.childNodes]
          .map((c) => (c instanceof Element ? own(c, true) : c.nodeType === 3 ? c.nodeValue : ""))
          .join(" "),
      );
    };
    const byId = (node.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/)
      .map((id) => (id ? document.getElementById(id) : null))
      .filter((e) => e !== null);
    if (byId.length) return squeeze(byId.map((e) => own(e, false)).join(" "));
    const labels = "labels" in node ? (node.labels as NodeListOf<HTMLLabelElement> | null) : null;
    const field = node.matches("input,select,textarea");
    const text = field ? squeeze(node.getAttribute("aria-label") ?? "") : own(node, false);
    return (
      text ||
      squeeze([...(labels ?? [])].map((l) => own(l, false)).join(" ")) ||
      squeeze(node.getAttribute("title") ?? "") ||
      (field ? squeeze(node.getAttribute("placeholder") ?? "") : "")
    );
  };
  /** Leva animações e transições ao fim, qualquer que seja a duração. As infinitas ficam. */
  const settle = async () => {
    for (let round = 0; round < 3; round++) {
      document.documentElement.getBoundingClientRect();
      const running = document
        .getAnimations()
        .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)));
      if (running.length === 0) break;
      for (const a of running) a.finish();
      await wait(20);
    }
  };

  let check: PageCheck | null = null;
  w.__prova = (fn: PageCheck) => {
    check = fn;
  };
  w.__temProva = false;
  addEventListener("load", async () => {
    const ranJs = !opts.hasJs || w.__rodouJs === true;
    for (const s of document.querySelectorAll("script[data-ide]")) s.remove();
    send({ type: "loaded", ranJs });
    if (!w.__temProva) return;
    await wait(20);
    try {
      if (!check) throw new Error("o teste tem erro de sintaxe");
      await document.fonts.ready;
      const helpers = [$, $$, css, box, contrast, click, type, key, width, wait];
      const ok = await check(...helpers, textOf, linesOf, nameOf, settle);
      send({ type: "result", ok: Boolean(ok) });
    } catch (error) {
      send({
        type: "result",
        ok: false,
        error: error instanceof Error ? error.message : `${error}`,
      });
    }
  });
}

export type ToShell =
  | { type: "load"; id: number; html: string; test: boolean }
  | { type: "drop"; id: number }
  | { type: "view"; width: number | null };
export type FromShell =
  /** `focus`: a página de teste consegue mover o foco com `focus()`. */
  { type: "ready"; focus: boolean } | { type: "page"; id: number; message: PageMessage };

/** Largura e altura em que todo teste começa, igual em qualquer aparelho. */
export const TEST_SIZE = { width: 1280, height: 800 } as const;

/** Moldura: segura a prévia e as páginas de teste, e muda a largura delas. */
export function shellRuntime(size: { width: number; height: number }) {
  const pages = new Map<number, { el: HTMLIFrameElement; test: boolean; loaded: boolean }>();
  const FOCUS = "focus-without-user-activation";
  let view: number | null = null;
  const up = (m: FromShell) => parent.postMessage(m, "*");

  function resize(el: HTMLIFrameElement, width: number | null, height?: number) {
    const room = Math.max(document.documentElement.clientWidth, 1);
    const scale = width === null ? 1 : Math.min(1, room / width);
    el.style.width = width === null ? "100%" : `${width}px`;
    el.style.height = height ? `${height}px` : `${100 / scale}%`;
    el.style.transform = scale === 1 ? "" : `scale(${scale})`;
    el.style.left = width !== null && width < room ? `${(room - width) / 2}px` : "0";
  }
  const refit = () => {
    for (const p of pages.values()) if (!p.test) resize(p.el, view);
  };
  addEventListener("resize", refit);
  addEventListener("message", (e: MessageEvent<ToShell | PageMessage>) => {
    const m = e.data;
    if (e.source === parent) {
      if (m.type === "view") {
        view = m.width;
        refit();
      } else if (m.type === "drop") {
        pages.get(m.id)?.el.remove();
        pages.delete(m.id);
      } else if (m.type === "load") {
        const el = document.createElement("iframe");
        el.setAttribute("sandbox", "allow-scripts allow-forms");
        el.title = m.test ? "Página em teste" : "Sua página";
        el.className = m.test ? "teste" : "previa nova";
        if (m.test) {
          el.setAttribute("aria-hidden", "true");
          // Só o teste: a prévia não pode tirar o foco do editor de quem está digitando.
          el.setAttribute("allow", `${FOCUS} *`);
          resize(el, size.width, size.height);
        } else resize(el, view);
        el.srcdoc = m.html;
        const { id } = m;
        const p = { el, test: m.test, loaded: false };
        pages.set(id, p);
        // Navegação barrada troca a página por uma tela de erro: um `load` a mais, ou um `load`
        // sem que a página da pessoa tenha avisado que carregou.
        let loads = 0;
        el.addEventListener("load", () => {
          loads++;
          setTimeout(() => {
            if ((loads > 1 || !p.loaded) && pages.get(id) === p)
              up({ type: "page", id, message: { type: "left" } });
          }, 150);
        });
        document.body.append(el);
      }
      return;
    }
    for (const [id, p] of pages)
      if (p.el.contentWindow === e.source) {
        const page = m as PageMessage;
        if (page.type === "loaded") p.loaded = true;
        if (page.type === "width") resize(p.el, page.px, size.height);
        // A prévia nova só aparece pronta, sem piscar em branco.
        if (page.type === "loaded" && !p.test) {
          p.el.classList.remove("nova");
          for (const [other, q] of pages)
            if (other < id && !q.test) {
              q.el.remove();
              pages.delete(other);
            }
        }
        up({ type: "page", id, message: page });
        return;
      }
  });
  // Só o Chromium tem esta política; os outros não bloqueiam `focus()`.
  const { featurePolicy } = document as {
    featurePolicy?: { features(): string[]; allowsFeature(name: string): boolean };
  };
  const ruled = featurePolicy?.features().includes(FOCUS) ?? false;
  up({ type: "ready", focus: !ruled || (featurePolicy?.allowsFeature(FOCUS) ?? true) });
}
