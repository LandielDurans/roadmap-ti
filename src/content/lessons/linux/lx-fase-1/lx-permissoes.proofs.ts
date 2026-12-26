import type { LessonProofs } from "../../proofs";

const DOCS = "/srv/projeto/docs";
const FILES = `${DOCS}/plano.txt ${DOCS}/orcamento.txt`;

export const proofs: LessonProofs = {
  "mural-que-lista-e-nao-abre": {
    accept: [
      { answer: ["chmod 755 /srv/mural"] },
      { answer: ["cd /srv", "chmod a+rx mural"] },
      // Pelo grupo, sem abrir para os outros.
      { answer: ["sudo chgrp caio /srv/mural", "chmod 750 /srv/mural"] },
    ],
    reject: [
      { why: "o caio passa a criar e apagar avisos", answer: ["chmod 777 /srv/mural"] },
      { why: "mexe nos arquivos e a pasta continua barrando", answer: ["chmod 777 /srv/mural/*"] },
      { why: "o caio vira dono do mural", answer: ["sudo chown caio /srv/mural"] },
      { why: "você perde a gravação na própria pasta", answer: ["chmod 555 /srv/mural"] },
    ],
  },
  "configuracao-com-senha": {
    accept: [
      {
        answer: [
          "sudo chmod u=rw,g=r,o= /srv/loja/config.ini",
          "sudo chgrp loja /srv/loja/config.ini",
          "sudo chown root /srv/loja/config.ini",
        ],
      },
      {
        answer: [
          "sudo chown root:loja /srv/loja/config.ini",
          "sudo chmod 440 /srv/loja/config.ini",
        ],
      },
    ],
    reject: [
      {
        why: "o serviço é dono e pode trocar a configuração",
        answer: [
          "sudo chown loja:loja /srv/loja/config.ini",
          "sudo chmod 600 /srv/loja/config.ini",
        ],
      },
      {
        why: "a conta loja não consegue ler",
        answer: [
          "sudo chown root:root /srv/loja/config.ini",
          "sudo chmod 600 /srv/loja/config.ini",
        ],
      },
      {
        why: "qualquer conta lê a senha",
        answer: [
          "sudo chown root:loja /srv/loja/config.ini",
          "sudo chmod 644 /srv/loja/config.ini",
        ],
      },
      {
        why: "o grupo grava",
        answer: [
          "sudo chown root:loja /srv/loja/config.ini",
          "sudo chmod 660 /srv/loja/config.ini",
        ],
      },
      { why: "o dono continua sendo a ana", answer: ["chmod 640 /srv/loja/config.ini"] },
    ],
  },
  "desfaca-o-777": {
    accept: [
      {
        answer: ["chmod -R a-x,u=rwX,g=rX,o= /srv/site", "chmod ug+x /srv/site/bin/publicar.sh"],
      },
      {
        answer: [
          "cd /srv/site",
          "find . -type f -print0 | xargs -0 chmod 640",
          "chmod 750 . bin css img bin/publicar.sh",
        ],
      },
    ],
    reject: [
      { why: "os arquivos ficam executáveis", answer: ["chmod -R 750 /srv/site"] },
      {
        why: "o X maiúsculo mantém o x que o 777 deixou",
        answer: ["chmod -R u=rwX,g=rX,o= /srv/site"],
      },
      {
        why: "o programa perde o x",
        answer: [
          "find /srv/site -type d -exec chmod 750 {} +",
          "find /srv/site -type f -exec chmod 640 {} +",
        ],
      },
      {
        why: "o arquivo com espaço no nome fica para trás",
        answer: [
          "find /srv/site -type d -exec chmod 750 {} +",
          'for f in $(find /srv/site -type f); do chmod 640 "$f"; done',
          "chmod 750 /srv/site/bin/publicar.sh",
        ],
      },
    ],
  },
  "quatro-defeitos-no-projeto": {
    accept: [
      {
        answer: [
          "sudo chmod g+x /srv/projeto",
          `sudo chmod g-w ${DOCS}`,
          `sudo chown bia ${DOCS}/plano.txt`,
          `sudo chmod g=r,o= ${DOCS}/orcamento.txt`,
        ],
      },
      {
        answer: [
          "sudo chown -R bia:projeto /srv/projeto",
          "sudo chmod -R u=rwX,g=rX,o= /srv/projeto",
        ],
      },
    ],
    reject: [
      { why: "abre tudo para todos", answer: ["sudo chmod -R 777 /srv/projeto"] },
      {
        why: "os documentos ficam executáveis",
        answer: ["sudo chown -R bia /srv/projeto", "sudo chmod -R 750 /srv/projeto"],
      },
      {
        why: "o davi atravessa a pasta e lista docs",
        answer: [
          "sudo chmod 751 /srv/projeto",
          `sudo chmod 755 ${DOCS}`,
          `sudo chown bia ${DOCS}/plano.txt`,
          `sudo chmod 640 ${FILES}`,
        ],
      },
      {
        why: "o caio ainda apaga arquivos em docs",
        answer: [
          "sudo chmod 750 /srv/projeto",
          `sudo chown bia ${DOCS}/plano.txt`,
          `sudo chmod 640 ${FILES}`,
        ],
      },
      {
        why: "a bia edita pelo grupo, e o caio também",
        answer: [`sudo chmod 750 /srv/projeto ${DOCS}`, `sudo chmod 660 ${FILES}`],
      },
      {
        why: "o plano continua sem a bia como dona",
        answer: [`sudo chmod 750 /srv/projeto ${DOCS}`, `sudo chmod 640 ${FILES}`],
      },
    ],
  },
};
