import type { Lesson, ShellSetup } from "@/domain/lesson";

const PORTAS_SETUP: ShellSetup = {
  files: {
    "/srv/http/8080/index.html": "partituras-local ok\n",
    "/srv/http/8443/index.html": "streaming-farol ok\n",
  },
  ports: [
    { proto: "tcp", port: 8080, address: "127.0.0.1", process: "partituras-local", pid: 2110 },
    { proto: "tcp", port: 8443, address: "0.0.0.0", process: "streaming-farol", pid: 2120 },
  ],
};

const DESAFIO_SETUP: ShellSetup = {
  files: {
    "/srv/http/8080/index.html": "partituras contratempo ok\n",
  },
  ports: [{ proto: "tcp", port: 8080, address: "127.0.0.1", process: "partituras", pid: 2210 }],
};

export const lesson: Lesson = {
  topicId: "rd-terminal-de-rede",
  opening:
    "Na sala técnica da `matriz`, o painel gráfico do servidor de partituras mostra um ícone verde de rede conectada, mas ninguém no auditório `farol` consegue abrir o portal. Sem abrir um único menu clicável, o engenheiro de plantão digita cinco comandos no terminal Linux e em trinta segundos descobre que o servidor responde ao ping, tem rota padrão certa, mas o serviço web está escutando apenas em `127.0.0.1`. Quais comandos revelam a verdade nua e crua da pilha de rede?",
  goal: "No fim você inspeciona interfaces, endereços, rotas, vizinhos, portas abertas e DNS no terminal Linux, distingue alterações temporárias na memória do kernel de configurações persistentes e cria interfaces e rotas de teste sem derrubar a rede principal.",
  chapters: [
    {
      id: "linux-versus-powershell-e-ip-link",
      title: "Terminal Linux, equivalente no Windows e o estado do enlace",
      covers: [
        "rd-terminal-de-rede--ambiente-linux-versus-powershell",
        "rd-terminal-de-rede--interfaces-com-ip-link",
      ],
      blocks: [
        {
          k: "texto",
          text: "No dia a dia de engenharia de redes, o conjunto moderno do Linux (`iproute2`) usa os comandos `ip` e `ss`, acompanhados por `ping`, `nc`, `curl`, `dig` e `resolvectl`. Eles são próprios de ambientes Linux e Unix e não existem nativamente no PowerShell do Windows, onde até `ping` e `curl` mudam de sintaxe.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Se você estuda no Windows",
          text: "Nos exercícios desta página você usa um terminal Ubuntu simulado pronto para digitar. No seu computador Windows, rode `ip`, `ss`, `dig` e `nc` dentro do Ubuntu no WSL (Windows Subsystem for Linux) ou em uma VM Linux. No PowerShell puro, os equivalentes básicos são `ipconfig /all`, `Get-NetRoute`, `Test-NetConnection`, `Resolve-DnsName`, `ping -n 4` e `curl.exe -I` (pois `curl` sozinho no PowerShell 5.1 é apelido de `Invoke-WebRequest`).",
        },
        {
          k: "texto",
          text: "O primeiro passo de qualquer leitura é conferir as interfaces físicas e virtuais com `ip -br link` (resumo em uma linha por interface) e `ip -s link` (detalhes com MTU e contadores de pacotes recebidos, enviados, descartados e com erro). Veja a saída real desta máquina de laboratório:",
        },
        {
          k: "terminal",
          title: "Lendo estado e contadores de interface com `ip link`",
          lines: [
            { cmd: "ip -br link" },
            {
              out: "lo               UNKNOWN        00:00:00:00:00:00 <LOOPBACK,UP,LOWER_UP> \neth0             UP             52:54:00:8a:4c:10 <BROADCAST,MULTICAST,UP,LOWER_UP> ",
            },
            { cmd: "ip -s link show eth0" },
            {
              out: "2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP mode DEFAULT group default qlen 1000\n    link/ether 52:54:00:8a:4c:10 brd ff:ff:ff:ff:ff:ff\n    RX:  bytes packets errors dropped  missed   mcast           \n      48211377   61204      0       0       0       0 \n    TX:  bytes packets errors dropped carrier collsns           \n       5120664   38117      0       0       0       0 ",
            },
          ],
        },
        {
          k: "texto",
          text: "Olhe com atenção as flags entre colchetes angulares: `UP` significa que a interface está administrativamente ligada pelo sistema operacional, enquanto `LOWER_UP` prova que há sinal físico (portadora) no cabo ou na fibra. Quando a porta está ligada no software mas o cabo foi solto, aparece `NO-CARRIER` e o estado cai para `DOWN`. Logo à direita aparece `mtu 1500`, o tamanho máximo de pacote de camada 3 aceito naquele enlace, seguido pelo endereço físico MAC em `link/ether` e pelas duas tabelas de contadores `RX` (recepção) e `TX` (transmissão). Em um cabo saudável, `errors`, `dropped`, `carrier` e `collsns` permanecem zerados; quando sobem rapidamente, o defeito mora na camada física ou na fila da placa.",
        },
        {
          k: "pense",
          question:
            "Por que a interface `lo` (loopback) aparece com estado `UNKNOWN` no `ip -br link`, mas mesmo assim funciona normalmente?",
          answer:
            "Porque `lo` é uma interface inteiramente virtual dentro do kernel, sem cabo físico nem placa de rede para reportar portadora elétrica. Por isso o estado operacional aparece como `UNKNOWN`, enquanto as flags `<LOOPBACK,UP,LOWER_UP>` confirmam que ela está ativa para o tráfego interno da máquina.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-up-versus-lower-up",
            kind: "quiz",
            level: "aquecimento",
            title: "Interface `UP` mas com `NO-CARRIER`: o que isso significa?",
            prompt:
              "Ao rodar `ip link show eth0` em um computador da `matriz`, você vê `<NO-CARRIER,BROADCAST,MULTICAST,UP>` e `state DOWN`. Qual diagnóstico explica exatamente essa saída?",
            options: [
              {
                text: "A interface está ligada no software, mas falta sinal físico no cabo ou na porta.",
                correct: true,
                feedback:
                  "Exato: `UP` indica estado administrativo ligado, enquanto `NO-CARRIER` (ausência de `LOWER_UP`) denuncia falha na camada física L1.",
              },
              {
                text: "A interface está com sinal físico perfeito, mas falta configurar um servidor DNS.",
                correct: false,
                feedback:
                  "DNS é camada 7 e não impede a detecção de portadora física (`LOWER_UP`) na placa de rede.",
              },
              {
                text: "O cabo está funcionando, mas a porta TCP 80 está bloqueada pelo firewall.",
                correct: false,
                feedback:
                  "Regras de firewall atuam em camadas 3 e 4 e nunca fazem a interface perder a portadora física.",
              },
              {
                text: "A placa de rede foi desabilitada por software com `ip link set eth0 down`.",
                correct: false,
                feedback:
                  "Se estivesse desligada por software, a flag `UP` não apareceria dentro dos colchetes.",
              },
            ],
            hints: [
              "Separe o estado administrativo (`UP` no software) da detecção de sinal elétrico ou óptico (`LOWER_UP` versus `NO-CARRIER`).",
            ],
            explain:
              "Ler `UP` versus `LOWER_UP` em dois segundos evita gastar tempo mexendo em rotas quando o cabo de rede simplesmente escapou da tomada de parede.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-linux-e-powershell",
            kind: "associar",
            level: "aquecimento",
            title: "Equivalentes entre Linux e PowerShell no Windows",
            prompt:
              "Relacione cada comando usado no terminal Linux com o seu equivalente mais próximo no PowerShell nativo do Windows.",
            pairs: [
              { left: "ip route", right: "Get-NetRoute" },
              { left: "dig example.com", right: "Resolve-DnsName example.com" },
              { left: "nc -zv host 443", right: "Test-NetConnection host -Port 443" },
              { left: "ping -c 4 192.168.56.1", right: "ping -n 4 192.168.56.1" },
            ],
            hints: [
              "No PowerShell os cmdlets seguem o padrão Verbo-Substantivo (`Get-...`, `Resolve-...`, `Test-...`).",
              "O `ping` do Windows conta pacotes com `-n` em vez de `-c`.",
            ],
            explain:
              "Conhecer os equivalentes permite diagnosticar estações Windows no conservatório sem travar quando não houver WSL instalado.",
          },
        },
      ],
    },
    {
      id: "enderecos-rotas-e-vizinhos",
      title: "Endereços IP, tabela de rotas e vizinhos locais",
      covers: [
        "rd-terminal-de-rede--enderecos-com-ip-addr",
        "rd-terminal-de-rede--rotas-e-vizinhos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Confirmado que o link físico está de pé, a próxima pergunta é qual endereço IPv4 (`inet`) ou IPv6 (`inet6`) a interface recebeu, qual é a máscara (`/24`, `/64`), para onde vão os pacotes fora da rede local (`ip route`) e quem são os vizinhos conhecidos no enlace (`ip neigh`).",
        },
        {
          k: "terminal",
          title: "Inspecionando endereços, rotas, vizinhos e DNS no laboratório",
          lines: [
            { cmd: "ip -br addr" },
            {
              out: "lo               UNKNOWN        127.0.0.1/8 ::1/128 \neth0             UP             192.168.56.10/24 fe80::5054:ff:fe8a:4c10/64 ",
            },
            { cmd: "ip route" },
            {
              out: "default via 192.168.56.1 dev eth0 proto static \n192.168.56.0/24 dev eth0 proto kernel scope link src 192.168.56.10 ",
            },
            { cmd: "ip neigh" },
            { out: "192.168.56.1 dev eth0 lladdr 0a:00:27:00:00:00 REACHABLE" },
            { cmd: "resolvectl status" },
            {
              out: "Global\n         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\n  resolv.conf mode: stub\n\nLink 2 (eth0)\n    Current Scopes: DNS\n         Protocols: +DefaultRoute -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\nCurrent DNS Server: 192.168.56.1\n       DNS Servers: 192.168.56.1",
            },
          ],
        },
        {
          k: "texto",
          text: "Note como essas quatro saídas montam o retrato completo da máquina: a interface `eth0` carrega o endereço `192.168.56.10/24`, a linha `default via 192.168.56.1 dev eth0` define o gateway padrão para qualquer destino externo, `ip neigh` mostra o MAC desse gateway em estado `REACHABLE` (alcançável recentemente) e `resolvectl status` revela o servidor DNS configurado para a interface.",
        },
        {
          k: "tabela",
          caption: "O que procurar primeiro em cada comando de leitura do `iproute2`",
          head: ["Comando", "Campo decisivo", "O que denuncia quando está errado"],
          rows: [
            [
              "`ip -br addr`",
              "IPv4 com prefixo (`/24`) e escopo global",
              "Máquina sem IP, em sub-rede errada ou com máscara incompatível",
            ],
            [
              "`ip route`",
              "Linha `default via <ip> dev <iface>`",
              "Sem rota padrão, a máquina fala com a rede local mas não alcança outras unidades",
            ],
            [
              "`ip neigh`",
              "Estado `REACHABLE`, `STALE` ou `FAILED`",
              "`FAILED` indica que o vizinho não respondeu à descoberta de MAC no enlace local",
            ],
            [
              "`resolvectl status`",
              "`Current DNS Server` por interface",
              "DNS apontando para servidor morto faz nomes falharem mesmo com `ping` por IP funcionando",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-retrato-da-maquina",
            kind: "terminal",
            level: "pratica",
            title: "Monte o retrato de rede da estação de laboratório",
            prompt:
              "Use apenas comandos de leitura (`ip -br addr`, `ip route`, `ip neigh` e `resolvectl status`) nesta máquina e grave em `~/retrato.txt` exatamente quatro linhas:\n- `IFACE=<nome da interface principal de saida>`\n- `IPV4=<endereco IPv4 com prefixo, ex.: 10.0.0.2/24>`\n- `GATEWAY=<ip do gateway padrao>`\n- `DNS=<ip do servidor DNS configurado na interface>`",
            setup: {},
            goals: [
              {
                name: "`IFACE` e `IPV4` correspondem à interface principal da máquina",
                hint: "Rode `ip -br addr` e leia o nome e o endereço IPv4 com `/24` da interface ativa (não `lo`).",
                check:
                  "f=/home/ana/retrato.txt; grep -qxE 'IFACE=eth0[[:space:]]*' $f && grep -qxE 'IPV4=192\\.168\\.56\\.10/24[[:space:]]*' $f",
              },
              {
                name: "`GATEWAY` traz o endereço da rota `default`",
                hint: "Rode `ip route` e leia o IP depois de `default via`.",
                check: "grep -qxE 'GATEWAY=192\\.168\\.56\\.1[[:space:]]*' /home/ana/retrato.txt",
              },
              {
                name: "`DNS` traz o servidor configurado na interface",
                hint: "Rode `resolvectl status` e confira a linha `Current DNS Server` da `eth0`.",
                check: "grep -qxE 'DNS=192\\.168\\.56\\.1[[:space:]]*' /home/ana/retrato.txt",
              },
              {
                name: "`~/retrato.txt` tem exatamente quatro linhas não vazias",
                hint: "Deixe apenas `IFACE=`, `IPV4=`, `GATEWAY=` e `DNS=` no arquivo.",
                check: "[ \"$(grep -cv '^[[:space:]]*$' /home/ana/retrato.txt)\" -eq 4 ]",
              },
            ],
            solution: [
              "ip -br addr",
              "ip route",
              "resolvectl status",
              "printf 'IFACE=eth0\\nIPV4=192.168.56.10/24\\nGATEWAY=192.168.56.1\\nDNS=192.168.56.1\\n' > ~/retrato.txt",
            ],
            hints: [
              "Comece rodando `ip -br addr`, `ip route` e `resolvectl status`.",
              "Não confunda a interface de loopback `lo` (`127.0.0.1/8`) com a interface de rede `eth0`.",
            ],
            explain:
              "Em quatro comandos curtos você coletou tudo que um chamado de rede precisa: interface, IP com máscara, gateway padrão e servidor DNS.",
          },
        },
      ],
    },
    {
      id: "portas-abertas-com-ss",
      title: "Quem está escutando na máquina: `ss -tulnp`",
      covers: ["rd-terminal-de-rede--portas-abertas-com-ss"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo quando o link físico, o IP e as rotas estão perfeitos, um aplicativo pode recusar conexões porque não está escutando na porta certa ou porque escuta apenas no endereço interno `127.0.0.1`. O comando `ss -tulnp` (socket statistics) mostra exatamente quem está ouvindo no sistema: `-t` para TCP, `-u` para UDP, `-l` para soquetes em escuta (listening), `-n` para números de porta em vez de nomes e `-p` para exibir o processo dono (usando `sudo` para enxergar processos de outras contas).",
        },
        {
          k: "terminal",
          title: "Lendo soquetes em escuta com `sudo ss -tulnp`",
          lines: [
            { cmd: "sudo ss -tulnp" },
            {
              out: 'Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\nudp   UNCONN 0      0      127.0.0.53%lo:53         0.0.0.0:*    users:(("systemd-resolve",pid=623,fd=13))\ntcp   LISTEN 0      4096   127.0.0.53%lo:53         0.0.0.0:*    users:(("systemd-resolve",pid=623,fd=3))\ntcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*    users:(("sshd",pid=812,fd=3))\ntcp   LISTEN 0      128             [::]:22            [::]:*    users:(("sshd",pid=812,fd=4))',
            },
          ],
        },
        {
          k: "comparacao",
          left: {
            title: "Escuta em `127.0.0.1:8080`",
            verdict: "neutro",
            text: "Preso ao endereço de loopback. Responde perfeitamente a testes feitos dentro do próprio servidor, mas recusa qualquer conexão vinda de outras máquinas na rede.",
          },
          right: {
            title: "Escuta em `0.0.0.0:8443` ou `[::]:8443`",
            verdict: "neutro",
            text: "Escuta em todas as interfaces IPv4 (`0.0.0.0`) ou IPv6 (`[::]`) do servidor, ficando acessível para clientes da rede (desde que o firewall permita).",
          },
        },
        {
          k: "texto",
          text: "Observe também as colunas `Recv-Q` e `Send-Q` do `ss -tulnp`: em soquetes TCP em estado `LISTEN`, `Send-Q` mostra o tamanho máximo da fila de conexões pendentes aguardando aceitação pelo aplicativo, enquanto `Recv-Q` mostra quantas conexões já estão acumuladas na fila naquele instante. Rodar `ss -tulnp` sem `sudo` funciona, mas esconde a última coluna `Process` para serviços pertencentes ao root ou a outras contas de sistema.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-bind-localhost-versus-rede",
            kind: "quiz",
            level: "pratica",
            title: "Responde no servidor, mas falha do estúdio `piano`: por quê?",
            prompt:
              "O servidor `partituras` na `matriz` responde ao `ping` vindo do `farol`, e `curl http://127.0.0.1:8080` funciona quando rodado dentro do próprio servidor. Porém, ao rodar `sudo ss -tulnp`, você vê `127.0.0.1:8080` na coluna Local Address. O que explica a recusa vinda do `farol`?",
            options: [
              {
                text: "O serviço escuta apenas em `127.0.0.1`, aceitando só conexões da própria máquina.",
                correct: true,
                feedback:
                  "Exato: `127.0.0.1` só aceita conexões originadas na própria máquina; para atender o `farol`, o serviço precisa escutar no IP da interface ou em `0.0.0.0`.",
              },
              {
                text: "O protocolo ICMP do ping bloqueou a porta TCP 8080.",
                correct: false,
                feedback: "ICMP e TCP são independentes; responder ao `ping` não fecha portas TCP.",
              },
              {
                text: "A tabela de vizinhos (`ip neigh`) apagou o endereço MAC da interface `lo`.",
                correct: false,
                feedback:
                  "A interface `lo` não usa vizinhos físicos nem ARP; o problema está no endereço de escuta do serviço.",
              },
              {
                text: "O DNS devolveu um endereço IPv6 em vez de IPv4.",
                correct: false,
                feedback:
                  "Mesmo conectando direto pelo IPv4 do servidor, a porta só está aberta em `127.0.0.1`.",
              },
            ],
            hints: [
              "Compare `127.0.0.1:8080` com `0.0.0.0:8080` na coluna `Local Address:Port` do `ss -tulnp`.",
            ],
            explain:
              "Testar apenas localmente dentro do servidor esconde esse erro clássico. Uma única olhada em `ss -tulnp` revela imediatamente se a porta está exposta à rede ou presa em loopback.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-auditoria-de-portas",
            kind: "terminal",
            level: "pratica",
            title: "Separe porta local de porta exposta à rede",
            prompt:
              "Dois serviços web do Contratempo (`partituras-local` e `streaming-farol`) estão rodando nesta máquina. Use `sudo ss -tulnp`, `nc -zv` e `curl -I` para inspecionar ambos e grave em `~/portas.txt` exatamente três linhas:\n- `SOMENTE_LOCAL=<numero da porta TCP presa em 127.0.0.1>`\n- `EXPOSTA_REDE=<numero da porta TCP ouvindo em 0.0.0.0>`\n- `HTTP_EXPOSTA=<codigo HTTP devolvido por curl -I na porta exposta>`",
            setup: PORTAS_SETUP,
            goals: [
              {
                name: "`SOMENTE_LOCAL` identifica a porta presa em `127.0.0.1`",
                hint: "Rode `sudo ss -tulnp` e veja qual porta acima de 1024 está em `127.0.0.1`.",
                check: "grep -qxE 'SOMENTE_LOCAL=8080[[:space:]]*' /home/ana/portas.txt",
              },
              {
                name: "`EXPOSTA_REDE` identifica a porta ouvindo em `0.0.0.0`",
                hint: "Em `sudo ss -tulnp`, procure o processo `streaming-farol` em `0.0.0.0`.",
                check: "grep -qxE 'EXPOSTA_REDE=8443[[:space:]]*' /home/ana/portas.txt",
              },
              {
                name: "`HTTP_EXPOSTA` registra o código HTTP real da porta 8443 e o arquivo tem 3 linhas",
                hint: "Teste `curl -I http://127.0.0.1:8443` para ver o código numérico e mantenha apenas as três linhas pedidas.",
                check:
                  "f=/home/ana/portas.txt; grep -qxE 'HTTP_EXPOSTA=200[[:space:]]*' $f && [ \"$(grep -cv '^[[:space:]]*$' $f)\" -eq 3 ]",
              },
            ],
            solution: [
              "sudo ss -tulnp",
              "nc -zv 127.0.0.1 8443",
              "curl -sI http://127.0.0.1:8443",
              "printf 'SOMENTE_LOCAL=8080\\nEXPOSTA_REDE=8443\\nHTTP_EXPOSTA=200\\n' > ~/portas.txt",
            ],
            hints: [
              "Rode `sudo ss -tulnp` para listar todos os soquetes TCP/UDP em escuta junto com os processos.",
              "Use `curl -I http://127.0.0.1:8443` para confirmar o código HTTP da porta exposta.",
            ],
            explain:
              "Cruzar `ss -tulnp` com `nc -zv` e `curl -I` separa rapidamente o que só aceita tráfego local do que está realmente exposto na rede e respondendo HTTP.",
          },
        },
      ],
    },
    {
      id: "testar-alcance-portas-e-dns",
      title: "Testando alcance (`ping`), porta (`nc`), HTTP (`curl`) e DNS (`dig`)",
      covers: [
        "rd-terminal-de-rede--testar-alcance-e-portas",
        "rd-terminal-de-rede--consultar-dns-no-terminal",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cada ferramenta de teste mira uma camada diferente, e misturar os resultados atrasa o diagnóstico. O `ping -c 4 <ip>` usa ICMP (camada 3) para provar que existe caminho de ida e volta até o IP e medir RTT e perda. Mas responder ao `ping` não prova que o serviço web está no ar.",
        },
        {
          k: "texto",
          text: "Para testar a camada 4 sem abrir navegador, usamos `nc -zv <host> <porta>` (netcat em modo varredura sem enviar dados), que confirma se a porta TCP aceitou conexão. Para testar a camada 7 em servidores web, `curl -I <url>` pede apenas os cabeçalhos HTTP, revelando códigos como `200 OK`, `301` ou `502`.",
        },
        {
          k: "texto",
          text: "Já para investigar nomes, `dig <nome>` envia uma consulta DNS detalhada mostrando qual servidor respondeu, qual registro veio e o TTL de cache em segundos (tempo que a resposta pode ficar guardada no cache DNS, conceito diferente do TTL de saltos do cabeçalho IP). Quando você só quer o endereço limpo, `dig +short <nome>` devolve apenas o resultado. Na saída completa do `dig`, vale conferir sempre o campo `status: NOERROR` (nome encontrado) versus `NXDOMAIN` (nome inexistente) e a linha `SERVER:` no rodapé, que confirma qual resolvedor realmente respondeu.",
        },
        {
          k: "terminal",
          title: "Testando porta TCP, cabeçalho HTTP e consulta DNS",
          lines: [
            { cmd: "nc -zv 127.0.0.1 22" },
            { out: "Connection to 127.0.0.1 22 port [tcp/ssh] succeeded!" },
            { cmd: "curl -sI http://example.com | head -n 5" },
            {
              out: "HTTP/1.1 200 OK\nDate: Tue, 10 Mar 2026 14:32:20 GMT\nContent-Type: text/html\nContent-Length: 279\nServer: example",
            },
            { cmd: "dig +short example.com" },
            { out: "192.0.2.80" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-ordem-de-teste-terminal",
            kind: "ordenar",
            level: "aquecimento",
            title: "Suba pelas camadas usando os comandos certos",
            prompt:
              "Ordene estes cinco comandos de leitura da camada mais baixa (L1/L2) até a camada de aplicação (L7) ao investigar um portal web que não abre.",
            items: [
              "`ip -s link` para conferir `LOWER_UP` e erros físicos na interface (L1/L2)",
              "`ip route` para confirmar a existência da rota padrão (L3)",
              "`ping -c 4 192.0.2.80` para testar alcance IP de ida e volta (L3)",
              "`nc -zv 192.0.2.80 80` para confirmar se a porta TCP aceita conexão (L4)",
              "`curl -I http://example.com` para verificar a resposta HTTP do servidor (L7)",
            ],
            hints: [
              "Comece verificando a interface física (`ip -s link`) e a tabela de rotas (`ip route`).",
              "Depois teste alcance IP (`ping`), porta TCP (`nc`) e só então a resposta HTTP (`curl`).",
            ],
            explain:
              "Seguir essa escada elimina achismos: se `ping` funciona e `nc -zv` falha na porta 80, você já sabe que a camada 3 está inteira e o problema mora na porta ou no serviço.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-comandos-de-leitura",
            kind: "lacunas",
            level: "pratica",
            title: "Escolha o comando certo para cada pergunta de plantão",
            prompt: "Preencha as quatro lacunas com o nome do comando Linux estudado neste tópico.",
            lang: "texto",
            template:
              "1. Para ver quais processos estao escutando em portas TCP e UDP locais, rodamos sudo {{1}} -tulnp.\n2. Para testar rapidamente se a porta TCP 443 de um servidor aceita conexao, usamos {{2}} -zv host 443.\n3. Para pedir apenas os cabecalhos HTTP de uma pagina no terminal, usamos {{3}} -I url.\n4. Para consultar o IP de um dominio e obter somente o resultado enxuto, usamos {{4}} +short dominio.",
            blanks: [
              { accept: ["ss"], ignoreCase: true },
              { accept: ["nc", "netcat"], ignoreCase: true },
              { accept: ["curl"], ignoreCase: true },
              { accept: ["dig"], ignoreCase: true },
            ],
            hints: [
              "São quatro comandos curtos de duas a quatro letras: `ss`, `nc`, `curl` e `dig`.",
            ],
            explain:
              "Cada utilitário responde a uma pergunta específica. Juntos, eles cobrem quase todo o diagnóstico inicial de um incidente de rede.",
          },
        },
      ],
    },
    {
      id: "temporario-versus-persistente",
      title: "Mudança temporária no kernel versus configuração persistente",
      covers: ["rd-terminal-de-rede--mudanca-temporaria-versus-persistente"],
      blocks: [
        {
          k: "texto",
          text: "Comandos do `iproute2` como `sudo ip addr add`, `sudo ip link set` e `sudo ip route add` aplicam mudanças imediatas na memória ativa do kernel Linux. A grande vantagem disso durante testes é a segurança: se uma rota experimental der errado em um servidor distante, reiniciar a máquina limpa tudo e devolve a configuração anterior.",
        },
        {
          k: "texto",
          text: "O outro lado da moeda é que essas alterações nunca sobrevivem a um reinício. Para tornar um IP ou uma rota permanentes no Ubuntu e em distribuições Linux modernas, a configuração precisa ser gravada nos arquivos do gerenciador de rede do sistema, como Netplan (`/etc/netplan/*.yaml`), NetworkManager ou `systemd-networkd`. No Ubuntu Server com Netplan, o comando `sudo netplan try` aplica a mudança com contagem regressiva e desfaz automaticamente se você perder o acesso remoto, enquanto `sudo netplan apply` confirma a configuração permanente no disco.",
        },
        {
          k: "tabela",
          caption: "Comparação entre mudança temporária na memória e configuração persistente",
          head: [
            "Abordagem",
            "Onde fica gravada",
            "Sobrevive ao reinício?",
            "Melhor momento para usar",
          ],
          rows: [
            [
              "`ip addr add` / `ip route add`",
              "Memória ativa do kernel",
              "Não",
              "Testes rápidos, interfaces `dummy` e diagnóstico seguro",
            ],
            [
              "Netplan / NetworkManager / `systemd-networkd`",
              "Arquivos em `/etc`",
              "Sim",
              "Endereços, rotas e DNS definitivos após validação em laboratório",
            ],
          ],
        },
        {
          k: "terminal",
          title: "Criando interface e rota temporárias para teste seguro",
          lines: [
            { cmd: "sudo ip link add lab0 type dummy" },
            { cmd: "sudo ip addr add 10.40.99.10/24 dev lab0" },
            { cmd: "sudo ip link set lab0 up" },
            { cmd: "ip -br addr show lab0" },
            { out: "lab0             UP             10.40.99.10/24 " },
            { cmd: "sudo ip route add 10.42.10.0/24 via 192.168.56.1 dev eth0" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-tr-mudanca-temporaria-ip",
            kind: "quiz",
            level: "pratica",
            title: "Por que a rota adicionada ontem sumiu hoje de manhã?",
            prompt:
              "Um técnico adicionou uma rota para a sub-rede `10.42.10.0/24` usando `sudo ip route add` e confirmou que o acesso ao `farol` voltou. Na manhã seguinte, depois de uma queda de energia, a rota desapareceu. O que causou o sumiço?",
            options: [
              {
                text: "`ip route add` muda só a memória do kernel e some no reinício.",
                correct: true,
                feedback:
                  "Correto: `iproute2` aplica mudanças em tempo de execução; persistência exige registrar a rota nos arquivos de configuração do sistema.",
              },
              {
                text: "O comando `ip route add` tem prazo fixo de expiração de 12 horas.",
                correct: false,
                feedback:
                  "A rota fica ativa indefinidamente enquanto o sistema estiver ligado; o que a apagou foi o reinício após a queda de energia.",
              },
              {
                text: "O servidor DNS removeu a rota da máquina durante a madrugada.",
                correct: false,
                feedback:
                  "DNS resolve nomes em endereços IP e não altera a tabela de roteamento do kernel.",
              },
              {
                text: "Faltou rodar `sudo ss -tulnp` logo depois de adicionar a rota.",
                correct: false,
                feedback:
                  "`ss` apenas lista soquetes abertos e não grava configurações de roteamento no disco.",
              },
            ],
            hints: [
              "Lembre onde o comando `ip` grava suas alterações: na memória do kernel ou em arquivos no `/etc`?",
            ],
            explain:
              "Testar primeiro com `ip` (temporário) e só gravar no Netplan ou gerenciador persistente depois de validar combina segurança na janela de mudança com previsibilidade após reinícios.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-tr-laboratorio-interface-e-rota",
    kind: "terminal",
    level: "desafio",
    title: "Crie uma interface de teste, adicione uma rota e valide a porta",
    prompt:
      "Prepare um teste temporário de laboratório nesta máquina sem derrubar a conectividade principal (`eth0`):\n1. Crie uma interface virtual chamada `lab0` do tipo `dummy`, adicione o endereço `10.40.99.10/24` em `lab0` e coloque `lab0` em estado `UP`.\n2. Adicione uma rota temporária para `10.42.10.0/24` via `192.168.56.1` pela interface `eth0`, preservando a rota `default`.\n3. Confira a porta TCP `8080` local (serviço `partituras`) com `nc -zv 127.0.0.1 8080` e `curl -I http://127.0.0.1:8080`.\n4. Grave em `~/check-rede.txt` exatamente três linhas:\n- `LAB0_IP=10.40.99.10/24`\n- `ROTA_FAROL=192.168.56.1`\n- `PORTA_8080=<codigo HTTP da resposta>`",
    setup: DESAFIO_SETUP,
    goals: [
      {
        name: "Interface `lab0` existe, está `UP` e possui o endereço `10.40.99.10/24`",
        hint: "Use `sudo ip link add lab0 type dummy`, `sudo ip addr add 10.40.99.10/24 dev lab0` e `sudo ip link set lab0 up`.",
        check:
          "ip -br addr show lab0 2>/dev/null | grep -qE '^lab0[[:space:]]+UP[[:space:]]+.*10\\.40\\.99\\.10/24'",
      },
      {
        name: "Rota para `10.42.10.0/24` via `192.168.56.1` na `eth0` existe e a rota `default` continua ativa",
        hint: "Use `sudo ip route add 10.42.10.0/24 via 192.168.56.1 dev eth0` sem remover a rota `default`.",
        check:
          "ip route | grep -qE '^10\\.42\\.10\\.0/24 via 192\\.168\\.56\\.1 dev eth0' && ip route | grep -qE '^default via 192\\.168\\.56\\.1 dev eth0'",
      },
      {
        name: "`~/check-rede.txt` traz as três linhas conferidas e sem extras",
        hint: "Verifique o código HTTP com `curl -I http://127.0.0.1:8080` (`200`) e grave apenas `LAB0_IP=`, `ROTA_FAROL=` e `PORTA_8080=`.",
        check:
          "f=/home/ana/check-rede.txt; grep -qxE 'LAB0_IP=10\\.40\\.99\\.10/24[[:space:]]*' $f && grep -qxE 'ROTA_FAROL=192\\.168\\.56\\.1[[:space:]]*' $f && grep -qxE 'PORTA_8080=200[[:space:]]*' $f && [ \"$(grep -cv '^[[:space:]]*$' $f)\" -eq 3 ]",
      },
    ],
    solution: [
      "sudo ip link add lab0 type dummy",
      "sudo ip addr add 10.40.99.10/24 dev lab0",
      "sudo ip link set lab0 up",
      "sudo ip route add 10.42.10.0/24 via 192.168.56.1 dev eth0",
      "nc -zv 127.0.0.1 8080",
      "curl -sI http://127.0.0.1:8080",
      "printf 'LAB0_IP=10.40.99.10/24\\nROTA_FAROL=192.168.56.1\\nPORTA_8080=200\\n' > ~/check-rede.txt",
    ],
    hints: [
      "Lembre de subir a interface criada com `sudo ip link set lab0 up`, senão ela nasce em estado `DOWN`.",
      "Confira seu trabalho antes de gravar o arquivo usando `ip -br addr show lab0` e `ip route`.",
    ],
    explain:
      "Você criou uma interface virtual, configurou IP e rota diretamente na tabela do kernel Linux e validou uma porta de serviço local, exatamente o conjunto de comandos que abre as próximas fases de sub-redes e roteamento.",
  },
  recap: [
    "`ip -br link` e `ip -s link` mostram estado administrativo (`UP`), sinal físico (`LOWER_UP`) e contadores de erro.",
    "`ip -br addr`, `ip route`, `ip neigh` e `resolvectl status` dão o retrato completo de IP, gateway, vizinhos e DNS.",
    "`sudo ss -tulnp` revela imediatamente se um serviço escuta apenas em `127.0.0.1` ou em todas as interfaces (`0.0.0.0`).",
    "`ping` testa alcance IP (L3), `nc -zv` testa porta TCP (L4), `curl -I` testa HTTP (L7) e `dig` consulta o DNS.",
    "Mudanças feitas com `ip` valem na hora na memória do kernel e somem no reinício; para persistir, usa-se o gerenciador de rede do sistema.",
  ],
};
