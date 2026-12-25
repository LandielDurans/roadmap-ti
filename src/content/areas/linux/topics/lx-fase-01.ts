import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-arvore-de-diretorios: `pwd`, `cd`, `ls`, `tree`; caminho absoluto e relativo; FHS e a
//   fusão do `/usr`; `/proc`, `/sys`, `/dev`, `/run`. LPIC 104.7.
// - lx-arquivos-e-links: `cp`, `mv`, `rm`, `mkdir`, `touch`, `file`, `stat`, curingas, `dd`;
//   inode, link físico e simbólico; por que apagar arquivo aberto não libera espaço. LPIC 103.3 e
//   104.6.
// - lx-editor-de-texto: modos do Vim, mover, editar, buscar, substituir, sair; nano; `EDITOR`.
//   LPIC 103.8.
// - lx-usuarios-e-grupos: `useradd`, `usermod`, `userdel`, `groupadd`, `passwd`, `chage`,
//   `getent`, `/etc/skel`; conta de serviço; formato de `/etc/passwd`, `/etc/shadow` e
//   `/etc/group`. LPIC 107.1; RHCSA: usuários e validade de senha.
// - lx-permissoes: `rwx` em arquivo e em diretório, octal e simbólico, `chown`, `chgrp`, `umask`,
//   leitura de um `Permission denied`. LPIC 104.5; RHCSA: corrigir permissão.
// - lx-permissoes-especiais-e-acl: SUID, SGID, sticky, `getfacl`, `setfacl`, ACL padrão, máscara,
//   `chattr`; achar SUID com `find`. LPIC 110.1.
// - lx-root-e-sudo: `su`, `sudo`, `visudo`, `/etc/sudoers.d`, regras por comando, por que editor
//   e paginador em regra viram root; registro de uso. LPIC 110.1; RHCSA: acesso privilegiado.
export const LX_FASE_01: Topic[] = [];
