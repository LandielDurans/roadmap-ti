// Um pedido por área a cada tentativa, mesmo quando duas falhas chegam quase juntas.
import { render, waitFor } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { seedAreas } from "@/application/content/loadArea";
import type { SiteIndex } from "@/domain/site-index";
import { SITE } from "@/test/site";
import { forgetTexts } from "./searchPack";
import { type SearchTexts, useSearchTexts } from "./useSearchTexts";

const areas = SITE.areas.slice(0, 2);
const site: SiteIndex = {
  ...SITE,
  areas,
  searchFiles: Object.fromEntries(areas.map(({ area }) => [area.id, `busca/${area.id}.js`])),
};
let requests: HTMLScriptElement[] = [];
const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };

beforeEach(() => {
  requests = [];
  forgetTexts();
  seedAreas([]);
  vi.spyOn(document.head, "append").mockImplementation((...nodes) => {
    requests.push(...(nodes as HTMLScriptElement[]));
  });
  // `act` junta tela e efeitos num passo só, e o defeito mora justamente entre os dois.
  env.IS_REACT_ACT_ENVIRONMENT = false;
});
afterEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = true;
  vi.restoreAllMocks();
});

let now: SearchTexts | undefined;
/** Derruba o segundo pedido logo depois de a tela mostrar a falha do primeiro. */
function Probe() {
  const texts = useSearchTexts(site, true);
  const failures = texts.failed.length;
  useLayoutEffect(() => {
    now = texts;
    if (failures === 1) requests[1]?.onerror?.("rede");
  }, [texts, failures]);
  return null;
}

it("a segunda falha chega entre a tela da primeira e os efeitos dela: ninguém pede de novo", async () => {
  render(<Probe />);
  await waitFor(() => expect(requests).toHaveLength(2));
  requests[0]?.onerror?.("rede");
  await waitFor(() => expect(now?.failed).toHaveLength(2));
  await new Promise((r) => setTimeout(r, 50));
  expect(requests).toHaveLength(2);
  now?.retry();
  await waitFor(() => expect(requests).toHaveLength(4));
});
