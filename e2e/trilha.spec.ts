// Trilha interativa (ADR 0012), no export estático: o caminho de um tópico, o painel, o andamento que
// libera o próximo, o teclado e o celular.
import { expect, type Page, test } from "@playwright/test";
import { PUBLISHED } from "./published";

const BASE = "/x/y/";
const V2_KEY = "roadmap_ti_2026_state_v2";

const open = async (page: Page, hash: string) => {
  await page.goto(`${BASE}#${hash}`);
  await expect(page.locator("html[data-hydrated='true']")).toHaveCount(1);
};
const cards = (page: Page) => page.locator(".trilha-card");
const card = (page: Page, id: string) => page.locator(`.trilha-card[data-topic="${id}"]`);
const role = (page: Page, id: string) => page.locator("li[data-role]", { has: card(page, id) });
const panel = (page: Page) => page.getByRole("dialog");
const part = (page: Page, title: string) =>
  panel(page).locator("section", { has: page.getByRole("heading", { name: title }) });

/** Os dois primeiros tópicos ligados: o segundo depende só do primeiro, que não depende de ninguém. */
async function firstPair(page: Page) {
  const ready = page.locator(".trilha-card[data-state='ready']");
  for (let i = 0; i < (await ready.count()); i++) {
    const first = (await ready.nth(i).getAttribute("data-topic")) ?? "";
    await card(page, first).click();
    const next = part(page, "Libera").getByRole("button");
    for (let j = 0; j < (await next.count()); j++)
      if (/falta 1 antes/.test(await next.nth(j).innerText())) {
        await next.nth(j).click();
        await expect(panel(page).locator(".trilha-where")).toContainText("Falta 1 tópico antes");
        const second = await page
          .locator("li[data-role='eu'] .trilha-card")
          .getAttribute("data-topic");
        await page.keyboard.press("Escape");
        await expect(panel(page)).toHaveCount(0);
        await page.keyboard.press("Escape");
        await expect(page.locator("li[data-role]")).toHaveCount(0);
        return { first, second: second ?? "" };
      }
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
  }
  throw new Error("nenhum par de tópicos ligados");
}

/** Fração da largura do elemento que aparece dentro do quadro. */
const shown = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    const box = el.closest(".trilha-scroll")?.getBoundingClientRect() ?? new DOMRect();
    const r = el.getBoundingClientRect();
    return (Math.min(r.right, box.right) - Math.max(r.left, box.left)) / r.width;
  });

const pageOverflow = (page: Page) =>
  page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth - clientWidth;
  });

test("escolher um tópico acende o caminho; o painel fecha com Esc e devolve o foco", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "backend-trilhas");
  await expect(page.locator(".trilha-elo")).toHaveCount(0);
  const { first, second } = await firstPair(page);
  await card(page, second).click();
  await expect(role(page, second)).toHaveAttribute("data-role", "eu");
  await expect(role(page, first)).toHaveAttribute("data-role", "antes");
  await expect(page.locator(".trilha-elo").first()).toBeAttached();
  await expect(panel(page).getByRole("heading", { level: 2 })).toBeFocused();
  // O painel fica ao lado: o tópico escolhido continua à vista, fora dele.
  const left = (await panel(page).boundingBox())?.x ?? 0;
  await expect(async () => {
    const box = await card(page, second).boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(left);
    expect(box?.x ?? 0).toBeGreaterThan(0);
  }).toPass({ timeout: 3000 });
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  await expect(card(page, second)).toBeFocused();
  await expect(role(page, first)).toHaveAttribute("data-role", "antes");
  await page.keyboard.press("Escape");
  await expect(page.locator("li[data-role]")).toHaveCount(0);
});

test("concluir pelo painel deixa o próximo pronto, e a escolha fica salva", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "linux-trilhas");
  const { first, second } = await firstPair(page);
  await expect(card(page, second)).toHaveAttribute("data-state", "todo");
  await card(page, second).click();
  // O que falta antes é clicável: o painel troca de tópico sem fechar.
  await part(page, "Vem antes").getByRole("button").click();
  await expect(role(page, first)).toHaveAttribute("data-role", "eu");
  await expect(panel(page).getByRole("heading", { level: 2 })).toBeFocused();
  await panel(page).getByRole("radio", { name: "Concluído" }).click();
  await expect(panel(page).locator(".trilha-where")).toContainText(/prontos? para estudar/);
  await page.keyboard.press("Escape");
  await expect(card(page, first)).toBeFocused();
  await expect(card(page, first)).toHaveAttribute("data-state", "done");
  await expect(card(page, second)).toHaveAttribute("data-state", "ready");
  await expect(card(page, second)).toContainText("pronto para estudar");
  await page.waitForFunction(
    ([key, id]) => JSON.parse(localStorage.getItem(key as string) ?? "{}").topics?.[id as string],
    [V2_KEY, first],
  );
  await page.reload();
  await expect(card(page, first)).toHaveAttribute("data-state", "done");
});

test("da trilha para a aula e de volta: mesmo lugar, foco no cartão e página livre", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "hardware-trilhas");
  await page.getByRole("navigation", { name: "Etapas" }).getByRole("button").nth(5).click();
  await expect.poll(() => shown(page, ".trilha-stage:nth-of-type(6) header")).toBeGreaterThan(0.95);
  const chosen = page.locator(".trilha-stage").nth(5).locator(".trilha-card").first();
  const id = (await chosen.getAttribute("data-topic")) ?? "";
  await chosen.click();
  await panel(page)
    .getByRole("link", { name: /^Abrir/ })
    .click();
  await expect(page).toHaveURL(new RegExp(`#topico-${id}$`));
  await expect(page.locator("article.aula")).toBeVisible();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.goBack();
  await expect(card(page, id)).toBeFocused();
  await expect(card(page, id)).toBeInViewport();
  expect(await shown(page, `.trilha-card[data-topic="${id}"]`)).toBeGreaterThan(0.95);
  await expect(panel(page)).toHaveCount(0);
});

test("de um projeto aberto para o tópico: a página responde", async ({ page }) => {
  await open(page, "hardware-projetos");
  await page.locator('main a[href^="#projeto-"]').first().click();
  await panel(page).locator('a[href^="#topico-"]').first().click();
  await expect(page.locator("article.aula")).toBeVisible();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page).toHaveURL(/#topico-/);
  await expect(page.getByRole("heading", { level: 1 }), "o foco entra na tela nova").toBeFocused();
  await page.getByRole("radio", { name: "Em andamento" }).first().click();
  await expect(page.getByRole("radio", { name: "Em andamento" }).first()).toBeChecked();
  await page.goBack();
  await expect(panel(page), "e na volta o projeto continua aberto").toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator('main a[href^="#projeto-"]').first()).toBeFocused();
});

test("clicar fora fecha o painel e mantém o caminho aceso", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "ia-trilhas");
  await cards(page).first().click();
  await expect(panel(page)).toBeVisible();
  await page.mouse.click(420, 700);
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator("li[data-role='eu']")).toHaveCount(1);
});

for (const [area, width] of PUBLISHED.flatMap((id) => [360, 1440].map((w) => [id, w] as const)))
  test(`${area}, ${width} px: o fio passa pelo centro da marca de cada tópico`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, `${area}-trilhas`);
    const off = await cards(page).evaluateAll((els) => {
      const thread = (el: Element) => (el as HTMLElement).style.getPropertyValue("--thread");
      const paths = [...document.querySelectorAll<SVGPathElement>(".trilha-fio")];
      return els.flatMap((el) => {
        const li = el.closest("li");
        const path = paths.find((p) => li && thread(p) === thread(li));
        const matrix = path?.getScreenCTM()?.inverse();
        const bead = el.querySelector(".trilha-bead")?.getBoundingClientRect();
        if (!path || !matrix || !bead) return [`${(el as HTMLElement).dataset.topic}: sem fio`];
        const center = new DOMPoint(bead.x + bead.width / 2, bead.y + bead.height / 2);
        // Traço de 2 px: dentro dele, a distância até a linha é de no máximo 1 px.
        return path.isPointInStroke(center.matrixTransform(matrix))
          ? []
          : [(el as HTMLElement).dataset.topic];
      });
    });
    expect(off, area).toEqual([]);
  });

test("teclado: um Tab chega à trilha, as setas andam e trazem o tópico à vista", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "ciber-trilhas");
  const scroller = page.locator(".trilha-scroll");
  await scroller.focus();
  // A área rola pelo teclado mesmo sem entrar nos tópicos.
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press("Tab");
  await expect(page.locator(".trilha-card:focus")).toHaveCount(1);
  await page.keyboard.press("Home");
  await expect(cards(page).first()).toBeFocused();
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight");
  const at = page.locator(".trilha-stage").nth(6).locator(".trilha-card:focus");
  await expect(at).toHaveCount(1);
  await expect.poll(() => shown(page, ".trilha-card:focus")).toBeGreaterThan(0.95);
  await page.keyboard.press("End");
  await expect(cards(page).last()).toBeFocused();
  await expect.poll(() => shown(page, ".trilha-card:focus")).toBeGreaterThan(0.95);
  await page.keyboard.press("Enter");
  await expect(panel(page)).toBeVisible();
  // Mesmo na última etapa, o cartão escolhido sai de trás do painel.
  const left = (await panel(page).boundingBox())?.x ?? 0;
  await expect
    .poll(async () => {
      const box = await cards(page).last().boundingBox();
      return (box?.x ?? 0) + (box?.width ?? 0);
    })
    .toBeLessThanOrEqual(left);
});

test("teclado: a faixa é atalho, e o Tab seguinte fica na etapa escolhida", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "hardware-trilhas");
  const steps = page.getByRole("navigation", { name: "Etapas" }).getByRole("button");
  await steps.nth(6).focus();
  await page.keyboard.press("Enter");
  // A rolagem é suave: só depois que a etapa encosta à esquerda ela terminou.
  await expect
    .poll(async () => {
      const stage = await page.locator(".trilha-stage").nth(6).boundingBox();
      const board = await page.locator(".trilha-scroll").boundingBox();
      return Math.abs((stage?.x ?? 0) - (board?.x ?? 0));
    })
    .toBeLessThan(2);
  await page.locator(".trilha-scroll").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(".trilha-stage").nth(6).locator(".trilha-card").first()).toBeFocused();
  expect(await shown(page, ".trilha-stage:nth-of-type(7) header")).toBeGreaterThan(0.95);
});

test("teclado: a última etapa não encosta à esquerda, e o Tab cai nela mesmo assim", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "hardware-trilhas");
  const steps = page.getByRole("navigation", { name: "Etapas" }).getByRole("button");
  await steps.last().focus();
  await page.keyboard.press("Enter");
  // Sem esperar a rolagem: quem usa teclado também não espera.
  await page.locator(".trilha-scroll").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(".trilha-stage").last().locator(".trilha-card").first()).toBeFocused();
  await expect.poll(() => shown(page, ".trilha-card:focus")).toBeGreaterThan(0.95);
});

test("escolher uma trilha acende o fio inteiro e leva até ele", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "ia-trilhas");
  const pick = page.getByRole("button", { name: "Modelos por dentro", exact: true });
  await pick.click();
  await expect(pick).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".trilha-aceso")).toHaveCount(1);
  await expect(page.locator("li[data-role='fio']").first()).toBeInViewport();
  await page.getByRole("button", { name: "Mostrar tudo" }).click();
  await expect(page.locator(".trilha-aceso, li[data-role]")).toHaveCount(0);
});

test("abre na etapa em que a pessoa está", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "backend-trilhas");
  const stage = page.locator(".trilha-stage").nth(6);
  const id = (await stage.locator(".trilha-card").first().getAttribute("data-topic")) ?? "";
  await card(page, id).click();
  await panel(page).getByRole("radio", { name: "Em andamento" }).click();
  await page.waitForFunction(
    ([key, topic]) => localStorage.getItem(key as string)?.includes(topic as string),
    [V2_KEY, id],
  );
  await page.reload();
  await expect(stage.getByText("Você está aqui")).toBeInViewport({ ratio: 1 });
  await expect(card(page, id)).toContainText("em andamento");
});

for (const area of PUBLISHED)
  test(`${area}, 360 px: só os tópicos da primeira etapa à vista`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, `${area}-trilhas`);
    expect(await pageOverflow(page), area).toBeLessThanOrEqual(0);
    const inside = await cards(page).evaluateAll((els) => {
      const box =
        document.querySelector(".trilha-scroll")?.getBoundingClientRect() ?? new DOMRect();
      return els.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.left >= box.left && r.right <= box.right;
      }).length;
    });
    const first = await page.locator(".trilha-stage").first().locator(".trilha-card").count();
    expect(inside, `${area}: só os da primeira etapa`).toBe(first);
  });

test("360 px: o deslize encaixa numa etapa, e o painel sobe de baixo", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page, "linux-trilhas");
  // Deslize que para no meio do caminho encaixa numa etapa.
  const scroller = page.locator(".trilha-scroll");
  await scroller.evaluate((el) => el.scrollBy({ left: 400, behavior: "smooth" }));
  await expect
    .poll(() =>
      scroller.evaluate((el) => {
        const lefts = [...el.querySelectorAll(".trilha-stage")].map(
          (s) => s.getBoundingClientRect().left - el.getBoundingClientRect().left,
        );
        return Math.min(...lefts.map(Math.abs));
      }),
    )
    .toBeLessThan(2);

  await page.getByRole("navigation", { name: "Etapas" }).getByRole("button").nth(3).click();
  await expect.poll(() => shown(page, ".trilha-stage:nth-of-type(4) header")).toBeGreaterThan(0.95);
  await page.locator(".trilha-stage").nth(3).locator(".trilha-card").first().click();
  const sheet = panel(page);
  await expect(sheet).toBeVisible();
  await expect
    .poll(async () => {
      const box = await sheet.boundingBox();
      return box && Math.round(box.y + box.height);
    })
    .toBe(800);
  const box = await sheet.boundingBox();
  expect(box?.width).toBe(360);
  await expect(sheet.getByRole("link", { name: /^Abrir/ })).toBeInViewport({ ratio: 1 });
  expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
});

for (const height of [640, 800])
  test(`360×${height}: o cartão escolhido fica inteiro acima do painel`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height });
    await open(page, "backend-trilhas");
    const stage = page.locator(".trilha-stage").nth(1).locator(".trilha-card");
    await page.getByRole("navigation", { name: "Etapas" }).getByRole("button").nth(1).click();
    // O primeiro, um do meio e o último, que não tem mais página embaixo para rolar.
    for (const at of [0, 3, (await stage.count()) - 1]) {
      const chosen = stage.nth(at);
      await chosen.click();
      await expect(panel(page)).toBeVisible();
      await expect(async () => {
        const card = await chosen.boundingBox();
        const top = (await panel(page).boundingBox())?.y ?? 0;
        expect(card?.y ?? -1, `cartão ${at}: topo`).toBeGreaterThanOrEqual(0);
        expect((card?.y ?? 0) + (card?.height ?? 0), `cartão ${at}: base`).toBeLessThanOrEqual(top);
        expect(await shown(page, "li[data-role='eu'] .trilha-card")).toBeGreaterThan(0.95);
      }).toPass({ timeout: 4000 });
      await page.keyboard.press("Escape");
      await expect(panel(page)).toHaveCount(0);
      await expect(chosen).toBeInViewport({ ratio: 1 });
    }
  });

for (const [area, width] of PUBLISHED.flatMap((id) => [768, 1440].map((w) => [id, w] as const)))
  test(`${area}, ${width} px: a página não rola de lado, nem com o painel aberto`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, `${area}-trilhas`);
    expect(await pageOverflow(page), area).toBeLessThanOrEqual(0);
    await cards(page).first().click();
    await expect(panel(page)).toBeVisible();
    expect(await pageOverflow(page), `${area}: painel`).toBeLessThanOrEqual(0);
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
  });

test("alvos de 44 px e fontes de 13 px ou mais, com o painel aberto", async ({ page }) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "ia-trilhas");
    await cards(page).first().click();
    await expect(panel(page)).toBeVisible();
    const small = await page.evaluate(() => {
      const out: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>(
        "main button, dialog[open] button, dialog[open] a",
      )) {
        const r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        if (r.width < 43.9 || r.height < 43.9) out.push(`${el.className} ${r.width}x${r.height}`);
      }
      for (const el of document.querySelectorAll<HTMLElement>("main *, dialog[open] *")) {
        if (el.closest("svg, .sr-only") || el.childElementCount > 0 || !el.textContent?.trim())
          continue;
        const px = Number.parseFloat(getComputedStyle(el).fontSize);
        if (px < 12.99) out.push(`${el.className} ${px}px`);
      }
      return out;
    });
    expect(small, `${width}px`).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
  }
});

test("com menos movimento, nada se anima: nem o fio, nem as ligações, nem o painel", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "backend-trilhas");
  const running = () => page.evaluate(() => document.getAnimations().length);
  await page.getByRole("button", { name: "Java & JVM", exact: true }).click();
  await expect(page.locator(".trilha-aceso")).toHaveCount(1);
  expect(await running()).toBe(0);
  await cards(page).nth(12).click();
  await expect(page.locator(".trilha-elo").first()).toBeAttached();
  await expect(panel(page)).toBeVisible();
  expect(await running()).toBe(0);
  await page.keyboard.press("Escape");
  // A rolagem também chega de uma vez: logo depois do clique, já está no lugar.
  const jump = await page.evaluate(() => {
    const board = document.querySelector(".trilha-scroll");
    document.querySelectorAll<HTMLElement>(".trilha-step")[6]?.click();
    const stage = document.querySelectorAll(".trilha-stage")[6];
    return (stage?.getBoundingClientRect().left ?? 0) - (board?.getBoundingClientRect().left ?? 0);
  });
  expect(Math.abs(jump)).toBeLessThan(2);
});
