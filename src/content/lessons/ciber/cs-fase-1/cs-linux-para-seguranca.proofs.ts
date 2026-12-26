import type { LessonProofs } from "../../proofs";

const entrada = (ip: string, conta: string) => [
  `echo 'ip: ${ip}' > ~/entrada.txt`,
  `echo 'conta: ${conta}' >> ~/entrada.txt`,
];
const regra = (texto: string) => [`echo '${texto}' | sudo tee /etc/sudoers.d/publica`];

const TIRA_CHAVE = "sudo sed -i '/caio@casa/d' /home/caio/.ssh/authorized_keys";
const PARA_TIMER = "sudo systemctl disable --now cache-local.timer";
const TIRA_REGRA = "sudo rm /etc/sudoers.d/relatorio";
const TIRA_SUID = "sudo chmod u-s /usr/local/bin/ver-fila";

export const proofs: LessonProofs = {
  "errou-e-depois-entrou": {
    accept: [
      { answer: entrada("203.0.113.8", "caio") },
      // O endereço tirado do cruzamento das duas listas.
      {
        answer: [
          "grep Failed ~/auth.log | grep -oE 'from [0-9.]+' | sort -u > falhou",
          "grep Accepted ~/auth.log | grep -oE 'from [0-9.]+' | sort -u > entrou",
          "comm -12 falhou entrou",
          'echo "ip: $(comm -12 falhou entrou | grep -v 192.168.56 | cut -d" " -f2)" > entrada.txt',
          "echo 'conta: caio' >> entrada.txt",
        ],
      },
      { answer: ["printf 'conta: Caio\\nIP: 203.0.113.8\\n' > /home/ana/entrada.txt"] },
    ],
    reject: [
      { why: "parou no primeiro da contagem", answer: entrada("198.51.100.23", "admin") },
      {
        why: "achou quem errou e entrou, só que de dentro",
        answer: entrada("192.168.56.20", "bia"),
      },
      { why: "pegou quem entrou de fora sem errar", answer: entrada("198.51.100.90", "bia") },
      {
        why: "listou todos os endereços que falharam",
        answer: [
          "grep Failed ~/auth.log | grep -oE 'from [0-9.]+' | sort -u | sed 's/from/ip:/' > ~/entrada.txt",
          "echo 'conta: caio' >> ~/entrada.txt",
        ],
      },
    ],
  },
  "o-roteiro-que-o-root-roda": {
    accept: [
      { answer: ["sudo chmod 755 /opt/fecha"] },
      { answer: ["sudo chgrp root /opt/fecha"] },
      // Pasta fechada para o grupo, mas atravessável.
      { answer: ["sudo chmod g=x,o=x /opt/fecha"] },
      { answer: ["sudo chown root:root /opt/fecha", "sudo chmod 0755 /opt/fecha"] },
    ],
    reject: [
      {
        why: "fechou o arquivo, que já estava certo, e esqueceu a pasta",
        answer: ["sudo chmod 700 /opt/fecha/fecha.sh"],
      },
      {
        why: "fechou tudo e a bia não entrega mais o arquivo dela",
        answer: ["sudo chmod -R go-w /opt/fecha"],
      },
      {
        why: "trancou a pasta de cima e a bia nem chega em `entrada`",
        answer: ["sudo chmod 700 /opt/fecha"],
      },
      {
        why: "mudou o roteiro de lugar, e o cron não o acha mais",
        answer: ["sudo mv /opt/fecha/fecha.sh /usr/local/sbin/", "sudo chmod g-w /opt/fecha"],
      },
      {
        why: "abriu `entrada` para qualquer conta",
        answer: ["sudo chmod g-w /opt/fecha", "sudo chmod 777 /opt/fecha/entrada"],
      },
      {
        why: "deu o arquivo para a bia",
        answer: ["sudo chown bia /opt/fecha/fecha.sh", "sudo chmod g-w /opt/fecha"],
      },
    ],
  },
  "a-conta-da-publicacao": {
    accept: [
      { answer: regra("publica ALL=NOPASSWD: /usr/bin/systemctl restart loja") },
      {
        answer: regra(
          "publica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja, /usr/bin/systemctl restart loja.service",
        ),
      },
      // Arquivo com outro nome e o antigo apagado.
      {
        answer: [
          "echo 'publica ALL=(root:root) NOPASSWD:/usr/bin/systemctl restart loja' | sudo tee /etc/sudoers.d/publicacao",
          "sudo chmod 440 /etc/sudoers.d/publicacao",
          "sudo rm /etc/sudoers.d/publica",
        ],
      },
      {
        answer: [
          "sudo sed -i 's#(ALL) NOPASSWD: ALL#(root) NOPASSWD: /usr/bin/systemctl restart loja#' /etc/sudoers.d/publica",
        ],
      },
    ],
    reject: [
      {
        why: "liberou o programa com qualquer argumento",
        answer: regra("publica ALL=(root) NOPASSWD: /usr/bin/systemctl"),
      },
      {
        why: "liberou qualquer verbo com curinga",
        answer: regra("publica ALL=(root) NOPASSWD: /usr/bin/systemctl * loja"),
      },
      {
        why: "esqueceu que ninguém digita a senha",
        answer: regra("publica ALL=(root) /usr/bin/systemctl restart loja"),
      },
      { why: "apagou a regra inteira", answer: ["sudo rm /etc/sudoers.d/publica"] },
      {
        why: "acrescentou a regra nova e deixou a antiga",
        answer: [
          "echo 'publica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja' | sudo tee -a /etc/sudoers.d/publica",
        ],
      },
      {
        why: "proibiu um comando por nome",
        answer: regra("publica ALL=(ALL) NOPASSWD: ALL, !/usr/bin/cat"),
      },
      {
        why: "deixou uma regra que libera tudo, só que com senha",
        answer: regra(
          "publica ALL=(ALL) ALL\npublica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja",
        ),
      },
      {
        why: "liberou junto o editor, que abre um shell",
        answer: regra(
          "publica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja, /usr/bin/vim /etc/loja.conf",
        ),
      },
      {
        why: "liberou junto o paginador",
        answer: regra(
          "publica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja, /usr/bin/less /var/log/syslog",
        ),
      },
      {
        why: "um curinga no fim aceita qualquer serviço que comece igual",
        answer: regra("publica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja*"),
      },
      {
        why: "tirou a regra e pôs a conta no grupo que pode tudo",
        answer: [
          ...regra("publica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja"),
          "sudo usermod -aG sudo publica",
        ],
      },
      {
        why: "escreveu o comando sem o caminho completo",
        answer: regra("publica ALL=(root) NOPASSWD: systemctl restart loja"),
      },
    ],
  },
  "a-foto-de-sexta": {
    accept: [
      // Apaga o que sobrou, em vez de só desligar.
      {
        answer: [
          "sudo sed -i '$d' /home/caio/.ssh/authorized_keys",
          PARA_TIMER,
          "sudo rm /etc/systemd/system/cache-local.timer /etc/systemd/system/cache-local.service",
          "sudo rm -r /usr/local/lib/cache",
          "sudo systemctl daemon-reload",
          TIRA_REGRA,
          "sudo rm /usr/local/bin/ver-fila",
        ],
      },
      // Outra ordem; comenta a regra e põe a chave da linha de base de volta.
      {
        answer: [
          "sudo chmod 755 /usr/local/bin/ver-fila",
          "sudo sed -i 's/^caio/#caio/' /etc/sudoers.d/relatorio",
          "sudo systemctl stop cache-local.timer",
          "sudo systemctl disable cache-local.timer",
          "grep '^/home/caio ' /srv/base/chaves.txt | cut -d' ' -f2- | sudo tee /home/caio/.ssh/authorized_keys",
        ],
      },
      { answer: ["sudo -i", TIRA_CHAVE, PARA_TIMER, TIRA_REGRA, TIRA_SUID, "exit"] },
    ],
    reject: [
      { why: "só tirou a chave", answer: [TIRA_CHAVE] },
      {
        why: "parou o timer sem desabilitar: ele volta na próxima subida",
        answer: [TIRA_CHAVE, "sudo systemctl stop cache-local.timer", TIRA_REGRA, TIRA_SUID],
      },
      {
        why: "desabilitou sem parar: ele continua rodando agora",
        answer: [TIRA_CHAVE, "sudo systemctl disable cache-local.timer", TIRA_REGRA, TIRA_SUID],
      },
      {
        why: "desfez também o que foi aprovado",
        answer: [
          TIRA_CHAVE,
          "sudo sed -i '/novo/d' /home/bia/.ssh/authorized_keys",
          PARA_TIMER,
          "sudo systemctl disable --now loja-relatorio.timer",
          TIRA_REGRA,
          TIRA_SUID,
        ],
      },
      {
        why: "apagou todas as chaves do caio",
        answer: ["sudo rm /home/caio/.ssh/authorized_keys", PARA_TIMER, TIRA_REGRA, TIRA_SUID],
      },
      {
        why: "apagou a conta do caio, que é da equipe",
        answer: [TIRA_CHAVE, PARA_TIMER, TIRA_REGRA, TIRA_SUID, "sudo userdel caio"],
      },
      {
        why: "deixou o arquivo de chaves do caio com outro dono e escrita para o grupo",
        answer: [
          TIRA_CHAVE,
          "sudo chown ana:ana /home/caio/.ssh/authorized_keys",
          "sudo chmod 664 /home/caio/.ssh/authorized_keys",
          PARA_TIMER,
          TIRA_REGRA,
          TIRA_SUID,
        ],
      },
      {
        why: "desabilitou a loja, que não volta na próxima subida",
        answer: [TIRA_CHAVE, PARA_TIMER, TIRA_REGRA, TIRA_SUID, "sudo systemctl disable loja"],
      },
      {
        why: "refez a linha de base com o SUID dentro",
        answer: [TIRA_CHAVE, PARA_TIMER, TIRA_REGRA, "sudo coleta /srv/base"],
      },
      {
        why: "tirou o SUID de tudo, até do sudo",
        answer: [
          TIRA_CHAVE,
          PARA_TIMER,
          TIRA_REGRA,
          "sudo find / -xdev -perm -4000 -type f -exec chmod u-s {} +",
        ],
      },
    ],
  },
};
