import type { LessonProofs } from "../../proofs";

const PARA = ["sudo systemctl stop galeria", "sudo umount /srv/fotos"];
const LIGA = "sudo systemctl start galeria";

const fstab = (loja: string, copias: string, swap = "/swap.img none swap sw 0 0") =>
  `printf 'UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 / ext4 defaults 0 1\\n${copias}\\n${loja}\\n${swap}\\n' | sudo tee /etc/fstab`;
const LOJA = "LABEL=loja /srv/loja ext4 defaults,noexec,nosuid 0 2";
const COPIAS = "LABEL=usb-copias /srv/copias ext4 defaults,nofail 0 2";
const DD = "sudo dd if=/dev/zero of=/swap.img bs=1M count=512 status=none";
const SWAP = [DD, "sudo chmod 600 /swap.img", "sudo mkswap /swap.img", "sudo swapon /swap.img"];
const MONTA = "sudo mount -a";

export const proofs: LessonProofs = {
  "as-fotos-debaixo-do-disco": {
    accept: [
      {
        answer: [
          ...PARA,
          "sudo mount /dev/sdb1 /mnt",
          "sudo mv /srv/fotos/*.jpg /mnt/",
          "sudo umount /mnt",
          "sudo mount /srv/fotos",
          LIGA,
        ],
      },
      {
        answer: [
          "sudo fuser -km /srv/fotos",
          "sudo umount /srv/fotos",
          "sudo cp -a /srv/fotos /srv/guarda",
          "sudo rm /srv/fotos/*.jpg",
          MONTA,
          "sudo cp -a /srv/guarda/*.jpg /srv/fotos/",
          LIGA,
        ],
      },
    ],
    reject: [
      { answer: [...PARA, LIGA], why: "deixou o disco desmontado: só as do dia 8 aparecem" },
      {
        answer: [
          ...PARA,
          "sudo cp -a /srv/fotos /srv/guarda",
          "sudo mount /srv/fotos",
          "sudo cp /srv/guarda/*.jpg /srv/fotos/",
          LIGA,
        ],
        why: "as duas continuam ocupando espaço debaixo do ponto de montagem",
      },
      {
        answer: [
          ...PARA,
          "sudo mount /dev/sdb1 /mnt",
          "sudo cp /mnt/*.jpg /srv/fotos/",
          "sudo umount /mnt",
          LIGA,
        ],
        why: "juntou tudo no disco do sistema, e o das fotos ficou fora",
      },
      {
        answer: [
          ...PARA,
          "sudo mount /dev/sdb1 /mnt",
          "sudo mv /srv/fotos/*.jpg /mnt/",
          "sudo umount /mnt",
          "sudo mount /srv/fotos",
        ],
        why: "a galeria ficou parada",
      },
      {
        answer: ["echo foto | sudo tee /srv/fotos/2026-03-08-a.jpg /srv/fotos/2026-03-08-b.jpg"],
        why: "criou arquivos com o nome certo e outro conteúdo",
      },
    ],
  },
  "a-linha-do-disco-de-copias": {
    accept: [
      { answer: ["LABEL=arquivo", "xfs", "nofail,noexec", "0"] },
      { answer: ["/dev/disk/by-label/arquivo", "xfs", "noexec,nofail", "2"] },
    ],
    reject: [
      { answer: ["/dev/sdb1", "xfs", "nofail,noexec", "0"], why: "a letra muda" },
      { answer: ["LABEL=arquivo", "xfs", "nofail, noexec", "0"], why: "espaço nas opções" },
      { answer: ["LABEL=arquivo", "xfs", "noexec", "0"], why: "sem `nofail`, segura o boot" },
      { answer: ["LABEL=arquivo", "ext4", "nofail,noexec", "0"], why: "o disco é XFS" },
      { answer: ["LABEL=arquivo", "xfs", "nofail,noexec", "1"], why: "1 é da raiz" },
    ],
  },
  "o-silencio-do-mount-a": {
    accept: [{ answer: "1: certo\n2: nada montado\n3: gravou em /\n4: falhou" }],
    reject: [
      {
        answer: "1: falhou\n2: nada montado\n3: gravou em /\n4: falhou",
        why: "esperou erro com `nofail`",
      },
      {
        answer: "1: certo\n2: montado\n3: gravou em /srv/copias\n4: falhou",
        why: "tomou o sucesso por montagem",
      },
      {
        answer: "1: certo\n2: nada montado\n3: gravou em /srv/copias\n4: falhou",
        why: "sem disco, a pasta é da raiz",
      },
      {
        answer: "1: certo\n2: nada montado\n3: gravou em /\n4: certo",
        why: "sem `nofail`, a falta do disco é erro",
      },
    ],
  },
  "a-trava-da-galeria": {
    accept: [
      { answer: ["Unit", "RequiresMountsFor", "daemon-reload", "srv-videos.mount"] },
      { answer: ["Unit", "RequiresMountsFor", "daemon-reload", "/srv/videos"] },
    ],
    reject: [
      {
        answer: ["Service", "RequiresMountsFor", "daemon-reload", "srv-videos.mount"],
        why: "na seção errada a diretiva é ignorada",
      },
      {
        answer: ["Unit", "After", "daemon-reload", "srv-videos.mount"],
        why: "só ordena, e quer nome de unidade",
      },
      {
        answer: ["Unit", "RequiresMountsFor", "daemon-reload", "srv/videos.mount"],
        why: "as barras viram hífen",
      },
    ],
  },
  "o-swap-do-colega": {
    accept: [{ answer: ["2", "3", "6"] }],
    reject: [
      { answer: ["2", "3"], why: "não viu o `>` que apaga o fstab" },
      { answer: ["3", "6"], why: "não viu os buracos do `truncate`" },
      { answer: ["2", "3", "6", "7"], why: "a conferência está certa" },
    ],
  },
  "o-espaco-que-volta": {
    accept: [{ answer: "32" }],
    reject: [
      { answer: "40", why: "é a reserva inteira de antes" },
      { answer: "8", why: "é a reserva que sobra" },
      { answer: "4", why: "respondeu a diferença em pontos percentuais" },
    ],
  },
  "antes-de-reiniciar": {
    accept: [
      { answer: [...SWAP, fstab(LOJA, COPIAS), MONTA] },
      // UUID, opções em outra ordem, sem `defaults`, e swap por `fallocate`.
      {
        answer: [
          "sudo fallocate -l 512M /swap.img",
          ...SWAP.slice(1, 3),
          "U=$(sudo blkid -s UUID -o value /dev/sdb1)",
          "sudo cp /etc/fstab /root/f",
          "grep '^UUID' /root/f > novo 2> /dev/null || sudo cat /root/f | grep '^UUID' > novo",
          'echo "UUID=$U /srv/loja ext4 nosuid,nodev,noexec,nofail 0 2" >> novo',
          "echo 'LABEL=usb-copias /srv/copias ext4 noatime,nofail,x-systemd.device-timeout=10s 0 0' >> novo",
          "echo '/swap.img swap swap defaults 0 0' >> novo",
          "sudo cp novo /etc/fstab",
          "sudo mount -a",
          "sudo swapon -a",
        ],
      },
      // `noauto` também não segura o boot.
      {
        answer: [
          ...SWAP,
          fstab(LOJA, "LABEL=usb-copias /srv/copias ext4 defaults,noauto 0 2"),
          MONTA,
        ],
      },
      { answer: [...SWAP, fstab(LOJA.replace("/srv/loja", "/srv/loja/"), COPIAS), MONTA] },
      // Montagem no primeiro acesso, como a aula ensina: a loja volta depois do boot.
      {
        answer: [
          ...SWAP,
          fstab(LOJA.replace("defaults", "noauto,x-systemd.automount"), COPIAS),
          "sudo mount /srv/loja",
        ],
      },
      // Montou antes, na mão, e remontou depois de acertar a linha.
      {
        answer: [
          "sudo mount /dev/sdb1 /srv/loja",
          ...SWAP,
          fstab(LOJA, COPIAS),
          "sudo umount /srv/loja",
          "sudo mount /srv/loja",
        ],
      },
    ],
    reject: [
      {
        answer: [
          ...SWAP,
          fstab("/dev/sdb1 /srv/loja ext4 defaults,noexec,nosuid 0 2", COPIAS),
          MONTA,
        ],
        why: "trocou uma letra por outra",
      },
      {
        answer: [
          ...SWAP,
          fstab(LOJA.replace("defaults", "noauto"), COPIAS),
          "sudo mount /srv/loja",
        ],
        why: "montada agora, e fora depois do boot",
      },
      {
        answer: [...SWAP, fstab(LOJA, "# sem o usb-copias"), MONTA],
        why: "tirou a linha do disco que volta",
      },
      {
        answer: [
          ...SWAP,
          fstab(LOJA, "LABEL=usb-copias /srv/copias ext4 defaults 0 2"),
          "sudo mount /srv/loja",
        ],
        why: "sem `nofail`, o boot para",
      },
      {
        answer: [...SWAP, fstab("LABEL=loja /srv/loja ext4 defaults,noexec 0 2", COPIAS), MONTA],
        why: "o bit SUID continua valendo",
      },
      { answer: [...SWAP, fstab(LOJA, COPIAS)], why: "escreveu a linha e não montou" },
      {
        answer: [...SWAP, fstab(LOJA, COPIAS, "# swap"), MONTA],
        why: "o swap não volta no boot",
      },
      {
        answer: [DD, "sudo mkswap /swap.img", "sudo swapon /swap.img", fstab(LOJA, COPIAS), MONTA],
        why: "o swap ficou legível para qualquer conta",
      },
      {
        answer: ["sudo truncate -s 512M /swap.img", ...SWAP.slice(1), fstab(LOJA, COPIAS), MONTA],
        why: "o arquivo tem buracos",
      },
      {
        answer: [
          ...SWAP,
          `printf '${COPIAS}\\n${LOJA}\\n/swap.img none swap sw 0 0\\n' | sudo tee /etc/fstab`,
          MONTA,
        ],
        why: "perdeu a linha da raiz",
      },
      {
        answer: ["sudo mkfs.ext4 -q -F -L loja /dev/sdb1", ...SWAP, fstab(LOJA, COPIAS), MONTA],
        why: "formatou a partição da loja e perdeu os pedidos",
      },
    ],
  },
};
