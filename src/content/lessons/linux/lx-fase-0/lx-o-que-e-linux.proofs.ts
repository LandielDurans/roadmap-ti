import type { LessonProofs } from "../../proofs";

const DATA = "Correções até: 31 de maio de 2035";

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
        answer:
          "- Clínica: Rocky 10, e não o AlmaLinux 9.\n- Correções até: maio/2035.\n- Instala com: `dnf`, em vez de `apt`.\n- Descartada: Ubuntu 26.04 LTS, o suporte padrão para em maio de 2031.\n- Estudante: a versão atual do Fedora.\n- Em troca: fazer o upgrade do sistema todo ano, senão as correções param em mais ou menos 13 meses.",
      },
      {
        answer:
          "1. Clínica: vai de Rocky Linux, versão 10\n2. Correções até: 31/05/2035\n3. Instala com: sudo dnf install nome-do-programa\n4. Descartada: em 2030-06-30 acaba até o suporte longo do Debian 13\n5. Estudante: Fedora 45\n6. Em troca: ele precisa trocar de versão uma vez por ano para continuar recebendo segurança",
      },
      {
        answer:
          "Clinica: Rocky Linux 10\nCorrecoes ate: 2035-05-31\nInstala com: dnf\nDescartada: Fedora, cada versão só tem correção por uns 13 meses\nEstudante: Fedora\nEm troca: vai ter que migrar para a versão nova antes de a atual perder o suporte",
      },
    ],
    reject: [
      {
        why: "a escolha da clínica para um mês antes",
        swap: [["Clínica: Rocky Linux 10", "Clínica: AlmaLinux 9"]],
      },
      {
        why: "a escolha da clínica não tem suporte até 2032",
        swap: [["Clínica: Rocky Linux 10", "Clínica: Ubuntu 26.04 LTS"]],
      },
      {
        why: "a versão escolhida não foi escrita",
        swap: [["Clínica: Rocky Linux 10", "Clínica: Rocky Linux"]],
      },
      { why: "a data não é a da versão escolhida", swap: [[DATA, "Correções até: maio de 2031"]] },
      {
        why: "o comando é o da outra família",
        swap: [["Instala com: dnf install", "Instala com: apt install"]],
      },
      {
        why: "deu os dois comandos para não escolher",
        swap: [["Instala com: dnf install", "Instala com: apt ou dnf"]],
      },
      {
        why: "descartou sem dizer o prazo",
        swap: [
          [
            "porque as correções acabam em 31 de maio de 2032, um mês antes do servidor parar",
            "porque é antigo",
          ],
        ],
      },
      {
        why: "o prazo não é o da candidata descartada",
        swap: [["Descartada: AlmaLinux 9", "Descartada: Debian 13"]],
      },
      {
        why: "o estudante ficou com uma versão de ciclo longo",
        swap: [["Estudante: Fedora, na versão mais nova", "Estudante: Debian 13"]],
      },
      {
        why: "não diz o que o estudante terá de fazer",
        swap: [
          [
            "precisa passar para a versão seguinte cerca de uma vez por ano, senão fica sem correção de segurança",
            "nada",
          ],
        ],
      },
    ],
  },
};
