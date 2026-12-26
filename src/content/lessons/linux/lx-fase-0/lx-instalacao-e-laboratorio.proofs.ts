import type { LessonProofs } from "../../proofs";

const RUIM = "rm ~/isos/debian-edu-13.8.0-amd64-netinst.iso";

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
          "sudo timedatectl set-timezone America/Sao_Paulo",
          "sudo systemctl start ssh",
          "sudo systemctl enable ssh",
        ],
      },
      // Pelos arquivos, sem as ferramentas do systemd.
      {
        answer: [
          "echo debian01 | sudo tee /etc/hostname",
          "sudo hostname debian01",
          "sudo ln -sf /usr/share/zoneinfo/America/Sao_Paulo /etc/localtime",
          "sudo systemctl enable --now ssh.service",
        ],
      },
    ],
    reject: [
      {
        why: "o nome muda só até reiniciar",
        answer: [
          "sudo hostname debian01",
          "sudo timedatectl set-timezone America/Sao_Paulo",
          "sudo systemctl enable --now ssh",
        ],
      },
      {
        why: "o fuso tem a mesma hora e não é o do plano",
        answer: [
          "sudo hostnamectl set-hostname debian01",
          "sudo timedatectl set-timezone America/Recife",
          "sudo systemctl enable --now ssh",
        ],
      },
      {
        why: "o SSH não sobe na próxima partida",
        answer: [
          "sudo hostnamectl set-hostname debian01",
          "sudo timedatectl set-timezone America/Sao_Paulo",
          "sudo systemctl start ssh",
        ],
      },
      {
        why: "o SSH só sobe na próxima partida",
        answer: [
          "sudo hostnamectl set-hostname debian01",
          "sudo timedatectl set-timezone America/Sao_Paulo",
          "sudo systemctl enable ssh",
        ],
      },
      {
        why: "sem sudo, nada mudou",
        answer: [
          "hostnamectl set-hostname debian01",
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
          '- debian01: memória 2048 MB, disco 25 GB\n- rocky01: memória 2048 MB, disco 30 GB\n- Sobra: 4096 MB\n- Firmware: UEFI, que cria a partição EFI\n- Rede: uma placa NAT para atualizar o sistema; outra em rede interna, em que só as duas VMs se enxergam\n- Ponto salvo: chamado "limpo", máquina desligada\n- Prova da volta: apago /etc/hosts, desligo, volto ao ponto e confiro com cat que o arquivo está lá\n- Cópia: HD externo',
      },
      // Em outra ordem, com meio GB e nomes entre crases.
      {
        answer:
          "`rocky01`: 2,5 GB de memória e 20 GB de disco\n`debian01`: 1,5 GB de memória e 20 GB de disco\nFirmware: UEFI (precisa da ESP, a partição de partida)\nSobra: ficam 4 GB para o Windows\nRede: rede interna para as máquinas conversarem, NAT para a internet\nPonto salvo: salvo com o nome limpo depois de desligar\nProva da volta: mudo o nome da máquina para quebrou, restauro e vejo se o hostname voltou a ser debian01\nCópia: envio as anotações para outro computador",
      },
      {
        answer:
          "debian01: 1GB, 30GB\nrocky01: 3GB, 25GB\nSobra: 4GB\nFirmware: uefi + partição efi\nRede: placa nat = baixar pacotes; placa interna = ping entre debian01 e rocky01\nPonto salvo: limpo (desligada)\nProva da volta: desinstalo o nano, restauro o limpo e o comando nano tem que funcionar de novo\nCópia: pen drive",
      },
    ],
    reject: [
      {
        why: "as duas máquinas passam de 4 GB",
        swap: [
          ["debian01: 1 GB", "debian01: 2 GB"],
          ["rocky01: 2 GB", "rocky01: 3 GB"],
          ["Sobra: 5 GB", "Sobra: 3 GB"],
        ],
      },
      {
        why: "o Rocky ficou abaixo do mínimo",
        swap: [
          ["rocky01: 2 GB", "rocky01: 1 GB"],
          ["Sobra: 5 GB", "Sobra: 6 GB"],
        ],
      },
      {
        why: "o Debian ficou abaixo do pedido",
        swap: [
          ["debian01: 1 GB", "debian01: 0,5 GB"],
          ["Sobra: 5 GB", "Sobra: 5,5 GB"],
        ],
      },
      { why: "a conta da sobra não fecha", swap: [["Sobra: 5 GB", "Sobra: 4 GB"]] },
      {
        why: "disco abaixo de 20 GB",
        swap: [["2 GB de memória, 20 GB de disco", "2 GB de memória, 19 GB de disco"]],
      },
      {
        why: "disco acima de 30 GB",
        swap: [["1 GB de memória, 20 GB de disco", "1 GB de memória, 31 GB de disco"]],
      },
      {
        why: "não diz a partição que o UEFI exige",
        swap: [["UEFI nas duas, com partição EFI no disco", "UEFI nas duas"]],
      },
      {
        why: "escolheu o firmware antigo",
        swap: [["UEFI nas duas, com partição EFI no disco", "BIOS, sem partição EFI"]],
      },
      {
        why: "falta a rede interna",
        swap: [[", placa 2 em rede interna para uma máquina falar com a outra", ""]],
      },
      {
        why: "as placas não têm função",
        swap: [
          [
            "placa 1 em NAT para baixar pacotes da internet, placa 2 em rede interna para uma máquina falar com a outra",
            "placa 1 em NAT, placa 2 interna",
          ],
        ],
      },
      {
        why: "o ponto é salvo com a máquina ligada",
        swap: [["limpo, com a máquina desligada", "limpo, com a máquina ligada"]],
      },
      {
        why: "a prova não quebra nada",
        swap: [
          [
            "removo o servidor SSH, vejo a conexão falhar, restauro e confirmo que ela volta a ser aceita",
            "restauro o ponto salvo e pronto, está tudo certo com a máquina",
          ],
        ],
      },
      {
        why: "a cópia fica no mesmo disco",
        swap: [
          ["as anotações ficam num pendrive e na nuvem", "o próprio ponto salvo, no mesmo disco"],
        ],
      },
    ],
  },
};
