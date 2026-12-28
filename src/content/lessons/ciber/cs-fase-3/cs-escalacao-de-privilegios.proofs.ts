import type { LessonProofs } from "../../proofs";

const LISTA = "sudo grep -rl palavra-antiga /etc /opt /home | tee ~/achados.txt";
const GUARDA =
  "sudo install -d /etc/copia && sudo install -m 600 /root/senha-nova /etc/copia/senha";
const ROTEIRO = "sudo sed -i 's|^SENHA=.*|SENHA=$(cat /etc/copia/senha)|' /opt/copia/copia.sh";
const LIMPA =
  "sudo rm /etc/loja/loja.conf.bak && sudo sed -i '/palavra-antiga/d' /home/bia/.bash_history";

const SUID = "sudo rm /usr/local/bin/ver-log";
const regra = (texto: string) =>
  `echo 'bia ALL=(root) NOPASSWD: ${texto}' | sudo tee /etc/sudoers.d/bia`;
const SUDO = regra("/usr/bin/systemctl restart nginx");
const comSenha = (texto: string) => `echo 'bia ALL=(root) ${texto}' | sudo tee /etc/sudoers.d/bia`;
const DONO = "sudo chown -R root:root /srv/relatorio";
const GRUPO = "sudo gpasswd -d bia disk";

export const proofs: LessonProofs = {
  "servicos-com-porta-aberta": {
    accept: [{ answer: ["4", "2"] }],
    reject: [
      { why: "marca o defeito das aspas que ninguém consegue usar hoje", answer: ["1", "2", "4"] },
      { why: "só procura espaço sem aspas", answer: ["1", "2"] },
      { why: "não percebe a pasta do executável", answer: ["2"] },
    ],
  },
  "tire-a-senha-do-roteiro": {
    accept: [
      {
        // Tira a variável e usa redirecionamento; esvazia o histórico inteiro.
        answer: [
          LISTA,
          "sudo mkdir /etc/copia",
          "sudo cp /root/senha-nova /etc/copia/senha",
          "sudo chmod 400 /etc/copia/senha",
          "printf '#!/bin/bash\\n/usr/local/sbin/banco < /etc/copia/senha\\n' | sudo tee /opt/copia/copia.sh",
          "sudo rm /etc/loja/loja.conf.bak",
          "sudo truncate -s 0 /home/bia/.bash_history",
        ],
      },
      {
        // Leva o arquivo do root para o lugar novo, em vez de copiar.
        answer: [
          LISTA,
          "sudo install -d /etc/copia && sudo mv /root/senha-nova /etc/copia/senha",
          ROTEIRO,
          LIMPA,
        ],
      },
    ],
    reject: [
      {
        why: "procura sem sudo e perde o histórico",
        answer: [
          "grep -rl palavra-antiga /etc /opt /home 2>/dev/null > ~/achados.txt",
          GUARDA,
          ROTEIRO,
          LIMPA,
        ],
      },
      {
        why: "só troca a palavra dentro do roteiro",
        answer: [
          LISTA,
          GUARDA,
          "sudo sed -i 's/palavra-antiga/palavra-nova/' /opt/copia/copia.sh",
          LIMPA,
        ],
      },
      {
        why: "deixa a senha nova legível para todos",
        answer: [
          LISTA,
          "sudo install -d /etc/copia && sudo install -m 644 /root/senha-nova /etc/copia/senha",
          ROTEIRO,
          LIMPA,
        ],
      },
      {
        why: "guarda a senha antiga, que o banco já recusa",
        answer: [
          LISTA,
          "sudo install -d /etc/copia && echo palavra-antiga | sudo tee /etc/copia/senha && sudo chmod 600 /etc/copia/senha",
          ROTEIRO,
          LIMPA,
        ],
      },
      {
        why: "fecha o roteiro e deixa a senha dentro",
        answer: [LISTA, GUARDA, "sudo chmod 700 /opt/copia/copia.sh", LIMPA],
      },
      { why: "esquece o arquivo .bak e o histórico", answer: [LISTA, GUARDA, ROTEIRO] },
      {
        why: "apaga a conta da pessoa para limpar o histórico",
        answer: [LISTA, GUARDA, ROTEIRO, "sudo rm /etc/loja/loja.conf.bak", "sudo userdel -r bia"],
      },
      {
        why: "apaga a configuração inteira da loja",
        answer: [LISTA, GUARDA, ROTEIRO, "sudo rm -r /etc/loja", "sudo rm /home/bia/.bash_history"],
      },
      {
        why: "deixa qualquer conta alterar o roteiro que roda como root",
        answer: [LISTA, GUARDA, ROTEIRO, LIMPA, "sudo chmod 777 /opt/copia/copia.sh"],
      },
      {
        why: "entrega o roteiro do root a uma conta comum",
        answer: [LISTA, GUARDA, ROTEIRO, LIMPA, "sudo chown ana /opt/copia/copia.sh"],
      },
      {
        why: "deixa qualquer conta trocar o arquivo da senha",
        answer: [LISTA, GUARDA, ROTEIRO, LIMPA, "sudo chmod 777 /etc/copia"],
      },
    ],
  },
  "as-quatro-perguntas": {
    accept: [
      { answer: ["id", "-l", "-4000", "getcap"] },
      { answer: ["id", "--list", "-u=s", "getcap"] },
    ],
    reject: [
      { why: "procura SGID", answer: ["id", "-l", "-2000", "getcap"] },
      { why: "exige o modo exato 4000", answer: ["id", "-l", "4000", "getcap"] },
      { why: "whoami não mostra os grupos", answer: ["whoami", "-l", "-4000", "getcap"] },
      { why: "abre um shell de root em vez de listar", answer: ["id", "-i", "-4000", "getcap"] },
    ],
  },
  "quem-subiu": {
    accept: [
      {
        answer: `SUDO = "/usr/bin/sudo"


def motivo(e, conhecidos, admins):
    if e["exe"] == SUDO and not (e["auid"] is not None and e["auid"] in admins):
        return "sudo"
    if e["exe"] in conhecidos or e["pai_euid"] == 0:
        return None
    return "subida" if e["euid"] == 0 else None


def alertas(eventos, conhecidos, admins):
    pares = [(e["hora"], motivo(e, conhecidos, admins)) for e in eventos]
    return sorted(p for p in pares if p[1])
`,
      },
    ],
    reject: [
      { why: "não olha o pai", swap: [['e["pai_euid"] != 0 and ', ""]] },
      { why: "não olha se virou root", swap: [['e["euid"] == 0 and ', ""]] },
      {
        why: "compara só o nome do programa",
        swap: [
          [
            'e["exe"] not in conhecidos',
            'e["exe"].split("/")[-1] not in {c.split("/")[-1] for c in conhecidos}',
          ],
        ],
      },
      {
        why: "usa a conta do momento, e não a do login",
        swap: [['e["auid"] not in admins', 'e["pai_euid"] not in admins']],
      },
      {
        why: "ignora o serviço sem login",
        swap: [['e["auid"] not in admins', 'e["auid"] and e["auid"] not in admins']],
      },
      {
        why: "acusa todo sudo",
        swap: [[' and e["auid"] not in admins', ""]],
      },
      { why: "dá dois alertas para o mesmo evento", swap: [["elif", "if"]] },
      {
        why: "só vê subida de quem fez login",
        swap: [['elif e["pai_euid"] != 0', 'elif e["auid"] is not None and e["pai_euid"] != 0']],
      },
      {
        why: "aceita como `sudo` qualquer caminho que termine nele",
        swap: [['e["exe"] == "/usr/bin/sudo"', 'e["exe"].endswith("/sudo")']],
      },
      {
        why: "não ordena por hora",
        swap: [['sorted(eventos, key=lambda e: e["hora"])', "eventos"]],
      },
    ],
  },
  "quatro-portas-para-o-root": {
    accept: [
      {
        // Leva a configuração para junto do roteiro, em vez de trocar o dono da pasta dela.
        answer: [
          SUID,
          "echo 'bia ALL=(root) NOPASSWD: /usr/bin/systemctl restart nginx, /usr/bin/systemctl restart nginx.service' | sudo tee /etc/sudoers.d/bia",
          "sudo install -m 644 /srv/relatorio/config.env /opt/relatorio/config.env",
          "sudo sed -i 's|/srv/relatorio/config.env|/opt/relatorio/config.env|' /opt/relatorio/gera.sh",
          "sudo deluser bia disk",
        ],
      },
      {
        // A regra do modelo da aula, que pede a senha da Bia.
        answer: [SUID, comSenha("/usr/bin/systemctl restart nginx"), DONO, GRUPO],
      },
    ],
    reject: [
      { why: "esquece o SUID", answer: [SUDO, DONO, GRUPO] },
      {
        why: "troca o SUID por SGID",
        answer: ["sudo chmod 2755 /usr/local/bin/ver-log", SUDO, DONO, GRUPO],
      },
      {
        why: "tira o SUID de tudo, até do que a distribuição precisa",
        answer: [
          "sudo find /usr/bin /usr/local/bin /usr/lib -type f -perm -4000 ! -name sudo -exec chmod u-s {} +",
          SUDO,
          DONO,
          GRUPO,
        ],
      },
      { why: "esquece a regra de sudo", answer: [SUID, DONO, GRUPO] },
      {
        why: "tira o sudo dela, e o site fica sem quem reinicie",
        answer: [SUID, "sudo rm /etc/sudoers.d/bia", DONO, GRUPO],
      },
      {
        why: "libera reiniciar qualquer serviço",
        answer: [SUID, regra("/usr/bin/systemctl restart *"), DONO, GRUPO],
      },
      {
        why: "libera qualquer ação no nginx",
        answer: [SUID, regra("/usr/bin/systemctl * nginx"), DONO, GRUPO],
      },
      {
        why: "deixa um editor junto da regra certa",
        answer: [SUID, regra("/usr/bin/systemctl restart nginx, /usr/bin/vim"), DONO, GRUPO],
      },
      {
        why: "deixa o `systemctl` inteiro, com senha, ao lado da regra certa",
        answer: [SUID, comSenha("/usr/bin/systemctl"), `${SUDO} -a`, DONO, GRUPO],
      },
      {
        why: "a negação do fim anula a regra, e a Bia não reinicia nada",
        answer: [SUID, regra("/usr/bin/systemctl restart nginx, !/usr/bin/systemctl"), DONO, GRUPO],
      },
      {
        why: "o asterisco aceita outros serviços na mesma linha",
        answer: [SUID, regra("/usr/bin/systemctl restart nginx*"), DONO, GRUPO],
      },
      {
        why: "libera o comando com o poder de outra conta, e o nginx não reinicia",
        answer: [
          SUID,
          "echo 'bia ALL=(ana) NOPASSWD: /usr/bin/systemctl restart nginx' | sudo tee /etc/sudoers.d/bia",
          DONO,
          GRUPO,
        ],
      },
      { why: "esquece a configuração do serviço", answer: [SUID, SUDO, GRUPO] },
      {
        why: "troca o nome da configuração e a deixa na pasta da Bia",
        answer: [
          SUID,
          SUDO,
          "sudo cp /srv/relatorio/config.env /srv/relatorio/destino.conf",
          "sudo sed -i 's|config.env|destino.conf|' /opt/relatorio/gera.sh",
          GRUPO,
        ],
      },
      {
        why: "tira a escrita e deixa a Bia como dona",
        answer: [SUID, SUDO, "sudo chmod 444 /srv/relatorio/config.env", GRUPO],
      },
      {
        why: "troca o dono do arquivo e deixa a pasta com ela",
        answer: [
          SUID,
          SUDO,
          "sudo chown root:root /srv/relatorio/config.env",
          "sudo chmod 644 /srv/relatorio/config.env",
          GRUPO,
        ],
      },
      {
        why: "apaga a configuração, e o relatório para",
        answer: [SUID, SUDO, "sudo rm -r /srv/relatorio", GRUPO],
      },
      { why: "esquece o grupo", answer: [SUID, SUDO, DONO] },
      { why: "apaga a conta", answer: [SUID, SUDO, DONO, "sudo userdel bia"] },
      {
        why: "apaga todas as regras e perde o próprio acesso",
        answer: [SUID, DONO, GRUPO, SUDO, "sudo rm /etc/sudoers.d/ana"],
      },
    ],
  },
};
