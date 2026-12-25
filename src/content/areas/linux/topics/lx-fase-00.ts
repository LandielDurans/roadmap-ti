import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-o-que-e-linux: kernel e espaço do usuário, distribuições e famílias, suporte longo e fim
//   de vida, licenças livres, onde o Linux roda. Primeiro tópico da área: não pressupõe nada.
// - lx-instalacao-e-laboratorio: máquina virtual, WSL e computador real; imagem conferida por
//   checksum; UEFI e particionamento na instalação; snapshot; uma máquina da família Debian e uma
//   da Red Hat na mesma rede isolada. LPIC 102.1 (desenho do disco).
// - lx-terminal-e-shell: emulador, shell e prompt; programa, opção, argumento; aspas e escape;
//   `type`, `which`, histórico, Tab, Ctrl+C e Ctrl+D; como o shell acha o comando no `PATH`. LPIC
//   103.1.
// - lx-ajuda-e-metodo: `man` e suas seções, `apropos`, `info`, `--help`, `/usr/share/doc`;
//   caderno de operação, hipótese antes do comando, cópia antes de editar; como usar IA sem rodar
//   comando que não entende. RHCSA: documentação do sistema.
export const LX_FASE_00: Topic[] = [];
