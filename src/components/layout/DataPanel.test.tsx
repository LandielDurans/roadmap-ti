import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import { createDefaultState, STORAGE_KEY_V2 } from "@/domain/state";
import { renderApp } from "@/test/site";

const NOW = "2026-12-25T12:00:00.000Z";
const topicOf = (area: string) => {
  const topic = AREAS.find((a) => a.area.id === area)?.topics[0];
  if (!topic) throw new Error(area);
  return topic.id;
};
const withTopic = (area: string) => ({
  ...createDefaultState(NOW),
  topics: {
    [topicOf(area)]: { status: "done" as const, checked: [], notes: "nota", updatedAt: NOW },
  },
});

async function preview(json: string) {
  renderApp();
  await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
  const user = userEvent.setup();
  await user.click(screen.getByLabelText("Ou cole o JSON aqui"));
  await user.paste(json);
  await user.click(screen.getByRole("button", { name: "Analisar texto colado" }));
  return { user, region: await screen.findByRole("region", { name: "Prévia da importação" }) };
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/#sobre");
});

describe("prévia da importação", () => {
  it("avisa qual roadmap perde progresso, e só depois de confirmar troca", async () => {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(withTopic("backend")));
    const { user, region } = await preview(JSON.stringify(withTopic("hardware")));
    const label = AREAS.find((a) => a.area.id === "backend")?.area.label;
    expect(region).toHaveTextContent(`${label}: 1 tópico e 1 anotação`);
    expect(localStorage.getItem(STORAGE_KEY_V2)).toContain(topicOf("backend"));
    await user.click(within(region).getByRole("button", { name: /Importar e substituir/ }));
    await waitFor(() =>
      expect(localStorage.getItem(STORAGE_KEY_V2)).toContain(topicOf("hardware")),
    );
    expect(localStorage.getItem(STORAGE_KEY_V2)).not.toContain(topicOf("backend"));
  });

  it("avisa também do que está guardado à parte e em nenhuma tela", async () => {
    const stored = {
      ...createDefaultState(NOW),
      orphaned: {
        topics: { "zz-topico": { status: "done" } },
        subtopics: { "zz-topico": ["zz-topico--a", "zz-topico--b"] },
        checklist: {},
      },
    };
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(stored));
    const { region } = await preview(JSON.stringify(withTopic("hardware")));
    expect(region).toHaveTextContent(
      "Guardado à parte, de conteúdo que não está no ar agora: 3 itens",
    );
  });

  it("sem perda, não assusta à toa", async () => {
    const { region } = await preview(JSON.stringify(withTopic("hardware")));
    expect(region).not.toHaveTextContent("menos progresso");
  });
});
