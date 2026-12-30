import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ProgressProvider } from "@/application/progress/ProgressProvider";
import { CONTENT } from "@/content";
import { ALLOWED_DOMAINS } from "@/content/linkPolicy";
import { SEARCH_PACKS } from "@/content/searchPacks";
import { packSiteIndex, unpackSiteIndex } from "@/domain/site-index";
import { createDefaultState, STORAGE_KEY_V2 } from "@/domain/state";
import { ChoiceView } from "./ChoiceView";

const SITE = unpackSiteIndex(
  packSiteIndex(CONTENT, {
    allowedDomains: ALLOWED_DOMAINS.length,
    searchFiles: Object.fromEntries(SEARCH_PACKS.map((p) => [p.area, `busca/${p.file}`])),
  }),
);

function renderChoice() {
  return render(
    <ProgressProvider content={SITE}>
      <ChoiceView />
    </ProgressProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

describe("ChoiceView", () => {
  it("mostra hero compacto com trilhas de entrada com mascotes, contagem de aulas e grade 2x2 em Dados", async () => {
    const user = userEvent.setup();
    renderChoice();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Escolha seu roadmap");

    const startCard = screen.getByRole("region", { name: "Por onde começar?" });
    expect(startCard.querySelectorAll(".choice-goal-mascot")).toHaveLength(3);

    const appsBtn = within(startCard).getByRole("button", { name: /Criar apps e sites/ });
    expect(appsBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(appsBtn);
    expect(appsBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.querySelector('article[data-area="backend"]')).toHaveAttribute(
      "data-highlighted",
      "true",
    );
    expect(document.querySelector('article[data-area="linux"]')).toHaveAttribute(
      "data-dimmed",
      "true",
    );

    // Sem selo repetido de "Aulas disponíveis" nos cards e sem faixa redundante de chips
    expect(document.querySelectorAll(".choice-badge")).toHaveLength(0);
    expect(screen.queryByRole("navigation", { name: "Famílias de roadmaps" })).toBeNull();

    // Seção Dados com 4 itens marcada para grade 2x2
    const dadosGrid = document.querySelector("#familia-dados .choice-grid");
    expect(dadosGrid).toHaveAttribute("data-count", "4");
  });

  it("troca o card inicial por 'Continuar de onde parei' quando há progresso salvo", async () => {
    const firstTopic = SITE.areas[0]?.topics[0];
    expect(firstTopic).toBeDefined();
    if (!firstTopic) return;

    const state = createDefaultState("2026-12-30T12:00:00.000Z");
    state.topics[firstTopic.id] = {
      status: "doing",
      checked: [],
      notes: "",
      updatedAt: "2026-12-30T12:00:00.000Z",
    };
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));

    renderChoice();

    const cont = await screen.findByRole("region", { name: "Continuar de onde parei" });
    expect(within(cont).getByRole("link")).toHaveAttribute("href", `#topico-${firstTopic.id}`);
    expect(screen.queryByRole("region", { name: "Por onde começar?" })).not.toBeInTheDocument();
  });
});
