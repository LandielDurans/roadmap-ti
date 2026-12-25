import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-endurecimento: linha de base CIS, OpenSCAP ou Lynis, serviço desligado, porta fechada,
//   atualização automática e reinício planejado, `/etc/nologin`, limites de login. LPIC 110.1 e
//   110.2. Cibersegurança tem o panorama: aqui é a execução no servidor.
// - lx-selinux: modos, contexto, `semanage fcontext`, `restorecon`, booleanos, portas, `ausearch`
//   e `sealert`, política própria pequena. RHCSA: gerenciar segurança (5 objetivos).
// - lx-apparmor-e-isolamento: perfil em modo de reclamação e de bloqueio, `aa-genprof`,
//   capabilities, seccomp, `ProtectSystem`, `NoNewPrivileges`, `systemd-analyze security`.
// - lx-pam-e-contas-centralizadas: pilha do PAM, política e bloqueio de senha, TOTP no SSH, LDAP,
//   Kerberos e SSSD, entrar num domínio, conta de emergência local.
// - lx-cifragem-e-assinaturas: LUKS e cabeçalho, desbloqueio no boot, GnuPG para cifrar, assinar
//   e verificar, revogação, onde guardar segredo de serviço. LPIC 110.3.
// - lx-auditoria-e-integridade: `last`, `lastb`, `who`, auditd e regras pequenas, AIDE, fail2ban,
//   log fora da máquina, preservar evidência. LPIC 110.1.
export const LX_FASE_07: Topic[] = [];
