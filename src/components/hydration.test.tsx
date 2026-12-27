// O HTML do build não conhece o progresso salvo. A escolha de roadmap hidrata depois do resto (está
// numa `Activity`), quando o progresso já foi lido: o primeiro desenho dela precisa ser o do servidor.
import { act, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { CONTENT } from "@/content";
import { createDefaultState, STORAGE_KEY_V2 } from "@/domain/state";
import { pack } from "@/test/site";
import { App } from "./App";

it("abrir com progresso salvo não refaz a tela, e o progresso aparece em seguida", async () => {
  const index = pack(CONTENT);
  const page = document.createElement("div");
  // O mesmo caminho do navegador: o HTML do build vira nós antes de o React chegar.
  page.append(
    document.createRange().createContextualFragment(renderToString(<App index={index} />)),
  );
  document.body.append(page);
  expect(page).toHaveTextContent("Escolha seu roadmap");
  expect(page).not.toHaveTextContent("concluído");
  const title = page.querySelector("h1");

  const saved = createDefaultState("2026-12-26T00:00:00.000Z");
  const [topic] = CONTENT.topics;
  if (!topic) throw new Error("sem tópicos");
  saved.topics[topic.id] = {
    status: "doing",
    checked: [],
    notes: "",
    updatedAt: saved.updatedAt,
  };
  localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(saved));

  const onRecoverableError = vi.fn();
  const root = await act(async () =>
    hydrateRoot(page, <App index={index} />, { onRecoverableError }),
  );
  expect(await screen.findByText("Continuar de onde parei")).toBeInTheDocument();
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(page.querySelector("h1"), "a tela foi refeita do zero").toBe(title);
  await act(async () => root.unmount());
  page.remove();
});
