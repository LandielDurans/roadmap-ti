import { describe, expect, it } from "vitest";
import type { ShellSetup } from "@/domain/lesson";
import { COMMANDS } from "./commands";
import { createMachine, type Machine } from "./index";
import { KNOWN } from "./known";
import { MANUALS, manual } from "./man";
import { PACKAGES } from "./packages";

const boot = (setup: ShellSetup = {}) => createMachine(setup);
const out = (m: Machine, line: string) => m.exec(line).stdout.trimEnd();
const err = (m: Machine, line: string) => m.exec(line).stderr.trimEnd();
const holds = (m: Machine, check: string) => m.check([{ name: "x", check }])[0]?.pass;

describe("sessão", () => {
  it("abre como uma sessão SSH comum e mostra o prompt do Ubuntu", () => {
    const m = boot();
    expect(m.prompt()).toBe("ana@lab:~$");
    expect(out(m, "id")).toBe("uid=1000(ana) gid=1000(ana) groups=1000(ana),4(adm),27(sudo)");
    m.exec("cd /etc/ssh");
    expect(m.prompt()).toBe("ana@lab:/etc/ssh$");
  });
  it("guarda variável, pasta, função e código de saída entre os comandos", () => {
    const m = boot();
    m.exec('n=3; f() { echo "$1:$n"; }');
    expect(out(m, "f oi")).toBe("oi:3");
    m.exec("false");
    expect(out(m, "echo $?")).toBe("1");
  });
  it("espera a continuação de um comando aberto e aceita várias linhas coladas", () => {
    const m = boot();
    m.exec("for i in 1 2; do");
    expect(m.mode()).toBe("more");
    expect(m.prompt()).toBe(">");
    m.exec("echo $i");
    expect(out(m, "done")).toBe("1\n2");
    expect(m.mode()).toBe("prompt");
    expect(out(m, "cat <<FIM\num\ndois\nFIM\necho fim")).toBe("um\ndois\nfim");
  });
  it("Ctrl+C abandona a linha e encerra o programa da frente; Ctrl+Z congela", () => {
    const m = boot();
    m.exec("echo 'aberta");
    m.key("c");
    expect(m.mode()).toBe("prompt");
    m.exec("tail -f /var/log/syslog");
    expect(m.mode()).toBe("running");
    expect(m.key("z").stderr).toContain("[1]+  Stopped");
    expect(out(m, "jobs")).toContain("Stopped");
    m.exec("fg");
    expect(m.key("c").stdout).toContain("^C");
    expect(m.mode()).toBe("prompt");
    expect(out(m, "echo $?")).toBe("130");
  });
  it("exit fecha e o próximo comando abre outra sessão", () => {
    const m = boot();
    m.exec("exit");
    expect(m.mode()).toBe("closed");
    expect(out(m, "whoami")).toBe("ana");
  });
  it("completa comandos, caminhos e variáveis", () => {
    const m = boot({ files: { "/home/ana/relatorio final.txt": "x" } });
    const tab = (l: string) => m.complete(l, l.length);
    expect(tab("system").options).toContain("systemctl");
    expect(tab("cat /etc/hostn")).toEqual({ start: 4, options: ["/etc/hostname"] });
    expect(tab("cd /et").options).toEqual(["/etc/"]);
    expect(tab("cat rel").options.join()).toMatch(/relatorio\\ final\.txt/);
    expect(tab("echo $HOM").options.join()).toContain("$HOME");
  });
  it("avisa quando a tela deve ser limpa", () => {
    expect(boot().exec("clear").clear).toBe(true);
  });
});

describe("comandos que a máquina não tem", () => {
  it("nome que não existe recebe a resposta do bash, e não é aviso do simulador", () => {
    const m = boot();
    const r = m.exec("lss -la");
    expect(r.stderr).toMatch(/lss: command not found/);
    expect(r.code).toBe(127);
    expect(r.unsupported).toBeUndefined();
  });
  it("programa que existe no Linux explica o que faz e o que usar aqui", () => {
    const m = boot();
    const r = m.exec("vim /etc/hosts");
    expect(r.unsupported).toBe(true);
    expect(r.stderr).toContain("[simulador]");
    expect(r.stderr).toContain("nano");
  });
  it("programa que só falta instalar diz de que pacote vem", () => {
    const m = boot();
    expect(err(m, "tree")).toContain("sudo apt install tree");
    m.exec("sudo apt-get install -y tree");
    expect(m.exec("tree -L 1 /etc/ssh").code).toBe(0);
  });
  it("opção que existe e não foi simulada não vira erro da pessoa", () => {
    expect(boot().exec("lscpu -J").unsupported).toBe(true);
    const real = boot().exec("ls --nada");
    expect(real.unsupported).toBeUndefined();
    expect(real.stderr).toContain("ls: unrecognized option '--nada'");
  });
  it("todo programa simulado vem de algum pacote, e todo programa instalado responde algo", () => {
    const shipped = new Set(PACKAGES.flatMap((p) => [...p.bins, ...p.sbins]));
    const own = ["lab", "rsyslog-rotate"];
    expect(Object.keys(COMMANDS).filter((n) => !shipped.has(n) && !own.includes(n))).toEqual([]);
    expect([...shipped].filter((n) => !COMMANDS[n] && !KNOWN[n])).toEqual([]);
  });
  it("nenhuma explicação aponta para um comando que não existe aqui", () => {
    const words = Object.values(KNOWN).flatMap(([, use]) =>
      [...(use ?? "").matchAll(/(?:use|com|confira com) `(?:sudo )?([a-z][\w.-]*)/g)].map(
        (m) => m[1],
      ),
    );
    expect(words.filter((w) => w && !COMMANDS[w] && !manual(w))).toEqual([]);
  });
});

describe("permissões e usuários", () => {
  it("nega leitura, escrita e entrada conforme dono, grupo e outros", () => {
    const m = boot({
      users: [{ name: "beto" }],
      files: { "/srv/x/plano.txt": { content: "segredo\n", mode: "0640", owner: "beto" } },
      dirs: [{ path: "/srv/fechada", mode: "0700", owner: "beto" }],
    });
    expect(err(m, "cat /srv/x/plano.txt")).toBe("cat: /srv/x/plano.txt: Permission denied");
    expect(err(m, "cd /srv/fechada")).toContain("Permission denied");
    expect(err(m, "echo a >> /etc/hosts")).toBe("-bash: /etc/hosts: Permission denied");
    expect(out(m, "sudo cat /srv/x/plano.txt")).toBe("segredo");
    m.exec("sudo setfacl -m u:ana:r /srv/x/plano.txt");
    expect(out(m, "cat /srv/x/plano.txt")).toBe("segredo");
  });
  it("cria conta, pede senha e troca de usuário", () => {
    const m = boot();
    m.exec("sudo useradd -m -s /bin/bash joana; echo 'joana:Abc12345x' | sudo chpasswd");
    m.exec("su - joana");
    expect(m.mode()).toBe("secret");
    m.exec("errada");
    expect(m.mode()).toBe("prompt");
    m.exec("su - joana");
    m.exec("Abc12345x");
    expect(m.prompt()).toBe("joana@lab:~$");
    expect(err(m, "sudo -n true")).toMatch(/password is required/);
    expect(m.history()).not.toContain("Abc12345x");
  });
  it("respeita as regras de sudo escritas pela aula", () => {
    const m = boot({
      users: [{ name: "beto" }],
      user: "beto",
      files: {
        "/etc/sudoers.d/beto": {
          content: "beto ALL=(root) NOPASSWD: /usr/bin/systemctl restart cron\n",
          mode: "0440",
        },
      },
    });
    expect(m.exec("sudo systemctl restart cron").code).toBe(0);
    expect(out(m, "sudo -l")).toContain("(root) NOPASSWD: /usr/bin/systemctl restart cron");
    m.exec("sudo cat /etc/shadow");
    expect(m.mode()).toBe("secret");
    m.exec("lab");
    expect(m.exec("echo $?").stdout.trim()).toBe("1");
  });
  it("a preparação da aula recusa uid repetido e já entrega o firewall ligado", () => {
    expect(() => boot({ users: [{ name: "app", uid: 998 }] })).toThrow(/systemd-network/);
    const m = boot({
      files: {
        "/etc/ufw/ufw.conf": "ENABLED=yes\nLOGLEVEL=low\n",
        "/etc/ufw/user.rules": "### tuple ### allow tcp 22 0.0.0.0/0 any 0.0.0.0/0 in\n",
      },
    });
    expect(out(m, "sudo ufw status | grep ALLOW")).toMatch(/^22\/tcp +ALLOW +Anywhere$/);
  });
  it("histórico expande como no bash e respeita `<<FIM`, chaves de vetor e comentário", () => {
    const m = boot();
    m.exec("echo /etc/hosts /tmp");
    expect(m.exec("cat !!:1 | wc -l").stderr).toBe("cat /etc/hosts | wc -l\n");
    m.exec("ls /etc/hosts");
    expect(out(m, "echo !$:t")).toBe("hosts");
    expect(m.exec("!nada").stderr).toBe("-bash: !nada: event not found\n");
    expect(m.exec('echo "#!/bin/bash"').stderr).toMatch(/event not found/);
    for (const l of ["cat > x.sh <<'FIM'", "#!/bin/bash", 'echo "oi !x"', "FIM"]) m.exec(l);
    expect(out(m, "bash x.sh")).toBe("oi !x");
    m.exec("declare -A v=([a]=1)");
    expect(out(m, `echo "$${"{!v[@]}"}" # !nada`)).toBe("a");
  });
  it("`kill $(jobs -p)` e `jobs | wc -l` enxergam os trabalhos do shell", () => {
    const m = boot();
    m.exec("while true; do sleep 1; done > x 2>&1 &");
    expect(out(m, "jobs | wc -l")).toBe("3");
    expect(out(m, "jobs")).toContain("while true; do\n    sleep 1;\ndone > x 2>&1 &");
    m.exec("kill $(jobs -p)");
    expect(out(m, "jobs")).toBe("");
  });
  it("SUID roda com a identidade do dono", () => {
    const m = boot();
    expect(m.exec("ls -l /usr/bin/passwd").stdout).toMatch(/^-rwsr-xr-x/);
    expect(out(m, "find / -perm -4000 -type f 2>/dev/null")).toContain("/usr/bin/sudo");
  });
});

describe("serviços, tempo e registros", () => {
  it("sobe um serviço de verdade a partir da unidade e registra o que ele escreve", () => {
    const m = boot({
      files: {
        "/opt/app/run.sh": { content: "#!/bin/bash\necho pronto\nsleep 900\n", mode: "0755" },
        "/etc/systemd/system/app.service":
          "[Unit]\nDescription=App\n[Service]\nExecStart=/opt/app/run.sh\n[Install]\nWantedBy=multi-user.target\n",
      },
    });
    expect(m.exec("systemctl is-active app").stdout.trim()).toBe("inactive");
    m.exec("sudo systemctl enable --now app");
    expect(out(m, "systemctl is-active app; systemctl is-enabled app")).toBe("active\nenabled");
    expect(out(m, "journalctl -u app -o cat")).toContain("pronto");
    m.exec("sudo pkill -f run.sh");
    expect(m.exec("systemctl is-active app").code).not.toBe(0);
  });
  it("systemctl show lê a unidade, na ordem do systemd, e avisa o que não tem", () => {
    const m = boot({
      files: {
        "/etc/systemd/system/fila.service":
          "[Service]\nExecStart=/usr/bin/sleep 900\nRestartSec=5\nMemoryMax=200M\nNoNewPrivileges=true\n",
      },
    });
    expect(
      out(m, "systemctl show fila -p Id -p MemoryMax,RestartUSec -p NoNewPrivileges -p Nada"),
    ).toBe("RestartUSec=5s\nMemoryMax=209715200\nNoNewPrivileges=yes\nId=fila.service");
    expect(m.exec("systemctl show fila -p ActiveExitTimestamp").unsupported).toBe(true);
  });
  it("máquina padrão não tem serviço com falha", () => {
    expect(out(boot(), "systemctl --failed --no-legend")).toBe("");
  });
  it("o cron roda no horário e só na máquina que está passando o tempo", () => {
    const m = boot();
    m.exec("echo '*/5 * * * * date >> /tmp/marca' | crontab -");
    expect(holds(m, "test -e /tmp/marca")).toBe(false);
    m.exec("sleep 600");
    expect(out(m, "wc -l < /tmp/marca")).toBe("2");
  });
  it("a porta declarada pela aula aparece no ss e some quando o processo morre", () => {
    const m = boot({ ports: [{ proto: "tcp", port: 4444, process: "nc", pid: 2100 }] });
    expect(out(m, "sudo ss -tlnp")).toMatch(/:4444 .*"nc",pid=2100/);
    m.exec("sudo kill 2100");
    expect(out(m, "sudo ss -tlnp")).not.toContain("4444");
  });
});

describe("rede, pacotes e discos", () => {
  it("nada sai do navegador: endereço de fora não finge resposta", () => {
    const r = boot().exec("curl -s https://site-que-nao-existe-aqui.com.br");
    expect(r.unsupported).toBe(true);
    expect(boot().exec("ping -c1 nada.invalid").stderr).toContain("Name or service not known");
  });
  it("instala o nginx, serve um site e nota o erro de configuração", () => {
    const m = boot();
    m.exec("sudo apt-get install -y nginx");
    m.exec("echo ola | sudo tee /var/www/html/index.html");
    expect(out(m, "curl -s http://localhost")).toBe("ola");
    m.exec(
      "sudo sed -i 's/listen 80 default_server;/listen 80 default_server/' /etc/nginx/sites-available/default",
    );
    expect(m.exec("sudo nginx -t").code).toBe(1);
  });
  it("chave SSH só entra com permissão certa", () => {
    const m = boot();
    m.exec("ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519");
    m.exec("cat ~/.ssh/id_ed25519.pub >> ~/.ssh/authorized_keys");
    const ssh = "ssh -o StrictHostKeyChecking=no -o BatchMode=yes ana@localhost hostname";
    // Com a umask 0002 o arquivo nasce 664, e o SSH do Ubuntu aceita: o grupo é só da ana.
    expect(out(m, "stat -c %a ~/.ssh/authorized_keys")).toBe("664");
    expect(out(m, ssh)).toBe("lab");
    m.exec("chmod 666 ~/.ssh/authorized_keys");
    expect(err(m, ssh)).toBe("ana@localhost: Permission denied (publickey,password).");
    m.exec("chmod 600 ~/.ssh/authorized_keys");
    expect(out(m, ssh)).toBe("lab");
    m.exec("chmod 644 ~/.ssh/id_ed25519");
    expect(err(m, ssh)).toContain("UNPROTECTED PRIVATE KEY FILE");
  });
  it("mudança no sshd_config só vale depois do reload, e dá para testar cada jeito de entrar", () => {
    const m = boot();
    const password =
      "ssh localhost -o StrictHostKeyChecking=no -o PubkeyAuthentication=no -o PreferredAuthentications=password true";
    m.exec("echo 'PasswordAuthentication no' | sudo tee /etc/ssh/sshd_config.d/00-senha.conf");
    m.exec(password);
    expect(m.mode()).toBe("secret");
    m.key("c");
    m.exec("sudo systemctl reload ssh");
    expect(err(m, password)).toBe("ana@localhost: Permission denied (publickey).");
    expect(err(boot(), "ssh -o BatchMode=yes localhost true")).toBe(
      "Host key verification failed.",
    );
  });
  it("particiona, formata e monta o disco livre", () => {
    const m = boot();
    m.exec("sudo parted -s /dev/sdb mklabel gpt mkpart dados ext4 1MiB 100%");
    m.exec("sudo mkfs.ext4 -q /dev/sdb1 && sudo mkdir /dados && sudo mount /dev/sdb1 /dados");
    expect(out(m, "findmnt -no FSTYPE /dados")).toBe("ext4");
    expect(holds(m, "mountpoint -q /dados")).toBe(true);
  });
});

describe("arquivo aberto", () => {
  const setup: ShellSetup = {
    files: {
      "/etc/systemd/system/api.service": "[Service]\nExecStart=/opt/api.sh\n",
      "/opt/api.sh": {
        mode: "0755",
        content:
          "#!/bin/bash\nexec 3>>/var/log/api.log\nwhile true; do echo tick >&3; sleep 5; done\n",
      },
      "/var/log/api.log": "@tamanho:21G\num\ndois\n",
    },
  };
  const used = "df --output=used -BG / | tail -1 | tr -dc 0-9";
  it("apagar um registro em uso não libera o disco até o programa soltar o arquivo", () => {
    const m = boot(setup);
    expect(out(m, "stat -c %s /var/log/api.log; tail -1 /var/log/api.log")).toBe(
      `${21 * 1024 ** 3}\ndois`,
    );
    m.exec("sudo systemctl start api; sudo rm /var/log/api.log");
    expect(Number(out(m, used))).toBeGreaterThan(20);
    const open = "lsof +L1 | grep -q '/var/log/api.log (deleted)'";
    expect(out(m, "sudo lsof +L1 | sed -n 2p")).toMatch(
      /^bash +\d+ root +3w +REG +8,2 +\d+ +0 +\d+ \/var\/log\/api\.log \(deleted\)$/,
    );
    expect(holds(m, `${open} && [ "$(${used})" -gt 20 ]`)).toBe(true);
    m.exec("sudo truncate -s 0 /proc/$(pgrep -f api.sh | head -1)/fd/3");
    expect(Number(out(m, used))).toBeLessThan(10);
    m.exec("sudo systemctl restart api");
    expect(holds(m, `! ${open} && [ -f /var/log/api.log ]`)).toBe(true);
  });
  it("tail -f segue o arquivo, tail -F segue o nome", () => {
    const m = boot();
    m.exec("echo um > r.log; tail -f r.log > f & tail -F r.log > g 2>&1 &");
    m.exec("sleep 2; mv r.log r.old; echo velho >> r.old; echo novo > r.log; sleep 4");
    expect(out(m, "cat f")).toBe("um\nvelho");
    expect(out(m, "cat g")).toBe(
      "um\ntail: 'r.log' has become inaccessible: No such file or directory\ntail: 'r.log' has appeared;  following new file\nnovo",
    );
  });
  it("lsof -ti :porta devolve só o dono da porta, com o endereço separado", () => {
    const m = boot({ ports: [{ proto: "tcp", port: 4444, process: "nc", pid: 2100 }] });
    m.exec("sleep 90 &");
    expect(out(m, "sudo lsof -ti :4444")).toBe("2100");
    expect(out(m, "sudo lsof -ti:4444")).toBe("2100");
    expect(out(m, "sudo lsof -t -i :4444")).toBe("2100");
  });
  it("lsof escolhe o descritor, e `$!` no meio da palavra não é histórico", () => {
    const m = boot();
    m.exec("sleep 90 &");
    expect(out(m, "lsof -a -p $! -d cwd,txt | awk 'NR>1 {print $4, $NF}'")).toBe(
      "cwd /home/ana\ntxt /usr/bin/sleep",
    );
    expect(out(m, "readlink /proc/$!/exe")).toBe("/usr/bin/sleep");
  });
});

describe("conferência dos objetivos", () => {
  it("roda como root numa cópia: não muda nada na máquina", () => {
    const m = boot({ files: { "/root/a": { content: "1", mode: "0600" } } });
    const before = out(m, "ls -la /tmp; ps -e | wc -l; systemctl is-active cron");
    expect(holds(m, "cat /root/a && touch /tmp/x && systemctl stop cron && rm -rf /home")).toBe(
      true,
    );
    expect(out(m, "ls -la /tmp; ps -e | wc -l; systemctl is-active cron")).toBe(before);
    expect(out(m, "pwd; ls -d /home/ana")).toBe("/home/ana\n/home/ana");
  });
  it("conversa com o servidor web que a pessoa deixou no ar", () => {
    const m = boot({ files: { "/home/ana/site/index.html": "oi\n" } });
    m.exec("cd site; python3 -m http.server 8080 > /dev/null 2>&1 &");
    expect(holds(m, "curl -fs localhost:8080 | grep -qx oi")).toBe(true);
  });
  it("enxerga o shell da pessoa pelo `lab`", () => {
    const m = boot();
    m.exec("export COR=azul; alias ll='ls -l'; cd /tmp; ls /etc | wc -l");
    expect(holds(m, '[ "$(lab var COR)" = azul ] && lab exported COR')).toBe(true);
    expect(holds(m, "lab alias ll && [ $(lab cwd) = /tmp ]")).toBe(true);
    expect(holds(m, "lab ran 'ls .*\\| *wc'")).toBe(true);
    expect(holds(m, "lab ran 'grep'")).toBe(false);
    expect(m.exec("lab").code).toBe(127);
  });
  it("conferência com erro ou sem fim conta como não cumprida", () => {
    const m = boot();
    expect(holds(m, "if then")).toBe(false);
    expect(holds(m, "while true; do :; done")).toBe(false);
  });
});

describe("segurança do próprio simulador", () => {
  it.each([
    "while true; do :; done",
    "yes",
    "f() { f | f & }; f",
    ":(){ :|:& };:",
    "cat /dev/zero",
  ])("para sozinho: %s", (line) => {
    const m = boot();
    m.exec(line);
    if (m.mode() !== "prompt") m.key("c");
    expect(m.mode()).toBe("prompt");
    expect(out(m, "echo vivo")).toBe("vivo");
  });
  it("a mesma sequência dá sempre a mesma saída", () => {
    const steps = [
      "date; echo $$ $RANDOM; mktemp; uuidgen",
      "ssh-keygen -q -t ed25519 -N '' -f /tmp/k; cat /tmp/k.pub",
      "sudo useradd -m bia; ls -la --full-time /home/bia; ps aux",
    ];
    const run = () => {
      const m = boot();
      return steps.map((s) => m.exec(s));
    };
    expect(run()).toEqual(run());
  });
  it("sobrevive a apagar tudo", () => {
    const m = boot();
    m.exec("sudo rm -rf --no-preserve-root /");
    expect(m.exec("echo ainda").stdout).toContain("ainda");
    expect(() => m.check([{ name: "x", check: "test -d /etc" }])).not.toThrow();
  });
});

describe("o que as aulas usam para montar o cenário", () => {
  const app: ShellSetup = {
    files: {
      "/opt/loja/app.py": { content: "print(1)\n", mode: "0600" },
      "/etc/systemd/system/loja.service":
        "[Service]\nUser=nobody\nExecStart=/usr/bin/python3 /opt/loja/app.py\n",
    },
    services: [{ name: "loja", active: false, enabled: false }],
    ports: [{ proto: "tcp", port: 8080, process: "loja", pid: 2100 }],
  };
  it("serviço em Python falha pelo arquivo que não lê e fica de pé depois do conserto", () => {
    const m = boot(app);
    expect(m.exec("curl -s localhost:8080").code).toBe(7);
    m.exec("sudo systemctl start loja");
    expect(out(m, "systemctl is-active loja")).toBe("failed");
    expect(out(m, "journalctl -u loja -o cat")).toContain(
      "python3: can't open file '/opt/loja/app.py': [Errno 13] Permission denied",
    );
    m.exec("sudo chmod 644 /opt/loja/app.py; sudo systemctl start loja");
    expect(out(m, "curl -s localhost:8080")).toBe("ok");
    m.exec("sudo systemctl stop loja");
    expect(m.exec("curl -s localhost:8080").code).toBe(7);
  });
  it("serviços de pacote sobem ao serem declarados", () => {
    for (const name of ["nginx", "apache2", "postgresql", "mysql", "docker", "fail2ban", "auditd"])
      expect(
        holds(
          boot({ services: [{ name, active: true, enabled: true }] }),
          `systemctl is-active ${name}`,
        ),
        name,
      ).toBe(true);
  });
  it("bash -ic lê o ~/.bashrc, para conferir um ajuste pelo efeito", () => {
    const m = boot();
    const check = `[ "$(HOME=/home/ana runuser -u ana -- bash -ic 'echo $EDITOR' 2>/dev/null)" = nano ]`;
    expect(holds(m, check)).toBe(false);
    m.exec("echo 'export EDITOR=nano' >> ~/.bashrc");
    expect(holds(m, check)).toBe(true);
    expect(out(m, "bash -c 'echo $EDITOR'")).toBe("");
  });
  it("sudo -l mostra o que os apelidos do sudoers querem dizer", () => {
    const m = boot({
      users: [{ name: "bia" }],
      files: {
        "/etc/sudoers.d/w":
          "Cmnd_Alias S = /usr/bin/id, /usr/bin/w\nRunas_Alias R = root, ana\nbia ALL=(R) NOPASSWD: S\n",
      },
    });
    m.exec("sudo -v");
    m.exec("lab");
    expect(out(m, "sudo -u bia sudo -l")).toContain(
      "    (root, ana) NOPASSWD: /usr/bin/id, /usr/bin/w",
    );
  });
  it("auth.log e syslog usam a data do Ubuntu 24.04", () => {
    const m = boot();
    m.exec("logger oi");
    expect(out(m, "tail -1 /var/log/syslog")).toMatch(
      /^2026-03-10T14:32:0\d\.\d{6}\+00:00 lab ana: oi$/,
    );
  });
  it("leitura sem fim para com aviso, e não com erro de disco", () => {
    const m = boot();
    expect(err(m, "cat /dev/zero | wc -c")).toBe(
      "[simulador] Interrompido: isso não ia terminar sozinho.",
    );
  });
});

describe("manual", () => {
  it("cada página tem resumo e sinopse, sem travessão nem sobra de formato", () => {
    for (const [name, brief] of MANUALS) {
      const text = manual(name) ?? "";
      expect(brief.length, name).toBeGreaterThan(8);
      expect(text, name).toContain("SINOPSE");
      expect(text, name).not.toMatch(/—|\t|undefined/);
    }
  });
  it("cita só o que existe na seção de veja também", () => {
    const names = MANUALS.flatMap(([n]) =>
      ((manual(n) ?? "").split("VEJA TAMBÉM\n")[1] ?? "").split(/[,\s]+/).filter(Boolean),
    );
    const known = (n: string) => manual(n) ?? manual(n, "5") ?? COMMANDS[n] ?? KNOWN[n];
    expect([...new Set(names)].filter((n) => !known(n))).toEqual([]);
  });
});

// Não há dash nesta máquina para comparar: o esperado vem do comportamento documentado do pacote do Ubuntu.
describe("sh é o dash, como no Debian e no Ubuntu", () => {
  const sh = (src: string) => {
    const r = createMachine({}).exec(`sh -c '${src}'`);
    return `${r.stdout}${r.stderr}`;
  };
  it("não tem as extensões do bash", () => {
    expect(sh("[[ a == a ]]")).toBe("sh: 1: [[: not found\n");
    expect(sh("source /etc/profile")).toBe("sh: 1: source: not found\n");
    expect(sh("a=(1 2)")).toBe('sh: 1: Syntax error: "(" unexpected\n');
    expect(sh('echo {1..3} "$UID$RANDOM"')).toBe("{1..3} \n");
    expect(sh("[ a == a ]")).toBe("sh: 1: [: a: unexpected operator\n");
    expect(sh("cat <<< oi")).toBe("sh: 1: Syntax error: redirection unexpected\n");
  });
  it("tem as próprias mensagens", () => {
    expect(sh("naotem")).toBe("sh: 1: naotem: not found\n");
    expect(sh("echo x > /root/a")).toBe("sh: 1: cannot create /root/a: Permission denied\n");
    expect(sh("cat < naotem")).toBe("sh: 1: cannot open naotem: No such file\n");
    expect(sh("cd /naotem")).toBe("sh: 1: cd: can\x27t cd to /naotem\n");
    expect(sh("if true; echo a; fi")).toBe(
      'sh: 1: Syntax error: "fi" unexpected (expecting "then")\n',
    );
  });
  it("roda o que é POSIX igual", () => {
    expect(sh('i=0; while [ $i -lt 2 ]; do i=$((i+1)); done; f() { echo "$1"; }; f $i')).toBe(
      "2\n",
    );
  });
});
