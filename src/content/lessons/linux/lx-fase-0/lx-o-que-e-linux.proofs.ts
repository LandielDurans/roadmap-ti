import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-ficha-da-maquina": {
    accept: [
      {
        answer: ["cd /etc", "cp os-release ~/sistema.txt", "uname --kernel-release > ~/kernel.txt"],
      },
      // Escreveu à mão o que leu na tela.
      { answer: ["echo 6.8.0-45-generic > kernel.txt", "cat /usr/lib/os-release > sistema.txt"] },
      // Errou o destino, viu e refez.
      {
        answer: [
          "cat /etc/os-release > ~/kernel.txt",
          "uname -r > ~/kernel.txt",
          "cat /etc/os-release > ~/sistema.txt",
        ],
      },
    ],
    reject: [
      {
        why: "as duas respostas foram vistas e não guardadas",
        answer: ["uname -r", "cat /etc/os-release"],
      },
      {
        why: "sistema.txt tem só algumas linhas do arquivo",
        answer: ["uname -r > ~/kernel.txt", "grep ID /etc/os-release > ~/sistema.txt"],
      },
      {
        why: "kernel.txt só diz Linux, sem a versão",
        answer: ["uname > ~/kernel.txt", "cat /etc/os-release > ~/sistema.txt"],
      },
      {
        why: "kernel.txt tem a linha inteira do uname -a",
        answer: ["uname -a > ~/kernel.txt", "cat /etc/os-release > ~/sistema.txt"],
      },
      {
        why: "os dois arquivos estão trocados",
        answer: ["uname -r > ~/sistema.txt", "cat /etc/os-release > ~/kernel.txt"],
      },
      {
        why: "a segunda resposta apagou a primeira, no mesmo arquivo",
        answer: ["uname -r > ~/kernel.txt", "cat /etc/os-release > ~/kernel.txt"],
      },
    ],
  },
  "seis-maquinas-dois-comandos": {
    accept: [
      {
        answer: [
          "printf 'sensor\\nloja\\npainel\\n' > ~/apt.txt",
          "printf 'relatorios\\nbanco\\narquivos\\n' > ~/dnf.txt",
        ],
      },
      // Já sabe `grep`: quem cita debian fica numa lista, o resto na outra.
      {
        answer: ["cd ~/parque", "grep -li debian * > ~/apt.txt", "grep -Li debian * > ~/dnf.txt"],
      },
      // Repetiu uma linha sem querer.
      {
        answer: [
          "echo loja >> apt.txt",
          "echo loja >> apt.txt",
          "echo painel >> apt.txt",
          "echo sensor >> apt.txt",
          "echo relatorios >> dnf.txt",
          "echo banco >> dnf.txt",
          "echo arquivos >> dnf.txt",
        ],
      },
    ],
    reject: [
      {
        why: "com um > só, cada nome apagou o anterior",
        answer: [
          "echo loja > ~/apt.txt",
          "echo painel > ~/apt.txt",
          "echo sensor > ~/apt.txt",
          "echo banco > ~/dnf.txt",
          "echo arquivos > ~/dnf.txt",
          "echo relatorios > ~/dnf.txt",
        ],
      },
      {
        why: "o sensor e o painel ficaram fora da família Debian",
        answer: [
          "echo loja > ~/apt.txt",
          "printf 'banco\\narquivos\\nrelatorios\\npainel\\nsensor\\n' > ~/dnf.txt",
        ],
      },
      {
        why: "a máquina Fedora foi parar no apt",
        answer: [
          "printf 'loja\\npainel\\nsensor\\nrelatorios\\n' > ~/apt.txt",
          "printf 'banco\\narquivos\\n' > ~/dnf.txt",
        ],
      },
      {
        why: "todas as máquinas nas duas listas",
        answer: ["ls ~/parque > ~/apt.txt", "ls ~/parque > ~/dnf.txt"],
      },
      {
        why: "a máquina relatorios ficou de fora",
        answer: [
          "printf 'loja\\npainel\\nsensor\\n' > ~/apt.txt",
          "printf 'banco\\narquivos\\n' > ~/dnf.txt",
        ],
      },
    ],
  },
  "duas-recomendacoes": {
    accept: [
      {
        answer: [
          "rocky 10",
          "31 de maio de 2035",
          "yum",
          "Alma 9",
          "/usr/lib/os-release",
          "o Fedora",
          "treze",
        ],
      },
      {
        answer: ["Rocky Linux 10", "2035", "dnf", "AlmaLinux 9", "/etc/os-release", "Fedora", "13"],
      },
    ],
    reject: [
      {
        why: "Debian 13 para em 2030, antes do prazo da clínica",
        answer: ["Debian 13", "2030", "apt", "AlmaLinux 9", "/etc/os-release", "Fedora", "13"],
      },
      {
        why: "AlmaLinux 9 termina um mês antes do prazo",
        answer: ["AlmaLinux 9", "2032", "dnf", "Rocky Linux 10", "/etc/os-release", "Fedora", "13"],
      },
      {
        why: "gerenciador da outra família",
        answer: ["Rocky Linux 10", "2035", "apt", "AlmaLinux 9", "/etc/os-release", "Fedora", "13"],
      },
      {
        why: "o LTS não traz os programas mais recentes ao estudante",
        answer: [
          "Rocky Linux 10",
          "2035",
          "dnf",
          "AlmaLinux 9",
          "/etc/os-release",
          "Ubuntu 26.04 LTS",
          "13",
        ],
      },
    ],
  },
};
