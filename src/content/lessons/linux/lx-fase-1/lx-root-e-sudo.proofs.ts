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
      { why: "libera tudo e tenta proibir", answer: regra(`ALL, !/usr/bin/bash, ${EDITA}`) },
      {
        why: "sem o caminho completo, a regra é inválida",
        answer: regra(`systemctl restart loja, ${EDITA}`),
      },
      { why: "falta a edição do arquivo", answer: regra(RESTART) },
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
