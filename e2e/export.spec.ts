// E2E do export estático (02 §2.4 B): subdiretório, iframe sandbox, storage bloqueado,
// larguras 360/700/1280 sem rolagem horizontal, foco/teclado, alvos de 44px, migração da v1 e
// identidade de cada área (ADR 0010).
import fs from "node:fs";
import path from "node:path";
import { expect, type FrameLocator, type Locator, type Page, test } from "@playwright/test";
import { AREAS, PUBLISHED } from "./published";

const BASE = "/x/y/";
const V1_KEY = "roadmap_ti_2026_state_v1";
const V2_KEY = "roadmap_ti_2026_state_v2";

const AREA_VIEWS = ["", "-roadmap", "-trilhas", "-projetos", "-carreira", "-glossario", "-plano"];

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

/** Página do tópico aberto. A lista fica montada atrás, escondida, para a volta ser no mesmo ponto. */
const topicPage = (root: Page | FrameLocator) => root.locator("article.aula");
/** Na página com aula, o material de apoio fica recolhido em "Para ir além". */
const openFold = (topic: Locator, title: string) =>
  topic.locator(".fold > summary", { hasText: title }).click();
/** No mapa, os tópicos de uma fase aparecem ao abrir a estação dela. */
const station = (root: Page | FrameLocator, title: RegExp) =>
  root.locator(".map").getByRole("button", { name: title });
/** Fase onde está `c-para-embarcados`. */
const FIRMWARE = /Arquitetura de MCUs/;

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
  test("carrega sem nenhum erro na escolha, com um cartão por roadmap", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(BASE);
    await hydrated(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Escolha seu roadmap");
    for (const a of AREAS) await expect(page.locator(`article[data-area="${a.id}"]`)).toBeVisible();
    const meta = page.locator('head > title + meta[name="claude:search"]');
    await expect(meta).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  for (const a of AREAS) {
    test(`${a.id}: do cartão à página inicial, com herói, anéis e mapa`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(BASE);
      await hydrated(page);
      await page.locator(`article[data-area="${a.id}"] a`).click();
      await expect(page).toHaveURL(new RegExp(`#${a.id}$`));
      await expect(page.locator("html")).toHaveAttribute("data-area", a.id);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(a.headline);
      // A ilustração tem descrição própria, para quem não a vê.
      await expect(page.locator("main svg[role='img'][aria-labelledby]").first()).toBeVisible();
      await expect(
        page.locator("main svg[role='img'][aria-labelledby]").first(),
      ).toHaveAccessibleName(/\S+ \S+/);
      await expect(page.getByRole("img", { name: /Progresso\. Geral/ })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: a.labels.timeline })).toBeVisible();
      await expect(page.locator(".map")).toHaveAttribute("data-scene", a.id);
      expect(errors).toEqual([]);
    });
  }

  test("trocar de área mantém a tela e muda o tema, também nos diálogos", async ({ page }) => {
    test.setTimeout(20_000 + 5_000 * AREAS.length);
    await page.goto(`${BASE}#backend-plano`);
    await hydrated(page);
    const colors = new Set<string>();
    for (const id of [...PUBLISHED.filter((a) => a !== "backend"), "backend"]) {
      await page
        .locator(".sidebar")
        .getByRole("button", { name: /Trocar de roadmap/ })
        .click();
      await page
        .getByRole("dialog", { name: "Trocar de roadmap" })
        .locator(`a[data-area="${id}"]`)
        .last()
        .click();
      await expect(page).toHaveURL(new RegExp(`#${id}-plano$`));
      await expect(page.locator("html")).toHaveAttribute("data-area", id);
      await page
        .locator(".sidebar")
        .getByRole("button", { name: /Backup/ })
        .click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      colors.add(await dialog.evaluate((el) => getComputedStyle(el).backgroundColor));
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    expect(colors.size).toBe(AREAS.length);
  });

  test("celular: barra inferior numa linha, com nome inteiro, e o seletor inteiro na tela", async ({
    page,
  }) => {
    test.setTimeout(20_000 + 2_000 * AREAS.length);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      for (const [hash, count] of [
        ["inicio", 4],
        ["sobre", 4],
        ...PUBLISHED.map((id): [string, number] => [id, 5]),
      ] as [string, number][]) {
        const at = `${hash} em ${width}px`;
        await page.goto(`${BASE}#${hash}`);
        await hydrated(page);
        const items = page.locator(".bottom-nav > *");
        await expect(items).toHaveCount(count);
        const boxes = await items.evaluateAll((els) =>
          els.map((el) => {
            const { top, left, right, width, height } = el.getBoundingClientRect();
            const text = el.querySelector("span")?.getBoundingClientRect();
            return {
              top,
              side: Math.min(width, height),
              free: Math.min((text?.left ?? 0) - left, right - (text?.right ?? 0)),
            };
          }),
        );
        expect(new Set(boxes.map((b) => Math.round(b.top))).size, `${at}: linhas`).toBe(1);
        const bar = await noHorizontalOverflow(page);
        expect(bar.scroll, `${at}: a barra cabe`).toBeLessThanOrEqual(bar.client);
        for (const b of boxes) {
          expect(b.free, `${at}: folga lateral`).toBeGreaterThanOrEqual(2);
          expect(b.side, `${at}: alvo de toque`).toBeGreaterThanOrEqual(44);
        }
      }
      await page
        .locator("header")
        .getByRole("button", { name: /Trocar de roadmap/ })
        .click();
      const panel = page.getByRole("dialog", { name: "Trocar de roadmap" });
      await expect(panel.locator("a[data-area]")).toHaveCount(AREAS.length);
      await expect(panel).toBeInViewport({ ratio: 1 });
      const { scroll, client } = await noHorizontalOverflow(page);
      expect(scroll, `${width}px`).toBeLessThanOrEqual(client);
      await page.keyboard.press("Escape");
    }
  });

  test("seletor só com o teclado: abre, filtra, Enter entra, e o foco vai para o título", async ({
    page,
  }) => {
    await page.goto(`${BASE}#backend-glossario`);
    await hydrated(page);
    await page
      .locator(".sidebar")
      .getByRole("button", { name: /Trocar de roadmap/ })
      .focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("dialog", { name: "Trocar de roadmap" });
    await panel.getByRole("searchbox").focus();
    await page.keyboard.type("ciber");
    await expect(panel.locator("a[data-area]")).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#ciber-glossario$/);
    await expect(panel).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });

  test("família: o link do índice rola até a seção, e Voltar devolve o lugar", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    await page.goto(`${BASE}#inicio`);
    await hydrated(page);
    await page
      .getByRole("navigation", { name: "Famílias de roadmaps" })
      .getByRole("link", { name: /^Máquinas/ })
      .click();
    const title = page.getByRole("heading", { level: 2, name: /^Máquinas/ });
    await expect(title).toBeInViewport();
    await expect(title).toBeFocused();
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBeGreaterThan(100);
    await page.locator('article[data-area="linux"] a').click();
    await expect(page.locator("html")).toHaveAttribute("data-area", "linux");
    await page.goBack();
    const card = page.locator('article[data-area="linux"] a');
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  });

  test("Voltar, Avançar e Voltar de novo: o mesmo cartão, no mesmo lugar", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    await page.goto(`${BASE}#inicio`);
    await hydrated(page);
    const card = page.locator('article[data-area="linux"] a');
    await card.click();
    await expect(page.locator("html")).toHaveAttribute("data-area", "linux");
    const places: number[] = [];
    for (let turn = 0; turn < 3; turn++) {
      await page.goBack();
      await expect(card, `volta ${turn + 1}`).toBeFocused();
      // Passado o prazo em que a rolagem fica presa, o lugar não pode mais mudar.
      await page.waitForTimeout(400);
      places.push(await page.evaluate(() => window.scrollY));
      await page.goForward();
      await expect(page.locator("html")).toHaveAttribute("data-area", "linux");
      await page.waitForTimeout(400);
    }
    expect(places[0]).toBeGreaterThan(100);
    expect(Math.max(...places) - Math.min(...places), places.join(", ")).toBeLessThanOrEqual(2);
  });

  test("IA: catorze fases em três camadas, na página inicial e no roadmap", async ({ page }) => {
    await page.goto(`${BASE}#ia`);
    await hydrated(page);
    for (const [name, n] of [
      ["Usar", 4],
      ["Construir", 7],
      ["Modelos por dentro", 3],
    ] as const) {
      const layer = page.getByRole("region", { name, exact: true });
      await expect(layer.locator(".map-station")).toHaveCount(n);
    }
    await page.goto(`${BASE}#ia-roadmap`);
    await expect(page.locator(".map-station")).toHaveCount(14);
  });

  test("Carreira: cursos com filtro, ressalva à vista e link externo seguro", async ({ page }) => {
    await page.goto(`${BASE}#ia-carreira`);
    await hydrated(page);
    const section = page.getByRole("region", { name: "Cursos e certificações" });
    await expect(section.getByText(/confira na página oficial/)).toBeVisible();
    const cards = section.getByRole("article");
    await expect(cards.first().locator(".course-caveat dd")).toBeVisible();
    const link = cards.first().getByRole("link", { name: /Página oficial/ });
    await expect(link).toHaveAttribute("href", /^https:/);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await section.getByRole("combobox", { name: "Custo" }).selectOption("gratuito");
    const costs = cards.locator("ul[aria-label='Custo, idioma e nível'] > li:first-child");
    await expect(costs.first()).toHaveText("Gratuito");
    expect(new Set(await costs.allTextContents())).toEqual(new Set(["Gratuito"]));
  });

  test("links antigos continuam abrindo Hardware", async ({ page }) => {
    for (const v of ["roadmap", "trilhas", "projetos", "carreira", "glossario", "plano"]) {
      await page.goto(`${BASE}#${v}`);
      await hydrated(page);
      await expect(page.locator("html")).toHaveAttribute("data-area", "hardware");
    }
  });

  test("hash abre o tópico com <stdint.h> literal e o progresso persiste", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(`${BASE}#topico-c-para-embarcados`);
    await hydrated(page);
    const topic = topicPage(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /C moderna para embarcados/,
    );
    await expect(topic.locator("code", { hasText: "<stdint.h>" }).first()).toBeVisible();
    await openFold(topic, "Subtópicos, um a um");
    const subtopic = topic.locator(".further").getByRole("checkbox").first();
    await subtopic.check();
    await expect(topic.getByRole("radio", { name: "Em andamento" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await page.waitForFunction(
      (k) => localStorage.getItem(k)?.includes("c-para-embarcados"),
      V2_KEY,
    );
    await page.reload();
    await hydrated(page);
    await openFold(topic, "Subtópicos, um a um");
    await expect(subtopic).toBeChecked();
    // Link direto: não há lista para voltar, então o caminho é o mapa da área.
    await topic.getByRole("link", { name: "Roadmap" }).click();
    await expect(topic).toHaveCount(0);
    await expect(page).toHaveURL(/#hardware-roadmap$/);
    expect(errors).toEqual([]);
  });

  test("aula: baixada só ao abrir o tópico, capítulo concluído persiste, rede que falha oferece repetir", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto(`${BASE}#frontend-roadmap`);
    await hydrated(page);
    const scripts: string[] = [];
    page.on("request", (q) => {
      if (/\.js(\?|$)/.test(q.url())) scripts.push(q.url());
    });
    await page.locator(".map-station").first().click();
    await page.locator('a[href="#topico-fe-como-usar-este-roadmap"]').first().click();
    const topic = topicPage(page);
    await expect(topic.getByText(/Você pede à IA a página de uma feira de bairro/)).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    expect(scripts.length, "o arquivo da aula vem na hora").toBeGreaterThan(0);
    await topic.getByRole("button", { name: "Começar" }).click();
    await expect(
      topic.getByRole("heading", { level: 2, name: "O que a IA não viu" }),
    ).toBeFocused();
    await topic
      .getByRole("button", { name: /Concluir e seguir/ })
      .first()
      .click();
    await expect(
      topic.getByRole("heading", { level: 2, name: "Uma bancada que mostra defeito" }),
    ).toBeFocused();
    await expect(topic.getByRole("radio", { name: "Em andamento" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await page.waitForFunction(
      (k) => localStorage.getItem(k)?.includes("divisao-de-trabalho"),
      V2_KEY,
    );
    await page.reload();
    await hydrated(page);
    await expect(topic.getByRole("button", { name: "Continuar no capítulo 2" })).toBeVisible();
    expect(errors).toEqual([]);

    // Sem rede no meio do caminho: a página diz o que houve e a segunda tentativa funciona.
    await page.goto(`${BASE}#frontend-roadmap`);
    await page.reload();
    await hydrated(page);
    await page.route(/\.js(\?|$)/, (route) => route.abort());
    await page.locator(".map-station").first().click();
    await page.locator('a[href="#topico-fe-como-usar-este-roadmap"]').first().click();
    await expect(topic.getByRole("alert")).toContainText("A aula não chegou");
    await page.unroute(/\.js(\?|$)/);
    await topic.getByRole("button", { name: "Tentar de novo" }).click();
    await expect(topic.getByRole("button", { name: "Continuar no capítulo 2" })).toBeVisible();
  });

  test("modo foco: esconde menu e busca, e Esc traz de volta", async ({ page }) => {
    await page.goto(`${BASE}#topico-c-para-embarcados`);
    await hydrated(page);
    await page.getByRole("button", { name: "Modo foco" }).click();
    await expect(page.locator(".sidebar")).toHaveCount(0);
    await expect(page.getByRole("combobox")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(".sidebar")).toBeVisible();
  });

  test("anotação digitada e aba fechada NA HORA continua salva (auditoria #1)", async ({
    context,
  }) => {
    const page = await context.newPage();
    await page.goto(`${BASE}#topico-c-para-embarcados`);
    await hydrated(page);
    await topicPage(page).getByRole("button", { name: "Anotar" }).click();
    await page.getByRole("dialog").getByLabel("Minhas anotações").pressSequentially("nota rapida");
    await page.close({ runBeforeUnload: true }); // sem esperar debounce nenhum
    const again = await context.newPage();
    await again.goto(`${BASE}#topico-c-para-embarcados`);
    await hydrated(again);
    const saved = await again.evaluate((k) => localStorage.getItem(k), V2_KEY);
    expect(JSON.parse(saved ?? "{}").topics?.["c-para-embarcados"]?.notes).toBe("nota rapida");
    await topicPage(again).getByRole("button", { name: "Anotar" }).click();
    await expect(again.getByRole("dialog").getByLabel("Minhas anotações")).toHaveValue(
      "nota rapida",
    );
  });

  test("sair do tópico pelo link e apertar Voltar não reabre o tópico (auditoria #14)", async ({
    page,
  }) => {
    await page.goto(`${BASE}#inicio`);
    await hydrated(page);
    await page.goto(`${BASE}#roadmap`);
    await station(page, FIRMWARE).click();
    await page.locator('a[href="#topico-c-para-embarcados"]').first().click();
    await expect(topicPage(page)).toBeVisible();
    await topicPage(page).getByRole("link", { name: "Roadmap" }).click();
    await expect(page).toHaveURL(/#roadmap$/);
    await expect(topicPage(page)).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/#inicio$/);
    await expect(topicPage(page)).toHaveCount(0);
  });

  test("teclado: Enter abre a estação e o tópico; Voltar devolve foco e posição, e Esc a parada", async ({
    page,
  }) => {
    await page.goto(`${BASE}#roadmap`);
    await hydrated(page);
    await page.locator(".map-station").first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".map-station").nth(1)).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    const card = page.locator('a[href="#topico-como-estudar-engenharia"]').first();
    await card.focus();
    await card.evaluate((el) => el.scrollIntoView({ block: "start" }));
    const before = await page.evaluate(() => window.scrollY);
    expect(before, "a tela está rolada ao abrir").toBeGreaterThan(200);
    await page.keyboard.press("Enter");
    await expect(topicPage(page)).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.goBack();
    await expect(topicPage(page)).toHaveCount(0);
    await expect(card).toBeFocused();
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(4);
    await page.keyboard.press("Escape");
    await expect(page.locator(".map-panel")).toHaveCount(0);
    await expect(page.locator(".map-station").first()).toBeFocused();
  });

  for (const id of PUBLISHED)
    test(`celular, ${id}: a rota desce em ordem, e abrir uma estação mostra o painel sem rolar`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(`${BASE}#${id}-roadmap`);
      await hydrated(page);
      const tops = await page
        .locator(".map-station")
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
      expect(tops, id).toEqual([...tops].sort((a, b) => a - b));
      const last = page.locator(".map-station").nth(6);
      await last.click();
      await expect(last).toHaveAttribute("aria-expanded", "true");
      const go = page.locator(".map-panel .btn-primary");
      await expect(go, id).toBeInViewport({ ratio: 1 });
      await expect(last, id).toBeInViewport();
    });

  test("trocar de estação mantém a clicada e o painel dela à vista", async ({ page }) => {
    await page.goto(`${BASE}#backend-roadmap`);
    await hydrated(page);
    await page.locator(".map-station").first().click();
    await expect(page.locator(".map-panel")).toBeVisible();
    const target = page.locator(".map-station").nth(5);
    await target.scrollIntoViewIfNeeded();
    await target.click();
    await expect(target).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".map-panel")).toHaveCount(1);
    await expect(page.locator(".map-panel .btn-primary")).toBeInViewport({ ratio: 1 });
    await expect(target).toBeInViewport();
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
    await page
      .getByRole("button", { name: /Backup/ })
      .first()
      .click();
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

  for (const [name, hashes] of [
    [
      "fora das áreas e tópicos",
      ["inicio", "topico-c-para-embarcados", "topico-fe-como-usar-este-roadmap"],
    ],
    ...PUBLISHED.map((id) => [id, [id, `${id}-roadmap`, `${id}-trilhas`]] as const),
  ] as const)
    test(`reduced motion, ${name}: nenhuma animação rodando`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const hash of hashes) {
        await page.goto(`${BASE}#${hash}`);
        await hydrated(page);
        const running = await page.evaluate(() => document.getAnimations().length);
        expect(running, hash).toBe(0);
      }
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
    await station(page, FIRMWARE).click();
    await page.locator('a[href="#topico-c-para-embarcados"]').first().click();
    await topicPage(page).getByRole("checkbox").first().check();
    await expect(topicPage(page).getByRole("checkbox").first()).toBeChecked();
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
    await frame.locator('a[href="#hardware"]').first().click();
    await frame.locator('a[href="#hardware-roadmap"]').first().click();
    await expect(frame.getByRole("heading", { level: 1, name: "Roadmap" })).toBeVisible();
    await station(frame, FIRMWARE).click();
    await frame.locator('a[href="#topico-c-para-embarcados"]').first().click();
    const topic = topicPage(frame);
    await expect(topic.locator("code", { hasText: "<stdint.h>" }).first()).toBeVisible();
    await openFold(topic, "Subtópicos, um a um");
    const subtopic = topic.locator(".further").getByRole("checkbox").first();
    await subtopic.check();
    await expect(subtopic).toBeChecked();
    // Copiar no sandbox: sem permissão de clipboard, cai no fallback.
    await openFold(topic, "Estudar com IA");
    await topic.getByRole("button", { name: "Copiar prompt" }).click();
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

/** Telas de uma área, o mapa com uma fase aberta, a página de um tópico, um projeto e a lista. */
async function openScreens(page: Page, area: string, visit: (name: string) => Promise<void>) {
  for (const v of AREA_VIEWS) {
    await page.goto(`${BASE}#${area}${v}`);
    await hydrated(page);
    await visit(`${area}${v}`);
  }
  await page.goto(`${BASE}#${area}-roadmap`);
  await page.locator(".map-station").first().click();
  await page.getByRole("button", { name: "Detalhes" }).click();
  await visit(`${area}: fase aberta`);
  await page.locator('main a[href^="#topico-"]').first().click();
  await expect(topicPage(page).locator(".aula-flow")).toBeVisible();
  // Tudo aberto: o material de apoio recolhido também é medido.
  await topicPage(page).evaluate((el) => {
    for (const d of el.querySelectorAll("details")) d.open = true;
  });
  await visit(`${area}: página de tópico`);
  await page.goto(`${BASE}#${area}-projetos`);
  await page.locator('main a[href^="#projeto-"]').first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await visit(`${area}: painel de projeto`);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto(`${BASE}#${area}-roadmap`);
  await page.getByRole("radio", { name: "Lista" }).click();
  await page.getByRole("button", { name: /^Filtros/ }).click();
  await visit(`${area}: lista e filtros`);
}

for (const width of [320, 390, 700, 1280]) {
  const measure = (page: Page, bad: string[], small: string[]) => async (name: string) => {
    await page.waitForTimeout(50);
    const { scroll, client } = await noHorizontalOverflow(page);
    if (scroll > client) bad.push(`${name}: ${scroll} > ${client}`);
    small.push(...(await smallFonts(page)).map((f) => `${name}: ${f}`));
  };

  test(`largura ${width}px: escolha e Sobre sem rolagem horizontal`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const bad: string[] = [];
    const small: string[] = [];
    for (const v of ["inicio", "sobre"]) {
      await page.goto(`${BASE}#${v}`);
      await hydrated(page);
      await measure(page, bad, small)(v);
    }
    expect(bad).toEqual([]);
    expect(small).toEqual([]);
  });

  for (const { id } of AREAS) {
    test(`largura ${width}px, ${id}: nenhuma tela com rolagem horizontal`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height: 900 });
      const bad: string[] = [];
      const small: string[] = [];
      await openScreens(page, id, measure(page, bad, small));
      expect(bad).toEqual([]);
      // Nada abaixo de 13px (briefing, R02 §8.2; auditoria #7), medido na fonte COMPUTADA.
      expect(small).toEqual([]);
    });
  }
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

/** Controles visíveis com menos de 44px em alguma direção. */
async function smallTargets(page: Page) {
  return page.evaluate(() => {
    const sel =
      "button, select, input:not([type=checkbox]):not([type=file]):not([type=hidden]), textarea, [role=tab], [role=radio], .btn, .side-tab, .switch-row, .family-link, .bottom-nav a, .check-row, .card-link, .map-station, .stop, .next-steps a";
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
}

const TARGETS: [name: string, hashes: string[]][] = [
  [
    "fora das áreas e tópicos",
    ["inicio", "sobre", "topico-c-para-embarcados", "topico-fe-como-usar-este-roadmap"],
  ],
  ...PUBLISHED.map((id): [string, string[]] => [
    id,
    ["", "-roadmap", "-trilhas", "-carreira", "-plano"].map((v) => `${id}${v}`),
  ]),
];
for (const width of [360, 1024, 1280])
  for (const [name, hashes] of TARGETS)
    test(`alvos interativos ≥ 44px em ${width}px, ${name}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const small: string[] = [];
      for (const v of hashes) {
        await page.goto(`${BASE}#${v}`);
        await hydrated(page);
        // O id de um tópico também pode terminar em "-roadmap".
        if (/^[a-z]+-roadmap$/.test(v)) await page.locator(".map-station").first().click();
        await settleAnimations(page);
        small.push(...(await smallTargets(page)).map((f) => `${v}: ${f}`));
      }
      expect(small).toEqual([]);
    });
