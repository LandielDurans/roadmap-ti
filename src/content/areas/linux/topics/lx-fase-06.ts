import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-servidor-web-e-proxy: servidores virtuais, arquivos estáticos, proxy reverso, cabeçalhos,
//   tempo limite, balanceamento, cache, log de acesso, `nginx -t`; equivalente no Apache.
// - lx-https-e-certificados: cadeia de confiança, CSR, ACME com Certbot, desafio HTTP e DNS,
//   renovação testada, redirecionamento, versões de TLS, `openssl s_client`, autoridade própria
//   para rede interna.
// - lx-banco-de-dados: instalar, usuário e permissão mínima, escutar só onde precisa,
//   `pg_hba.conf`, dump e restauração, conexões, consulta lenta, atualização de versão. Lado de
//   quem administra, não de quem modela.
// - lx-compartilhar-arquivos: NFS com `/etc/exports`, montagem com autofs, Samba com usuário e
//   ACL, contexto e firewall, latência e trava. RHCSA: NFS e autofs.
// - lx-dns-dhcp-e-email: DNS recursivo e autoritativo, zona, transferência, DHCP com reserva;
//   Postfix como relay, `/etc/aliases`, `mailq`, SPF, DKIM e DMARC. LPIC 108.3.
export const LX_FASE_06: Topic[] = [];
