import type { LessonProofs } from "../../proofs";

const ENTRADA = "cd ~/entrada";
const DESTINO = "mkdir -p ~/arquivo/2025";
const NOTA = "mv 'nota fiscal 88.pdf' nota-88.pdf";

export const proofs: LessonProofs = {
  "arrume-a-pasta-de-entrada": {
    accept: [
      {
        answer: [
          "mkdir ~/arquivo",
          "mkdir ~/arquivo/2025",
          "mv ~/entrada/vendas-2025-??.csv ~/arquivo/2025",
          "rm -- ~/entrada/*.tmp ~/entrada/-teste.csv",
          "mv ~/entrada/nota\\ fiscal\\ 88.pdf ~/entrada/nota-88.pdf",
        ],
      },
      {
        answer: [
          ENTRADA,
          "mkdir -p ../arquivo/2025",
          "mv -i vendas-2025-{01,02,11}.csv ../arquivo/2025/",
          "rm importacao-[12].tmp",
          "rm -- -teste.csv",
          'mv "nota fiscal 88.pdf" nota-88.pdf',
        ],
      },
      // Copiou, conferiu e só então apagou a origem.
      {
        answer: [
          DESTINO,
          ENTRADA,
          "cp -a vendas-2025-*.csv ~/arquivo/2025/",
          "rm vendas-2025-*.csv *.tmp ./-teste.csv",
          NOTA,
        ],
      },
      // Guarda uma cópia da pasta inteira antes de mexer.
      {
        answer: [
          "cp -a ~/entrada ~/entrada.antes",
          DESTINO,
          ENTRADA,
          "mv vendas-2025-*.csv ~/arquivo/2025/",
          "rm *.tmp ./-teste.csv",
          NOTA,
        ],
      },
    ],
    reject: [
      {
        why: "guarda os .tmp junto com o arquivo em vez de apagar",
        answer: [
          DESTINO,
          ENTRADA,
          "mv vendas-2025-*.csv ~/arquivo/2025/",
          "mv *.tmp ./-teste.csv ~/arquivo/",
          NOTA,
        ],
      },
      {
        why: "o curinga largo leva o resumo junto",
        answer: [
          DESTINO,
          ENTRADA,
          "mv vendas-2025-* ~/arquivo/2025/",
          "rm *.tmp ./-teste.csv",
          NOTA,
        ],
      },
      {
        why: "apaga os CSV de 2026 junto com o de teste",
        answer: [
          DESTINO,
          ENTRADA,
          "mv vendas-2025-*.csv ~/arquivo/2025/",
          "rm -- *.tmp *.csv",
          NOTA,
        ],
      },
      {
        why: "o rm lê -teste.csv como opção e não apaga",
        answer: [
          DESTINO,
          ENTRADA,
          "mv vendas-2025-*.csv ~/arquivo/2025/",
          "rm *.tmp",
          "rm -teste.csv",
          NOTA,
        ],
      },
      {
        why: "sem aspas o nome da nota vira três",
        answer: [
          DESTINO,
          ENTRADA,
          "mv vendas-2025-*.csv ~/arquivo/2025/",
          "rm *.tmp ./-teste.csv",
          "mv nota fiscal 88.pdf nota-88.pdf",
        ],
      },
      {
        why: "copia e deixa os originais na entrada",
        answer: [
          DESTINO,
          ENTRADA,
          "cp vendas-2025-*.csv ~/arquivo/2025/",
          "rm *.tmp ./-teste.csv",
          NOTA,
        ],
      },
      { why: "apaga a pasta de entrada inteira", answer: [DESTINO, "rm -r ~/entrada"] },
    ],
  },
  "publique-a-versao-nova": {
    accept: [
      {
        answer: [
          "ln -s /srv/loja/comum/config.ini /srv/loja/versoes/2.4/config.ini",
          "mv atual atual.antiga",
          "ln -s /srv/loja/versoes/2.4 /srv/loja/atual",
        ],
      },
      {
        answer: [
          "cd versoes/2.4",
          "ln -s ../../comum/config.ini",
          "cd ../..",
          "rm -r atual",
          "ln -sfn versoes/2.4 atual",
        ],
      },
      // Errou o primeiro atalho e consertou com -f.
      {
        answer: [
          "rm -r atual",
          "ln -s versoes/2.4 atual",
          "ln -s comum/config.ini versoes/2.4/config.ini",
          "ln -sf ../../comum/config.ini versoes/2.4/config.ini",
        ],
      },
    ],
    reject: [
      {
        why: "atual ainda é pasta, e o atalho nasce dentro dela",
        answer: ["ln -s versoes/2.4 atual", "ln -s ../../comum/config.ini versoes/2.4/config.ini"],
      },
      {
        why: "o caminho relativo foi contado de onde a pessoa está",
        answer: [
          "rm -r atual",
          "ln -s versoes/2.4 atual",
          "ln -s comum/config.ini versoes/2.4/config.ini",
        ],
      },
      {
        why: "copia a configuração em vez de apontar para ela",
        answer: [
          "rm -r atual",
          "ln -s versoes/2.4 atual",
          "cp comum/config.ini versoes/2.4/config.ini",
        ],
      },
      {
        why: "o link físico não é o atalho pedido",
        answer: [
          "rm -r atual",
          "ln -s versoes/2.4 atual",
          "ln comum/config.ini versoes/2.4/config.ini",
        ],
      },
      {
        why: "atual vira uma cópia da 2.4",
        answer: [
          "rm -r atual",
          "ln -s ../../comum/config.ini versoes/2.4/config.ini",
          "cp -a versoes/2.4 atual",
        ],
      },
      {
        why: "perde a 2.3, que era o caminho de volta",
        answer: [
          "rm -r atual versoes/2.3",
          "ln -s versoes/2.4 atual",
          "ln -s ../../comum/config.ini versoes/2.4/config.ini",
        ],
      },
    ],
  },
  "o-espaco-que-nao-volta": {
    accept: [
      { answer: ["sudo systemctl stop loja", "sudo systemctl start loja"] },
      { answer: ["sudo pkill -u loja", "sudo systemctl start loja"] },
    ],
    reject: [
      { why: "a loja fica fora do ar", answer: ["sudo systemctl stop loja"] },
      {
        why: "reinicia tudo e derruba a carga do coletor",
        answer: ["sudo systemctl restart loja coletor"],
      },
      { why: "reinicia o serviço errado", answer: ["sudo systemctl restart coletor"] },
      {
        why: "zera o arquivo sem nome, e a loja continua gravando nele",
        answer: ["sudo truncate -s 0 /proc/$(systemctl show -p MainPID --value loja)/fd/1"],
      },
      {
        why: "criar um log novo não fecha o antigo",
        answer: ["sudo touch /var/log/loja/acesso.log", "sudo chown loja /var/log/loja/acesso.log"],
      },
    ],
  },
};
