// Domínios que a área acrescenta à política de links (ADR 0007). Um por linha, com justificativa.
export const DOMAINS: readonly string[] = [
  "camara.leg.br", // Câmara dos Deputados: LGPD, porque o Planalto não respondeu.
  "docs.stripe.com", // Documentação oficial da Stripe: ambiente de teste, webhook e chave de idempotência.
  "gov.uk", // Sistema de design e manual de serviço do governo britânico.
  "nextjs.org", // Documentação oficial do Next.js.
  "react.dev", // Documentação oficial do React, com tradução.
  "tanstack.com", // Documentação oficial do TanStack Query.
  "w3.org", // W3C e WAI: WebAuthn, contexto de rastro e acessibilidade.
  "zod.dev", // Documentação oficial do Zod.
];
