import type { LessonProofs } from "../../proofs";

const TRES = "sudo parted -s /dev/sdc mklabel gpt mkpart copias ext4 1MiB 3GiB";
const SALVA = "sudo sfdisk -d /dev/sdb > ~/tabela.txt";
const roteiro = (um: string, dois: string) =>
  `printf 'label: gpt\\n${um}\\n${dois}\\n' | sudo sfdisk /dev/sdb`;

export const proofs: LessonProofs = {
  "qual-deles-e-o-novo": {
    accept: [{ answer: ["4"] }],
    reject: [
      { answer: ["2"], why: "seguiu a letra do chamado, e é o disco dos contratos" },
      { answer: ["2", "4"], why: "os dois têm o mesmo tamanho e modelo, e só um tem a série" },
      { answer: ["3"], why: "é uma partição, com dados" },
    ],
  },
  "o-que-o-mbr-nao-alcanca": {
    accept: [{ answer: "1.64" }, { answer: "1,638" }],
    reject: [
      { answer: "2", why: "respondeu o que cabe, e não o que sobra" },
      { answer: "3.64", why: "respondeu o disco inteiro" },
      { answer: "1.8", why: "subtraiu 2 TiB de 4 TB em unidades diferentes" },
    ],
  },
  "quantas-ficaram-no-disco": {
    accept: [{ answer: "a: 0\nb: 2\nb: 2\nb: 1\nb: 0" }],
    reject: [
      { answer: "a: 1\nb: 2\nb: 2\nb: 1\nb: 0", why: "contou o rascunho que o `q` jogou fora" },
      { answer: "a: 0\nb: 2\nb: 1\nb: 0\nb: 0", why: "achou que o `d` já apaga" },
      { answer: "a: 0\nb: 2\nb: 2\nb: 1\nb: 1", why: "achou que o `parted` pede confirmação" },
    ],
  },
  "o-chamado-diz-sdb": {
    accept: [
      { answer: [TRES] },
      { answer: ["printf 'label: gpt\\nsize=3G\\n' | sudo sfdisk /dev/sdc"] },
      { answer: ["sudo fdisk /dev/sdc", "g", "n", "", "", "+3G", "w"] },
      // Olhou dentro do outro disco antes de decidir, e deixou montado.
      { answer: ["sudo mount /dev/sdb1 /mnt", "ls -R /mnt", TRES] },
      { answer: ["sudo parted -s /dev/sdc mklabel gpt mkpart copias 2048s 6293503s"] },
    ],
    reject: [
      {
        answer: ["sudo parted -s /dev/sdb mklabel gpt mkpart copias ext4 1MiB 3GiB"],
        why: "obedeceu à letra do chamado e apagou os contratos",
      },
      {
        answer: ["sudo sfdisk -d /dev/sdb | sudo sfdisk /dev/sdc"],
        why: "copiou o desenho do outro disco, que não tem 3 GiB",
      },
      {
        answer: ["sudo parted -s /dev/sdc mklabel msdos mkpart primary ext4 1MiB 3GiB"],
        why: "MBR no lugar de GPT",
      },
      {
        answer: ["sudo parted -s /dev/sdc mklabel gpt mkpart copias ext4 1MiB 100%"],
        why: "tomou o disco inteiro",
      },
      {
        answer: ["printf 'label: gpt\\nstart=4095, size=3G\\n' | sudo sfdisk /dev/sdc"],
        why: "começo desalinhado",
      },
      {
        answer: ["sudo fdisk /dev/sdc", "g", "n", "", "", "+3G", "q"],
        why: "saiu com `q`, e nada foi gravado",
      },
      { answer: [TRES, "sudo mkfs.ext4 -q /dev/sdb1", "y"], why: "formatou os contratos" },
      { answer: [TRES, "sudo mkfs.ext4 -q /dev/sdc1"], why: "formatou o disco novo" },
    ],
  },
  "antes-e-depois-do-susto": {
    accept: [
      { answer: ["-n", "-d", "<", "partprobe"] },
      { answer: ["--no-act", "--dump", "<", "partprobe"] },
    ],
    reject: [
      { answer: ["-a", "-d", "<", "partprobe"], why: "`-a` apaga as assinaturas" },
      { answer: ["-n", "-d", ">", "partprobe"], why: "esvazia a única cópia da tabela" },
      { answer: ["-n", "-l", "<", "partprobe"], why: "`-l` é para gente ler, e não volta" },
    ],
  },
  "o-desenho-para-doze": {
    accept: [
      { answer: [roteiro("size=512M, type=U", "size=4G, type=L"), SALVA] },
      // Apagou e devolveu pela cópia: o tipo EFI volta junto.
      {
        answer: [
          roteiro("size=512M, type=U", "size=4G, type=L"),
          SALVA,
          "sudo wipefs -a /dev/sdb",
          "sudo sfdisk /dev/sdb < ~/tabela.txt",
        ],
      },
      { answer: [roteiro(",512M,U", ",4G,L"), "sudo sfdisk --dump /dev/sdb | tee tabela.txt"] },
      {
        answer: [
          "sudo parted -s /dev/sdb mklabel gpt",
          "sudo parted -s /dev/sdb mkpart EFI fat32 1MiB 513MiB",
          "sudo parted -s /dev/sdb set 1 esp on",
          "sudo parted -s /dev/sdb mkpart dados ext4 513MiB 4609MiB",
          SALVA,
        ],
      },
      {
        answer: [
          "sudo fdisk /dev/sdb",
          ...["g", "n", "", "", "+512M", "t", "1", "n", "", "", "+4G", "w"],
          SALVA,
        ],
      },
    ],
    reject: [
      {
        answer: [roteiro("size=512M, type=L", "size=4G, type=L"), SALVA],
        why: "a partição 1 ficou com o tipo comum",
      },
      {
        answer: [roteiro("size=512M, type=U", "type=L"), SALVA],
        why: "a segunda tomou o resto do disco",
      },
      {
        answer: [roteiro("size=4G, type=L", "size=512M, type=U"), SALVA],
        why: "a ordem das partições trocada",
      },
      { answer: [roteiro("size=512M, type=U", "size=4G, type=L")], why: "não guardou a tabela" },
      {
        answer: [
          roteiro("size=512M, type=U", "size=4G, type=L"),
          "sudo fdisk -l /dev/sdb > ~/tabela.txt",
        ],
        why: "guardou a listagem para gente ler, que o `sfdisk` não recebe de volta",
      },
      {
        answer: [
          "sudo parted -s /dev/sdb mklabel gpt mkpart EFI fat32 1MiB 513MiB set 1 esp on",
          SALVA,
          "sudo parted -s /dev/sdb mkpart dados ext4 513MiB 4609MiB",
        ],
        why: "guardou a tabela antes de terminar",
      },
      {
        answer: [roteiro("start=4095, size=512M, type=U", "size=4G, type=L"), SALVA],
        why: "a primeira começa no setor 4095",
      },
      {
        answer: [
          "printf 'label: dos\\nsize=512M, type=U\\nsize=4G, type=L\\n' | sudo sfdisk /dev/sdb",
          SALVA,
        ],
        why: "MBR no lugar de GPT",
      },
    ],
  },
  "o-roteiro-que-ia-rodar-hoje": {
    accept: [{ answer: ["8", "10", "16", "18"] }],
    reject: [
      { answer: ["10", "16", "18"], why: "não viu que só o disco inteiro é conferido" },
      { answer: ["8", "10", "14", "16", "18"], why: "o `|| true` ali é de propósito" },
      { answer: ["5", "8", "10", "16", "18"], why: "o disco vem da série, como a aula pede" },
    ],
  },
};
