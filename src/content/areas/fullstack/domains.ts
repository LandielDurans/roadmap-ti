// Domínios que a área acrescenta à política de links (ADR 0007). Um por linha, com justificativa.
export const DOMAINS: readonly string[] = [
  "better-auth.com", // Documentação oficial do Better Auth, que hoje também cuida do Auth.js.
  "camara.leg.br", // Câmara dos Deputados: LGPD, porque o Planalto não respondeu.
  "docs.stripe.com", // Documentação oficial da Stripe: ambiente de teste, webhook e chave de idempotência.
  "fidoalliance.org", // FIDO Alliance: chaves de acesso.
  "gov.uk", // Sistema de design e manual de serviço do governo britânico.
  "haveibeenpwned.com", // Documentação oficial da API do Have I Been Pwned: senha vazada consultada sem enviar a senha.
  "martinfowler.com", // Artigos de referência: mudança paralela, chave de funcionalidade, pirâmide de testes.
  "nextjs.org", // Documentação oficial do Next.js.
  "node-postgres.com", // Documentação oficial do `pg`.
  "nodejs.org", // Documentação oficial do Node.js.
  "openapi-ts.dev", // Documentação oficial do openapi-typescript.
  "openapis.org", // Especificação OpenAPI e o guia oficial de aprendizado.
  "openid.net", // Especificação OpenID Connect.
  "orm.drizzle.team", // Documentação oficial do Drizzle.
  "prisma.io", // Documentação oficial do Prisma.
  "react.dev", // Documentação oficial do React, com tradução.
  "standardschema.dev", // Especificação oficial da interface comum entre bibliotecas de esquema.
  "tanstack.com", // Documentação oficial do TanStack Query.
  "trpc.io", // Documentação oficial do tRPC.
  "typescriptlang.org", // Documentação oficial do TypeScript.
  "w3.org", // W3C e WAI: WebAuthn, contexto de rastro e acessibilidade.
  "web.dev", // Guias do Chrome: formulário, medida e acesso por chave.
  "zod.dev", // Documentação oficial do Zod.
];
