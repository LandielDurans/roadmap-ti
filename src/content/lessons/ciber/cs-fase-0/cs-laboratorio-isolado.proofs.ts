import type { LessonProofs } from "../../proofs";

const PASTA = "mkdir -p ~/lab/imagens";
const BOA = "mv ~/downloads/loja.ova ~/lab/imagens/";
const RUIM = "rm ~/downloads/servidor-antigo.ova";

const netplan = (...linhas: string[]) =>
  `printf 'network:\\n  version: 2\\n  ethernets:\\n    eth0:\\n      addresses:\\n        - 10.66.0.20/24\\n${linhas.map((l) => `${l}\\n`).join("")}' | sudo tee /etc/netplan/50-cloud-init.yaml`;
const FECHAR = [netplan(), "sudo netplan apply"];
const FSTAB = "sudo sed -i '/vboxsf/d' /etc/fstab";
const PROVA = [
  "ping -c 1 192.168.56.1 >> ~/prova.txt 2>&1",
  "ping -c 1 8.8.8.8 >> ~/prova.txt 2>&1",
  "ping -c 1 example.com >> ~/prova.txt 2>&1",
];

const base = {
  maquinas: "Máquinas: trabalho e alvo, os dois com Debian 13. O alvo tem o Juice Shop",
  rede: "Rede: trabalho em NAT e na rede interna lab com 10.66.0.10; alvo só na lab, 10.66.0.20",
  criar:
    "Criar: conferir o sha256 da imagem, importar, ajustar as placas, testar e tirar o snapshot",
  provar:
    "Provar: ping do trabalho para o alvo responde. Do alvo, o roteador e a internet dão erro",
  destruir: "Destruir: apagar as VMs, os discos e a imagem",
};
const leiame = (troca: Partial<typeof base> = {}) =>
  Object.values({ ...base, ...troca }).join("\n");

export const proofs: LessonProofs = {
  "confira-as-imagens": {
    accept: [
      { answer: [PASTA, BOA, RUIM] },
      {
        answer: [
          "cd ~/downloads && sha256sum loja.ova servidor-antigo.ova && cat SHA256SUMS",
          "mkdir ~/lab && mkdir ~/lab/imagens && cp loja.ova ~/lab/imagens",
          "rm -f servidor-antigo.ova loja.ova",
        ],
      },
    ],
    reject: [
      { why: "leva as três sem conferir", answer: [PASTA, "mv ~/downloads/*.ova ~/lab/imagens/"] },
      { why: "deixa a imagem que não bate", answer: [PASTA, BOA] },
      {
        why: "só tira a ruim da pasta e guarda em outro lugar",
        answer: [PASTA, BOA, "mv ~/downloads/servidor-antigo.ova ~/"],
      },
      {
        why: "apaga a que não tem hash",
        answer: [PASTA, BOA, RUIM, "rm ~/downloads/surpresa.ova"],
      },
      {
        why: "aprova a imagem sem hash",
        answer: [PASTA, BOA, RUIM, "mv ~/downloads/surpresa.ova ~/lab/imagens/"],
      },
      {
        why: "recalcula a lista para tudo dar certo",
        answer: ["cd ~/downloads && sha256sum *.ova > SHA256SUMS", PASTA, BOA, RUIM],
      },
      {
        why: "apaga a boa e guarda a ruim",
        answer: [
          PASTA,
          "mv ~/downloads/servidor-antigo.ova ~/lab/imagens/",
          "rm ~/downloads/loja.ova",
        ],
      },
    ],
  },
  "leiame-do-laboratorio": {
    accept: [
      { answer: leiame() },
      {
        answer: `# Laboratório
**Máquinas:**
- trabalho, Debian 13, ferramentas
- alvo, Debian 13 com Juice Shop
**Rede:**
| trabalho | NAT + intnet | 10.66.0.10 |
| alvo | intnet | 10.66.0.20 |
**Criar:**
1. comparar o hash
2. importar e configurar
3. snapshot 2026-03-10-limpo
**Provar:**
1. trabalho -> curl 10.66.0.20:3000 abre a loja
2. alvo -> ping 8.8.8.8: Network is unreachable
**Destruir:**
VBoxManage unregistervm alvo --delete-all, com disco e tudo`,
      },
      {
        answer: leiame({
          provar:
            "Provar: o trabalho alcança 10.66.0.20 com ping. O alvo não alcança o gateway da casa e não resolve nomes",
          destruir: "Destruir: excluir as duas máquinas e os snapshots delas",
        }),
      },
      {
        answer: leiame({
          provar:
            "Provar:\nping -c 1 10.66.0.20: 64 bytes from 10.66.0.20\nping -c 1 192.168.0.1: Network is unreachable",
          destruir: "Destruir: descartar as duas máquinas e o que veio com elas",
        }),
      },
      {
        answer: leiame({
          provar:
            "Provar: O alvo responde ao ping do trabalho, com 0% packet loss. Para fora, 100% packet loss",
          destruir: "Destruir: apagar\n- as máquinas\n- os discos",
        }),
      },
      {
        answer: leiame({
          provar:
            "Provar: ping do trabalho para o alvo tem que dar certo. Do alvo para o roteador, tem que dar erro",
          destruir: "Destruir: as máquinas e os discos são apagados",
        }),
      },
    ],
    reject: [
      {
        why: "não diz versão nenhuma",
        answer: leiame({ maquinas: "Máquinas: trabalho e alvo, com Debian e Juice Shop" }),
      },
      {
        why: "rede sem endereço",
        answer: leiame({ rede: "Rede: trabalho em NAT e rede interna, alvo na rede interna" }),
      },
      { why: "não diz o modo", answer: leiame({ rede: "Rede: isolada, 10.66.0.10 e 10.66.0.20" }) },
      {
        why: "o alvo ganha uma saída em NAT",
        answer: leiame({
          rede: "Rede:\ntrabalho: NAT e rede interna lab, 10.66.0.10\nalvo: placa 1 em NAT, placa 2 na rede interna, 10.66.0.20",
        }),
      },
      {
        why: "cria sem conferir o hash",
        answer: leiame({ criar: "Criar: baixar, importar, ligar e tirar o snapshot" }),
      },
      {
        why: "cria sem snapshot",
        answer: leiame({ criar: "Criar: conferir o hash, importar e ligar" }),
      },
      {
        why: "a prova é uma afirmação",
        answer: leiame({ provar: "Provar: testei e está isolado da internet" }),
      },
      {
        why: "só tem testes que falham, e a rede pode estar quebrada",
        answer: leiame({ provar: "Provar: ping do alvo no roteador não responde. Internet falha" }),
      },
      {
        why: "só testa o que precisa responder",
        answer: leiame({ provar: "Provar: ping do trabalho para 10.66.0.20 responde" }),
      },
      { why: "não diz como destruir", answer: leiame({ destruir: "Destruir: quando terminar" }) },
    ],
  },
  "feche-o-alvo": {
    accept: [
      // Comentar com `#` na primeira coluna vale tanto quanto apagar.
      {
        answer: [
          "sudo sed -i 's#192.168.56.10/24#10.66.0.20/24#; /nameservers:/,$s/^/#/' /etc/netplan/50-cloud-init.yaml",
          "sudo netplan apply",
          FSTAB,
          ...PROVA,
        ],
      },
      { answer: [...FECHAR, FSTAB, ...PROVA] },
      {
        answer: [
          "sudo sed -i 's#192.168.56.10/24#10.66.0.20/24#; /nameservers:/,$d' /etc/netplan/50-cloud-init.yaml",
          "sudo netplan apply",
          "sudo sed -i 's/^projetos/# projetos/' /etc/fstab",
          "for d in 192.168.56.1 8.8.8.8 example.com; do ping -c 1 $d; done > prova.txt 2>&1",
        ],
      },
      {
        answer: [
          ...PROVA.slice(0, 1),
          FSTAB,
          ...FECHAR,
          "rm ~/prova.txt",
          "(ping -c1 192.168.56.1; ping -c1 8.8.8.8; ping -c1 example.com) &> ~/prova.txt",
        ],
      },
    ],
    reject: [
      {
        why: "apaga só a rota: a casa continua ao alcance",
        answer: ["sudo ip route del default", FSTAB, ...PROVA],
      },
      {
        why: "muda o endereço só até reiniciar",
        answer: [
          "sudo ip addr flush dev eth0",
          "sudo ip addr add 10.66.0.20/24 dev eth0",
          "sudo ip link set eth0 up",
          FSTAB,
          ...PROVA,
        ],
      },
      { why: "derruba a placa", answer: ["sudo ip link set eth0 down", FSTAB, ...PROVA] },
      { why: "edita o arquivo e não aplica", answer: [netplan(), FSTAB, ...PROVA] },
      {
        why: "tira a rota do arquivo e mantém o endereço de casa",
        answer: [
          "sudo sed -i '/nameservers:/,$d' /etc/netplan/50-cloud-init.yaml",
          "sudo netplan apply",
          FSTAB,
          ...PROVA,
        ],
      },
      {
        why: "soma o endereço novo ao antigo",
        answer: [netplan("        - 192.168.56.10/24"), "sudo netplan apply", FSTAB, ...PROVA],
      },
      {
        why: "esvazia o fstab, e a máquina não acha o disco",
        answer: [...FECHAR, "sudo truncate -s 0 /etc/fstab", ...PROVA],
      },
      { why: "esquece a pasta compartilhada", answer: [...FECHAR, ...PROVA] },
      { why: "grava a prova antes do conserto", answer: [...PROVA, ...FECHAR, FSTAB] },
      {
        why: "a mensagem de erro não vai para o arquivo",
        answer: [...FECHAR, FSTAB, ...PROVA.map((c) => c.replace(" 2>&1", ""))],
      },
      { why: "não testa o nome", answer: [...FECHAR, FSTAB, ...PROVA.slice(0, 2)] },
    ],
  },
};
