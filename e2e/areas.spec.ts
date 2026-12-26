// E2E do conteúdo sob demanda (ADR 0013): cada área e o texto da busca chegam quando são precisos,
// também por `file://` e no pacote do Claude; sem rede, a tela diz e a segunda tentativa funciona.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import { byFamily } from "../src/domain/areas";
import { AREAS, PUBLISHED, RESERVED } from "./published";

const BASE = "/x/y/";
const CLAUDE = "http://127.0.0.1:3212/pagina/claude/";
const FILE = pathToFileURL(path.resolve(__dirname, "../out/index.html")).href;
const V2_KEY = "roadmap_ti_2026_state_v2";
const JS = /\.js(\?|$)/;
const SEARCH_FILE = /\/busca\/[a-z]+\.[0-9a-f]+\.js$/;
/** Está no texto das áreas e em nenhum título: só o arquivo da busca a encontra. */
const ONLY_IN_TEXT = "raramente";

async function hydrated(page: Page) {
  await expect(page.locator("html[data-hydrated='true']")).toHaveCount(1);
}
function watch(page: Page) {
  const errors: string[] = [];
  const scripts: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${String(e)}`));
  page.on("requestfailed", (r) => errors.push(`requestfailed: ${r.url()}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("request", (r) => {
    if (JS.test(r.url())) scripts.push(r.url());
  });
  return { errors, scripts };
}

const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const card = (page: Page, area: string) => page.locator(`article[data-area="${area}"]`);

/** Busca que só acha pelo texto, e abre o primeiro resultado. */
async function searchByText(page: Page) {
  const box = page.getByRole("combobox");
  await box.fill(ONLY_IN_TEXT);
  await expect(page.getByRole("option").first()).toBeVisible();
  await box.press("Enter");
  await expect(page).toHaveURL(/#(topico|termo|projeto|pergunta)-/);
}

test.describe("conteúdo sob demanda", () => {
  test("link direto de cada tipo abre com o navegador vazio", async ({ page }) => {
    const { errors } = watch(page);
    const open = async (hash: string) => {
      // `goto` só com outro hash não recarrega: sair da página garante a primeira carga.
      await page.goto("about:blank");
      await page.goto(`${BASE}#${hash}`);
      await hydrated(page);
    };
    await open("topico-cs-active-directory");
    await expect(heading(page)).toContainText("Active Directory");
    await expect(page.locator("article.aula")).toBeVisible();
    await open("projeto-lx-p01-laboratorio-e-caderno");
    await expect(page.getByRole("dialog")).toBeVisible();
    await open("termo-lx-acl");
    await expect(page.locator("#termo-lx-acl")).toBeInViewport();
    await open("pergunta-be-chamadas-em-paralelo");
    await expect(page.locator("html")).toHaveAttribute("data-area", "backend");
    await expect(page.locator("#pergunta-be-chamadas-em-paralelo")).toBeInViewport();
    await open("frontend-plano");
    await expect(heading(page)).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-area", "frontend");
    expect(errors).toEqual([]);
  });

  test("a escolha mostra o progresso salvo de uma área que ainda não foi baixada", async ({
    page,
  }) => {
    await page.goto(`${BASE}#topico-lx-ambiente-do-shell`);
    await hydrated(page);
    await page.getByRole("radio", { name: "Concluído" }).click();
    await page.waitForFunction(
      (k) => localStorage.getItem(k)?.includes("lx-ambiente-do-shell"),
      V2_KEY,
    );
    await page.goto("about:blank");
    await page.route(JS, (route) =>
      SEARCH_FILE.test(route.request().url()) ? route.abort() : route.continue(),
    );
    await page.goto(BASE);
    await hydrated(page);
    await expect(card(page, "linux")).toContainText("% concluído");
    await expect(card(page, "linux").getByRole("progressbar")).toHaveCount(1);
    await expect(card(page, "ciber").getByRole("progressbar")).toHaveCount(0);
  });

  test("sem rede ao abrir a área: a tela diz, e a segunda tentativa abre", async ({ page }) => {
    await page.goto(BASE);
    await hydrated(page);
    await page.route(JS, (route) => route.abort());
    await card(page, "ciber").getByRole("link").first().click();
    const alert = page.locator("main").getByRole("alert");
    await expect(alert).toContainText("O conteúdo deste roadmap não chegou");
    await expect(heading(page)).toContainText("Cibersegurança");
    await page.unroute(JS);
    await alert.getByRole("button", { name: "Tentar de novo" }).click();
    await expect(alert).toHaveCount(0);
    await expect(page.locator(".map-station, .map").first()).toBeVisible();
  });

  test("busca: o texto só desce quando a pessoa digita; sem rede, ela avisa e repete", async ({
    page,
  }) => {
    const { scripts } = watch(page);
    const files = () => scripts.filter((u) => SEARCH_FILE.test(u));
    await page.goto(BASE);
    await hydrated(page);
    const box = page.getByRole("combobox");
    await box.focus();
    expect(files()).toEqual([]);
    await page.route(SEARCH_FILE, (route) => route.abort());
    await box.fill(ONLY_IN_TEXT);
    // Todos já falharam: religar a rede antes disso deixaria um pedido velho cair depois do clique.
    await expect(page.getByText(/Busca só por título em/)).toContainText(
      `${PUBLISHED.length} roadmaps`,
    );
    await expect(page.getByRole("option")).toHaveCount(0);
    expect(files().length).toBe(PUBLISHED.length);
    await page.unroute(SEARCH_FILE);
    await page.getByRole("button", { name: "Tentar de novo" }).click();
    await expect(page.getByRole("option").first()).toBeVisible();
    await expect(page.getByText(/Busca só por título em/)).toHaveCount(0);
    expect(files().length).toBe(2 * PUBLISHED.length);
  });

  test("vaga reservada não aparece: o endereço dela abre a escolha", async ({ page }) => {
    for (const id of RESERVED) {
      await page.goto("about:blank");
      await page.goto(`${BASE}#${id}-roadmap`);
      await hydrated(page);
      await expect(heading(page)).toContainText("Escolha seu roadmap");
    }
    await page.goto("about:blank");
    await page.goto(BASE);
    await hydrated(page);
    const cards = page.locator("article[data-area]");
    // A escolha agrupa por família; dentro dela, a ordem do catálogo.
    expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-area")))).toEqual(
      byFamily(AREAS.map((area) => ({ area }))).flatMap((f) => f.areas.map((a) => a.area.id)),
    );
    for (const id of RESERVED) {
      await expect(page.locator(`[data-area="${id}"], a[href^="#${id}"]`)).toHaveCount(0);
    }
  });

  test("aberto do disco (file://): área, tópico e busca funcionam", async ({ page }) => {
    const { errors } = watch(page);
    await page.goto(FILE);
    await hydrated(page);
    await card(page, "linux").getByRole("link").first().click();
    await expect(page.locator(".map-station, .map").first()).toBeVisible();
    await searchByText(page);
    // O Chrome recusa fonte por file://; o site cai na fonte do sistema. É assim desde a primeira versão.
    expect(errors.filter((e) => !/woff2|net::ERR_FAILED/.test(e))).toEqual([]);
  });

  test("pacote do Claude: área e busca chegam sem caminho com _", async ({ page }) => {
    const { errors, scripts } = watch(page);
    await page.goto(CLAUDE);
    await hydrated(page);
    await card(page, "ia").getByRole("link").first().click();
    await expect(page.locator(".map-station, .map").first()).toBeVisible();
    await searchByText(page);
    expect(scripts.filter((u) => /\/_/.test(new URL(u).pathname))).toEqual([]);
    expect(scripts.filter((u) => SEARCH_FILE.test(u)).length).toBe(PUBLISHED.length - 1);
    expect(errors).toEqual([]);
  });
});
