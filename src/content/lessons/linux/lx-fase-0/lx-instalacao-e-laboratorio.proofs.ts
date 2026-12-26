import type { LessonProofs } from "../../proofs";

const RUIM = "rm ~/isos/debian-edu-13.8.0-amd64-netinst.iso";
const NOME = "sudo hostnamectl set-hostname debian01";
const HOSTS = "sudo sed -i 's/lab/debian01/' /etc/hosts";
const FUSO = "sudo timedatectl set-timezone America/Sao_Paulo";

export const proofs: LessonProofs = {
  "uma-das-duas-nao-presta": {
    accept: [
      // Sem --ignore-missing, com os avisos junto.
      {
        answer: ["cd ~/isos", "sha256sum -c SHA256SUMS > ~/conferencia.txt 2>&1", RUIM],
      },
      // Apagou primeiro e guardou a conferência depois.
      {
        answer: [
          "cd ~/isos",
          "sha256sum --check --ignore-missing SHA256SUMS",
          "rm -i debian-edu-13.8.0-amd64-netinst.iso",
          "y",
          "sha256sum --check --ignore-missing SHA256SUMS | tee ~/conferencia.txt",
        ],
      },
    ],
    reject: [
      {
        why: "a conferência foi vista e não guardada",
        answer: ["cd ~/isos", "sha256sum -c SHA256SUMS --ignore-missing", RUIM],
      },
      {
        why: "a imagem estragada continua lá",
        answer: ["cd ~/isos", "sha256sum -c SHA256SUMS --ignore-missing > ~/conferencia.txt"],
      },
      {
        why: "a imagem estragada só mudou de pasta",
        answer: [
          "cd ~/isos",
          "sha256sum -c SHA256SUMS --ignore-missing > ~/conferencia.txt",
          "mv debian-edu-13.8.0-amd64-netinst.iso ~",
        ],
      },
      {
        why: "apagou as duas imagens",
        answer: [
          "cd ~/isos",
          "sha256sum -c SHA256SUMS --ignore-missing > ~/conferencia.txt",
          "rm *.iso",
        ],
      },
      {
        why: "apagou a boa",
        answer: [
          "cd ~/isos",
          "sha256sum -c SHA256SUMS --ignore-missing > ~/conferencia.txt",
          "rm debian-13.8.0-amd64-netinst.iso",
        ],
      },
      {
        why: "refez a lista publicada a partir das próprias cópias",
        answer: [
          "cd ~/isos",
          "sha256sum *.iso > SHA256SUMS",
          "sha256sum -c SHA256SUMS > ~/conferencia.txt",
          RUIM,
        ],
      },
      {
        why: "rodou fora da pasta, e nenhum arquivo foi conferido",
        answer: ["sha256sum -c isos/SHA256SUMS --ignore-missing > ~/conferencia.txt", RUIM],
      },
    ],
  },
  "acerte-a-instalacao": {
    accept: [
      {
        answer: [
          "sudo hostnamectl hostname debian01",
          HOSTS,
          "sudo timedatectl set-timezone America/Sao_Paulo",
          "sudo systemctl start ssh",
          "sudo systemctl enable ssh",
        ],
      },
      // Pelos arquivos, sem as ferramentas do systemd, com o nome longo junto.
      {
        answer: [
          "echo debian01 | sudo tee /etc/hostname",
          "sudo hostname debian01",
          "sudo sed -i 's/^127.0.1.1.*/127.0.1.1 debian01.lab debian01/' /etc/hosts",
          "sudo ln -sf /usr/share/zoneinfo/America/Sao_Paulo /etc/localtime",
          "sudo systemctl enable --now ssh.service",
        ],
      },
    ],
    reject: [
      {
        why: "o nome muda só até reiniciar",
        answer: ["sudo hostname debian01", HOSTS, FUSO, "sudo systemctl enable --now ssh"],
      },
      {
        why: "a máquina não conhece o próprio nome novo",
        answer: [NOME, FUSO, "sudo systemctl enable --now ssh"],
      },
      {
        why: "o fuso tem a mesma hora e não é o do plano",
        answer: [
          NOME,
          HOSTS,
          "sudo timedatectl set-timezone America/Recife",
          "sudo systemctl enable --now ssh",
        ],
      },
      {
        why: "o SSH não sobe na próxima partida",
        answer: [NOME, HOSTS, FUSO, "sudo systemctl start ssh"],
      },
      {
        why: "o SSH só sobe na próxima partida",
        answer: [NOME, HOSTS, FUSO, "sudo systemctl enable ssh"],
      },
      {
        why: "sem sudo, nada mudou",
        answer: [
          "hostnamectl set-hostname debian01",
          "sed -i 's/lab/debian01/' /etc/hosts",
          "timedatectl set-timezone America/Sao_Paulo",
          "systemctl enable --now ssh",
        ],
      },
    ],
  },
  "o-plano-do-laboratorio": {
    accept: [
      {
        answer:
          '- Máquinas:\n  - debian01: 1.024 MB de memória e 25 GB de disco\n  - rocky01: 3072 MB de memória e 30 GB de disco\n- Rede: uma placa NAT para atualizar o sistema. Outra em rede interna, que liga debian01 e rocky01\n- Ponto salvo: chamado "limpo", com a máquina desligada\n- Prova da volta: deleto o arquivo /etc/hostname, restauro o ponto e vejo se ele voltou\n- Cópia: HD USB',
      },
      // Computador maior, conta escrita e tudo numa linha só por parte.
      {
        answer:
          "**Máquinas:** computador com 16 GB, 16 - 4 = 12 GB livres. debian01 e rocky01 iguais, 2 gigas de RAM e HD de 20 gigas\n**Rede:** interna para testar firewall e servidor sem expor nada; NAT para baixar pacotes\n**Ponto salvo:** limpo, criado depois de desligar\n**Prova da volta:** paro o ssh, recupero o ponto e ele tem que aceitar conexão\n**Cópia:** repositório no GitHub",
      },
      {
        answer:
          "Maquinas: debian01 1GB/20GB, rocky01 2GB/20GB (memória/disco)\nRede: NAT = internet, interna = ping entre as duas\nPonto salvo: limpo, máquina parada\nProva da volta: rm /etc/hosts, volto ao limpo e o cat tem que mostrar o arquivo\nCopia: Dropbox e um e-mail para mim",
      },
      { swap: [["ficam num pendrive e na nuvem", "ficam no celular"]] },
      {
        swap: [["removo o servidor SSH, vejo a conexão falhar", "excluo o servidor SSH"]],
      },
    ],
    reject: [
      {
        why: "só diz a memória, sem o disco",
        swap: [
          ["1 GB de memória e 20 GB de disco", "1 GB de memória"],
          ["2 GB de memória e 20 GB de disco", "2 GB de memória"],
        ],
      },
      {
        why: "falta a rede interna",
        swap: [[". Placa 2 em rede interna, para uma máquina falar com a outra", ""]],
      },
      {
        why: "não diz como a máquina está ao criar o ponto",
        swap: [["limpo, criado com a máquina desligada, depois da conferência", "limpo"]],
      },
      {
        why: "a prova da volta ficou no ar",
        swap: [
          [
            "removo o servidor SSH, vejo a conexão falhar, restauro o ponto e confirmo que ela volta a ser aceita",
            "restauro o ponto",
          ],
        ],
      },
      {
        why: "a cópia fica no mesmo disco",
        swap: [["ficam num pendrive e na nuvem", "ficam em outra pasta do mesmo disco"]],
      },
      {
        why: "a cópia fica dentro do laboratório",
        swap: [["ficam num pendrive e na nuvem", "ficam no servidor rocky01, no laboratório"]],
      },
    ],
  },
};
