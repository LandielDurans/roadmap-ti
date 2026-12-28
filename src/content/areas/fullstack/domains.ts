// Domínios que a área acrescenta à política de links (ADR 0007). Um por linha, com justificativa.
export const DOMAINS: readonly string[] = [
  "12factor.net", // Doze fatores: configuração, em português.
  "adr.github.io", // Registro de decisão de arquitetura.
  "aws.amazon.com", // Documentação oficial do S3: endereço assinado e ciclo de vida.
  "better-auth.com", // Documentação oficial do Better Auth, que hoje também cuida do Auth.js.
  "c4model.com", // Modelo C4: desenho de sistema.
  "caddyserver.com", // Documentação oficial do Caddy: proxy e HTTPS automático.
  "camara.leg.br", // Câmara dos Deputados: LGPD, porque o Planalto não respondeu.
  "developers.cloudflare.com", // Documentação oficial da Cloudflare: Turnstile, contra robô em formulário.
  "docs.npmjs.com", // Documentação oficial do npm.
  "docs.sentry.io", // Documentação oficial do Sentry: captura de erro.
  "docs.stripe.com", // Documentação oficial da Stripe: ambiente de teste, webhook e chave de idempotência.
  "docs.umami.is", // Documentação oficial do Umami: contagem de uso em código aberto.
  "fidoalliance.org", // FIDO Alliance: chaves de acesso.
  "garagehq.deuxfleurs.fr", // Documentação oficial do Garage: armazenamento compatível com S3, para estudo local.
  "glitchtip.com", // Documentação oficial do GlitchTip: captura de erro em código aberto.
  "gov.uk", // Sistema de design e manual de serviço do governo britânico.
  "haveibeenpwned.com", // Documentação oficial da API do Have I Been Pwned: senha vazada consultada sem enviar a senha.
  "html.spec.whatwg.org", // Especificação do HTML: eventos do servidor.
  "letsencrypt.org", // Let's Encrypt, em português.
  "mailpit.axllent.org", // Documentação oficial do Mailpit: caixa de e-mail de desenvolvimento.
  "martinfowler.com", // Artigos de referência: mudança paralela, chave de funcionalidade, pirâmide de testes.
  "mercadopago.com.br", // Documentação oficial do Mercado Pago, em português: teste, Pix e webhook.
  "mswjs.io", // Documentação oficial do Mock Service Worker.
  "neon.com", // Documentação oficial do Neon: ramo de banco por pull request.
  "nextjs.org", // Documentação oficial do Next.js.
  "node-postgres.com", // Documentação oficial do `pg`.
  "node.testcontainers.org", // Documentação oficial do Testcontainers para Node.
  "nodejs.org", // Documentação oficial do Node.js.
  "nodemailer.com", // Documentação oficial do Nodemailer.
  "openapi-ts.dev", // Documentação oficial do openapi-typescript.
  "openapis.org", // Especificação OpenAPI e o guia oficial de aprendizado.
  "openfeature.dev", // Padrão aberto de chave de funcionalidade.
  "openid.net", // Especificação OpenID Connect.
  "orm.drizzle.team", // Documentação oficial do Drizzle.
  "pgboss.io", // Documentação oficial do pg-boss: fila no PostgreSQL.
  "pglite.dev", // Documentação oficial do PGlite: PostgreSQL embutido, para teste.
  "playwright.dev", // Documentação oficial do Playwright.
  "portswigger.net", // Web Security Academy.
  "prisma.io", // Documentação oficial do Prisma.
  "react.dev", // Documentação oficial do React, com tradução.
  "refactoring.com", // Catálogo de refatoração.
  "sharp.pixelplumbing.com", // Documentação oficial do sharp: tratamento de imagem.
  "sre.google", // Livro de SRE do Google.
  "standardschema.dev", // Especificação oficial da interface comum entre bibliotecas de esquema.
  "standardwebhooks.com", // Especificação aberta de assinatura de webhook.
  "support.google.com", // Regras do Gmail para quem envia.
  "tanstack.com", // Documentação oficial do TanStack Query.
  "trpc.io", // Documentação oficial do tRPC.
  "typescriptlang.org", // Documentação oficial do TypeScript.
  "vitest.dev", // Documentação oficial do Vitest.
  "w3.org", // W3C e WAI: WebAuthn, contexto de rastro e acessibilidade.
  "web.dev", // Guias do Chrome: formulário, medida e acesso por chave.
  "zod.dev", // Documentação oficial do Zod.
];
