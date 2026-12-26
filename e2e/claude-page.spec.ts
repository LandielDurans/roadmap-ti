// E2E do pacote dist-claude/ (página hospedada no Claude; Rodada 3): sem nenhum caminho com
// segmento "_", servido num subdiretório arbitrário e num iframe sandbox (origem opaca).
import { expect, type Page, test } from "@playwright/test";

const ORIGIN = "http://127.0.0.1:3212";
const BASE = `${ORIGIN}/pagina/claude/`;

function watch(page: Page) {
  const errors: string[] = [];
  const urls: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${String(e)}`));
  page.on("requestfailed", (r) => errors.push(`requestfailed: ${r.url()}`));
  page.on("request", (r) => urls.push(r.url()));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  return { errors, urls };
}

/** Nenhuma requisição local com segmento iniciado por "_" (ex.: _next/, __next.*.txt). */
function underscoreRequests(urls: string[]) {
  return urls.filter((u) => {
    if (!u.startsWith(ORIGIN)) return false;
    return new URL(u).pathname.split("/").some((seg) => seg.startsWith("_"));
  });
}

test.describe("pacote da página do Claude (dist-claude/)", () => {
  test("subdiretório: hash, marcar subtópico e recarregar, sem erros nem requisições com _", async ({
    page,
  }) => {
    const { errors, urls } = watch(page);
    await page.goto(BASE);
    await expect(page.locator("html[data-hydrated='true']")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Escolha seu roadmap");
    // navegação por hash
    await page.locator('a[href="#hardware"]').first().click();
    await page.locator('a[href="#hardware-roadmap"]').first().click();
    await expect(page.getByRole("heading", { level: 1, name: "Roadmap" })).toBeVisible();
    await page.getByRole("button", { name: /Arquitetura de MCUs/ }).click();
    await page.locator('a[href="#topico-c-para-embarcados"]').first().click();
    const topic = page.locator("article.aula");
    await expect(topic.locator("code", { hasText: "<stdint.h>" }).first()).toBeVisible();
    // O material de apoio fica recolhido em "Para ir além".
    const openFold = () =>
      topic.locator(".fold > summary", { hasText: "Subtópicos, um a um" }).click();
    const subtopic = topic.locator(".further").getByRole("checkbox").first();
    await openFold();
    await subtopic.check();
    await page.waitForFunction(() =>
      localStorage.getItem("roadmap_ti_2026_state_v2")?.includes("c-para-embarcados"),
    );
    await page.reload();
    await expect(page.locator("html[data-hydrated='true']")).toHaveCount(1);
    await openFold();
    await expect(subtopic).toBeChecked();
    // as fontes self-hosted vieram de assets/ (renomeado de _next/)
    expect(urls.some((u) => /\/pagina\/claude\/assets\/static\/media\/.+\.woff2$/.test(u))).toBe(
      true,
    );
    expect(underscoreRequests(urls)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("iframe sandbox: hidrata, navega por hash, marca subtópico, sem erros", async ({ page }) => {
    const { errors, urls } = watch(page);
    await page.goto(`${ORIGIN}/host.html`);
    const frame = page.frameLocator("#app");
    await expect(frame.locator("html[data-hydrated='true']")).toHaveCount(1);
    await expect(frame.getByText(/progresso não será salvo/)).toBeVisible();
    await frame.locator('a[href="#hardware"]').first().click();
    await frame.locator('a[href="#hardware-roadmap"]').first().click();
    await frame.getByRole("button", { name: /Arquitetura de MCUs/ }).click();
    await frame.locator('a[href="#topico-c-para-embarcados"]').first().click();
    const topic = frame.locator("article.aula");
    await topic.locator(".fold > summary", { hasText: "Subtópicos, um a um" }).click();
    const subtopic = topic.locator(".further").getByRole("checkbox").first();
    await subtopic.check();
    await expect(subtopic).toBeChecked();
    expect(underscoreRequests(urls)).toEqual([]);
    expect(errors).toEqual([]);
  });
});
