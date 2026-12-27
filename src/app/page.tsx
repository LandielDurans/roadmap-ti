import { App } from "@/components/App";
import { CONTENT } from "@/content";
import { ALLOWED_DOMAINS } from "@/content/linkPolicy";
import { SEARCH_PACKS } from "@/content/searchPacks";
import { packSiteIndex } from "@/domain/site-index";

// Só roda no build: o conteúdo inteiro fica aqui, e para o navegador vai o índice.
const INDEX = packSiteIndex(CONTENT, {
  allowedDomains: ALLOWED_DOMAINS.length,
  searchFiles: Object.fromEntries(SEARCH_PACKS.map((p) => [p.area, `busca/${p.file}`])),
});

export default function Page() {
  return <App index={INDEX} />;
}
