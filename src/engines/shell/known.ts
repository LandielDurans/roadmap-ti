// Comandos que existem no Linux e que este simulador não executa: explica em vez de dizer que
// a pessoa errou. O que não está aqui nem instalado responde como o bash real.
import { COMMANDS } from "./commands";
import type { Proc } from "./kernel";
import { packageOf } from "./packages";
import type { Shell } from "./shell";

/** nome → [o que faz, o que usar aqui] */
export const KNOWN: Record<string, [string, string?]> = {
  vim: ["Editor de texto modal, no terminal.", "Aqui, edite com `nano arquivo`."],
  vi: ["Editor de texto modal, presente em quase todo Unix.", "Aqui, edite com `nano arquivo`."],
  emacs: ["Editor de texto extensível.", "Aqui, edite com `nano arquivo`."],
  ed: ["Editor de texto por linhas.", "Aqui, use `nano` ou `sed -i`."],
  python: ["Interpretador da linguagem Python."],
  python3: ["Interpretador da linguagem Python."],
  pip: ["Instala pacotes Python."],
  pip3: ["Instala pacotes Python."],
  perl: ["Interpretador da linguagem Perl.", "Para texto, use `sed` ou `awk`."],
  ruby: ["Interpretador da linguagem Ruby."],
  node: ["Executa JavaScript fora do navegador."],
  npm: ["Gerencia pacotes do Node.js."],
  java: ["Executa programas Java."],
  gcc: ["Compilador de C."],
  cc: ["Compilador de C."],
  make: ["Executa receitas de compilação de um Makefile."],
  cmake: ["Gera os arquivos de compilação de um projeto C ou C++."],
  gdb: ["Depurador de programas compilados."],
  go: ["Ferramentas da linguagem Go."],
  cargo: ["Gerencia projetos Rust."],
  git: ["Controle de versão de código."],
  docker: ["Cria e roda contêineres."],
  podman: ["Cria e roda contêineres sem um serviço central."],
  "docker-compose": ["Sobe um conjunto de contêineres descrito em arquivo."],
  kubectl: ["Conversa com um cluster Kubernetes."],
  helm: ["Instala pacotes num cluster Kubernetes."],
  ansible: ["Aplica configuração em várias máquinas por SSH."],
  "ansible-playbook": ["Executa um roteiro do Ansible."],
  terraform: ["Cria infraestrutura descrita em arquivos."],
  tmux: [
    "Divide o terminal em painéis e mantém a sessão viva.",
    "Para deixar algo rodando aqui, use `&` e `nohup`.",
  ],
  screen: [
    "Mantém uma sessão de terminal viva depois de sair.",
    "Para deixar algo rodando aqui, use `&` e `nohup`.",
  ],
  dnf: [
    "Gerenciador de pacotes da família Red Hat (RHEL, Fedora).",
    "Esta máquina é da família Debian: use `apt`.",
  ],
  yum: [
    "Gerenciador de pacotes antigo da família Red Hat.",
    "Esta máquina é da família Debian: use `apt`.",
  ],
  rpm: ["Instala e consulta pacotes `.rpm`.", "Nesta máquina os pacotes são `.deb`: use `dpkg`."],
  pacman: ["Gerenciador de pacotes do Arch Linux.", "Esta máquina é da família Debian: use `apt`."],
  zypper: ["Gerenciador de pacotes do openSUSE.", "Esta máquina é da família Debian: use `apt`."],
  apk: ["Gerenciador de pacotes do Alpine.", "Esta máquina é da família Debian: use `apt`."],
  snap: ["Instala aplicativos empacotados com as próprias dependências.", "Aqui, use `apt`."],
  flatpak: ["Instala aplicativos de desktop isolados.", "Aqui, use `apt`."],
  brew: ["Gerenciador de pacotes do macOS.", "Aqui, use `apt`."],
  "firewall-cmd": [
    "Controla o firewalld, firewall padrão da família Red Hat.",
    "Nesta máquina, use `ufw`.",
  ],
  iptables: [
    "Edita as regras de filtro de pacotes do kernel.",
    "Aqui, use `ufw`, que escreve essas regras por você.",
  ],
  ip6tables: ["Edita as regras de filtro de pacotes IPv6.", "Aqui, use `ufw`."],
  nft: ["Edita as regras do nftables, o filtro de pacotes atual do kernel.", "Aqui, use `ufw`."],
  getenforce: [
    "Mostra o modo do SELinux, usado na família Red Hat.",
    "Esta máquina usa AppArmor: veja `aa-status`.",
  ],
  setenforce: ["Muda o modo do SELinux.", "Esta máquina usa AppArmor: veja `aa-status`."],
  sestatus: ["Mostra o estado do SELinux.", "Esta máquina usa AppArmor: veja `aa-status`."],
  semanage: ["Configura a política do SELinux."],
  restorecon: ["Refaz o rótulo do SELinux de um arquivo."],
  chcon: ["Muda o rótulo do SELinux de um arquivo."],
  setsebool: ["Liga e desliga opções da política do SELinux."],
  strace: ["Mostra as chamadas de sistema que um processo faz."],
  ltrace: ["Mostra as chamadas de biblioteca que um processo faz."],
  perf: ["Mede o desempenho do sistema e de programas."],
  bpftrace: ["Observa o kernel com pequenos programas eBPF."],
  tcpdump: ["Captura pacotes de rede."],
  tshark: ["Captura e decodifica pacotes, como o Wireshark."],
  nmap: [
    "Descobre portas e serviços na rede.",
    "Para ver as portas desta máquina, use `ss -tulpn`.",
  ],
  masscan: ["Varre portas em redes grandes."],
  gpg: ["Cifra e assina arquivos com o padrão OpenPGP."],
  "ssh-agent": ["Guarda a chave SSH aberta na memória durante a sessão."],
  "ssh-add": ["Entrega uma chave ao `ssh-agent`."],
  sftp: ["Transfere arquivos por SSH, em modo interativo.", "Aqui, use `scp`."],
  ftp: ["Transfere arquivos sem cifra.", "Aqui, use `scp` ou `curl`."],
  telnet: [
    "Sessão remota sem cifra; hoje serve para testar porta.",
    "Aqui, teste a porta com `nc -zv host porta`.",
  ],
  mysql: ["Cliente do MySQL e do MariaDB."],
  psql: ["Cliente do PostgreSQL."],
  "redis-cli": ["Cliente do Redis."],
  sqlite3: ["Banco de dados em um arquivo."],
  mongosh: ["Cliente do MongoDB."],
  certbot: ["Obtém e renova certificados TLS do Let's Encrypt."],
  lynis: ["Audita a configuração de segurança da máquina."],
  auditctl: ["Define o que o `auditd` registra."],
  ausearch: ["Pesquisa nos registros do `auditd`."],
  aureport: ["Resume os registros do `auditd`."],
  "fail2ban-client": ["Controla o Fail2ban, que bloqueia endereços com muitas falhas de login."],
  "aa-enforce": ["Põe um perfil do AppArmor em modo de bloqueio."],
  "aa-complain": ["Põe um perfil do AppArmor em modo de aviso."],
  "aa-genprof": ["Cria um perfil do AppArmor observando um programa."],
  apparmor_parser: ["Carrega um perfil do AppArmor no kernel."],
  sar: ["Mostra o histórico de uso de CPU, memória, disco e rede."],
  iotop: ["Mostra quais processos usam o disco."],
  iftop: ["Mostra o tráfego por conexão."],
  nload: ["Mostra o tráfego por interface."],
  mpstat: ["Mostra o uso de cada CPU."],
  pidstat: ["Mostra o uso de recursos por processo ao longo do tempo."],
  dstat: ["Mostra uso de CPU, disco e rede numa tela só."],
  ncdu: [
    "Navega pelas pastas que mais ocupam disco.",
    "Aqui, use `du -h --max-depth=1 | sort -h`.",
  ],
  mc: ["Gerenciador de arquivos em tela cheia no terminal."],
  gparted: ["Editor gráfico de partições.", "Aqui, use `parted` ou `fdisk`."],
  testdisk: ["Recupera partições perdidas."],
  smartctl: ["Lê os sinais de falha que o próprio disco registra."],
  mdadm: ["Monta discos em RAID por software."],
  cryptsetup: ["Cria e abre volumes cifrados com LUKS."],
  btrfs: ["Administra sistemas de arquivos Btrfs."],
  zfs: ["Administra sistemas de arquivos ZFS."],
  xfs_growfs: [
    "Aumenta um sistema de arquivos XFS montado.",
    "Aqui, pratique com ext4 e `resize2fs`.",
  ],
  "grub-install": ["Instala o carregador GRUB no disco."],
  dracut: [
    "Gera a imagem de partida do kernel na família Red Hat.",
    "Na família Debian, é `update-initramfs`.",
  ],
  nsenter: ["Entra nos namespaces de outro processo."],
  runc: ["Cria um contêiner a partir de uma descrição OCI."],
  qemu: ["Emula e virtualiza máquinas."],
  virsh: ["Administra máquinas virtuais do libvirt."],
  aws: ["Linha de comando da AWS."],
  az: ["Linha de comando do Azure."],
  gcloud: ["Linha de comando do Google Cloud."],
  gh: ["Linha de comando do GitHub."],
  yq: ["Consulta e edita YAML."],
  rg: ["Pesquisa texto em pastas, muito rápido.", "Aqui, use `grep -r`."],
  fd: ["Procura arquivos por nome.", "Aqui, use `find`."],
  bat: ["Mostra arquivos com cores.", "Aqui, use `cat` ou `less`."],
  fzf: ["Filtro interativo de listas."],
  parallel: ["Roda comandos em paralelo.", "Aqui, use `xargs -P`."],
  at: ["Agenda um comando para rodar uma vez.", "Para repetição, use `crontab -e`."],
  batch: ["Agenda um comando para quando a máquina estiver ociosa."],
  zsh: ["Outro shell, compatível em boa parte com o bash.", "Aqui o shell é o `bash`."],
  fish: ["Outro shell, com sintaxe própria.", "Aqui o shell é o `bash`."],
  ksh: ["KornShell, um shell mais antigo.", "Aqui o shell é o `bash`."],
  bc: ["Calculadora de precisão arbitrária.", "Aqui, use `$((…))` ou `awk`."],
  dc: ["Calculadora em notação polonesa reversa.", "Aqui, use `$((…))` ou `awk`."],
  gawk: ["Versão GNU do `awk`.", "Aqui, use `awk`."],
  mawk: ["Versão rápida do `awk`.", "Aqui, use `awk`."],
  zstd: ["Compressor rápido.", "Aqui, use `gzip` ou `xz`."],
  "7z": ["Compacta e extrai vários formatos.", "Aqui, use `tar`, `gzip` ou `zip`."],
  rar: ["Compacta no formato RAR."],
  mail: ["Envia e lê e-mail local."],
  sendmail: ["Entrega e-mail."],
  whois: ["Consulta o registro de um domínio."],
  mtr: [
    "Mostra a rota até um destino e a perda em cada salto.",
    "Aqui, use `traceroute` ou `ping`.",
  ],
  arp: ["Mostra a tabela de vizinhos.", "Aqui, use `ip neigh`."],
  route: ["Mostra a tabela de rotas, no pacote antigo net-tools.", "Aqui, use `ip route`."],
  nmcli: [
    "Controla o NetworkManager.",
    "Esta máquina usa Netplan e systemd-networkd: veja `/etc/netplan`.",
  ],
  nmtui: ["Configura o NetworkManager em menus."],
  wg: ["Mostra e configura túneis WireGuard."],
  openvpn: ["Cria túneis de VPN."],
  tc: ["Controla fila e banda das interfaces."],
  hping3: ["Monta pacotes TCP/IP à mão para testes de rede."],
  hydra: ["Testa senhas em serviços de rede. Só com autorização por escrito."],
  john: ["Testa a força de senhas a partir dos hashes."],
  hashcat: ["Testa a força de senhas usando a placa de vídeo."],
  sqlmap: ["Testa injeção de SQL. Só com autorização por escrito."],
  gobuster: ["Procura caminhos em servidores web. Só com autorização por escrito."],
  nikto: ["Procura falhas conhecidas em servidores web. Só com autorização por escrito."],
  metasploit: ["Ambiente de testes de invasão."],
  msfconsole: ["Console do Metasploit."],
  setfattr: ["Grava atributos estendidos num arquivo."],
  getfattr: ["Lê atributos estendidos de um arquivo."],
  edquota: ["Edita a cota de disco de um usuário."],
  quota: ["Mostra a cota de disco de um usuário."],
  autofs: ["Monta pastas de rede quando alguém as acessa."],
  exportfs: ["Controla as pastas que o servidor NFS oferece."],
  dtrace: ["Observa o sistema em execução."],
  reset: ["Reinicia o terminal bagunçado.", "Aqui, use `clear`."],
  script: ["Grava a sessão do terminal em arquivo."],
  wall: ["Envia uma mensagem a todos os terminais."],
  write: ["Envia uma mensagem a outro usuário."],
  cloudinit: ["Configura uma máquina na nuvem na primeira partida."],
  "cloud-init": ["Configura uma máquina na nuvem na primeira partida."],
  "do-release-upgrade": ["Atualiza o Ubuntu para a próxima versão."],
};

/** Comando não encontrado: escreve a mensagem certa e devolve o código. */
export function notFound(sh: Shell, p: Proc, name: string): number {
  const pkg = packageOf(name);
  if (KNOWN[name] && !pkg) {
    explain(sh.k, p, name);
    return 127;
  }
  if (name.includes("/")) sh.errTo(p, `${sh.where()}${name}: No such file or directory`);
  else if (pkg && sh.interactive)
    sh.errTo(p, `Command '${name}' not found, but can be installed with:\nsudo apt install ${pkg}`);
  else {
    // O programa existe, mas não está no PATH deste usuário (ou o PATH foi estragado).
    const real =
      COMMANDS[name] && ["/usr/sbin", "/usr/bin"].find((d) => p.files.look(`${d}/${name}`));
    sh.errTo(
      p,
      real && sh.interactive
        ? `Command '${name}' is available in '${real}/${name}'\nThe command could not be located because '${real}' is not included in the PATH environment variable.\n${name}: command not found`
        : `${sh.where()}${name}: command not found`,
    );
  }
  return 127;
}
export function explain(k: Shell["k"], p: Proc, name: string) {
  const [does, instead] = KNOWN[name] ?? ["Programa instalado, mas não simulado aqui."];
  k.unsupported = true;
  k.write(
    p,
    2,
    `[simulador] \`${name}\` existe no Linux, mas não roda aqui. ${does}${instead ? ` ${instead}` : ""}\n`,
  );
}
