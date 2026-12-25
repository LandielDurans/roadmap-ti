import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-discos-e-particoes: `lsblk`, `blkid`, nomes por UUID, GPT e MBR, `fdisk`, `parted`,
//   partição EFI, alinhamento. LPIC 104.1; RHCSA: partições GPT.
// - lx-sistemas-de-arquivos: ext4, XFS, Btrfs e VFAT; `mkfs`, `mount`, opções, `/etc/fstab`,
//   unidade de montagem, swap, `df` e inodes, `fsck` e `xfs_repair`. LPIC 104.1 a 104.3; RHCSA:
//   montar por UUID ou rótulo e criar swap.
// - lx-lvm: PV, VG, LV, aumentar volume e sistema de arquivos, snapshot, thin, trocar disco com
//   `pvmove`. RHCSA: criar e estender volumes.
// - lx-raid-e-saude-do-disco: níveis 0, 1, 5, 6 e 10, `mdadm`, disco reserva, reconstrução,
//   SMART; RAID não é backup.
// - lx-tar-compactacao-e-rsync: `tar` com dono e permissão, `gzip`, `bzip2`, `xz`, `zstd`,
//   `cpio`; `rsync` com barra no fim, `--delete`, exclusões e ensaio. LPIC 103.3; RHCSA: arquivar
//   e transferir.
// - lx-backup-e-restauracao: o que copiar, três cópias, cópia fora da máquina e imutável, restic
//   ou Borg, cifragem, RPO e RTO, restauração cronometrada, dump de banco.
export const LX_FASE_04: Topic[] = [];
