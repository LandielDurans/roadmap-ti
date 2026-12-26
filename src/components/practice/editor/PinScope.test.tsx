import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { PinScope } from "./PinScope";

it("cada pino aparece uma vez, com o nível que o motor mediu", () => {
  render(
    <PinScope
      board={{
        durationMs: 100,
        inputs: [{ pin: 45, label: "botão", events: [{ atMs: 80, level: 0 }] }],
      }}
      // Com pull-up, o botão solto já está em alto antes da primeira mudança do enunciado.
      pins={[
        {
          pin: 45,
          label: "botão",
          events: [
            { atMs: 0, level: 1 },
            { atMs: 80, level: 0 },
          ],
        },
        { pin: 5, label: "PA5", events: [{ atMs: 20, level: 1 }] },
      ]}
    />,
  );
  const scope = screen.getByRole("region", { name: "Osciloscópio" });
  expect(within(scope).getAllByText("botão")).toHaveLength(1);
  expect(within(scope).getAllByText("PA5")).toHaveLength(1);
  // O cursor começa no meio: o botão ainda está solto e o LED já acendeu.
  expect(within(scope).getAllByText("alto")).toHaveLength(2);
});
