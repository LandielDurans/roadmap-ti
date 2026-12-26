// Volta ao ponto da lista: o que a tela faz ao reaparecer não pode tirar a pessoa do lugar.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { holdScroll } from "./useScrollMemory";

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(window, "scrollTo").mockImplementation(((o: ScrollToOptions) => {
    window.scrollY = o.top ?? 0;
  }) as typeof window.scrollTo);
  window.scrollY = 0;
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  window.scrollY = 0;
});

it("um efeito que rola a tela logo depois é desfeito; passado o prazo, não mexe mais", async () => {
  holdScroll(489);
  expect(window.scrollY).toBe(489);
  // Como faz o mapa: um quadro depois, rola até o painel aberto.
  requestAnimationFrame(() => {
    window.scrollY = 308;
  });
  await vi.advanceTimersByTimeAsync(40);
  expect(window.scrollY).toBe(489);
  await vi.advanceTimersByTimeAsync(300);
  window.scrollY = 100;
  await vi.advanceTimersByTimeAsync(300);
  expect(window.scrollY).toBe(100);
});

it("quando a pessoa mexe, a rolagem é dela", async () => {
  holdScroll(489);
  window.dispatchEvent(new Event("wheel"));
  window.scrollY = 600;
  await vi.advanceTimersByTimeAsync(100);
  expect(window.scrollY).toBe(600);
});

it("tela nova começa do topo e não prende a rolagem", async () => {
  holdScroll(0);
  window.scrollY = 50;
  await vi.advanceTimersByTimeAsync(100);
  expect(window.scrollY).toBe(50);
});
