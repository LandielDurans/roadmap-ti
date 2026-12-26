import type { LessonProofs } from "../../proofs";

const HOSTS = "echo '10.0.0.12 estoque.local' | sudo tee -a /etc/hosts";
const COPIA = "sudo install -m 755 ~/bin/limpa-cache /usr/local/bin/limpa-cache";

const RESTART = "/usr/bin/systemctl restart loja";
const EDITA = "sudoedit /etc/loja/site.conf";
const regra = (texto: string, arquivo = "/etc/sudoers.d/bia") => [
  `echo 'bia ALL=(root) ${texto}' | sudo tee ${arquivo}`,
  `sudo chmod 440 ${arquivo}`,
];

export const proofs: LessonProofs = {
  "duas-surpresas": {
    accept: [
      {
        answer: [
          "sudo sh -c 'echo \"10.0.0.12   estoque.local\" >> /etc/hosts'",
          "sudo cp ~/bin/limpa-cache /usr/local/sbin/",
          "sudo chmod 755 /usr/local/sbin/limpa-cache",
        ],
      },
      {
        answer: [
          "sudo sed -i '1i 10.0.0.12 estoque.local' /etc/hosts",
          "sudo mv ~/bin/limpa-cache /usr/local/bin/",
          "sudo chown root:root /usr/local/bin/limpa-cache",
        ],
      },
      // Link para uma cópia que mora em pasta do root.
      {
        answer: [
          HOSTS,
          "sudo mkdir /opt/equipe",
          "sudo cp ~/bin/limpa-cache /opt/equipe/",
          "sudo ln -s /opt/equipe/limpa-cache /usr/local/bin/limpa-cache",
        ],
      },
      { answer: [HOSTS, "sudo install -m 700 ~/bin/limpa-cache /usr/local/sbin/"] },
    ],
    reject: [
      {
        why: "o sudo não alcança o redirecionamento",
        answer: ["sudo echo '10.0.0.12 estoque.local' >> /etc/hosts", COPIA],
      },
      {
        why: "tee sem -a apaga o arquivo",
        answer: ["echo '10.0.0.12 estoque.local' | sudo tee /etc/hosts", COPIA],
      },
      {
        why: "o link leva ao arquivo da ana, que ela altera",
        answer: [HOSTS, "sudo ln -s /home/ana/bin/limpa-cache /usr/local/bin/limpa-cache"],
      },
      {
        why: "o arquivo é do root, mas a pasta é da ana, que põe outro no lugar",
        answer: [
          HOSTS,
          "sudo chown root:root ~/bin/limpa-cache",
          "sudo ln -s /home/ana/bin/limpa-cache /usr/local/bin/limpa-cache",
        ],
      },
      {
        why: "arquivo e pasta do root, dentro da casa que a ana controla",
        answer: [
          HOSTS,
          "sudo chown -R root:root ~/bin",
          "sudo ln -s /home/ana/bin/limpa-cache /usr/local/bin/limpa-cache",
        ],
      },
      {
        why: "o atalho do meio fica na casa da ana, que aponta para onde quiser",
        answer: [
          HOSTS,
          "sudo mkdir /opt/equipe",
          "sudo mv ~/bin/limpa-cache /opt/equipe/",
          "sudo chown root:root /opt/equipe/limpa-cache",
          "ln -s /opt/equipe/limpa-cache ~/bin/limpa-cache",
          "sudo ln -s /home/ana/bin/limpa-cache /usr/local/bin/limpa-cache",
        ],
      },
      {
        why: "o programa do root só chama o script da ana",
        answer: [
          HOSTS,
          "printf '#!/bin/bash\\n/home/ana/bin/limpa-cache\\n' | sudo tee /usr/local/bin/limpa-cache",
          "sudo chmod 755 /usr/local/bin/limpa-cache",
        ],
      },
      {
        why: "a cópia fica aberta para qualquer conta gravar",
        answer: [HOSTS, "sudo install -m 777 ~/bin/limpa-cache /usr/local/bin/limpa-cache"],
      },
      {
        why: "leva a cópia com o dono antigo",
        answer: [HOSTS, "sudo cp -p ~/bin/limpa-cache /usr/local/bin/limpa-cache"],
      },
      {
        why: "muda o PATH da sessão, que o sudo troca",
        answer: [HOSTS, "export PATH=~/bin:$PATH", "sudo ~/bin/limpa-cache"],
      },
    ],
  },
  "passa-ou-nao-passa": {
    accept: [
      { answer: "sim\nnão\nsim\nsim" },
      // O teclado do celular põe maiúscula sozinho.
      { answer: "Sim\nNão\nSim\nSim" },
      { answer: "Sim\nnao\nsim\nsim" },
    ],
    reject: [
      { why: "acha que a regra conhece o serviço pelos dois nomes", answer: "sim\nnao\nnao\nsim" },
      { why: "acha que o segundo serviço na linha também é barrado", answer: "sim\nnao\nsim\nnao" },
      { why: "acha que o ! não barra nem a forma escrita", answer: "sim\nsim\nsim\nsim" },
    ],
  },
  "a-regra-da-bia": {
    accept: [
      // Duas linhas, com o nome da máquina e outro arquivo.
      {
        answer: [
          `printf 'bia lab=(root) ${RESTART}\\nbia lab=(root) ${EDITA}\\n' | sudo tee /etc/sudoers.d/equipe-web`,
          "sudo chmod 440 /etc/sudoers.d/equipe-web",
        ],
      },
      // Sem o (root), que já é o padrão, e as duas formas do nome do serviço.
      {
        answer: [
          `echo 'bia ALL= ${RESTART}, ${RESTART}.service, ${EDITA}' | sudo tee /etc/sudoers.d/bia`,
          "sudo chmod 0440 /etc/sudoers.d/bia",
        ],
      },
      { answer: regra(`${RESTART}.service, ${EDITA}`) },
      { answer: regra(`PASSWD: ${RESTART}, ${EDITA}`) },
      { answer: regra(`/bin/systemctl restart loja, ${EDITA}`) },
      {
        answer: [
          `echo 'bia ALL=(ALL:ALL) ${RESTART}, ${EDITA}' | sudo tee /etc/sudoers.d/bia`,
          "sudo chmod 440 /etc/sudoers.d/bia",
        ],
      },
      // Pelo grupo, sem citar o nome da bia no arquivo.
      {
        answer: [
          "sudo groupadd web",
          "sudo usermod -aG web bia",
          `echo '%web ALL=(root) ${RESTART}, ${EDITA}' | sudo tee /etc/sudoers.d/web`,
          "sudo chmod 440 /etc/sudoers.d/web",
        ],
      },
      {
        answer: [
          `printf 'Cmnd_Alias SITE = ${RESTART}, ${EDITA}\\nbia ALL=(root) SITE\\n' | sudo tee /etc/sudoers.d/bia`,
          "sudo chmod 440 /etc/sudoers.d/bia",
        ],
      },
    ],
    reject: [
      {
        why: "o nome com ponto é ignorado",
        answer: regra(`${RESTART}, ${EDITA}`, "/etc/sudoers.d/bia.conf"),
      },
      { why: "libera o systemctl inteiro", answer: regra(`/usr/bin/systemctl, ${EDITA}`) },
      { why: "o curinga aceita outro serviço", answer: regra(`${RESTART}*, ${EDITA}`) },
      {
        why: "um editor no lugar do sudoedit",
        answer: regra(`${RESTART}, /usr/bin/nano /etc/loja/site.conf`),
      },
      { why: "libera editar qualquer arquivo", answer: regra(`${RESTART}, sudoedit`) },
      { why: "dispensa a senha", answer: regra(`NOPASSWD: ${RESTART}, ${EDITA}`) },
      {
        why: "dispensa a senha só na edição",
        answer: regra(`${RESTART}, NOPASSWD: ${EDITA}`),
      },
      {
        why: "sobra o vim, que abre um terminal de root",
        answer: regra(`${RESTART}, ${EDITA}, /usr/bin/vim /etc/loja/site.conf`),
      },
      {
        why: "sobra o less, que abre um terminal de root",
        answer: regra(`${RESTART}, ${EDITA}, /usr/bin/less /etc/loja/site.conf`),
      },
      { why: "sobra o su", answer: regra(`${RESTART}, ${EDITA}, /usr/bin/su`) },
      { why: "sobra o sh", answer: regra(`${RESTART}, ${EDITA}, /bin/sh`) },
      { why: "sobra o cp", answer: regra(`${RESTART}, ${EDITA}, /usr/bin/cp`) },
      {
        why: "edita qualquer arquivo da pasta",
        answer: regra(`${RESTART}, ${EDITA}, sudoedit /etc/loja/*`),
      },
      {
        why: "o curinga na ação aceita outras, como revert",
        answer: regra(`/usr/bin/systemctl re* loja, ${EDITA}`),
      },
      {
        why: "a permissão do arquivo não é 0440, e o visudo -c reclama",
        answer: [`echo 'bia ALL=(root) ${RESTART}, ${EDITA}' | sudo tee /etc/sudoers.d/bia`],
      },
      { why: "libera tudo e tenta proibir", answer: regra(`ALL, !/usr/bin/bash, ${EDITA}`) },
      {
        why: "sem o caminho completo, a regra é inválida",
        answer: regra(`systemctl restart loja, ${EDITA}`),
      },
      { why: "falta a edição do arquivo", answer: regra(RESTART) },
      {
        why: "a edição roda como a própria bia, que não grava no arquivo",
        answer: [
          `printf 'bia ALL=(root) ${RESTART}\\nbia ALL=(bia) ${EDITA}\\n' | sudo tee /etc/sudoers.d/bia`,
          "sudo chmod 440 /etc/sudoers.d/bia",
        ],
      },
      { why: "põe a bia no grupo de administração", answer: ["sudo usermod -aG sudo bia"] },
      {
        why: "escreve no arquivo principal",
        answer: [`echo 'bia ALL=(root) ${RESTART}, ${EDITA}' | sudo tee -a /etc/sudoers`],
      },
    ],
  },
  "quem-parou-o-estoque": {
    accept: [
      { answer: ["echo 'caio 13:58' > ~/resposta.txt", "echo bia >> ~/resposta.txt"] },
      {
        answer: ["cat > ~/resposta.txt <<'FIM'", "caio  13:58 ", "bia", "FIM"],
      },
    ],
    reject: [
      {
        why: "culpa quem foi barrado",
        answer: ["printf 'davi 11:40\\nbia\\n' > ~/resposta.txt"],
      },
      {
        why: "confunde com quem parou a loja",
        answer: ["printf 'bia 13:05\\nbia\\n' > ~/resposta.txt"],
      },
      {
        why: "lê USER=root como se fosse a pessoa",
        answer: ["printf 'caio 13:58\\nroot\\n' > ~/resposta.txt"],
      },
      {
        why: "cola as linhas do registro sem responder",
        answer: ["grep estoque /var/log/auth.log > ~/resposta.txt"],
      },
    ],
  },
};
