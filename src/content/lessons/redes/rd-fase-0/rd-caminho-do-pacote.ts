import type { Lesson, ShellSetup } from "@/domain/lesson";

const SALTO_SETUP: ShellSetup = {
  files: {
    "/etc/hosts": `127.0.0.1 localhost
127.0.1.1 lab
192.0.2.80 partituras.contratempo.example

::1 ip6-localhost ip6-loopback
`,
  },
};

const LAUDO_SETUP: ShellSetup = {
  files: {
    "/etc/hosts": `127.0.0.1 localhost
127.0.1.1 lab
198.51.100.99 partituras.contratempo.example

::1 ip6-localhost ip6-loopback
`,
    "/home/ana/chamado.txt": `Chamado interno Contratempo (dados inventados de laboratorio)
Sintoma: a estacao nao abre http://partituras.contratempo.example
Endereco correto do servidor de partituras neste laboratorio: 192.0.2.80
Aviso: nao apague a entrada de localhost no /etc/hosts.
`,
  },
};

export const lesson: Lesson = {
  topicId: "rd-caminho-do-pacote",
  opening:
    "No estúdio `piano` da unidade `farol`, dez minutos antes do ensaio, a professora digita `partituras.contratempo.example` no navegador e fica olhando a barra de carregamento travar até aparecer um erro. Alguém corre para tirar o roteador da tomada sem saber se o problema está no nome digitado, no cabo da sala, no comutador ou no servidor lá na `matriz`. Em que parte do trajeto esse pedido realmente parou?",
  goal: "No fim você rastreia um pedido do nome até a resposta no terminal, separa o papel do comutador e do roteador em cada salto, prevê o que muda no envelope ao atravessar roteadores e usa latência, banda, vazão e perda para explicar um sintoma.",
  chapters: [
    {
      id: "o-caso-contratempo-e-o-nome",
      title: "O mapa do Contratempo e como um nome vira número",
      covers: ["rd-caminho-do-pacote--caso-contratempo", "rd-caminho-do-pacote--nome-vira-numero"],
      blocks: [
        {
          k: "texto",
          text: "Antes de falar de cabos ou comandos, vale combinar o cenário que vai acompanhar toda esta área de estudos. O Contratempo é uma rede fictícia de conservatório e escolas de música, com endereços, distâncias e medidas inventadas para estudo. Ele tem três unidades físicas ligadas em anel: a sede `matriz` (salas de aula, administração, estúdio e sala técnica), a unidade intermediária `olaria` e o auditório litorâneo `farol`, onde fica o estúdio `piano` e a plateia dos recitais transmitidos ao vivo.",
        },
        {
          k: "diagrama",
          caption:
            "O pedido sai do estúdio `piano` no `farol` até o servidor `partituras` na `matriz` passando pelo anel",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "piano", label: "piano", hint: "10.42.10.11", accent: true },
              { id: "sw1", label: "Switch farol", hint: "rede local" },
              { id: "r1", label: "Roteador farol", hint: "gateway" },
              { id: "r2", label: "Roteador olaria", hint: "salto do anel" },
              { id: "r3", label: "Roteador matriz", hint: "chegada" },
              { id: "srv", label: "partituras", hint: "10.40.40.20", accent: true },
            ],
            edges: [
              { from: "piano", to: "sw1" },
              { from: "sw1", to: "r1" },
              { from: "r1", to: "r2" },
              { from: "r2", to: "r3" },
              { from: "r3", to: "srv" },
            ],
          },
        },
        {
          k: "texto",
          text: "Na tela, você digita um nome legível como `partituras.contratempo.example`. Os roteadores no meio do caminho, porém, não sabem entregar pacotes por palavras: eles leem endereços numéricos do IP (Internet Protocol, protocolo de internet), como `10.40.40.20` na rede interna ou `192.0.2.80` nos exemplos de documentação pública da RFC 5737.",
        },
        {
          k: "texto",
          text: "O primeiro passo antes de mandar o pedido ao servidor é traduzir o nome para número. O sistema consulta primeiro o arquivo local `/etc/hosts` e, se o nome não estiver ali, pergunta ao DNS (Domain Name System, sistema de nomes de domínio), que funciona como o catálogo telefônico da rede. Se essa consulta falha, o navegador nem chega a enviar o primeiro pacote ao servidor de partituras.",
        },
        {
          k: "terminal",
          title: "Traduzindo um nome para IP no terminal Linux",
          lines: [{ cmd: "dig +short example.com" }, { out: "192.0.2.80" }],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Comando Linux no seu computador",
          text: "Nos exercícios de terminal desta página você usa um Linux simulado pronto para digitar. Se quiser repetir no seu computador Windows mais tarde, `dig` e `ip` rodam no Ubuntu dentro do WSL; no PowerShell puro, os equivalentes de consulta de nome são `Resolve-DnsName` ou `nslookup`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cp-ordem-do-pedido",
            kind: "ordenar",
            level: "aquecimento",
            title: "A ordem da viagem de um pedido",
            prompt:
              "A professora aperta Enter em `partituras.contratempo.example` no estúdio `piano`. Ordene as cinco etapas do momento do clique até a resposta começar a voltar.",
            items: [
              "O computador traduz o nome `partituras.contratempo.example` para um endereço IP",
              "A placa de rede vê que o destino está em outra rede e endereça o quadro ao gateway padrão",
              "O comutador local do `farol` entrega o quadro na porta do roteador `farol`",
              "Os roteadores `farol`, `olaria` e `matriz` encaminham o pacote salto a salto pelo IP",
              "O servidor na `matriz` recebe o pedido e prepara o pacote de resposta para `piano`",
            ],
            hints: [
              "Sem descobrir o número IP primeiro, a máquina nem sabe se o destino é local ou remoto.",
              "O comutador atua antes do primeiro roteador porque liga o computador à porta da sala técnica.",
            ],
            explain:
              "A ordem importa na hora de diagnosticar: se a tradução do nome falhou no passo 1, reiniciar o servidor no passo 5 não resolve nada. Cada etapa depende do resultado da anterior.",
          },
        },
      ],
    },
    {
      id: "saida-local-comutador-e-roteador",
      title: "Saída pelo enlace local: comutador versus roteador",
      covers: [
        "rd-caminho-do-pacote--saida-pelo-enlace-local",
        "rd-caminho-do-pacote--comutador-versus-roteador",
      ],
      blocks: [
        {
          k: "texto",
          text: "Com o endereço IP de destino em mãos, o sistema operacional faz uma pergunta direta: esse IP mora na mesma rede local que eu ou em outra rede? Se estiver na mesma rede local, o pacote vai direto ao destino pelo cabo ou Wi-Fi. Se estiver fora, o computador entrega o pacote a um roteador da própria rede local chamado gateway padrão (a porta de saída para o resto do mundo).",
        },
        {
          k: "texto",
          text: "No fio da rede local, porém, a entrega entre vizinhos imediatos usa outro identificador: o endereço físico MAC (Media Access Control, controle de acesso ao meio), gravado na placa de rede no formato de seis pares hexadecimais como `0a:00:27:00:00:00`. O computador embrulha o pacote IP dentro de um quadro de enlace levando o MAC de destino do vizinho imediato, que é o gateway padrão quando o servidor fica em outra unidade.",
        },
        {
          k: "comparacao",
          left: {
            title: "Comutador (switch)",
            verdict: "neutro",
            text: "Liga máquinas e portas dentro da mesma rede local. Olha apenas o endereço físico MAC do quadro para decidir por qual porta física enviar, sem abrir o endereço IP nem alterar o conteúdo.",
          },
          right: {
            title: "Roteador (router)",
            verdict: "neutro",
            text: "Interliga redes diferentes, como `farol`, `olaria` e `matriz`. Abre o pacote, lê o endereço IP de destino, consulta a tabela de rotas e escolhe qual interface leva ao próximo salto.",
          },
        },
        {
          k: "texto",
          text: "Você consegue enxergar essa decisão acontecendo no terminal Linux com dois comandos do pacote `iproute2`: `ip route get <ip>` mostra se o destino sai direto pela interface local ou via gateway, e `ip neigh` lista os vizinhos locais conhecidos com seus respectivos endereços MAC.",
        },
        {
          k: "terminal",
          title: "Destino local versus destino fora da rede",
          lines: [
            { cmd: "ip route get 192.168.56.1" },
            { out: "192.168.56.1 dev eth0 src 192.168.56.10 uid 1000 \n    cache " },
            { cmd: "ip route get 192.0.2.80" },
            {
              out: "192.0.2.80 via 192.168.56.1 dev eth0 src 192.168.56.10 uid 1000 \n    cache ",
            },
            { cmd: "ip neigh" },
            { out: "192.168.56.1 dev eth0 lladdr 0a:00:27:00:00:00 REACHABLE" },
          ],
        },
        {
          k: "texto",
          text: "Repare na diferença das duas saídas: para `192.168.56.1`, que está na mesma rede da interface `eth0`, não aparece a palavra `via`. Para `192.0.2.80`, aparece `via 192.168.56.1 dev eth0`, provando que o pacote precisa passar pelo gateway cujo MAC está listado em `ip neigh` logo depois de `lladdr`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cp-inspecao-do-salto",
            kind: "terminal",
            level: "pratica",
            title: "Descubra o primeiro salto até o servidor de partituras",
            prompt:
              "Nesta máquina de laboratório, o nome `partituras.contratempo.example` já está configurado para teste. Use os comandos de leitura (`dig`, `ip route get` e `ip neigh`) para descobrir o primeiro salto e grave em `~/salto.txt` exatamente quatro linhas neste formato:\n- `IP_DESTINO=<ip do servidor>`\n- `GATEWAY=<ip do roteador de saida>`\n- `MAC_GATEWAY=<mac do gateway>`\n- `INTERFACE=<nome da interface de saida>`\nNão despeje a saída inteira dos comandos no arquivo: escreva apenas essas quatro linhas.",
            setup: SALTO_SETUP,
            goals: [
              {
                name: "`IP_DESTINO` traz o IP de `partituras.contratempo.example`",
                hint: "Rode `dig +short partituras.contratempo.example` e coloque o número depois de `IP_DESTINO=`.",
                check: "grep -qxE 'IP_DESTINO=192\\.0\\.2\\.80[[:space:]]*' /home/ana/salto.txt",
              },
              {
                name: "`GATEWAY` traz o roteador escolhido para sair da rede local",
                hint: "Rode `ip route get 192.0.2.80` e procure o endereço logo depois de `via`.",
                check: "grep -qxE 'GATEWAY=192\\.168\\.56\\.1[[:space:]]*' /home/ana/salto.txt",
              },
              {
                name: "`MAC_GATEWAY` traz o endereço físico do gateway",
                hint: "Rode `ip neigh` e leia o valor depois de `lladdr` na linha do gateway.",
                check: "grep -qixE 'MAC_GATEWAY=0a:00:27:00:00:00[[:space:]]*' /home/ana/salto.txt",
              },
              {
                name: "`INTERFACE` traz o nome da interface e o arquivo tem exatamente quatro linhas",
                hint: "A interface aparece depois de `dev` em `ip route get`, e `~/salto.txt` só deve ter as quatro linhas pedidas.",
                check:
                  "grep -qxE 'INTERFACE=eth0[[:space:]]*' /home/ana/salto.txt && [ \"$(grep -cv '^[[:space:]]*$' /home/ana/salto.txt)\" -eq 4 ]",
              },
            ],
            solution: [
              "dig +short partituras.contratempo.example",
              "ip route get 192.0.2.80",
              "ip neigh",
              "printf 'IP_DESTINO=192.0.2.80\\nGATEWAY=192.168.56.1\\nMAC_GATEWAY=0a:00:27:00:00:00\\nINTERFACE=eth0\\n' > ~/salto.txt",
            ],
            hints: [
              "Comece por `dig +short partituras.contratempo.example` para descobrir o IP de destino.",
              "Passe esse IP para `ip route get <ip>` e depois confira o MAC do gateway em `ip neigh`.",
              "Grave as quatro linhas com `printf 'IP_DESTINO=...\\nGATEWAY=...\\nMAC_GATEWAY=...\\nINTERFACE=...\\n' > ~/salto.txt` ou com `nano ~/salto.txt`.",
            ],
            explain:
              "Em quatro leituras curtas você viu a cadeia inteira da saída local: o nome virou IP, a tabela de rotas decidiu que o destino está fora da sub-rede local e apontou o gateway `192.168.56.1` na `eth0`, e a tabela de vizinhos entregou o MAC necessário para montar o quadro no fio.",
          },
        },
      ],
    },
    {
      id: "o-que-muda-em-cada-salto",
      title: "O que muda em cada salto e o que segue intacto",
      covers: ["rd-caminho-do-pacote--o-que-muda-em-cada-salto"],
      blocks: [
        {
          k: "texto",
          text: "Quando o quadro chega ao roteador `farol`, acontece uma troca fundamental. O endereço físico MAC só faz sentido dentro de um único enlace local: o roteador `olaria` nunca viu o cabo do estúdio `piano`. Por isso, a cada roteador atravessado, o envelope externo de enlace (MAC de origem e MAC de destino) é descartado e recriado com os endereços físicos do novo trecho.",
        },
        {
          k: "texto",
          text: "Dentro desse envelope vai o pacote IP. Em uma rede interna sem tradução de endereços (o mecanismo NAT fica para a fase de serviços), o IP de origem (`10.42.10.11`) e o IP de destino (`10.40.40.20`) atravessam todos os roteadores sem mudar uma vírgula. O que muda dentro do cabeçalho IP a cada roteador é o TTL (Time to Live, tempo de vida): um contador numérico que perde 1 unidade em cada roteador. Se uma rota quebrada fizer o pacote ficar andando em círculo, o TTL chega a zero e o roteador descarta o pacote em vez de entupir a rede para sempre.",
        },
        {
          k: "tabela",
          caption: "Viagem do pacote do `piano` até `partituras` passando por três roteadores",
          head: ["Trecho", "MAC origem -> destino", "IP origem -> destino", "TTL"],
          rows: [
            [
              "piano -> roteador farol",
              "MAC piano -> MAC farol",
              "10.42.10.11 -> 10.40.40.20",
              "64",
            ],
            [
              "roteador farol -> roteador olaria",
              "MAC farol -> MAC olaria",
              "10.42.10.11 -> 10.40.40.20",
              "63",
            ],
            [
              "roteador olaria -> roteador matriz",
              "MAC olaria -> MAC matriz",
              "10.42.10.11 -> 10.40.40.20",
              "62",
            ],
            [
              "roteador matriz -> partituras",
              "MAC matriz -> MAC partituras",
              "10.42.10.11 -> 10.40.40.20",
              "61",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "Na tabela acima, existem dois comutadores (switches) no caminho, um no `farol` e outro na `matriz`. Por que eles não reduziram o TTL?",
          answer:
            "Porque o comutador trabalha apenas com o envelope de enlace (endereços MAC) e nem abre o cabeçalho IP onde mora o TTL. Somente roteadores abrem o pacote IP, descontam 1 do TTL e reescrevem o envelope MAC para o próximo trecho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cp-ttl-apos-saltos",
            kind: "numero",
            level: "aquecimento",
            title: "Com qual TTL o pacote chega ao servidor?",
            prompt:
              "Um pacote sai do estúdio `piano` com TTL inicial igual a 64. No caminho até `partituras`, ele atravessa o switch do `farol`, o roteador `farol`, o roteador `olaria`, o roteador `matriz` e o switch da `matriz`. Com qual valor de TTL o pacote chega ao servidor `partituras`?",
            answer: 61,
            tolerance: 0,
            unit: "saltos",
            hints: [
              "Conte quantos roteadores existem no trajeto, separando-os dos comutadores (switches).",
              "Cada roteador diminui o TTL em 1; comutadores não mexem nesse campo.",
            ],
            explain:
              "Dos cinco equipamentos listados, três são roteadores (`farol`, `olaria` e `matriz`) e dois são comutadores. Partindo de 64 e descontando 3 saltos de roteamento, o servidor recebe TTL 61.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cp-o-que-o-roteador-troca",
            kind: "quiz",
            level: "pratica",
            title: "O que muda ao atravessar o roteador `olaria`?",
            prompt:
              "Na rede interna do Contratempo (sem tradução de endereços), o pacote do `piano` (`10.42.10.11`) para `partituras` (`10.40.40.20`) chega ao roteador `olaria` e segue para `matriz`. O que o roteador `olaria` modifica nesse pacote antes de reenviá-lo?",
            options: [
              {
                text: "Troca os endereços MAC do quadro para o novo trecho e diminui o TTL em 1.",
                correct: true,
                feedback:
                  "Exato: o roteador recria o envelope físico para o próximo enlace e desconta 1 do TTL, preservando os IPs de origem e destino.",
              },
              {
                text: "Substitui o IP de origem pelo seu próprio IP e mantém o MAC original intacto.",
                correct: false,
                feedback:
                  "É o inverso: o IP de origem continua sendo o do `piano` na rede interna, enquanto o MAC muda porque o enlace local mudou.",
              },
              {
                text: "Mantém MAC, IP e TTL exatamente iguais porque está apenas repassando o sinal.",
                correct: false,
                feedback:
                  "Quem repassa sem tocar no TTL nem nos MACs de ponta a ponta é um comutador na mesma rede local, não um roteador entre enlaces.",
              },
              {
                text: "Atualiza o IP de destino para o endereço do roteador `matriz` até o salto seguinte.",
                correct: false,
                feedback:
                  "Se o IP de destino fosse trocado para o do roteador `matriz`, o destino final `10.40.40.20` se perderia no meio do caminho.",
              },
            ],
            hints: [
              "Lembre da diferença entre o endereço de ponta a ponta (IP) e o endereço de vizinho imediato (MAC).",
            ],
            explain:
              "Essa separação permite que redes de tecnologias diferentes se conectem: o cabeçalho IP identifica quem começou e quem deve receber no fim, enquanto o quadro de enlace se adapta a cada trecho físico.",
          },
        },
      ],
    },
    {
      id: "ida-e-volta-podem-divergir",
      title: "A volta não precisa repetir a ida",
      covers: ["rd-caminho-do-pacote--ida-e-volta-podem-divergir"],
      blocks: [
        {
          k: "texto",
          text: "Quando o servidor `partituras` termina de montar a resposta, ele cria um novo pacote invertendo os endereços: origem `10.40.40.20` e destino `10.42.10.11`. A viagem de volta não guarda memória do caminho da ida. Cada roteador encontrado na volta olha apenas a própria tabela de rotas para o destino `10.42.10.11` e escolhe a melhor saída disponível naquele instante.",
        },
        {
          k: "diagrama",
          caption:
            "Roteamento assimétrico no anel do Contratempo: a ida passa por `olaria`, mas a volta desce pelo enlace direto",
          diagram: {
            type: "sequencia",
            actors: ["piano", "farol", "olaria", "matriz"],
            messages: [
              { from: 0, to: 1, label: "pedido para 10.40.40.20" },
              { from: 1, to: 2, label: "ida pelo enlace de olaria" },
              { from: 2, to: 3, label: "chegada na matriz" },
              { from: 3, to: 1, label: "volta direta matriz -> farol", dashed: true },
              { from: 1, to: 0, label: "resposta entregue ao piano", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "Esse comportamento tem nome: roteamento assimétrico. Ele é comum em anéis internos como o do Contratempo e quase regra na borda da internet quando uma empresa se liga a dois provedores de internet, chamados ISP (Internet Service Provider), como `provedora` e `provedorb`. Um pedido pode sair pelo `provedora` e a resposta entrar pelo `provedorb`, e isso continua funcionando perfeitamente em roteadores puros, embora exija cuidado quando existem firewalls controlando conexões no meio do caminho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cp-caminho-de-volta",
            kind: "quiz",
            level: "pratica",
            title: "Por que a resposta voltou por outro enlace?",
            prompt:
              "Durante um teste no anel do Contratempo, o pedido do `piano` saiu de `farol` passando por `olaria` até `matriz`, mas a resposta voltou direto do enlace `matriz` para `farol`. O que explica esse comportamento?",
            options: [
              {
                text: "Cada roteador decide o próximo salto pela própria tabela de rotas de forma independente.",
                correct: true,
                feedback:
                  "Correto: na volta, o roteador `matriz` consultou a tabela dele para `10.42.10.11` e escolheu o enlace direto até `farol`.",
              },
              {
                text: "O protocolo IP proíbe usar o mesmo cabo físico na ida e na volta de uma conversa.",
                correct: false,
                feedback:
                  "Cabos Ethernet e fibras em full-duplex transportam ida e volta ao mesmo tempo; o caminho divergente vem das tabelas de rotas.",
              },
              {
                text: "O roteador `olaria` apagou o endereço IP de origem ao encaminhar o pedido inicial.",
                correct: false,
                feedback:
                  "Se o IP de origem tivesse sumido, a `matriz` nem saberia para quem devolver a resposta.",
              },
              {
                text: "O servidor DNS escolhe uma rota fixa para a ida e outra rota fixa para a volta.",
                correct: false,
                feedback:
                  "O DNS apenas traduz nomes em endereços IP antes da comunicação; ele não escolhe por quais roteadores o pacote trafega.",
              },
            ],
            hints: [
              "Pense no que o roteador `matriz` consulta no momento em que recebe o pacote de resposta do servidor.",
            ],
            explain:
              "Saber que ida e volta são independentes evita um erro frequente em diagnóstico: confirmar que o pedido chegou ao servidor não garante que a resposta tenha rota válida de volta até o cliente.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cp-resumo-do-salto",
            kind: "lacunas",
            level: "pratica",
            title: "Complete o resumo técnico do trajeto",
            prompt:
              "Preencha as cinco lacunas da anotação do plantão do Contratempo usando os termos técnicos exatos estudados até aqui.",
            lang: "texto",
            template:
              "1. Antes de enviar o primeiro pacote, a estacao consulta o {{1}} para descobrir o IP de partituras.contratempo.example.\n2. Como o destino esta em outra rede, o quadro sai enderecado ao {{2}} padrao usando o endereco fisico {{3}} desse vizinho.\n3. Ao atravessar cada roteador, o contador {{4}} cai em 1, enquanto os enderecos {{5}} de origem e destino continuam iguais ate o servidor.",
            blanks: [
              { accept: ["DNS"], ignoreCase: true },
              { accept: ["gateway", "roteador"], ignoreCase: true },
              { accept: ["MAC"], ignoreCase: true },
              { accept: ["TTL"], ignoreCase: true },
              { accept: ["IP", "IPv4"], ignoreCase: true },
            ],
            hints: [
              "As lacunas 1, 3, 4 e 5 pedem siglas de duas ou três letras explicadas nos capítulos anteriores.",
              "Na lacuna 2, o termo clássico antes de `padrao` é `gateway` (ou `roteador`).",
            ],
            explain:
              "Essas cinco peças formam o esqueleto mental de toda investigação de redes: nome (DNS), porta de saída (gateway), enlace local (MAC), proteção contra loop (TTL) e identificação ponta a ponta (IP).",
          },
        },
      ],
    },
    {
      id: "quatro-medidas-do-caminho",
      title: "Latência, largura de banda, vazão e perda",
      covers: [
        "rd-caminho-do-pacote--latencia-banda-vazao-perda",
        "rd-caminho-do-pacote--onde-o-atraso-nasce",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando alguém reclama que a rede está lenta, a palavra lenta mistura quatro medidas diferentes. Se você não separa as quatro, corre o risco de contratar um enlace mais largo para resolver um problema que é de atraso ou de descarte.",
        },
        {
          k: "tabela",
          caption: "As quatro métricas fundamentais de um caminho de rede",
          head: ["Métrica", "O que mede", "Exemplo no Contratempo"],
          rows: [
            [
              "Latência e RTT",
              "Tempo para um pacote ir, ou ir e voltar (RTT, Round-Trip Time), medido em milissegundos (ms)",
              "Um ensaio remoto entre `farol` e `matriz` sente atraso de 180 ms na hora",
            ],
            [
              "Largura de banda",
              "Capacidade máxima teórica do enlace, em bits por segundo (Mbps, Gbps)",
              "Enlace óptico contratado de 1 Gbps entre unidades",
            ],
            [
              "Vazão (throughput)",
              "Volume de dados realmente entregue por segundo na prática",
              "Envio real de gravação marcando 420 Mbps num enlace de 1 Gbps",
            ],
            [
              "Perda de pacotes",
              "Fração de pacotes descartados por erro físico no cabo ou fila cheia num roteador",
              "Áudio picotando com 3 por cento de pacotes perdidos durante o recital",
            ],
          ],
        },
        {
          k: "texto",
          text: "O comando `ping` envia pequenas sondas e mede duas dessas grandezas direto no terminal: o RTT em milissegundos e o percentual de perda de pacotes. Veja uma leitura real executada nesta máquina simulada:",
        },
        {
          k: "terminal",
          title: "Medindo RTT, TTL e perda com `ping`",
          lines: [
            { cmd: "ping -c 2 example.com" },
            {
              out: "PING example.com (192.0.2.80) 56(84) bytes of data.\n64 bytes from example.com (192.0.2.80): icmp_seq=1 ttl=56 time=13.5 ms\n64 bytes from example.com (192.0.2.80): icmp_seq=2 ttl=56 time=12.3 ms\n\n--- example.com ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1000ms\nrtt min/avg/max/mdev = 12.327/12.922/13.518/0.595 ms",
            },
          ],
        },
        {
          k: "texto",
          text: "Uma armadilha frequente é achar que dobrar a largura de banda sempre deixa tudo mais rápido. Pense numa estrada: abrir oito faixas aumenta quantos carros passam por minuto (largura de banda), mas não faz um único carro vencer 40 quilômetros mais depressa (latência de propagação). Se o atraso nasce da distância física, de uma volta longa no roteamento ou de filas cheias num roteador intermediário, aumentar a banda do seu cabo local não baixa a latência. Para uma aula de música remota no Contratempo, latência baixa, variação pequena e perda perto de zero pesam muito mais do que banda sobrando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cp-ligar-metricas",
            kind: "associar",
            level: "pratica",
            title: "Qual métrica explica cada cena no Contratempo?",
            prompt:
              "Relacione cada ocorrência observada no conservatório com a métrica que melhor a descreve.",
            pairs: [
              {
                left: "O contrato da fibra promete 1 Gbps de capacidade nominal",
                right: "Largura de banda",
              },
              {
                left: "A voz da professora chega 220 ms depois da nota tocada no piano",
                right: "Latência",
              },
              {
                left: "O envio do vídeo gravado entrega na prática 340 Mbps constantes",
                right: "Vazão",
              },
              {
                left: "Trechos curtos do áudio somem porque filas cheias descartam quadros",
                right: "Perda de pacotes",
              },
            ],
            hints: [
              "Compare o teto teórico do contrato com o volume que realmente passa na prática.",
              "Milissegundos medem tempo de viagem; descarte em fila gera falhas e retransmissões.",
            ],
            explain:
              "Dar o nome exato à métrica muda o conserto: latência alta pede olhar rota e filas, perda pede conferir cabos e congestionamento, e vazão baixa abaixo da banda pede investigar o gargalo no caminho.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-cp-caminho-quebrado-contratempo",
    kind: "terminal",
    level: "desafio",
    title: "Conserte o nome e entregue o laudo do caminho",
    prompt:
      "A estação do estúdio não abre `http://partituras.contratempo.example`. Leia `/home/ana/chamado.txt` e investigue o que está errado no arquivo `/etc/hosts`:\n1. Corrija `/etc/hosts` para que `partituras.contratempo.example` aponte para o IP informado no chamado, sem remover `localhost` nem deixar o IP antigo na frente.\n2. Confira no terminal com `dig +short`, `ip route get`, `ping -c 2` e `curl -I` que o nome resolve, responde ao ping e devolve HTTP 200.\n3. Grave o laudo verificado em `~/laudo.txt` com exatamente quatro linhas:\n- `IP=<ip encontrado>`\n- `GATEWAY=<gateway de saida>`\n- `TTL=<ttl visto na resposta do ping>`\n- `HTTP=<codigo numerico da resposta HTTP>`",
    setup: LAUDO_SETUP,
    goals: [
      {
        name: "`partituras.contratempo.example` resolve para `192.0.2.80` e `localhost` continua inteiro",
        hint: "Edite `/etc/hosts` com `sudo` (por exemplo `sudo sed -i` ou `sudo tee`) trocando `198.51.100.99` por `192.0.2.80`, mantendo `127.0.0.1 localhost`.",
        check:
          "[ \"$(dig +short partituras.contratempo.example)\" = 192.0.2.80 ] && grep -qE '^127\\.0\\.0\\.1[[:space:]]+localhost' /etc/hosts && ! grep -q '198\\.51\\.100\\.99' /etc/hosts",
      },
      {
        name: "O servidor responde ao `ping` e entrega HTTP 200 pelo nome",
        hint: "Teste `ping -c 1 partituras.contratempo.example` e `curl -I http://partituras.contratempo.example`.",
        check:
          "ping -c 1 partituras.contratempo.example >/dev/null 2>&1 && [ \"$(curl -so /dev/null -w '%{http_code}' http://partituras.contratempo.example)\" = 200 ]",
      },
      {
        name: "`~/laudo.txt` registra IP, gateway, TTL do ping e código HTTP corretos",
        hint: "Confira o TTL na linha de resposta do `ping -c 2 partituras.contratempo.example` (`ttl=56`), o gateway em `ip route get 192.0.2.80` e o código em `curl -I`.",
        check:
          "f=/home/ana/laudo.txt; grep -qxE 'IP=192\\.0\\.2\\.80[[:space:]]*' $f && grep -qxE 'GATEWAY=192\\.168\\.56\\.1[[:space:]]*' $f && grep -qxE 'TTL=56[[:space:]]*' $f && grep -qxE 'HTTP=200[[:space:]]*' $f",
      },
      {
        name: "`~/laudo.txt` contém apenas as quatro linhas pedidas",
        hint: "Deixe somente as quatro linhas `IP=`, `GATEWAY=`, `TTL=` e `HTTP=` no arquivo.",
        check: "[ \"$(grep -cv '^[[:space:]]*$' /home/ana/laudo.txt)\" -eq 4 ]",
      },
    ],
    solution: [
      "cat ~/chamado.txt",
      "cat /etc/hosts",
      "sudo sed -i 's/198.51.100.99/192.0.2.80/' /etc/hosts",
      "dig +short partituras.contratempo.example",
      "ip route get 192.0.2.80",
      "ping -c 2 partituras.contratempo.example",
      "curl -sI http://partituras.contratempo.example",
      "printf 'IP=192.0.2.80\\nGATEWAY=192.168.56.1\\nTTL=56\\nHTTP=200\\n' > ~/laudo.txt",
    ],
    hints: [
      "Comece lendo `cat ~/chamado.txt` e `cat /etc/hosts`. Qual IP está associado ao nome hoje?",
      "Se você só acrescentar uma linha nova no fim de `/etc/hosts` sem remover a errada, o sistema continua usando a primeira linha encontrada.",
      "Depois de corrigir `/etc/hosts`, rode `ping -c 2 partituras.contratempo.example`, `ip route get 192.0.2.80` e `curl -I http://partituras.contratempo.example` para preencher `~/laudo.txt`.",
    ],
    explain:
      "Um único registro errado no `/etc/hosts` desviava o pedido antes mesmo de o DNS ser consultado, fazendo o pacote sair para um IP que não respondia. Conferir a resolução, o gateway, o TTL e a resposta HTTP fecha o diagnóstico de ponta a ponta sem reiniciar nada no escuro.",
  },
  recap: [
    "Antes de falar com um servidor por nome, o computador consulta `/etc/hosts` e o DNS para descobrir o endereço IP numérico.",
    "Comutadores encaminham quadros na mesma rede local olhando o MAC; roteadores ligam redes diferentes olhando o IP de destino.",
    "A cada roteador, o envelope MAC é reescrito para o próximo trecho e o TTL cai em 1, enquanto os IPs de origem e destino seguem até o fim.",
    "A ida e a volta são roteadas de forma independente e podem percorrer enlaces diferentes em redes com múltiplos caminhos.",
    "Largura de banda é teto teórico, vazão é o que passa na prática, latência é o tempo de viagem e perda é a fração de pacotes descartados.",
  ],
};
