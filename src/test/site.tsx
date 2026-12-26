// O site inteiro nos testes: o índice que o build faria e as áreas já baixadas.
import { render } from "@testing-library/react";
import { seedAreas } from "@/application/content/loadArea";
import { App } from "@/components/App";
import { loadScreens } from "@/components/area/openArea";
import { CONTENT } from "@/content";
import type { SiteContent } from "@/domain/content";
import { packSiteIndex, type SiteIndex, unpackSiteIndex } from "@/domain/site-index";

const pack = (site: SiteContent) =>
  packSiteIndex(site, {
    allowedDomains: 200,
    searchFiles: Object.fromEntries(site.areas.map((a) => [a.area.id, `busca/${a.area.id}.js`])),
  });
export const SITE: SiteIndex = unpackSiteIndex(pack(CONTENT));

// As telas já baixadas: o que se testa é o site aberto, e o AreaGate tem os testes dele.
await loadScreens();

/** Abre o site. `opened` são as áreas que já chegaram; por padrão, todas. */
export function renderApp(site: SiteContent = CONTENT, opened = site.areas) {
  seedAreas(opened);
  return render(<App index={pack(site)} />);
}
