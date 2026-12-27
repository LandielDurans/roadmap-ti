// `busca/<área>.<hash>.js`: gravado no build. Ver src/application/search/searchPack.ts.
import { SEARCH_PACKS } from "@/content/searchPacks";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SEARCH_PACKS.map(({ file }) => ({ arquivo: file }));
}

export async function GET(_: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await params;
  const pack = SEARCH_PACKS.find((p) => p.file === arquivo);
  if (!pack) return new Response("não encontrado", { status: 404 });
  return new Response(pack.script, {
    headers: { "Content-Type": "text/javascript; charset=utf-8" },
  });
}
