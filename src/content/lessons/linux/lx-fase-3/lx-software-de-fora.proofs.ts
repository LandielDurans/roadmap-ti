import type { LessonProofs } from "../../proofs";

const PASTAS = "sudo mkdir -p /opt/etiqueta/2.0.3 /opt/etiqueta/2.1.0";
const GUARDA = "sudo install -m 755 /usr/local/bin/etiqueta /opt/etiqueta/2.0.3/etiqueta";
const BOA = "~/baixados/etiqueta-2.1.0-linux-amd64.1";
const CORTADA = "~/baixados/etiqueta-2.1.0-linux-amd64";
const poe = (origem: string) => `sudo install -m 755 ${origem} /opt/etiqueta/2.1.0/etiqueta`;
const LINK = "sudo ln -sfn /opt/etiqueta/2.1.0/etiqueta /usr/local/bin/etiqueta";

const PARA = "sudo systemctl disable --now sensor";
const UNIDADE = "sudo rm /etc/systemd/system/sensor.service";
const RELOAD = "sudo systemctl daemon-reload";
const LISTA = "xargs -a ~/sensor-1.4/instalados.txt sudo rm";
const PASTA = "sudo rmdir /usr/local/share/sensor";
const INDICE = "sudo rm /etc/ld.so.conf.d/sensor.conf && sudo ldconfig";

const BIBLIOTECA = [
  "LD_LIBRARY_PATH",
  "/usr/local/lib/moeda",
  "ldconfig",
  "ldconfig -p",
  "objdump -p",
];
/** O gabarito das bibliotecas com uma lacuna trocada. */
const com = (lacuna: number, valor: string) =>
  BIBLIOTECA.map((v, i) => (i === lacuna - 1 ? valor : v));

export const proofs: LessonProofs = {
  "qual-ele-reclama": {
    accept: [{ answer: "libpq.so.5" }],
    reject: [
      { answer: "libmoeda.so.1", why: "essa ele achou na pasta apontada" },
      { answer: "libpq", why: "o carregador pede o nome com o número" },
    ],
  },
  "teste-e-depois-registre": {
    accept: [
      { answer: BIBLIOTECA },
      { answer: com(3, "/sbin/ldconfig") },
      { answer: com(5, "readelf -d") },
    ],
    reject: [
      { answer: com(1, "PATH"), why: "o `PATH` é de programas, e não de bibliotecas" },
      {
        answer: com(2, "/usr/local/lib/moeda/libmoeda.so.1"),
        why: "o arquivo guarda a pasta, e não a biblioteca",
      },
      { answer: com(4, "ldconfig"), why: "sem o `-p` ele refaz o índice em vez de mostrar" },
      { answer: com(5, "ldd"), why: "pode executar o arquivo suspeito" },
    ],
  },
  "uma-pasta-por-versao": {
    accept: [
      { answer: [PASTAS, GUARDA, poe(BOA), LINK] },
      {
        answer: [
          PASTAS,
          "sudo mv /usr/local/bin/etiqueta /opt/etiqueta/2.0.3/",
          `sudo cp ${BOA} /opt/etiqueta/2.1.0/etiqueta`,
          "sudo chmod 755 /opt/etiqueta/2.1.0/etiqueta",
          "sudo ln -s ../../../opt/etiqueta/2.1.0/etiqueta /usr/local/bin/etiqueta",
        ],
      },
      {
        answer: [
          PASTAS,
          GUARDA,
          `sudo mv ${BOA} /opt/etiqueta/2.1.0/etiqueta`,
          "sudo chown -R root:root /opt/etiqueta && sudo chmod 755 /opt/etiqueta/2.1.0/etiqueta",
          LINK,
        ],
      },
    ],
    reject: [
      { answer: [PASTAS, GUARDA, poe(CORTADA), LINK], why: "instalou o download cortado" },
      {
        answer: [
          "cd ~/baixados && sha256sum etiqueta-2.1.0-linux-amd64 > SHA256SUMS && sha256sum -c SHA256SUMS",
          PASTAS,
          GUARDA,
          poe(CORTADA),
          LINK,
        ],
        why: "refez a soma a partir do arquivo ruim: ela passa a dizer OK",
      },
      { answer: [PASTAS, poe(BOA), LINK], why: "o link apagou a única cópia da 2.0.3" },
      {
        answer: [PASTAS, GUARDA, poe(BOA), `sudo install -m 755 ${BOA} /usr/local/bin/etiqueta`],
        why: "copiou para `/usr/local/bin` em vez de criar o link",
      },
      {
        answer: [
          PASTAS,
          GUARDA,
          `sudo mv ${BOA} /opt/etiqueta/2.1.0/etiqueta`,
          "chmod 755 /opt/etiqueta/2.1.0/etiqueta",
          LINK,
        ],
        why: "o `mv` levou a ana como dona do programa",
      },
      {
        answer: [PASTAS, GUARDA, poe(BOA), LINK, "sudo chmod -R 777 /opt/etiqueta"],
        why: "qualquer conta troca o programa que todos rodam",
      },
      {
        answer: [PASTAS, GUARDA, `sudo install -m 700 ${BOA} /opt/etiqueta/2.1.0/etiqueta`, LINK],
        why: "só o root consegue usar",
      },
    ],
  },
  "tirar-sem-deixar-rastro": {
    accept: [
      { answer: [PARA, UNIDADE, RELOAD, LISTA, PASTA, INDICE] },
      {
        answer: [
          "sudo systemctl stop sensor",
          "sudo systemctl disable sensor",
          'while read -r f; do sudo rm "$f"; done < ~/sensor-1.4/instalados.txt',
          "sudo rm -r /usr/local/share/sensor",
          "sudo rm /etc/ld.so.conf.d/sensor.conf /etc/systemd/system/sensor.service",
          RELOAD,
        ],
      },
    ],
    reject: [
      { answer: [UNIDADE, RELOAD, LISTA, PASTA, INDICE], why: "o processo continua na memória" },
      {
        answer: ["sudo systemctl stop sensor", UNIDADE, RELOAD, LISTA, PASTA, INDICE],
        why: "sobrou o link que chama o serviço no boot",
      },
      { answer: [PARA, LISTA, PASTA, INDICE], why: "deixou a unidade apontando para o vazio" },
      { answer: [PARA, UNIDADE, RELOAD, LISTA, INDICE], why: "deixou a pasta vazia" },
      { answer: [PARA, UNIDADE, RELOAD, LISTA, PASTA], why: "esqueceu o que foi criado à mão" },
      {
        answer: [
          PARA,
          UNIDADE,
          RELOAD,
          "sudo rm -rf /usr/local/bin/* /usr/local/lib/* /usr/local/share/*",
          INDICE,
        ],
        why: "o curinga levou o `painel`",
      },
      {
        answer: [
          PARA,
          "sudo find / -xdev -name '*sensor*' -not -path '/home/*' -not -path '/proc/*' -prune -exec rm -rf {} +",
          RELOAD,
        ],
        why: "apagou por nome e levou as leituras do cliente",
      },
    ],
  },
  "o-instalador-do-painel": {
    accept: [{ answer: ["10", "14", "15", "17", "18"] }],
    reject: [
      { answer: ["10", "14", "15", "18"], why: "não viu a chave aceita para tudo" },
      { answer: ["14", "15", "17", "18"], why: "o `||` anula a conferência da soma" },
      { answer: ["10", "12", "14", "15", "17", "18"], why: "criar a conta do serviço é o certo" },
      { answer: ["10", "14", "15", "17", "18", "27"], why: "o `daemon-reload` é normal" },
    ],
  },
};
