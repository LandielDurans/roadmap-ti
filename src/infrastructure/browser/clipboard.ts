// Cópia com gesto do usuário: Clipboard API dentro do clique, com fallback para seleção manual.
// Sem document.execCommand (02 §7.1). Em iframe sandbox sem clipboard-write a API rejeita e o
// Chrome ainda registra uma violação de Permissions Policy no console; por isso consultamos a
// política antes (quando o navegador expõe a API) e vamos direto ao fallback.
export type CopyResult = "copiado" | "fallback";

interface PolicyDocument {
  featurePolicy?: { allowsFeature(feature: string): boolean };
  permissionsPolicy?: { allowsFeature(feature: string): boolean };
}

export function clipboardAllowedByPolicy(doc: Document = document): boolean {
  try {
    const d = doc as unknown as PolicyDocument;
    const policy = d.permissionsPolicy ?? d.featurePolicy;
    return policy ? policy.allowsFeature("clipboard-write") : true;
  } catch {
    return true;
  }
}

export async function copyText(text: string): Promise<CopyResult> {
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard?.writeText &&
      clipboardAllowedByPolicy()
    ) {
      await navigator.clipboard.writeText(text);
      return "copiado";
    }
  } catch {
    // permissão negada, contexto inseguro ou foco perdido
  }
  return "fallback";
}
