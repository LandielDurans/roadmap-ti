// Defeitos do terminal apontados por quem escreve as aulas, um caso por defeito.
//
// Para acrescentar o próximo: copie um caso, dê o nome do que a pessoa vê e escreva os comandos na
// ordem em que ela digitaria. O texto esperado vem da ferramenta real, nunca do simulador. O que dá
// para comparar com o bash e o GNU desta máquina mora em `scripts/shell-cases.json`, e não aqui.
import { describe, expect, it } from "vitest";
import type { ShellSetup } from "@/domain/lesson";
import { createMachine } from "./index";

type Text = string | RegExp;
interface Step {
  /** O que a pessoa digita. Senha pedida pelo `ssh` ou pelo `su` entra como o passo seguinte. */
  run: string;
  /** A saída inteira, sem as quebras do fim, ou um pedaço dela. */
  out?: Text;
  err?: Text;
  code?: number;
  /** O comando abre o editor: grava este texto e sai. */
  save?: string;
  /** O simulador deve dizer que não faz (o `vim`, por exemplo). */
  unsupported?: boolean;
}
interface Case {
  name: string;
  setup?: ShellSetup;
  steps?: (string | Step)[];
  /** Objetivos (`check` de um exercício) que cumprem ou não depois dos passos. */
  yes?: string[];
  no?: string[];
}

function play(c: Case) {
  const m = createMachine(c.setup ?? {});
  const same = (line: string, what: string, got: string, want: Text) => {
    const text = got.trimEnd();
    if (typeof want === "string") expect(text, `${what} de: ${line}`).toBe(want);
    else expect(text, `${what} de: ${line}`).toMatch(want);
  };
  for (const s of c.steps ?? []) {
    const step = typeof s === "string" ? { run: s } : s;
    let r = m.exec(step.run);
    if (step.save !== undefined) {
      expect(m.mode(), `tela de: ${step.run}`).toBe("screen");
      r = m.answer({ save: step.save });
      // Se a gravação falha, o editor fica aberto com o erro.
      expect(m.screen()?.note, `editor de: ${step.run}`).toBeUndefined();
      expect(m.mode(), `depois do editor: ${step.run}`).toBe("prompt");
    }
    expect(r.unsupported ?? false, `não simulado: ${step.run}`).toBe(step.unsupported ?? false);
    if (step.out !== undefined) same(step.run, "saída", r.stdout, step.out);
    if (step.err !== undefined) same(step.run, "erros", r.stderr, step.err);
    if (step.code !== undefined) expect(r.code, `código de: ${step.run}`).toBe(step.code);
  }
  for (const [list, want] of [
    [c.yes ?? [], true],
    [c.no ?? [], false],
  ] as const)
    for (const check of list)
      expect(m.check([{ name: "x", check }])[0]?.pass, `objetivo: ${check}`).toBe(want);
}
const suite = (title: string, cases: Case[]) =>
  describe(title, () => {
    it.each(cases)("$name", play);
  });

const AGENDA: ShellSetup = {
  users: [{ name: "painel", uid: 991 }],
  files: {
    "/etc/systemd/system/agenda.service":
      "[Unit]\nDescription=Agenda\n[Service]\nUser=painel\nWorkingDirectory=/srv/agenda\nExecStart=/usr/bin/python3 -m http.server 8080 --bind 0.0.0.0\n[Install]\nWantedBy=multi-user.target\n",
    "/srv/agenda/index.html": "agenda\n",
  },
  services: [{ name: "agenda", active: true, enabled: true }],
};
const RESTART = "systemctl daemon-reload; systemctl restart agenda; curl -fs localhost:8080";
const TO_LOCAL = "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/systemd/system/agenda.service";

suite("conferência de objetivo", [
  {
    name: "serviço reiniciado dentro do check volta a atender",
    setup: AGENDA,
    yes: [
      `${RESTART} | grep -q agenda`,
      "systemctl stop agenda; systemctl start agenda; curl -fs localhost:8080",
      "systemctl restart agenda; sleep 2; systemctl is-active -q agenda && curl -fs localhost:8080",
      "for i in 1 2 3; do systemctl restart agenda; done; curl -fs localhost:8080",
    ],
    no: ["systemctl stop agenda; curl -fs localhost:8080"],
  },
  {
    name: "o check que recarrega a unidade enxerga o conserto da pessoa",
    setup: AGENDA,
    steps: [TO_LOCAL],
    yes: [
      `${RESTART} && ! curl -fs 192.168.56.10:8080`,
      "systemctl daemon-reload; systemctl restart agenda; ss -Hltn 'sport = :8080' | grep -q 127.0.0.1",
    ],
    // Sem o `daemon-reload`, o systemd sobe a unidade antiga, como no real.
    no: ["systemctl restart agenda; ss -Hltn 'sport = :8080' | grep -q 127.0.0.1"],
  },
]);

const NETPLAN = {
  content:
    "network:\n  version: 2\n  ethernets:\n    eth0:\n      addresses:\n        - 192.168.56.10/24\n      routes:\n        - to: default\n          via: 192.168.56.1\n      nameservers:\n        addresses: [192.168.56.1]\n",
  mode: "0600",
};
suite("preparação da aula", [
  {
    name: "porta sem `pid` ganha um processo, e não trava a máquina",
    setup: {
      ports: [
        { proto: "tcp", port: 8400, process: "agente" },
        { proto: "tcp", port: 8401, process: "agente" },
        { proto: "udp", port: 514, process: "coletor" },
      ],
    },
    steps: [
      {
        run: "sudo ss -Hltnp | grep -c 'agente\",pid=2000,'",
        out: "2",
      },
      { run: "sudo ss -Hlunp 'sport = :514' | grep -c coletor", out: "1" },
      { run: "sudo pkill agente; ss -Hltn | grep -c 840", out: "0" },
    ],
  },
  {
    name: "porta sem `pid` fica com o processo ou o serviço que tem o nome dela",
    setup: {
      processes: [{ pid: 2300, user: "nobody", command: "/usr/bin/agente --quieto" }],
      services: [{ name: "loja", active: true, enabled: true }],
      ports: [
        { proto: "tcp", port: 8400, process: "agente" },
        { proto: "tcp", port: 8080, process: "loja" },
      ],
    },
    steps: [
      { run: "sudo ss -Hltnp 'sport = :8400' | grep -o 'pid=[0-9]*'", out: "pid=2300" },
      { run: "sudo systemctl stop loja; ss -Hltn 'sport = :8080'", out: "" },
      { run: "ss -Hltn 'sport = :8400' | wc -l", out: "1" },
    ],
    yes: ["systemctl restart loja; sleep 1; ss -Hltn 'sport = :8080' | grep -q ."],
  },
]);

suite("tarefas do cron na conferência", [
  {
    name: "sleep no check espera a tarefa do minuto terminar antes de seguir",
    setup: {
      files: {
        "/home/ana/vendas.txt": "centro 210\nnorte 95\nsul 175\n",
        "/home/ana/soma.sh": {
          content:
            "#!/bin/bash\nawk '{t += $2} END {print t}' /home/ana/vendas.txt > /home/ana/total.txt\n",
          mode: "0755",
        },
        "/var/spool/cron/crontabs/ana": "*/5 * * * * /home/ana/soma.sh\n",
      },
    },
    yes: [
      'sleep 301; [ "$(cat /home/ana/total.txt)" = 480 ] && echo "leste 20" >> /home/ana/vendas.txt && sleep 300 && [ "$(cat /home/ana/total.txt)" = 500 ]',
    ],
    no: ["sleep 30; [ -e /home/ana/total.txt ]"],
  },
]);

suite("rede", [
  {
    name: "netplan aceita `#` na coluna 0, que é comentário do YAML",
    setup: { files: { "/etc/netplan/50-cloud-init.yaml": NETPLAN } },
    steps: [
      "sudo sed -i '/routes:/,$s/^/#/' /etc/netplan/50-cloud-init.yaml",
      { run: "sudo netplan generate && sudo netplan apply", err: "", code: 0 },
      { run: "ip route | grep -c default", out: "0" },
      { run: "ip -br addr show eth0 | awk '{print $3}'", out: "192.168.56.10/24" },
    ],
  },
  {
    name: "python3 -m http.server --bind aceita nome e abre no endereço dele",
    steps: [
      "python3 -m http.server 8000 --bind localhost > /tmp/log 2>&1 &",
      { run: "ss -Hltn 'sport = :8000' | awk '{print $4}'", out: "127.0.0.1:8000" },
      { run: "curl -so /dev/null -w '%{http_code}' localhost:8000", out: "200" },
      {
        run: "python3 -m http.server 8001 --bind nao.existe",
        err: /^socket\.gaierror: \[Errno -2\] Name or service not known$/m,
        code: 1,
      },
    ],
  },
  {
    name: "dig, host e nslookup dizem que o servidor de DNS não respondeu",
    steps: [
      {
        run: "dig @192.0.2.1 example.com +short +tries=2",
        out: ";; communications error to 192.0.2.1#53: timed out\n;; communications error to 192.0.2.1#53: timed out\n;; no servers could be reached",
        code: 9,
      },
      {
        run: "dig @localhost example.com +short +tries=1",
        out: ";; communications error to 127.0.0.1#53: connection refused\n;; no servers could be reached",
        code: 9,
      },
      {
        run: "host example.com 192.0.2.1",
        out: ";; communications error to 192.0.2.1#53: timed out\n;; communications error to 192.0.2.1#53: timed out\n;; no servers could be reached",
        code: 1,
      },
      { run: "nslookup example.com 192.0.2.1", out: /;; no servers could be reached$/, code: 1 },
      { run: "dig @8.8.8.8 example.com +short", out: "192.0.2.80", code: 0 },
    ],
  },
]);

suite("nome da máquina e fuso", [
  {
    name: "hostname troca só o nome transitório, e o prompt aberto não muda",
    steps: [
      { run: "sudo hostname novo; hostname", out: "novo" },
      {
        run: "hostnamectl | head -n 2",
        out: "   Static hostname: lab\nTransient hostname: novo",
      },
      { run: `echo "\${PS1@P}" | grep -c 'ana@lab'`, out: "1" },
      { run: `bash -ic 'echo "\${PS1@P}"' | grep -c 'ana@novo'`, out: "1" },
    ],
  },
  {
    name: "o fuso vem do /etc/localtime, seja qual for o jeito de trocar",
    steps: [
      {
        run: "sudo ln -sf /usr/share/zoneinfo/America/Sao_Paulo /etc/localtime; date +%z",
        out: "-0300",
      },
      { run: "timedatectl show -p Timezone --value", out: "America/Sao_Paulo" },
      {
        run: "sudo cp --remove-destination /usr/share/zoneinfo/Asia/Tokyo /etc/localtime; date +%z",
        out: "+0900",
      },
      { run: "sudo rm /etc/localtime; date +%z", out: "+0000" },
    ],
  },
]);

suite("permissões", [
  {
    name: "chmod com até quatro dígitos não tira o SGID da pasta; com cinco, tira",
    steps: [
      "mkdir p; chmod 2775 p; touch a; chmod 6755 a",
      { run: "chmod 0755 p; stat -c %a p", out: "2755" },
      { run: "chmod 755 p; stat -c %a p", out: "2755" },
      { run: "chmod 00755 p; stat -c %a p", out: "755", err: "" },
      { run: "chmod 0755 a; stat -c %a a", out: "755" },
    ],
    yes: ["[ $(stat -c %a /home/ana/p) = 755 ]"],
  },
  {
    name: "sed -i não passa por cima do chattr +i nem do +a",
    steps: [
      "echo porta=80 > conf; sudo chattr +i conf",
      {
        run: "sudo sed -i s/80/81/ conf",
        err: /^sed: cannot rename \.\/sed\w{6}: Operation not permitted$/,
        code: 4,
      },
      { run: "cat conf; sudo chattr -i conf; sudo chattr +a conf", out: "porta=80" },
      { run: "sudo sed -i s/80/81/ conf", err: /Operation not permitted$/, code: 4 },
      { run: "sudo chattr -a conf; sed -i s/80/81/ conf; cat conf", out: "porta=81", err: "" },
    ],
  },
  {
    name: "chattr +i trava também touch, link, data e a pasta inteira",
    steps: [
      "echo x > a; mkdir d; echo y > d/f; sudo chattr +i a d",
      { run: "sudo touch a", err: "touch: cannot touch 'a': Operation not permitted" },
      { run: "sudo ln a b", err: /failed to create hard link 'b' => 'a': Operation not permitted/ },
      { run: "sudo mv /etc/hostname d/", err: /cannot move .*: Operation not permitted/ },
      {
        run: "sudo sed -i s/y/z/ d/f",
        err: /couldn't open temporary file d\/sed\w+: Operation not/,
      },
      { run: "sudo sh -c 'echo z >> d/f'; cat d/f", out: "y\nz" },
    ],
  },
]);

/** Regra escrita pela aula desliga a senha livre da `ana`; esta devolve, para o caso ir direto ao ponto. */
const FREE = { content: "ana ALL=(ALL) NOPASSWD: ALL\n", mode: "0440" };
suite("pasta com sticky", [
  {
    name: "fs.protected_regular barra > em arquivo de colega, e não quem troca o arquivo inteiro",
    setup: {
      users: [{ name: "bia" }],
      dirs: [{ path: "/srv/troca", mode: "1777" }],
      files: {
        "/etc/sudoers.d/ana": { content: "ana ALL=(ALL) NOPASSWD: ALL\n", mode: "0440" },
        "/srv/troca/n": { content: "x\n", mode: "0666", owner: "bia" },
        "/var/spool/cron/crontabs/ana": "0 3 * * * /bin/true\n",
      },
    },
    steps: [
      {
        run: "echo y >> /srv/troca/n",
        err: /^-bash: \/srv\/troca\/n: Permission denied$/,
        code: 1,
      },
      { run: "echo y | sudo tee -a /srv/troca/n", err: "tee: /srv/troca/n: Permission denied" },
      { run: "sudo sed -i s/x/z/ /srv/troca/n; cat /srv/troca/n", out: "z", err: "" },
      {
        run: "sudo sysctl -qw fs.protected_regular=0; echo y >> /srv/troca/n; tail -n 1 /srv/troca/n",
        out: "y",
      },
      {
        run: "sudo sysctl -qw fs.protected_regular=2; (echo 'PATH=/usr/bin'; crontab -l) | crontab -",
        err: "",
        code: 0,
      },
      { run: "crontab -l | head -n 1", out: "PATH=/usr/bin" },
      { run: "echo q > /tmp/f; gzip -k /tmp/f; sudo gzip -kf /tmp/f", err: "", code: 0 },
    ],
  },
]);

suite("sudo", [
  {
    name: "sudo -l -U julga a outra pessoa, e não quem perguntou",
    setup: {
      users: [{ name: "bia", uid: 1001 }],
      files: {
        "/etc/sudoers.d/ana": FREE,
        "/etc/sudoers.d/bia": {
          content: "bia ALL=(root) /usr/bin/systemctl restart loja, sudoedit /etc/loja.conf\n",
          mode: "0440",
        },
      },
    },
    steps: [
      {
        run: "sudo -l -U bia /usr/bin/systemctl restart loja",
        out: "/usr/bin/systemctl restart loja",
        code: 0,
      },
      { run: "sudo -l -U bia /usr/bin/systemctl restart ssh", out: "", err: "", code: 1 },
      { run: "sudo -l -U bia /usr/bin/cat /etc/shadow", out: "", code: 1 },
      { run: "sudo -l /usr/bin/cat /etc/shadow", out: "/usr/bin/cat /etc/shadow", code: 0 },
    ],
    yes: ["sudo -l -U bia /usr/bin/systemctl restart loja", "sudo -l -U ana /usr/bin/cat"],
    no: ["sudo -l -U bia /usr/bin/cat /etc/shadow"],
  },
  {
    name: "sudoedit chamado direto edita como o sudo -e",
    setup: {
      users: [{ name: "bia", uid: 1001 }],
      files: {
        "/etc/sudoers.d/ana": FREE,
        "/etc/loja/site.conf": "porta=80\n",
        "/etc/sudoers.d/bia": {
          content: "bia ALL=(root) NOPASSWD: sudoedit /etc/loja/site.conf\n",
          mode: "0440",
        },
        "/usr/local/bin/troca": { content: '#!/bin/sh\nsed -i s/80/81/ "$1"\n', mode: "0755" },
      },
    },
    steps: [
      {
        run: "sudo -u bia env EDITOR=/usr/local/bin/troca sudoedit /etc/loja/site.conf; cat /etc/loja/site.conf",
        out: "porta=81",
        err: "",
      },
      "sudo -u bia sudoedit /etc/hosts",
      {
        run: "lab",
        err: /^Sorry, user bia is not allowed to execute 'sudoedit \/etc\/hosts' as root on lab\.$/,
        code: 1,
      },
      { run: "readlink /usr/bin/sudoedit", out: "sudo" },
    ],
  },
  {
    name: "sudoedit e sudo -e gravam o que foi escrito no nano, com o dono e o modo de antes",
    setup: {
      files: { "/etc/loja/site.conf": { content: "porta=80\n", mode: "0640", group: "adm" } },
    },
    steps: [
      { run: "sudoedit /etc/loja/site.conf", save: "porta=81\n", err: "", code: 0 },
      { run: "sudo cat /etc/loja/site.conf", out: "porta=81" },
      { run: "stat -c '%U %G %a' /etc/loja/site.conf", out: "root adm 640" },
      { run: "EDITOR=nano sudo -e /etc/loja/site.conf", save: "porta=82\n", err: "", code: 0 },
      { run: "sudo cat /etc/loja/site.conf", out: "porta=82" },
      { run: "sudoedit /etc/loja/nova.conf", save: "x=1\n", code: 0 },
      { run: "stat -c '%U %G %a' /etc/loja/nova.conf; ls -A /var/tmp", out: "root root 644" },
    ],
  },
  {
    name: "crontab -e, visudo e systemctl edit gravam o que foi escrito no nano",
    steps: [
      { run: "crontab -e", save: "0 3 * * * /bin/true\n", code: 0 },
      { run: "crontab -e", save: "0 4 * * * /bin/true\n", code: 0 },
      { run: "crontab -l", out: "0 4 * * * /bin/true" },
      { run: "sudo visudo -f /etc/sudoers.d/bia", save: "bia ALL=(ALL) ALL\n", code: 0 },
      { run: "sudo cat /etc/sudoers.d/bia", out: "bia ALL=(ALL) ALL" },
      { run: "sudo systemctl edit ssh", save: "[Service]\nNice=5\n", code: 0 },
      { run: "systemctl cat ssh | tail -n 1", out: "Nice=5" },
    ],
  },
  {
    name: "sudo roda ./script e pasta/script a partir da pasta atual",
    setup: {
      users: [{ name: "bia", uid: 1001 }],
      files: {
        "/etc/sudoers.d/ana": FREE,
        "/etc/sudoers.d/bia": {
          content: "bia ALL=(root) NOPASSWD: /srv/x/s.sh\n",
          mode: "0440",
        },
        "/srv/x/s.sh": { content: '#!/bin/sh\necho "$0 $(id -un) $PWD $*"\n', mode: "0755" },
        "/srv/x/n.sh": "echo nunca\n",
      },
      cwd: "/srv/x",
    },
    steps: [
      { run: "sudo ./s.sh a b", out: "./s.sh root /srv/x a b", err: "" },
      { run: "sudo -u bia ./s.sh", out: "./s.sh bia /srv/x" },
      { run: "cd ..; sudo x/s.sh; cd x", out: "x/s.sh root /srv" },
      { run: "sudo -l ./s.sh", out: "./s.sh", code: 0 },
      { run: "sudo ./n.sh", err: "sudo: ./n.sh: command not found", code: 1 },
      { run: "sudo ./nada", err: "sudo: ./nada: command not found", code: 1 },
      // Com a regra pelo caminho, vale o caminho da regra.
      { run: "sudo -u bia sudo ./s.sh", out: "/srv/x/s.sh root /srv/x" },
      { run: "sudo -u bia sudo -n -l ./n.sh", out: "", code: 1 },
      {
        run: "sudo journalctl -q -t sudo -o cat | grep -c 'USER=root ; COMMAND=./s.sh a b'",
        out: "1",
      },
    ],
  },
  {
    name: "o editor é o que VISUAL e EDITOR escolhem, e o vim avisa que não abre aqui",
    setup: {
      files: {
        "/usr/local/bin/anota": {
          content: "#!/bin/sh\necho '0 3 * * * /bin/true' >> \"$1\"\n",
          mode: "0755",
        },
      },
    },
    steps: [
      { run: "VISUAL=anota EDITOR=nano crontab -e", err: /installing new crontab$/, code: 0 },
      { run: "crontab -l | tail -n 1", out: "0 3 * * * /bin/true" },
      {
        run: "VISUAL=vim crontab -e",
        err: /vim[\s\S]*nano arquivo[\s\S]*crontab: "vim" exited with status 127$/,
        code: 1,
        unsupported: true,
      },
    ],
  },
  {
    name: "runuser -u roda o caminho relativo, com a casa e o nome da pessoa",
    steps: [
      "cd /tmp; printf '#!/bin/sh\\necho $0 $(id -un) $HOME $PWD\\n' > s.sh; chmod 755 s.sh",
      { run: "sudo runuser -u ana -- ./s.sh", out: "./s.sh ana /home/ana /tmp", err: "", code: 0 },
      {
        run: "sudo runuser -u ana -- ./nada",
        err: "runuser: failed to execute ./nada: No such file or directory",
        code: 1,
      },
      {
        run: "sudo runuser -u zeca -- id",
        err: /^runuser: user zeca does not exist or the user entry/,
        code: 1,
      },
      { run: "sudo runuser -u ana -- sh -c 'exit 3'", code: 3 },
    ],
  },
]);

const CAIO: ShellSetup = {
  users: [{ name: "caio", uid: 1001 }],
};
const KEY = [
  "ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519",
  "sudo mkdir -m 700 /home/caio/.ssh; sudo cp ~/.ssh/id_ed25519.pub /home/caio/.ssh/authorized_keys",
  "sudo chmod 600 /home/caio/.ssh/authorized_keys; sudo chown -R caio: /home/caio/.ssh",
  "echo 'StrictHostKeyChecking no' > ~/.ssh/config; ssh caio@localhost true",
];
const EXPIRED =
  "Your account has expired; please contact your system administrator.\nConnection closed by 127.0.0.1 port 22";
suite("conta vencida", [
  {
    name: "usermod -L -e 1 e chage -E 0 fecham a entrada por chave",
    setup: CAIO,
    steps: [
      ...KEY,
      { run: "sudo usermod -L caio; ssh caio@localhost id -un", out: "caio", code: 0 },
      { run: "sudo usermod -L -e 1 caio; ssh caio@localhost id", out: "", err: EXPIRED, code: 255 },
      { run: "sudo chage -E -1 caio; ssh caio@localhost id -un", out: "caio" },
      { run: "sudo chage -E 0 caio; ssh caio@localhost id", err: EXPIRED, code: 255 },
      {
        run: "sudo journalctl -q -t sshd -n 1 -o cat",
        out: /^fatal: Access denied for user caio by PAM account configuration \[preauth\]$/,
      },
      { run: "sudo su - caio -c id", err: /su: User account has expired$/, code: 1 },
    ],
    no: ["runuser -u ana -- ssh -o BatchMode=yes caio@localhost true"],
  },
  {
    name: "a data de vencimento já barra no próprio dia, e a véspera entra",
    setup: CAIO,
    steps: [
      ...KEY,
      { run: 'sudo chage -E "$(date +%F)" caio; ssh caio@localhost id', err: EXPIRED, code: 255 },
      {
        run: 'sudo chage -E "$(date -d tomorrow +%F)" caio; ssh caio@localhost id -un',
        out: "caio",
      },
    ],
  },
  {
    name: "sem PAM, o próprio sshd recusa a conta travada",
    setup: CAIO,
    steps: [
      ...KEY,
      "sudo sed -i 's/^UsePAM yes/UsePAM no/' /etc/ssh/sshd_config; sudo systemctl reload ssh",
      { run: "ssh caio@localhost id -un", out: "caio" },
      "sudo usermod -L caio",
      {
        run: "ssh -o BatchMode=yes caio@localhost id",
        err: /^caio@localhost: Permission denied \(publickey/,
        code: 255,
      },
      {
        run: "sudo journalctl -q -t sshd -o cat | grep locked",
        out: /^User caio not allowed because account is locked$/,
      },
    ],
  },
]);

suite("pacotes", [
  {
    name: "todo arquivo com SUID ou SGID da máquina limpa tem pacote",
    steps: [
      {
        run: "dpkg -S /usr/lib/openssh/ssh-keysign /usr/lib/dbus-1.0/dbus-daemon-launch-helper /usr/sbin/unix_chkpwd /usr/bin/python3.12",
        out: "openssh-client: /usr/lib/openssh/ssh-keysign\ndbus: /usr/lib/dbus-1.0/dbus-daemon-launch-helper\nlibpam-modules-bin: /usr/sbin/unix_chkpwd\npython3.12-minimal: /usr/bin/python3.12",
        err: "",
      },
      {
        run: "for f in $(sudo find /usr -xdev -type f -perm /6000); do dpkg -S $f > /dev/null; done",
        err: "",
      },
      {
        run: "find /usr/bin /usr/sbin /usr/lib/systemd /usr/share/zoneinfo -type f | xargs dpkg -S > /dev/null",
        err: "",
      },
      { run: "dpkg -L openssh-client | grep keysign", out: "/usr/lib/openssh/ssh-keysign" },
      { run: "dpkg -V openssh-client dbus libpam-modules-bin sudo", out: "", err: "" },
    ],
  },
]);

const CADERNO: ShellSetup = {
  users: [{ name: "caderno", uid: 990 }],
  files: {
    "/etc/systemd/system/caderno.service":
      "[Unit]\nDescription=Caderno\n[Service]\nExecStart=/srv/caderno.sh\n[Install]\nWantedBy=multi-user.target\n",
    "/srv/caderno.sh": {
      mode: "0755",
      content:
        '#!/bin/bash\nset -e\necho "$(id -un) [$STATE_DIRECTORY] [$RUNTIME_DIRECTORY]" >> /var/lib/caderno/inicios.log\nwhile true; do sleep 5; done\n',
    },
    "/var/lib/caderno/2025/jan.txt": "x\n",
  },
  services: [{ name: "caderno", active: true, enabled: true }],
};
/** Acrescenta diretivas ao `[Service]` e reinicia. */
const unit = (text: string) =>
  `sudo sed -i 's|^\\[Service\\]|&\\n${text}|' /etc/systemd/system/caderno.service && sudo systemctl daemon-reload && sudo systemctl restart caderno`;
// O texto do que muda de dono vem do systemd.exec(5).
suite("serviço do systemd", [
  {
    name: "`StateDirectory=` passa a pasta inteira para a conta do serviço",
    setup: CADERNO,
    steps: [
      unit("User=caderno\\nStateDirectory=caderno"),
      { run: "systemctl is-active caderno", out: "active" },
      {
        run: "cat /var/lib/caderno/inicios.log",
        out: "root [] []\ncaderno [/var/lib/caderno] []",
      },
      { run: "find /var/lib/caderno ! -user caderno -o ! -group caderno", out: "" },
      // Se a pasta de cima já é da conta, o que está dentro fica como está.
      "sudo touch /var/lib/caderno/2025/fev.txt; sudo chmod 700 /var/lib/caderno; sudo systemctl restart caderno",
      {
        run: "stat -c '%U %a' /var/lib/caderno /var/lib/caderno/2025/fev.txt",
        out: "caderno 755\nroot 644",
      },
    ],
  },
  {
    name: "sem `StateDirectory=`, trocar só o `User=` derruba o serviço",
    setup: CADERNO,
    steps: [
      unit("User=caderno"),
      { run: "systemctl is-active caderno", out: "failed" },
      { run: "sudo journalctl -u caderno --no-pager", out: /inicios\.log: Permission denied/ },
    ],
  },
  {
    name: "`RuntimeDirectory=` existe só enquanto o serviço roda",
    setup: CADERNO,
    steps: [
      unit(
        "User=caderno\\nStateDirectory=caderno\\nRuntimeDirectory=caderno/a b\\nCacheDirectory=caderno\\nCacheDirectoryMode=0700\\nConfigurationDirectory=caderno",
      ),
      {
        run: "tail -1 /var/lib/caderno/inicios.log",
        out: "caderno [/var/lib/caderno] [/run/caderno/a:/run/b]",
      },
      {
        run: "stat -c '%n %U %a' /run/caderno /run/caderno/a /run/b /var/cache/caderno /etc/caderno",
        out: "/run/caderno root 755\n/run/caderno/a caderno 755\n/run/b caderno 755\n/var/cache/caderno caderno 700\n/etc/caderno root 755",
      },
      {
        run: "systemctl show -p StateDirectory -p CacheDirectoryMode -p RuntimeDirectory caderno; systemctl show -p StateDirectory --value cron",
        out: "RuntimeDirectory=caderno/a b\nStateDirectory=caderno\nCacheDirectoryMode=0700",
      },
      "sudo systemctl stop caderno",
      {
        run: "ls -d /run/caderno/a /run/b /var/cache/caderno 2>/dev/null",
        out: "/var/cache/caderno",
      },
    ],
  },
]);

suite("perfil do shell", [
  {
    name: "`return` no `~/.profile` encerra o perfil, e não a sessão",
    setup: { files: { "/home/ana/.profile": "export ANTES=1\nreturn 0\nexport DEPOIS=1\n" } },
    steps: [{ run: 'echo "[$ANTES][$DEPOIS]"', out: "[1][]" }],
  },
  {
    name: "script com `-l` lê o perfil, e sem `-l` não lê",
    setup: {
      files: {
        "/home/ana/.profile": 'PATH="$HOME/ferramentas:$PATH"\n',
        "/home/ana/ferramentas/contar": { mode: "0755", content: "#!/bin/sh\necho 3\n" },
        "/home/ana/com.sh": { mode: "0755", content: "#!/bin/bash -l\ncontar\n" },
        "/home/ana/sem.sh": { mode: "0755", content: "#!/bin/bash\ncontar\n" },
      },
    },
    steps: [
      { run: "env -i HOME=$HOME PATH=/usr/bin ./com.sh", out: "3", code: 0 },
      { run: "env -i HOME=$HOME PATH=/usr/bin bash -l ~/sem.sh", out: "3", code: 0 },
      {
        run: "env -i HOME=$HOME PATH=/usr/bin ./sem.sh",
        err: "./sem.sh: line 2: contar: command not found",
        code: 127,
      },
    ],
  },
]);
