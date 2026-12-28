// Defeitos do terminal apontados por quem escreve as aulas, um caso por defeito.
//
// Para acrescentar o próximo: copie um caso, dê o nome do que a pessoa vê e escreva os comandos na
// ordem em que ela digitaria. O texto esperado vem da ferramenta real, nunca do simulador. O que dá
// para comparar com o bash e o GNU desta máquina mora em `scripts/shell-cases.json`, e não aqui.
import { runInNewContext } from "node:vm";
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
  /** Prazo próprio, em ms, para o caso demorado por natureza ou que já travou: interrompe a máquina. */
  timeout?: number;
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
    for (const c of cases)
      it(
        c.name,
        // A máquina não devolve o controle ao vitest, e só o prazo do `vm` a interrompe.
        () =>
          c.timeout
            ? runInNewContext("f()", { f: () => play(c) }, { timeout: c.timeout })
            : play(c),
        c.timeout,
      );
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

// Cada caso saiu da ferramenta real: a saída esperada é a dela.
suite("diferenças achadas ao escrever as aulas de shell", [
  {
    name: "`timeout` espera o programa que trata o sinal, e `-k` põe prazo na espera",
    steps: [
      {
        run: `timeout 1 bash -c 'trap "sleep 1; echo limpei; exit 3" TERM; while :; do sleep 0.2; done' 2>/dev/null`,
        out: "limpei",
        code: 124,
      },
      { run: `timeout -k 1 1 bash -c 'trap "" TERM; sleep 3; sleep 3'`, code: 137 },
      { run: "timeout -p 1 sleep 5", code: 143 },
      { run: "timeout 1 sleep 5", code: 124 },
      { run: "timeout 5 bash -c 'exit 6'", code: 6 },
    ],
  },
  {
    name: "`sed '$a\\'` só completa a quebra do fim do arquivo",
    steps: [
      { run: "printf 'a\\nb' > f; sed -i '$a\\' f; wc -l < f", out: "2" },
      { run: "sed -i '$a\\' f; wc -l < f", out: "2" },
      { run: "sed '$a' f", code: 1 },
    ],
  },
  {
    name: "`/dev/null` lido como arquivo é vazio",
    steps: [
      { run: "install /dev/null vazio; stat -c %s vazio", out: "0" },
      { run: "echo z > z; diff /dev/null z", out: "0a1\n> z", code: 1 },
      { run: "grep -c x /dev/null", out: "0", code: 1 },
    ],
  },
  {
    name: "`exec` com redirecionamento que falha deixa o `||` do script valer",
    steps: [
      { run: "bash -c 'exec 3< /nao/existe || exit 2' 2>/dev/null", code: 2 },
      { run: "sh -c 'exec 3< /nao/existe || exit 5' 2>/dev/null", code: 2 },
    ],
  },
  {
    name: "`exec {nome}> arquivo` escolhe o descritor, e `{nome}>&-` fecha",
    steps: [
      { run: "exec {canal}> saida; echo oi >&$canal; echo $canal; cat saida", out: "10\noi" },
      { run: "exec {canal}>&-; echo oi >&10", code: 1 },
      { run: "bash -c 'exec {t}> trava; flock -n $t && echo travei'", out: "travei" },
      { run: "echo {a} {b,c}", out: "{a} b c" },
    ],
  },
  {
    name: "`wait $!` devolve o código de quem rodou no `<(…)`",
    steps: [
      {
        run: "while read -r x; do echo $x; done < <(echo oi; exit 4); wait $!",
        out: "oi",
        code: 4,
      },
    ],
  },
  {
    name: "`sha256sum -c` lê o formato do `--tag`",
    steps: [
      { run: "echo z > z; sha256sum --tag z > soma; sha256sum -c soma", out: "z: OK", code: 0 },
    ],
  },
  {
    name: "`file` reconhece Latin-1, e `mkdir -p` recusa nome vazio",
    steps: [
      {
        run: "printf 'caf\\xe9\\n' > l; file -i l; file l",
        out: "l: text/plain; charset=iso-8859-1\nl: ISO-8859 text",
      },
      {
        run: "printf '\\x01\\xe9\\x02' > b; file -i b",
        out: "b: application/octet-stream; charset=binary",
      },
      { run: "mkdir -p '' 2>/dev/null", code: 1 },
    ],
  },
  {
    name: "`find` recusa `-prune` com `-delete` e não apaga nada",
    steps: [
      { run: "mkdir q; touch q/f f", code: 0 },
      { run: "find . -name q -prune -o -name f -delete 2>/dev/null", code: 1 },
      { run: "ls -1 f q/f", out: "f\nq/f" },
      { run: "find . -name f -delete; ls q", out: "", code: 0 },
    ],
  },
  {
    name: "ufw aceita `proto` depois da lista de portas e separa as regras de saída",
    steps: [
      { run: "sudo ufw allow from 10.0.0.0/24 to any port 22,8400 proto tcp >/dev/null", code: 0 },
      { run: "sudo ufw deny out 25/tcp >/dev/null; sudo ufw allow 80/tcp >/dev/null", code: 0 },
      { run: "sudo ufw allow 22,80 2>/dev/null", code: 1 },
      { run: "sudo ufw --force enable >/dev/null", code: 0 },
      {
        run: "sudo ufw status | tail -n +5 | sed 's/ *$//; s/  */ /g'",
        out: "22,8400/tcp ALLOW 10.0.0.0/24\n80/tcp ALLOW Anywhere\n80/tcp (v6) ALLOW Anywhere (v6)\n\n25/tcp DENY OUT Anywhere\n25/tcp (v6) DENY OUT Anywhere (v6)",
      },
    ],
  },
  {
    name: "chave que a conta não consegue ler não abre o SSH",
    steps: [
      { run: "ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519", code: 0 },
      {
        run: "cp ~/.ssh/id_ed25519.pub ~/.ssh/authorized_keys2; chmod 600 ~/.ssh/authorized_keys2",
      },
      {
        run: "ssh -o StrictHostKeyChecking=no -o BatchMode=yes localhost echo entrei 2>/dev/null",
        out: "entrei",
      },
      {
        run: "chmod 000 ~/.ssh/authorized_keys2; ssh -o BatchMode=yes localhost echo entrei 2>/dev/null",
        out: "",
        code: 255,
      },
    ],
  },
  {
    name: "a conta sem permissão na pasta das chaves não entra por elas",
    steps: [
      { run: "ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519", code: 0 },
      { run: "sudo useradd -m -s /bin/bash bia; sudo mkdir -m 700 /home/bia/.ssh", code: 0 },
      {
        run: "sudo cp ~/.ssh/id_ed25519.pub /home/bia/.ssh/authorized_keys; sudo chmod 644 /home/bia/.ssh/authorized_keys",
      },
      {
        run: "ssh -o StrictHostKeyChecking=no -o BatchMode=yes bia@localhost echo entrei 2>/dev/null",
        out: "",
        code: 255,
      },
      {
        run: "sudo chown -R bia: /home/bia/.ssh; ssh -o BatchMode=yes bia@localhost echo entrei 2>/dev/null",
        out: "entrei",
      },
    ],
  },
  {
    name: "`ufw status` ligado e sem regra não mostra tabela, e o endereço vira o da rede",
    steps: [
      { run: "sudo ufw --force enable >/dev/null; sudo ufw status", out: "Status: active" },
      { run: "sudo ufw allow from 192.168.56.65/26 to any port 22 >/dev/null", code: 0 },
      { run: "sudo ufw status | grep -o '192.*/26'", out: "192.168.56.64/26" },
    ],
  },
  {
    name: "`/dev/urandom` dá bytes para quem o lê pelo nome, e o `tr` não espera o fim dele",
    // Doze leituras de uma cota inteira: uns 9 s sem disputa de processador.
    timeout: 60_000,
    steps: [
      { run: "xxd -l 8 -p /dev/urandom", out: /^[0-9a-f]{16}$/ },
      { run: "tr -dc a-z < /dev/urandom | head -c 12 | wc -c", out: "12" },
      { run: "cat /dev/urandom | tr -dc a-z | fold -w 16 | head -n 1 | wc -c", out: "17" },
      // Cada comando tem a sua cota: doze senhas pequenas não somam uma leitura sem fim.
      {
        run: "for i in $(seq 12); do tr -dc 0-9 < /dev/urandom | head -c 6; echo; done | wc -l",
        out: "12",
      },
    ],
  },
]);

// Regras lidas em `src/core/service.c` do systemd 255, o do Ubuntu 24.04. O manual diz que o
// `ExecStop=` roda até quando o processo morreu com um sinal, e o código não faz isso.
const service = (name: string, body: string) =>
  `printf '%s\\n' '[Service]' ${body
    .split("\n")
    .map((l) => `"${l.replace(/[$"]/g, "\\$&")}"`)
    .join(
      " ",
    )} | sudo tee /etc/systemd/system/${name}.service >/dev/null; sudo systemctl daemon-reload`;
const script = (name: string, body: string): Step => ({
  run: `sudo tee /opt/${name} >/dev/null <<'FIM'\n#!/bin/bash\n${body}\nFIM\nsudo chmod +x /opt/${name}`,
  code: 0,
});
const log = (name: string, out: Text): Step => ({
  run: `journalctl -u ${name} -o cat --no-pager`,
  out,
});
const state = (name: string, out: string): Step => ({
  run: `systemctl show -p Result -p ActiveState --value ${name} | xargs`,
  out,
});
const timer = (name: string, when: string) =>
  `printf '[Timer]\\nOnCalendar=${when}\\n' | sudo tee /etc/systemd/system/${name}.timer >/dev/null; sudo systemctl daemon-reload`;
const PID = "$(systemctl show -p MainPID --value fila)";
const ENDS =
  "ExecStart=/opt/p.sh\nExecStop=/bin/echo parando\nExecStopPost=/bin/bash -c 'echo depois $SERVICE_RESULT $EXIT_CODE $EXIT_STATUS'";

suite("serviços do systemd", [
  {
    name: "quem sai com 0 passa pelo `ExecStop=` e pelo `ExecStopPost=`",
    steps: [
      script("p.sh", "sleep 1"),
      service("fila", ENDS),
      "sudo systemctl start fila; sleep 3",
      log("fila", /parando\ndepois success exited 0\nfila.service: Deactivated successfully\.$/),
      state("fila", "success inactive"),
    ],
  },
  {
    name: "quem cai com erro não passa pelo `ExecStop=`",
    steps: [
      script("p.sh", "sleep 1; exit 1"),
      service("fila", ENDS),
      "sudo systemctl start fila; sleep 3",
      log("fila", /status=1\/FAILURE\ndepois exit-code exited 1\n/),
      { run: "journalctl -u fila | grep -c parando", out: "0", code: 1 },
      state("fila", "exit-code failed"),
    ],
  },
  {
    name: "`kill -9` não passa pelo `ExecStop=`, e `kill` passa",
    steps: [
      script("p.sh", "exec sleep 1000"),
      service("fila", ENDS),
      `sudo systemctl start fila; sleep 1; sudo kill -9 ${PID}; sleep 1`,
      log("fila", /status=9\/KILL\ndepois signal killed KILL\n/),
      { run: "journalctl -u fila | grep -c parando", out: "0", code: 1 },
      `sudo systemctl start fila; sleep 1; sudo kill ${PID}; sleep 1`,
      log("fila", /parando\ndepois success killed TERM\n/),
      state("fila", "success inactive"),
    ],
  },
  {
    name: "a parada espera o `trap`, e `KillSignal=` escolhe o sinal",
    steps: [
      script("p.sh", "trap 'sleep 2; echo salvei; exit 0' INT\nwhile :; do sleep 1; done"),
      service("a", "ExecStart=/opt/p.sh\nKillSignal=SIGINT"),
      "sudo systemctl start a; sleep 1; sudo systemctl stop a",
      log("a", /Stopping .*\nsalvei\na.service: Deactivated successfully\.\nStopped /),
    ],
  },
  {
    name: "programa pronto que recebe o `KillSignal=` dele para sem falha",
    steps: [
      "sudo apt-get install -y nginx >/dev/null; sudo mkdir -p /etc/systemd/system/nginx.service.d",
      "printf '[Service]\\nKillSignal=SIGQUIT\\n' | sudo tee /etc/systemd/system/nginx.service.d/k.conf >/dev/null",
      "sudo systemctl daemon-reload; sudo systemctl restart nginx; sudo systemctl stop nginx",
      state("nginx", "success inactive"),
    ],
  },
  {
    name: "`TimeoutStopSec=` acaba e o serviço surdo é morto, com falha",
    steps: [
      script("p.sh", "trap '' TERM\nwhile :; do sleep 1; done"),
      service("a", "ExecStart=/opt/p.sh\nTimeoutStopSec=3"),
      "sudo systemctl start a; sleep 1; sudo systemctl stop a",
      log("a", /State 'stop-sigterm' timed out\. Killing\.\n.*SIGKILL\.\n.*status=9\/KILL\n/),
      state("a", "timeout failed"),
    ],
  },
  {
    name: "o prazo vale também para o `ExecStop=` e para o `ExecStartPost=` que não terminam",
    steps: [
      service("a", "ExecStart=/bin/sleep 1000\nExecStop=/bin/sleep 500\nTimeoutStopSec=3"),
      "sudo systemctl start a; sudo systemctl stop a",
      log("a", /Stopping timed out\. Terminating\./),
      state("a", "timeout failed"),
      service("b", "ExecStart=/bin/sleep 1000\nExecStartPost=/bin/sleep 500\nTimeoutStartSec=3"),
      { run: "sudo systemctl start b", err: /because a timeout was exceeded/, code: 1 },
      log("b", /start-post operation timed out\. Terminating\./),
      state("b", "timeout failed"),
    ],
  },
  {
    name: "`KillMode=process` deixa o filho vivo",
    steps: [
      script("p.sh", "sleep 777 &\nexec sleep 1000"),
      service("a", "ExecStart=/opt/p.sh\nKillMode=process"),
      {
        run: "sudo systemctl start a; sleep 1; sudo systemctl stop a; pgrep -fc 'sleep 777'",
        out: "1",
      },
      "sudo pkill -f 'sleep 777'",
      service("a", "ExecStart=/opt/p.sh"),
      {
        run: "sudo systemctl start a; sleep 1; sudo systemctl stop a; pgrep -fc 'sleep 777'",
        out: "0",
        code: 1,
      },
    ],
  },
  {
    name: "`ExecStartPost=` roda com o programa de pé e derruba a partida se falha",
    steps: [
      service(
        "a",
        "ExecStart=/bin/sleep 1000\nExecStartPost=/bin/bash -c 'kill -0 $MAINPID && echo de pé'",
      ),
      { run: "sudo systemctl start a", code: 0 },
      log("a", /de pé\nStarted /),
      service("b", "ExecStart=/bin/sleep 1000\nExecStartPost=/bin/false"),
      { run: "sudo systemctl start b", err: /control process exited with error code/, code: 1 },
      state("b", "exit-code failed"),
    ],
  },
  {
    name: "`SuccessExitStatus=` aceita número, nome e sinal",
    steps: [
      script("p.sh", "exit $1"),
      service("a", "ExecStart=/opt/p.sh 42\nSuccessExitStatus=42"),
      service("b", "ExecStart=/opt/p.sh 75\nSuccessExitStatus=TEMPFAIL"),
      service("c", "ExecStart=/opt/p.sh 43\nSuccessExitStatus=42"),
      "sudo systemctl start a b c; sleep 1",
      state("a", "success inactive"),
      state("b", "success inactive"),
      state("c", "exit-code failed"),
      {
        run: "systemctl status a --no-pager | grep PID | grep -o 'code=.*'",
        out: "code=exited, status=42)",
      },
      service("fila", "ExecStart=/bin/sleep 1000\nSuccessExitStatus=SIGUSR1"),
      `sudo systemctl start fila; sudo kill -USR1 ${PID}; sleep 1`,
      state("fila", "success inactive"),
    ],
  },
  {
    name: "`After=` e `Before=` mandam na ordem de partida",
    steps: [
      ...["a", "b", "c"].map((n) => service(n, `ExecStart=/bin/sleep 1000`)),
      "printf '[Unit]\\nWants=b.service c.service\\nAfter=b.service c.service\\n' | sudo tee -a /etc/systemd/system/a.service >/dev/null",
      "printf '[Unit]\\nBefore=b.service\\n' | sudo tee -a /etc/systemd/system/c.service >/dev/null",
      "sudo systemctl daemon-reload; sudo systemctl start a",
      {
        run: "journalctl -o cat --no-pager | grep -o 'Started [abc].service' | xargs",
        out: "Started c.service Started b.service Started a.service",
      },
    ],
  },
  {
    name: "os comandos da parada enxergam `$STATE_DIRECTORY`",
    steps: [
      script("s.sh", 'echo fila > "$STATE_DIRECTORY/fila"'),
      service("a", "User=ana\nStateDirectory=x\nExecStart=/bin/sleep 1000\nExecStop=/opt/s.sh"),
      {
        run: "sudo systemctl start a; sudo systemctl stop a; sudo cat /var/lib/x/fila",
        out: "fila",
      },
    ],
  },
  {
    name: "`systemctl stop` à espera do reinício só desiste dele",
    steps: [
      service(
        "a",
        "ExecStart=/bin/false\nExecStop=/bin/echo parando\nExecStopPost=/bin/echo depois\nRestart=always\nRestartSec=60",
      ),
      "sudo systemctl start a; sleep 1; sudo systemctl stop a",
      "for i in 1 2 3; do sleep 30; done",
      { run: "journalctl -u a -o cat | grep -E '^(parando|depois)'", out: "depois" },
      { run: "systemctl is-active a", out: "inactive", code: 3 },
    ],
  },
  {
    name: "`Restart=always` desiste depois de cinco partidas em dez segundos",
    steps: [
      service("a", "ExecStart=/bin/false\nRestart=always"),
      "sudo systemctl start a; sleep 2",
      log("a", /restart counter is at 5\.\na.service: Start request repeated too quickly\./),
      // `service_enter_dead` só troca o motivo de quem vinha bem.
      state("a", "exit-code failed"),
    ],
  },
  {
    name: "seis partidas seguidas de um serviço que sai bem batem no limite",
    steps: [
      service("a", "ExecStart=/bin/true"),
      "for i in 1 2 3 4 5; do sudo systemctl start a; done",
      { run: "sudo systemctl start a", out: "", code: 1 },
      log("a", /Failed with result 'start-limit-hit'\./),
      state("a", "start-limit-hit failed"),
    ],
  },
  {
    name: "o programa pode terminar antes do `ExecStartPost=`",
    steps: [
      service(
        "a",
        "ExecStart=/bin/echo oi\nExecStartPost=/bin/echo pronto\nExecStop=/bin/echo fim",
      ),
      { run: "sudo systemctl start a", out: "", code: 0 },
      log("a", /pronto\n(.*\n)*fim\n(.*\n)*Started a.service/),
      { run: "journalctl -u a -o cat | grep -c 'Failed to start'", out: "0", code: 1 },
      state("a", "success inactive"),
      service("b", "ExecStart=/bin/echo oi\nExecStartPost=/bin/echo pronto\nRemainAfterExit=yes"),
      { run: "sudo systemctl start b; systemctl show -p SubState --value b", out: "exited" },
      { run: "systemctl is-active b", out: "active", code: 0 },
      service("c", "ExecStart=/bin/false\nExecStartPost=/bin/sleep 1\nExecStop=/bin/echo fim"),
      { run: "sudo systemctl start c", out: "", code: 1 },
      { run: "journalctl -u c -o cat | grep -cE '^fim|Started'", out: "0", code: 1 },
      state("c", "exit-code failed"),
    ],
  },
  {
    name: "`oneshot` com `ExecStop=` que falha não conta como terminado",
    steps: [
      service("a", "Type=oneshot\nExecStart=/bin/echo oi\nExecStop=/bin/false"),
      { run: "sudo systemctl start a", out: "", code: 1 },
      { run: "journalctl -u a -o cat | grep -c Finished", out: "0", code: 1 },
      state("a", "exit-code failed"),
    ],
  },
  {
    name: "`Restart=on-success` só reinicia quem saiu bem",
    steps: [
      script("p.sh", "sleep 1; exit $1"),
      service("a", "ExecStart=/opt/p.sh 0\nRestart=on-success\nRestartSec=5"),
      service("b", "ExecStart=/opt/p.sh 1\nRestart=on-success\nRestartSec=5"),
      "sudo systemctl start a b; sleep 2",
      { run: "systemctl is-active a b", out: "activating\nfailed", code: 3 },
    ],
  },
  {
    name: "`RemainAfterExit=yes` guarda o `ExecStop=` para o `systemctl stop`",
    steps: [
      service("a", "ExecStart=/bin/echo subi\nExecStop=/bin/echo parando\nRemainAfterExit=yes"),
      {
        run: "sudo systemctl start a; sleep 1; systemctl show -p SubState --value a",
        out: "exited",
      },
      { run: "journalctl -u a | grep -c parando", out: "0", code: 1 },
      { run: "sudo systemctl stop a; journalctl -u a | grep -c parando", out: "1" },
    ],
  },
  {
    name: "`Type=forking` segue com o filho que ficou",
    steps: [
      script("p.sh", "sleep 1000 &\nexit 0"),
      service("fila", "Type=forking\nExecStart=/opt/p.sh"),
      { run: `sudo systemctl start fila; sleep 1; ps -o args= -p ${PID}`, out: "sleep 1000" },
      { run: "sudo systemctl stop fila; pgrep -c sleep", out: "0", code: 1 },
    ],
  },
  {
    name: "`SupplementaryGroups=` vale, e grupo que não existe impede a partida",
    steps: [
      "sudo groupadd dados; sudo mkdir -m 770 /srv/d; sudo chgrp dados /srv/d",
      service("a", "User=ana\nSupplementaryGroups=dados\nExecStart=/usr/bin/touch /srv/d/ok"),
      service("b", "User=ana\nSupplementaryGroups=nada\nExecStart=/usr/bin/touch /srv/d/b"),
      { run: "sudo systemctl start a b; sleep 1; sudo ls /srv/d", out: "ok" },
      log("b", /status=216\/GROUP/),
    ],
  },
  {
    name: "a porta declarada na aula é do programa do serviço, com `exec` ou sem",
    setup: {
      files: {
        "/opt/com.sh": { content: "#!/bin/bash\nexec python3 -m http.server 8080\n", mode: "755" },
        "/opt/sem.sh": { content: "#!/bin/bash\npython3 -m http.server 8081\n", mode: "755" },
        "/etc/systemd/system/com.service": "[Service]\nExecStart=/opt/com.sh\n",
        "/etc/systemd/system/sem.service": "[Service]\nExecStart=/opt/sem.sh\n",
      },
      services: [
        { name: "com", active: true, enabled: false },
        { name: "sem", active: true, enabled: false },
      ],
      ports: [
        { proto: "tcp", port: 8080, process: "com" },
        { proto: "tcp", port: 8081, process: "sem" },
      ],
    },
    steps: [
      { run: "sleep 1; systemctl is-active com sem", out: "active\nactive" },
      {
        run: "sudo ss -ltnp | grep -oE '808..*' | grep -oE '^808.|\"[a-z0-9]+\"' | xargs",
        out: "8080 python3 8081 python3",
      },
      { run: "sudo systemctl stop com sem; ss -ltn | grep -c :808", out: "0", code: 1 },
    ],
  },
  {
    name: "o timer dispara em cada hora marcada dentro de um `sleep` longo",
    steps: [
      service("t", "Type=oneshot\nExecStart=/bin/date +%%M"),
      "printf '[Timer]\\nOnCalendar=minutely\\n' | sudo tee /etc/systemd/system/t.timer >/dev/null",
      "sudo systemctl daemon-reload; sudo systemctl start t.timer; sleep 180",
      { run: "journalctl -u t -o cat | grep -E '^[0-9]{2}$' | sort -u | wc -l", out: "3" },
    ],
  },
  {
    name: "dois timers na mesma hora disparam os dois",
    steps: [
      service("a", "Type=oneshot\nExecStart=/bin/echo foi"),
      service("b", "Type=oneshot\nExecStart=/bin/echo foi"),
      timer("a", "*:*:0/20"),
      timer("b", "*:*:0/20"),
      "sudo systemctl start a.timer b.timer; sleep 120",
      { run: "journalctl -u a -o cat | grep -c '^foi'", out: "6" },
      { run: "journalctl -u b -o cat | grep -c '^foi'", out: "6" },
    ],
  },
  {
    name: "o timer espera o serviço demorado terminar, e aí dispara o que ficou atrasado",
    steps: [
      service("a", "Type=oneshot\nExecStart=/bin/bash -c 'echo ini; sleep 90; echo fim'"),
      timer("a", "minutely"),
      "sudo systemctl start a.timer; date +%s > /tmp/de; sleep 240; date +%s > /tmp/ate",
      // A tarefa roda inteira dentro do disparo: o relógio passa do `sleep` em até uma execução.
      { run: "echo $(( $(cat /tmp/ate) - $(cat /tmp/de) <= 240 + 90 ))", out: "1" },
      { run: "journalctl -u a -o cat | grep -E '^(ini|fim)' | xargs", out: /^(ini fim ){2}ini/ },
    ],
  },
  {
    name: "o `cron` atende os minutos de antes do disparo de um timer demorado",
    steps: [
      service("a", "Type=oneshot\nExecStart=/bin/sleep 90"),
      timer("a", "14:35:10"),
      "echo '* * * * * echo x >> /tmp/c' | crontab -; sudo systemctl start a.timer; sleep 240",
      { run: "wc -l < /tmp/c", out: "4" },
    ],
  },
  {
    name: "com o relógio atrasado, `cron` e timer seguem disparando",
    steps: [
      service("a", "Type=oneshot\nExecStart=/bin/echo foi"),
      timer("a", "minutely"),
      "echo '* * * * * echo x >> /tmp/c' | crontab -; sudo systemctl start a.timer; sleep 240",
      "sudo date -s '3 minutes ago' >/dev/null; sleep 240",
      { run: "wc -l < /tmp/c", out: "8" },
      "sudo date -s '1 hour ago' >/dev/null; sleep 120",
      { run: "journalctl -u a -o cat | grep -c '^foi'", out: "10" },
    ],
  },
  {
    name: "tarefa que atrasa o relógio não se chama sem fim",
    steps: [
      service("a", "Type=oneshot\nExecStart=/bin/bash -c 'echo foi; date -s \"3 minutes ago\"'"),
      timer("a", "minutely"),
      "echo '*/2 * * * * date -s \"3 minutes ago\"' | sudo crontab -",
      "sudo systemctl start a.timer; sleep 240",
      { run: "[ $(journalctl -u a -o cat | grep -c '^foi') -lt 20 ]", code: 0 },
    ],
  },
  {
    name: "`Type=forking`: o filho que cai durante o `ExecStartPost=` derruba o serviço",
    steps: [
      script("p.sh", "(sleep 1; exit 3) &\nexit 0"),
      service("a", "Type=forking\nExecStart=/opt/p.sh\nExecStartPost=/bin/sleep 3"),
      { run: "sudo systemctl start a", out: "", code: 1 },
      state("a", "exit-code failed"),
    ],
  },
  {
    name: "pedir a partida de quem já está subindo não o roda outra vez",
    steps: [
      service(
        "a",
        "Type=oneshot\nExecStart=/bin/bash -c 'echo ini; systemctl start --no-block a; echo fim'",
      ),
      { run: "sudo systemctl start a", out: "", code: 0 },
      { run: "journalctl -u a -o cat | grep -E '^(ini|fim)' | xargs", out: "ini fim" },
    ],
  },
  {
    name: "o `cron` não repete o minuto que passou durante um serviço",
    steps: [
      service("a", "Type=oneshot\nExecStart=/bin/sleep 20"),
      timer("a", "*:*:50"),
      "echo '* * * * * echo x >> /tmp/c' | crontab -; sudo systemctl start a.timer; sleep 180",
      { run: "wc -l < /tmp/c", out: "3" },
    ],
  },
]);

suite("discos e cópias", [
  {
    name: "`rsync` para dentro da própria origem termina",
    timeout: 10_000,
    steps: [
      "mkdir -p a/b; echo x > a/b/f",
      { run: "rsync -a --delete a/ a/copia", out: "", err: "", code: 0 },
      { run: "cat a/copia/b/f", out: "x" },
    ],
  },
  {
    name: "`rsync` para um nível mais fundo da própria origem termina",
    timeout: 10_000,
    steps: [
      "mkdir -p a/b; echo x > a/b/f",
      { run: "rsync -a --delete a/ a/b/copia", out: "", err: "", code: 0 },
      { run: "cat a/b/copia/b/f", out: "x" },
    ],
  },
  {
    name: "`rsync` sem barra para dentro da própria origem termina",
    timeout: 10_000,
    steps: [
      "mkdir -p a/b; echo x > a/b/f",
      { run: "rsync -a a a/copia", out: "", err: "", code: 0 },
      { run: "cat a/copia/a/b/f", out: "x" },
    ],
  },
  {
    name: "`scp -r` para dentro da própria origem termina",
    timeout: 10_000,
    steps: ["mkdir -p a/b; echo x > a/b/f", "scp -r a a/b", { run: "cat a/b/a/b/f", out: "x" }],
  },
  {
    name: "`sfdisk -d` em GPT escreve o tipo por extenso, e a volta devolve cada um",
    steps: [
      "printf 'label: gpt\\nsize=100M, type=U\\nsize=100M, type=R\\nsize=100M, type=L\\n' | sudo sfdisk /dev/sdb",
      {
        run: "sudo sfdisk -d /dev/sdb | tee t.txt | grep sdb1",
        out: /type=C12A7328-F81F-11D2-BA4B-00A0C93EC93B$/,
      },
      "sudo wipefs -a /dev/sdb; sudo sfdisk /dev/sdb < t.txt",
      {
        run: "sudo fdisk -l /dev/sdb | grep -oE '(EFI|Linux) [A-Za-z]+$'",
        out: "EFI System\nLinux RAID\nLinux filesystem",
      },
      {
        run: "sudo wipefs -a /dev/sdb > /dev/null; sudo sfdisk -d /dev/sda | sudo sfdisk /dev/sdb | grep -c undefined",
        out: "0",
        code: 1,
      },
    ],
  },
  {
    name: "`install -d` em pasta de outra conta falha e não troca a permissão",
    steps: [
      "sudo install -d -o nobody -m 777 /srv/alheia",
      {
        run: "install -d -o nobody -m 750 /srv/alheia",
        err: "install: cannot change ownership of '/srv/alheia': Operation not permitted",
        code: 1,
      },
      {
        run: "install -d -m 700 /srv/alheia",
        err: "install: cannot change permissions of '/srv/alheia': Operation not permitted",
        code: 1,
      },
      { run: "stat -c '%U %a' /srv/alheia", out: "nobody 777" },
    ],
  },
]);
