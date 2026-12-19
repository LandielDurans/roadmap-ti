// E2E do export estático (02 §2.4 B): subdiretório, iframe sandbox, storage bloqueado,
// larguras 360/700/1280 sem rolagem horizontal, foco/teclado, alvos de 44px e migração da v1.
import fs from "node:fs";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";

const BASE = "/x/y/";
const V1_KEY = "roadmap_ti_2026_state_v1";
const V2_KEY = "roadmap_ti_2026_state_v2";

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${String(e)}`));
  page.on("requestfailed", (r) => errors.push(`requestfailed: ${r.url()}`));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  return errors;
}

async function hydrated(page: Page) {
  await expect(page.locator("html[data-hydrated='true']")).toHaveCount(1);
}

/** Espera as animações finitas (fade-in com translate gera alturas fracionárias no meio). */
async function settleAnimations(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
}

/** Elementos HTML visíveis com texto próprio e fonte computada < 13px (SVG fica de fora). */
async function smallFonts(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    for (const el of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
      if (el.closest("svg, .sr-only, [hidden], noscript, script, style")) continue;
      const own = Array.from(el.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "",
      );
      if (!own) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const px = Number.parseFloat(getComputedStyle(el).fontSize);
      if (px < 12.99)
        out.push(
          `${el.tagName}.${String(el.className).slice(0, 30)} ${px}px "${(el.textContent ?? "").trim().slice(0, 20)}"`,
        );
    }
    return out.slice(0, 15);
  });
}

async function noHorizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const el = document.documentElement;
    return { scroll: el.scrollWidth, client: el.clientWidth };
  });
}

test.describe("subdiretório /x/y/", () => {
  test("carrega sem nenhum erro e mostra herói, anéis e fases", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(BASE);
    await hydrated(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Sistemas Embarcados");
    await expect(page.getByRole("img", { name: /Placa de desenvolvimento/ })).toBeVisible();
    await expect(page.getByRole("img", { name: /Progresso\. Geral/ })).toBeVisible();
    await expect(page.getByText("Linha do tempo das fases")).toBeVisible();
    const meta = page.locator('head > title + meta[name="claude:search"]');
    await expect(meta).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test("hash abre o tópico com <stdint.h> literal e o progresso persiste", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(`${BASE}#topico-c-para-embarcados`);
    await hydrated(page);
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { level: 2 }).first()).toContainText(
      /C moderna para embarcados/,
    );
    await expect(dialog.locator("code", { hasText: "<stdint.h>" }).first()).toBeVisible();
    const first = dialog.getByRole("checkbox").first();
    await first.check();
    await expect(dialog.getByRole("radio", { name: "Em andamento" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await page.waitForFunction(
      (k) => localStorage.getItem(k)?.includes("c-para-embarcados"),
      V2_KEY,
    );
    await page.reload();
    await hydrated(page);
    await expect(page.getByRole("dialog").getByRole("checkbox").first()).toBeChecked();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/#roadmap$/);
    expect(errors).toEqual([]);
  });

  test("anotação digitada e aba fechada NA HORA continua salva (auditoria #1)", async ({
    context,
  }) => {
    const page = await context.newPage();
    await page.goto(`${BASE}#topico-c-para-embarcados`);
    await hydrated(page);
    const area = page.getByRole("dialog").getByLabel("Minhas anotações");
    await area.pressSequentially("nota rapida");
    await page.close({ runBeforeUnload: true }); // sem esperar debounce nenhum
    const again = await context.newPage();
    await again.goto(`${BASE}#topico-c-para-embarcados`);
    await hydrated(again);
    const saved = await again.evaluate((k) => localStorage.getItem(k), V2_KEY);
    expect(JSON.parse(saved ?? "{}").topics?.["c-para-embarcados"]?.notes).toBe("nota rapida");
    await expect(again.getByRole("dialog").getByLabel("Minhas anotações")).toHaveValue(
      "nota rapida",
    );
  });

  test("fechar o drawer e apertar Voltar não reabre o drawer (auditoria #14)", async ({ page }) => {
    await page.goto(`${BASE}#inicio`);
    await hydrated(page);
    await page.goto(`${BASE}#roadmap`);
    await page.locator('a[href="#topico-c-para-embarcados"]').first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/#roadmap$/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/#inicio$/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("teclado: Enter no card abre o drawer e Esc devolve o foco ao card", async ({ page }) => {
    await page.goto(`${BASE}#roadmap`);
    await hydrated(page);
    const card = page.locator('a[href="#topico-como-estudar-engenharia"]').first();
    await card.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { level: 2 }).first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(card).toBeFocused();
  });

  test("busca global sem acento encontra e navega", async ({ page }) => {
    await page.goto(BASE);
    await hydrated(page);
    const box = page.getByRole("combobox");
    await box.fill("eletronica");
    await expect(page.getByRole("option").first()).toBeVisible();
    await box.press("Enter");
    await expect(page).toHaveURL(/#(topico|termo|projeto|pergunta)-/);
  });

  test('importar {"topics":1} mostra erro e não quebra', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(`${BASE}#sobre`);
    await hydrated(page);
    const main = page.locator("main");
    await main.getByLabel("Ou cole o JSON aqui").fill('{"topics":1}');
    await main.getByRole("button", { name: "Analisar texto colado" }).click();
    await expect(main.getByText("Não foi possível importar.")).toBeVisible();
    await expect(main.getByText(/Formato não reconhecido/)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("copiar JSON com clipboard negado cai no campo selecionado", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new DOMException("negado", "NotAllowedError")) },
      });
    });
    await page.goto(BASE);
    await hydrated(page);
    await page.getByRole("button", { name: /Dados/ }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: "Copiar JSON" }).click();
    const area = page.getByLabel("Texto para copiar");
    await expect(area).toBeVisible();
    await expect(area).toHaveValue(/"app": "roadmap-ti-2026"/);
    await expect(area).toBeFocused();
  });

  test("migração automática da v1 preserva a chave antiga intacta", async ({ page }) => {
    const v1 = fs.readFileSync(
      path.resolve(
        __dirname,
        "../docs/pipeline/migracao/fixtures/03-v1-completo-export.input.json",
      ),
      "utf8",
    );
    await page.addInitScript(
      ([k, v]) => {
        if (!sessionStorage.getItem("seeded")) {
          localStorage.clear();
          localStorage.setItem(k as string, v as string);
          sessionStorage.setItem("seeded", "1");
        }
      },
      [V1_KEY, v1],
    );
    await page.goto(BASE);
    await hydrated(page);
    await expect(page.getByText("Trouxemos seu progresso da versão anterior.")).toBeVisible();
    const stored = await page.evaluate(
      ([a, b]) => [localStorage.getItem(a as string), localStorage.getItem(b as string)],
      [V1_KEY, V2_KEY],
    );
    expect(stored[0]).toBe(v1);
    expect(stored[1]).toContain('"debug-profissional"');
    expect(stored[1]).not.toBeNull();
    expect(JSON.parse(stored[1] as string).migratedFrom.version).toBe(1);
  });

  test("reduced motion: nenhuma animação rodando", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(BASE);
    await hydrated(page);
    const running = await page.evaluate(() => document.getAnimations().length);
    expect(running).toBe(0);
  });
});

test.describe("storage bloqueado", () => {
  test("localStorage que lança: app usável e aviso de que não salva", async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        get() {
          throw new DOMException("bloqueado", "SecurityError");
        },
      });
    });
    await page.goto(`${BASE}#roadmap`);
    await hydrated(page);
    await expect(page.getByText(/progresso não será salvo/)).toBeVisible();
    await page.locator('a[href="#topico-c-para-embarcados"]').first().click();
    await page.getByRole("dialog").getByRole("checkbox").first().check();
    await expect(page.getByRole("dialog").getByRole("checkbox").first()).toBeChecked();
    expect(errors).toEqual([]);
  });
});

test.describe("iframe sandbox (origem opaca)", () => {
  test("hidrata, navega, marca progresso e avisa que não salva, sem erros", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/host.html");
    const frame = page.frameLocator("#app");
    await expect(frame.locator("html[data-hydrated='true']")).toHaveCount(1);
    await expect(frame.getByText(/progresso não será salvo/)).toBeVisible();
    await frame.locator('a[href="#roadmap"]').first().click();
    await expect(frame.getByRole("heading", { level: 1, name: "Roadmap" })).toBeVisible();
    await frame.locator('a[href="#topico-c-para-embarcados"]').first().click();
    const dialog = frame.getByRole("dialog");
    await expect(dialog.locator("code", { hasText: "<stdint.h>" }).first()).toBeVisible();
    await dialog.getByRole("checkbox").first().check();
    await expect(dialog.getByRole("checkbox").first()).toBeChecked();
    // Copiar no sandbox: sem permissão de clipboard, cai no fallback.
    await dialog.getByRole("button", { name: "Copiar prompt" }).click();
    await expect(frame.getByLabel("Texto para copiar")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("sem CORS nas fontes: só erros de fonte e app usável com fallback", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/host-sem-cors.html");
    const frame = page.frameLocator("#app");
    await expect(frame.locator("html[data-hydrated='true']")).toHaveCount(1);
    await expect(frame.getByRole("heading", { level: 1 })).toBeVisible();
    // Sem ACAO, a origem opaca do sandbox bloqueia os .woff2: o Chrome loga "Failed to load
    // resource: net::ERR_FAILED" (sem URL) e o requestfailed traz a URL da fonte.
    const fontFailures = errors.filter((e) => e.startsWith("requestfailed:") && /\.woff2/.test(e));
    const consoleFailed: string[] = errors.filter(
      (e) => e === "console: Failed to load resource: net::ERR_FAILED",
    );
    const rest = errors.filter(
      (e) => !fontFailures.includes(e) && !consoleFailed.includes(e) && !/woff2|font/i.test(e),
    );
    expect(fontFailures.length).toBeGreaterThan(0);
    expect(consoleFailed.length).toBeLessThanOrEqual(fontFailures.length);
    expect(rest).toEqual([]);
  });
});

const VIEWS = [
  "inicio",
  "roadmap",
  "trilhas",
  "projetos",
  "carreira",
  "glossario",
  "plano",
  "sobre",
];

for (const width of [360, 700, 1280]) {
  test(`largura ${width}px: nenhuma view com rolagem horizontal`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const bad: string[] = [];
    const small: string[] = [];
    for (const v of [...VIEWS, "topico-c-para-embarcados", "projeto-p01"]) {
      await page.goto(`${BASE}#${v}`);
      await hydrated(page);
      await page.waitForTimeout(50);
      const { scroll, client } = await noHorizontalOverflow(page);
      if (scroll > client) bad.push(`${v}: ${scroll} > ${client}`);
      small.push(...(await smallFonts(page)).map((f) => `${v}: ${f}`));
    }
    expect(bad).toEqual([]);
    // Nada abaixo de 13px (briefing, R02 §8.2; auditoria #7), medido na fonte COMPUTADA.
    expect(small).toEqual([]);
  });
}

test("controle negativo: o detector de overflow acusa conteúdo largo", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(BASE);
  await hydrated(page);
  await page.evaluate(() => {
    const d = document.createElement("div");
    d.style.width = "900px";
    d.style.height = "10px";
    document.body.append(d);
  });
  const { scroll, client } = await noHorizontalOverflow(page);
  expect(scroll).toBeGreaterThan(client);
});

for (const width of [360, 1280]) {
  test(`alvos interativos ≥ 44px em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const small: string[] = [];
    for (const v of [
      "inicio",
      "roadmap",
      "carreira",
      "plano",
      "sobre",
      "topico-c-para-embarcados",
    ]) {
      await page.goto(`${BASE}#${v}`);
      await hydrated(page);
      await settleAnimations(page);
      const found = await page.evaluate(() => {
        const sel =
          "button, select, input:not([type=checkbox]):not([type=file]):not([type=hidden]), textarea, [role=tab], [role=radio], .btn, .nav-item, .bottom-nav a, .check-row, .card-link";
        const out: string[] = [];
        for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
          const r = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          if (r.width === 0 || r.height === 0 || style.visibility === "hidden") continue;
          if (el.closest("[hidden], .sr-only, .skip-link")) continue;
          if (el.classList.contains("sr-only")) continue;
          if (r.height < 44 || r.width < 44)
            out.push(
              `${el.tagName}.${el.className.toString().slice(0, 40)} ${Math.round(r.width)}x${Math.round(r.height)} "${(el.textContent ?? "").trim().slice(0, 30)}"`,
            );
        }
        return out;
      });
      small.push(...found.map((f) => `${v}: ${f}`));
    }
    expect(small).toEqual([]);
  });
}
