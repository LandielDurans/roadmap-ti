import type { LessonProofs } from "../../proofs";

const P = "/srv/projeto";
const V = "/srv/visor";

const BIT = `sudo find ${P} -type d -exec chmod g+s {} +`;
const MOLDE = `sudo find ${P} -type d -exec setfacl -m d:g::rwX {} +`;
const PASSA = `sudo setfacl -m u:auditor:x ${P}`;
const LE = `sudo setfacl -R -m u:auditor:rX ${P}/publicado`;
const LERA = `sudo find ${P}/publicado -type d -exec setfacl -m d:u:auditor:rX {} +`;
const GRUDA = "sudo chmod +t /srv/entrega";

const LIMPA = "sudo chmod u-s /usr/local/bin/limpa-disco";
const VISOR = "sudo chmod g-s /var/tmp/.visor";

export const proofs: LessonProofs = {
  "a-pasta-que-aprende": {
    accept: [
      {
        answer: [
          `sudo chown :projeto ${P}/ata.txt ${P}/atas/abril.txt`,
          `sudo chmod 660 ${P}/ata.txt ${P}/atas/abril.txt`,
          `sudo chmod 2770 ${P} ${P}/atas`,
        ],
      },
      {
        answer: [
          `sudo find ${P} -type f -exec chgrp projeto {} \\;`,
          `sudo find ${P} -type f -exec chmod g+rw {} \\;`,
          `sudo chmod g+s ${P} ${P}/atas`,
        ],
      },
    ],
    reject: [
      {
        why: "conserta o que existe e a pasta não aprende",
        answer: [`sudo chgrp -R projeto ${P}`, `sudo chmod -R g+rwX ${P}`],
      },
      {
        why: "a subpasta antiga ficou sem o bit",
        answer: [`sudo chgrp -R projeto ${P}`, `sudo chmod -R g+rwX ${P}`, `sudo chmod g+s ${P}`],
      },
      {
        why: "o -R com número transforma texto em executável",
        answer: [`sudo chgrp -R projeto ${P}`, `sudo chmod -R 2770 ${P}`],
      },
      {
        why: "prepara o futuro e esquece os arquivos antigos",
        answer: [`sudo find ${P} -type d -exec chmod g+s {} +`],
      },
      {
        why: "resolve abrindo para todo mundo",
        answer: [`sudo chmod -R a+rwX ${P}`, `sudo find ${P} -type d -exec chmod g+s {} +`],
      },
    ],
  },
  "o-que-surgiu-na-lista": {
    accept: [
      { answer: ["sudo chmod 755 /usr/local/bin/limpa-disco /var/tmp/.visor"] },
      {
        answer: ["sudo chmod 0 /usr/local/bin/limpa-disco", "sudo chmod a=,ug-s /var/tmp/.visor"],
      },
    ],
    reject: [
      { why: "procurou só SUID e não viu o do grupo", answer: [LIMPA] },
      {
        why: "apaga a prova",
        answer: ["sudo rm /usr/local/bin/limpa-disco /var/tmp/.visor"],
      },
      {
        why: "tira o bit de tudo o que é novo, e quebra o ssh",
        answer: [
          LIMPA,
          VISOR,
          "sudo chmod g-s /usr/bin/ssh-agent",
          "sudo chmod u-s /usr/lib/openssh/ssh-keysign",
        ],
      },
      {
        why: "tira o bit do sistema inteiro",
        answer: ["sudo find / -xdev -type f -perm /6000 -exec chmod ug-s {} +"],
      },
      {
        why: "muda o arquivo de lugar com o bit junto",
        answer: [`sudo mv /var/tmp/.visor ${V}`, LIMPA],
      },
    ],
  },
  "duas-pastas-e-uma-visita": {
    accept: [
      // Grupo nomeado no molde, sem SGID.
      {
        answer: [
          `sudo find ${P} -type d -exec setfacl -m d:g:projeto:rwX {} +`,
          PASSA,
          LE,
          LERA,
          "sudo chmod 1770 /srv/entrega",
        ],
      },
      // Tudo numa entrada só, e a entrega com SGID também.
      {
        answer: [
          `sudo chmod g+s ${P} ${P}/publicado ${P}/publicado/anexos`,
          `sudo setfacl -d -m g::rwx ${P}`,
          `sudo setfacl -m u:auditor:rx,d:u:auditor:rx,d:g::rwx ${P}/publicado ${P}/publicado/anexos`,
          `sudo setfacl -m u:auditor:r ${P}/publicado/edital.txt ${P}/publicado/anexos/mapa.txt`,
          `sudo setfacl -m u:auditor:--x ${P}`,
          "sudo chmod 3770 /srv/entrega",
        ],
      },
    ],
    reject: [
      {
        why: "só o SGID: com umask 022 o grupo não grava",
        answer: [BIT, PASSA, LE, LERA, GRUDA],
      },
      { why: "só o molde do grupo, sem o SGID", answer: [MOLDE, PASSA, LE, LERA, GRUDA] },
      {
        why: "as subpastas antigas ficaram de fora",
        answer: [`sudo chmod g+s ${P}`, `sudo setfacl -m d:g::rwX ${P}`, PASSA, LE, LERA, GRUDA],
      },
      { why: "o auditor não atravessa a pasta de cima", answer: [BIT, MOLDE, LE, LERA, GRUDA] },
      { why: "o auditor não lê o que for criado", answer: [BIT, MOLDE, PASSA, LE, GRUDA] },
      {
        why: "a ACL vale só para o futuro",
        answer: [BIT, MOLDE, PASSA, LERA, GRUDA],
      },
      {
        why: "o auditor lista o projeto inteiro",
        answer: [BIT, MOLDE, `sudo setfacl -m u:auditor:rx ${P}`, LE, LERA, GRUDA],
      },
      {
        why: "um chmod depois da ACL abaixa o teto do auditor e do grupo",
        answer: [BIT, MOLDE, PASSA, LE, LERA, GRUDA, `sudo chmod g-rwx ${P}/publicado/edital.txt`],
      },
      {
        why: "põe o auditor no grupo",
        answer: ["sudo usermod -aG projeto auditor", BIT, MOLDE, GRUDA],
      },
      {
        why: "abre para os outros, e o davi entra junto",
        answer: [
          BIT,
          MOLDE,
          `sudo chmod o+x ${P}`,
          `sudo chmod -R o+rX ${P}/publicado`,
          LERA,
          GRUDA,
        ],
      },
      { why: "um ainda apaga a entrega do outro", answer: [BIT, MOLDE, PASSA, LE, LERA] },
      {
        why: "protege a entrega impedindo todos de gravar",
        answer: [BIT, MOLDE, PASSA, LE, LERA, "sudo chmod 550 /srv/entrega"],
      },
    ],
  },
};
