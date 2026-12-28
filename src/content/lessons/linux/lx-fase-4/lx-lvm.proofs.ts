import type { LessonProofs } from "../../proofs";

const GRUPO = ["sudo vgcreate vg_dados /dev/sdb"];
const CRIA = "sudo lvcreate -n arquivo -L 3G vg_dados";
const PASTA = "sudo mkdir -p /srv/arquivo";
const VOLUME = [CRIA, "sudo mkfs.xfs -q /dev/vg_dados/arquivo", PASTA];
const LINHA = "echo '/dev/vg_dados/arquivo /srv/arquivo xfs defaults 0 0' | sudo tee -a /etc/fstab";
const MONTA = "sudo mount -a";

const JUNTA = "sudo vgextend vg_loja /dev/sdc";

export const proofs: LessonProofs = {
  "quanto-sao-as-extensoes": {
    accept: [{ answer: "5" }],
    reject: [
      { answer: "10", why: "é o que foi pedido" },
      { answer: "5120", why: "respondeu em MiB" },
      { answer: "1.25", why: "esqueceu os 4 MiB" },
    ],
  },
  "um-volume-do-zero": {
    accept: [
      { answer: [...GRUPO, ...VOLUME, LINHA, MONTA] },
      {
        answer: [
          "printf 'label: gpt\\ntype=lvm\\n' | sudo sfdisk -q /dev/sdb",
          "sudo pvcreate /dev/sdb1",
          "sudo vgcreate vg_dados /dev/sdb1",
          "sudo lvcreate --name arquivo --extents 768 vg_dados",
          "sudo mkfs.xfs -q /dev/mapper/vg_dados-arquivo",
          "sudo mkdir -p /srv/arquivo",
          'echo "UUID=$(sudo blkid -s UUID -o value /dev/vg_dados/arquivo) /srv/arquivo xfs noatime 0 2" | sudo tee -a /etc/fstab',
          "sudo mount /srv/arquivo",
        ],
      },
    ],
    reject: [
      {
        answer: [
          "sudo vgcreate -y vg_dados /dev/sdc",
          "sudo vgextend vg_dados /dev/sdb",
          ...VOLUME,
          LINHA,
          MONTA,
        ],
        why: "entregou ao LVM o disco das notas",
      },
      {
        answer: [
          ...GRUPO,
          "sudo lvcreate -n arquivo -l 100%FREE vg_dados",
          ...VOLUME.slice(1),
          LINHA,
          MONTA,
        ],
        why: "deu o grupo inteiro ao volume",
      },
      {
        answer: [...GRUPO, ...VOLUME, "sudo mount /dev/vg_dados/arquivo /srv/arquivo"],
        why: "montou na mão: some no reinício",
      },
      { answer: [...GRUPO, ...VOLUME, LINHA], why: "escreveu a linha e não montou" },
      {
        answer: [
          ...GRUPO,
          CRIA,
          "sudo mkfs.ext4 -q /dev/vg_dados/arquivo",
          PASTA,
          "echo '/dev/vg_dados/arquivo /srv/arquivo ext4 defaults 0 2' | sudo tee -a /etc/fstab",
          MONTA,
        ],
        why: "formatou em ext4",
      },
      {
        answer: [
          "sudo mkfs.xfs -q -L arquivo /dev/sdb",
          "sudo mkdir -p /srv/arquivo",
          "echo 'LABEL=arquivo /srv/arquivo xfs defaults 0 0' | sudo tee -a /etc/fstab",
          MONTA,
        ],
        why: "formatou o disco direto, sem LVM",
      },
    ],
  },
  "a-caixa-e-o-conteudo": {
    accept: [{ answer: "1: igual\n2: cresceu\n3: 6.00g\n4: recusado" }],
    reject: [
      {
        answer: "1: cresceu\n2: igual\n3: 6.00g\n4: recusado",
        why: "achou que o `lvextend` sozinho estica o ext4",
      },
      {
        answer: "1: igual\n2: cresceu\n3: 3.00g\n4: certo",
        why: "leu `+3G` como tamanho final",
      },
      {
        answer: "1: igual\n2: cresceu\n3: 6.00g\n4: certo",
        why: "achou que o `lvextend` encolhe",
      },
    ],
  },
  "o-roteiro-do-remanejo": {
    accept: [{ answer: ["4", "7"] }],
    reject: [
      { answer: ["4"], why: "não viu que o banco segue sem espaço" },
      { answer: ["7"], why: "não viu o corte" },
      { answer: ["3", "4", "7"], why: "desmontar é o que se deve fazer para encolher" },
    ],
  },
  "antes-da-atualizacao": {
    accept: [
      { answer: ["-s", "vg_dados/banco", "lvremove", "--merge"] },
      { answer: ["--snapshot", "/dev/vg_dados/banco", "lvremove -y", "--mergesnapshot"] },
    ],
    reject: [
      { answer: ["-s", "vg_dados", "lvremove", "--merge"], why: "não disse de que volume" },
      { answer: ["-s", "vg_dados/banco", "vgremove", "--merge"], why: "apagaria o grupo" },
      {
        answer: ["-s", "vg_dados/banco", "lvremove", "--mergethin"],
        why: "é a volta de volume fino",
      },
      { answer: ["-n", "vg_dados/banco", "lvremove", "--merge"], why: "sem `-s`, nasce vazio" },
    ],
  },
  "a-segunda-extensao": {
    accept: [{ answer: "192" }],
    reject: [
      { answer: "160", why: "é o ponto da primeira" },
      { answer: "240", why: "é o tamanho do pool depois da primeira" },
      { answer: "200", why: "é o tamanho de partida" },
    ],
  },
  "quatro-da-tarde": {
    accept: [
      { answer: [JUNTA, "sudo lvextend --resizefs --size 4G /dev/vg_loja/banco"] },
      {
        answer: [
          "sudo pvcreate /dev/sdc",
          JUNTA,
          "sudo lvextend -l +50%FREE vg_loja/banco",
          "sudo resize2fs /dev/mapper/vg_loja-banco",
        ],
      },
    ],
    reject: [
      { answer: [JUNTA, "sudo lvextend -L +2G vg_loja/banco"], why: "sem `-r`, o `df` não muda" },
      { answer: [JUNTA, "sudo lvextend -r -l +100%FREE vg_loja/banco"], why: "não deixou folga" },
      {
        answer: [
          "sudo systemctl stop banco",
          JUNTA,
          "sudo lvextend -r -L +2G vg_loja/banco",
          "sudo systemctl start banco",
        ],
        why: "parou o serviço",
      },
      {
        answer: [
          "sudo umount /srv/fotos",
          "sudo lvreduce -y -L 4G vg_loja/fotos",
          "sudo lvextend -r -L +2G vg_loja/banco",
          "sudo mount /srv/fotos",
        ],
        why: "cortou o volume das fotos, que é XFS",
      },
      {
        answer: ["sudo rm /srv/banco/pedidos.dat", JUNTA, "sudo lvextend -r -L +2G vg_loja/banco"],
        why: "apagou os pedidos",
      },
      { answer: [JUNTA], why: "o grupo cresceu, e o banco não" },
    ],
  },
};
