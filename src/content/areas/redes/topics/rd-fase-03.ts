import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_03: Topic[] = [
  defineTopic("rd-udp-e-portas", {
    summary:
      "O cabeçalho enxuto de 8 bytes do UDP, o sistema de portas de 16 bits e faixas da IANA, a 5-tupla que identifica fluxos e os cenários em que entregar sem conexão nem retransmissão é a melhor escolha.",
    why: "O endereço IP entrega o pacote até o computador certo, mas dentro dele dezenas de programas disputam a rede ao mesmo tempo: navegador, sincronismo de relógio, DNS e áudio ao vivo. Portas separam esses processos, e o UDP faz essa multiplexação com custo mínimo de cabeçalho e latência. Entender quando a ausência de retransmissão automática é vantagem — e não defeito — evita escolhas ruins de transporte e explica por que protocolos modernos como WireGuard e QUIC rodam sobre UDP.",
    subtopics: [
      {
        id: "rd-udp-e-portas--cabecalho-udp-8-bytes",
        text: "O cabeçalho UDP (User Datagram Protocol, RFC 768) tem apenas 8 bytes divididos em quatro campos de 16 bits: Porta de Origem, Porta de Destino, Comprimento (cabeçalho + dados) e Checksum (opcional em IPv4, obrigatório em IPv6). Não existem números de sequência, janelas nem flags de conexão",
      },
      {
        id: "rd-udp-e-portas--faixas-de-portas-iana",
        text: "As portas de 16 bits vão de `0` a `65535` e são divididas pela IANA em três faixas: Well-Known/Sistema (`0–1023`, como DNS `53`, DHCP `67/68`, HTTP `80`, NTP `123`, HTTPS `443`), Registradas (`1024–49151`, para aplicações específicas como OpenVPN `1194` ou WireGuard `51820`) e Dinâmicas/Efêmeras (`49152–65535`, sorteadas pelo sistema operacional como porta de origem do cliente; no Linux a faixa padrão costuma começar em `32768`)",
      },
      {
        id: "rd-udp-e-portas--multiplexacao-e-5-tupla",
        text: "O sistema operacional e os firewalls identificam cada conversa na rede pela 5-tupla: `(protocolo, IP origem, porta origem, IP destino, porta destino)`. Graças à porta efêmera diferente no cliente, o computador `sala` (`10.40.10.11`) pode disparar duas consultas DNS simultâneas ao mesmo servidor na porta `53` e receber cada resposta no processo certo",
      },
      {
        id: "rd-udp-e-portas--orientado-a-datagramas",
        text: "O UDP preserva fronteiras de mensagem: cada envio da aplicação vira exatamente um datagrama independente, que pode chegar fora de ordem, duplicado ou desaparecer no caminho sem aviso do protocolo. Se o destino não tem nenhum processo escutando na porta UDP, a pilha IP devolve ICMP Port Unreachable (quando não bloqueado por firewall)",
      },
      {
        id: "rd-udp-e-portas--quando-sem-retransmissao-e-vantagem",
        text: "Em uma transmissão de áudio ao vivo do recital no `farol` (VLAN `midia`), um pedaço de som de 20 milissegundos atrás não serve mais: parar tudo para retransmitir o pacote perdido só criaria gagueira e atraso acumulado. Usar UDP (com RTP por cima) permite descartar o pacote perdido e tocar o próximo quadro no tempo certo",
      },
      {
        id: "rd-udp-e-portas--usos-classicos-e-modernos-do-udp",
        text: "Além de voz e vídeo em tempo real, o UDP carrega serviços rápidos de pergunta-e-resposta (DNS, DHCP, NTP, SNMP) e serve de base para protocolos modernos que implementam sua própria confiabilidade, controle de congestionamento ou criptografia no espaço do usuário ou kernel, como WireGuard e QUIC/HTTP3",
      },
      {
        id: "rd-udp-e-portas--inspecionar-soquetes-udp-com-ss",
        text: "No Linux, `ss -unap` lista todos os soquetes UDP (abertos e conectados) mostrando estado (`UNCONN` ou `ESTAB` quando o processo fixou destino com `connect()`), endereço local, porta e processo dono. Como UDP não tem handshake, um firewall ou NAT precisa manter pseudoconexões por temporizador de inatividade na tabela de estados",
      },
    ],
    tools: [
      "`ss -unap` no Linux para inspecionar soquetes UDP e portas efêmeras",
      "`nc -u` (netcat em modo UDP) para enviar datagramas de teste entre duas máquinas no laboratório",
      "`sysctl net.ipv4.ip_local_port_range` no Linux para consultar a faixa de portas efêmeras do kernel",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 768 — User Datagram Protocol (UDP)",
        url: "https://www.rfc-editor.org/info/rfc768",
        free: true,
        lang: "en",
        note: "Uma das RFCs mais curtas da internet: define os 8 bytes do cabeçalho UDP em três páginas.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Demultiplexação Simples (UDP)",
        url: "https://book.systemsapproach.org/e2e/udp.html",
        free: true,
        lang: "en",
        note: "Explica formato do datagrama, pseudo-cabeçalho do checksum e demultiplexação por porta.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ss(8) — Filtros para soquetes UDP (`-u`, `-a`, `-n`, `-p`)",
        url: "https://man7.org/linux/man-pages/man8/ss.8.html",
        free: true,
        lang: "en",
        note: "Como listar portas UDP escutando e conferir filas de recepção/envio (`Recv-Q`/`Send-Q`).",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar requisitos de aplicações concretas (consulta DNS, streaming ao vivo, envio de partitura em PDF, VPN) e justificar por que cada uma escolhe UDP puro, UDP com controle na aplicação ou TCP — cobrando que ela nunca trate UDP simplesmente como 'protocolo pior'.",
      prompt:
        "Estou montando uma tabela de decisão entre UDP e TCP para 5 serviços internos da rede de um conservatório fictício.\n\nOs 5 serviços:\n1. Transmissão de áudio de ensaio ao vivo entre `farol` e `matriz`.\n2. Transferência do arquivo gravado final de 1 GiB.\n3. Consulta interna de nomes de servidores.\n4. Sincronismo de relógio dos roteadores.\n5. Túnel cifrado entre unidades (VPN moderna).\n\nAntes de dar a resposta pronta, pergunte qual protocolo eu escolheria para cada um e qual impacto ocorreria se eu invertesse a escolha (por exemplo, colocar áudio em tempo real sobre TCP). Só depois da minha resposta avalie cada item usando os conceitos de 5-tupla, cabeçalho de 8 bytes, latência de retransmissão e controle na aplicação.",
    },
    challenge:
      "Em dois terminais Linux (ou em dois nós do laboratório Contratempo, `sala` `10.40.10.11` e o estúdio `piano` no `farol` `10.42.10.11`), abra um receptor UDP na porta `5500` com `nc -u -l 5500` (no `netcat-openbsd`; use `nc -u -l -p 5500` no `netcat-traditional` ou BusyBox) e envie mensagens a partir do outro nó com `nc -u 10.42.10.11 5500`. Em paralelo, rode `ss -unap` nos dois nós e anote a 5-tupla completa (incluindo a porta efêmera escolhida pelo cliente). Depois feche o receptor `nc -u -l`, envie outra linha pelo cliente e observe o comportamento; explique por escrito por que o UDP não avisa imediatamente antes do envio que a porta fechou e como o ICMP Tipo 3 Código 3 entra em cena.",
    mastery: [
      "Descreve os quatro campos do cabeçalho UDP de 8 bytes e explica o papel da 5-tupla.",
      "Classifica portas nas faixas da IANA (sistema, registradas e efêmeras) e identifica portas efêmeras no `ss`.",
      "Justifica por que áudio ao vivo, DNS, DHCP, NTP, WireGuard e QUIC escolhem UDP como transporte.",
      "Explica o impacto da ausência de handshake UDP em firewalls stateful e traduções NAT.",
    ],
    selfCheck: [
      {
        question:
          "Por que o checksum do UDP inclui um 'pseudo-cabeçalho' com os IPs de origem e destino da camada 3?",
        answer:
          "Para detectar pacotes entregues ao computador errado ou corrompidos nos campos de endereçamento IP durante o trajeto. Embora o pseudo-cabeçalho não seja transmitido no fio junto ao UDP, incluí-lo no cálculo garante que o datagrama realmente pertence àquele IP de destino e protocolo `17`.",
      },
      {
        question:
          "Dois alunos na mesma máquina abrem o mesmo site ou consultam o mesmo servidor DNS (`10.40.30.53:53`) no mesmo milissegundo. Como o sistema operacional sabe para qual processo entregar cada resposta?",
        answer:
          "Cada consulta aberta recebe uma porta de origem efêmera diferente (por exemplo `51204` e `51205`), criando duas 5-tuplas distintas. Quando as respostas voltam da porta `53` do servidor, a porta de destino de cada pacote aponta exatamente para o soquete e o processo que fez aquele pedido.",
      },
      {
        question:
          "Se uma aplicação precisa de entrega confiável, por que projetos modernos como o QUIC preferiram construir confiabilidade sobre UDP em vez de usar TCP?",
        answer:
          "Porque alterar o TCP exige atualizar sistemas operacionais e atravessar caixas intermediárias (firewalls/NATs) que congelam evoluções do cabeçalho TCP. Rodando sobre UDP, o QUIC evolui em espaço de usuário, cifra quase todo o transporte e entrega múltiplos fluxos independentes sem que a perda de um pacote trave os outros.",
      },
    ],
  }),

  defineTopic("rd-tcp-conexao-e-entrega", {
    summary:
      "O cabeçalho TCP atualizado pela RFC 9293, flags e números SEQ/ACK, aperto de mão em 3 vias com negociação de opções (MSS, Window Scale, SACK, Timestamps), máquina de estados no `ss`, encerramento em 4 vias versus RST e retransmissões.",
    why: "Grande parte do tráfego corporativo — páginas web, bancos de dados, BGP, SSH e transferências de partituras — depende do TCP para entregar bytes em ordem e sem lacunas sobre uma rede IP que pode perder ou reordenar pacotes. Ler um aperto de mão, distinguir um encerramento limpo de um RST abrupto e interpretar estados como `SYN-RECV` ou `TIME-WAIT` no `ss` permite diagnosticar problemas de conexão em minutos.",
    subtopics: [
      {
        id: "rd-tcp-conexao-e-entrega--cabecalho-tcp-rfc9293",
        text: "O cabeçalho TCP (especificação consolidada na RFC 9293, que substituiu a clássica RFC 793) tem mínimo de 20 bytes (até 60 com opções): portas origem/destino, Sequence Number (SEQ, 32 bits), Acknowledgment Number (ACK, 32 bits), Data Offset, flags (`SYN`, `ACK`, `FIN`, `RST`, `PSH`, `URG`, `ECE`, `CWR`), Window Size, Checksum e opções negociadas no início da sessão",
      },
      {
        id: "rd-tcp-conexao-e-entrega--seq-ack-e-fluxo-de-bytes",
        text: "Diferente do UDP, o TCP trata a comunicação como um fluxo contínuo de bytes numerados. O campo `SEQ` indica o número do primeiro byte de dados naquele segmento, e o campo `ACK` informa o próximo byte que o receptor espera receber (confirmação cumulativa): se chegam 100 bytes a partir de `SEQ=1001`, o receptor responde `ACK=1101`",
      },
      {
        id: "rd-tcp-conexao-e-entrega--handshake-tres-vias",
        text: "Toda conexão TCP começa com o aperto de mão em três vias (3-way handshake): (1) o cliente envia `SYN` com seu número inicial aleatório (`ISN`) e vai para `SYN-SENT`; (2) o servidor responde `SYN+ACK` confirmando `ISN_cliente + 1` e envia seu próprio `ISN`, ficando em `SYN-RECV`; (3) o cliente devolve `ACK` com `ISN_servidor + 1` e ambos entram em `ESTABLISHED`. Isso consome 1 RTT antes do primeiro dado",
      },
      {
        id: "rd-tcp-conexao-e-entrega--opcoes-negociadas-no-syn",
        text: "Nos segmentos `SYN` e `SYN+ACK` (e somente ali) as pontas negociam extensões críticas: MSS (Maximum Segment Size, maior carga útil de um segmento), Window Scale (fator multiplicador da janela além de 64 KiB), SACK Permitted (confirmação seletiva de blocos fora de ordem) e Timestamps (medição precisa de RTT e proteção contra números de sequência reciclados)",
      },
      {
        id: "rd-tcp-conexao-e-entrega--estados-tcp-no-ss",
        text: "No Linux, `ss -tanp` mostra o estado real de cada conexão TCP: `LISTEN` (aguardando clientes), `SYN-SENT` (firewall ou destino não respondeu ao `SYN`), `SYN-RECV` (muitas entradas sugerem retorno bloqueado ou inundação SYN), `ESTABLISHED` (ativa), `CLOSE-WAIT` (aplicação local não fechou o soquete depois que o remoto encerrou) e `TIME-WAIT` (espera normal após fechamento ativo para absorver pacotes atrasados)",
      },
      {
        id: "rd-tcp-conexao-e-entrega--encerramento-quatro-vias-versus-rst",
        text: "Como o TCP é full-duplex, cada lado fecha seu sentido de envio separadamente em 4 passos (`FIN` -> `ACK`, depois `FIN` -> `ACK`), podendo combiná-los em 3 quando ambos encerram juntos. Já a flag `RST` (Reset) derruba a conexão imediatamente sem cerimônia — aparece ao conectar numa porta fechada, quando um firewall derruba sessão expirada ou quando um processo trava",
      },
      {
        id: "rd-tcp-conexao-e-entrega--time-wait-e-reuso-de-portas",
        text: "O lado que envia o último `ACK` do encerramento permanece em `TIME-WAIT` por `2 * MSL` (tipicamente 60 segundos no Linux) para garantir que pacotes atrasados da conexão antiga não sejam confundidos com uma nova conexão usando a mesma 5-tupla. Ver centenas de `TIME-WAIT` num servidor web movimentado é comportamento previsto, e não vazamento",
      },
      {
        id: "rd-tcp-conexao-e-entrega--retransmissao-timeout-e-fast-retransmit",
        text: "Se um segmento some na rede, há dois caminhos de recuperação: o timeout de retransmissão (RTO, calculado a partir do RTT medido), que faz o emissor esperar centenas de milissegundos e freia bastante a conexão, ou o Fast Retransmit, quando o receptor envia 3 `ACK` duplicados (DupACKs) indicando a mesma lacuna e o emissor reenvia o segmento faltante imediatamente sem esperar o RTO estourar",
      },
      {
        id: "rd-tcp-conexao-e-entrega--numeros-relativos-versus-absolutos",
        text: "Cada ponta gera um ISN (Initial Sequence Number) pseudoaleatório de 32 bits por segurança (para impedir injeção cega de pacotes). Ferramentas como Wireshark exibem números relativos começando em `0` e `1` para facilitar a leitura humana, mas no fio os valores reais chegam à casa dos bilhões",
      },
    ],
    tools: [
      "`ss -tanp` e `ss -ti` (informações internas do TCP como RTT, RTO, MSS e retransmissões) no Linux",
      "`nc` (netcat) em modo servidor/cliente para provocar `ESTABLISHED`, fechamento normal e `RST`",
      "`tcpdump -nn -S tcp` para inspecionar flags e números SEQ/ACK absolutos no laboratório",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 9293 — Transmission Control Protocol (TCP, STD 7)",
        url: "https://www.rfc-editor.org/info/rfc9293",
        free: true,
        lang: "en",
        note: "Especificação oficial vigente do TCP, consolidando cabeçalho, estados, opções e retransmissões.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Fluxo Confiável de Bytes (TCP)",
        url: "https://book.systemsapproach.org/e2e/tcp.html",
        free: true,
        lang: "en",
        note: "Explicação clara de SEQ/ACK, diagrama de estados, janela deslizante e timers RTO.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ss(8) — Estados TCP e opção `-i` (estatísticas internas)",
        url: "https://man7.org/linux/man-pages/man8/ss.8.html",
        free: true,
        lang: "en",
        note: "Documenta filtros por estado (`state syn-sent`, `state time-wait`) e leitura de métricas TCP.",
      },
    ],
    ai: {
      strategy:
        "Pratique calcular números `SEQ` e `ACK` numa sequência curta de pacotes incluindo um segmento perdido e 3 DupACKs, depois entregue sua tabela à IA para checar se o `SYN` e o `FIN` consumiram corretamente 1 número de sequência fantasma cada um.",
      prompt:
        "Quero verificar meu entendimento de SEQ, ACK e máquina de estados TCP com uma tabela de troca de segmentos que preenchi à mão.\n\nTroca entre cliente `sala` (`ISN = 1000`) e servidor `partituras` (`ISN = 5000`), enviando dois blocos de 500 bytes cada e encerrando pelo cliente:\n[cole aqui suas 8 a 10 linhas com: Direção | Flags | SEQ | Len | ACK | Estado no cliente]\n\nRevise a tabela verificando:\n1. Se o `SYN` e o `FIN` avançaram o número de confirmação em 1 mesmo tendo `Len = 0`.\n2. Se os `ACK` acumulados batem exatamente com `SEQ + Len` do último bloco contíguo recebido.\n3. O que mudaria na sequência se o primeiro bloco de 500 bytes se perdesse no caminho e o segundo chegasse antes dele.\n4. Qual estado o `ss -tan` mostraria no cliente nos 60 segundos seguintes ao último `ACK`.",
    },
    challenge:
      "No laboratório Contratempo, suba um servidor TCP simples no estúdio `piano` do `farol` (`nc -l 8080` no `netcat-openbsd`, ou `nc -l -p 8080` no `netcat-traditional` / BusyBox) e conecte-se a partir de `sala` (`nc 10.42.10.11 8080`). Em um terceiro terminal capture o fluxo com `tcpdump -nn -i any tcp port 8080`. Execute três cenários e salve os trechos: (1) conexão normal trocando uma frase curta e encerrando limpa com Ctrl+D, apontando as flags `[S]`, `[S.]`, `[.]`, `[P.]` e `[F.]` e conferindo que `ACK` avança exatamente pelo tamanho da frase; (2) tentativa de conexão para a porta `8081` fechada, provando a resposta `[R.]` (`RST+ACK`); e (3) leitura de `ss -ti dst 10.42.10.11` enquanto a conexão está aberta, anotando MSS, RTT e estado.",
    mastery: [
      "Traça passo a passo o 3-way handshake, os números SEQ/ACK e o encerramento em 4 vias versus RST.",
      "Explica o papel das opções negociadas no `SYN`: MSS, Window Scale, SACK e Timestamps.",
      "Diagnostica sintomas de rede e aplicação pelos estados `SYN-SENT`, `SYN-RECV`, `CLOSE-WAIT` e `TIME-WAIT` no `ss`.",
      "Diferencia recuperação por timeout (RTO) de Fast Retransmit disparado por 3 ACKs duplicados.",
    ],
    selfCheck: [
      {
        question:
          "Um servidor de aplicação acumula milhares de conexões presas em `CLOSE-WAIT` no `ss -tan`. Esse sintoma aponta para problema na rede ou no programa servidor?",
        answer:
          "Aponta para bug ou lentidão no programa servidor (aplicação). `CLOSE-WAIT` significa que o cliente remoto já enviou `FIN`, o kernel local já respondeu `ACK`, e agora o sistema operacional está esperando o processo local chamar `close()` no soquete para enviar seu próprio `FIN`. A rede entregou tudo corretamente; o aplicativo esqueceu de fechar o soquete.",
      },
      {
        question:
          "Qual é a diferença diagnóstica entre uma tentativa TCP travar em `SYN-SENT` (timeout) e falhar imediatamente com `Connection refused`?",
        answer:
          "Ficar preso em `SYN-SENT` até dar timeout indica que o `SYN` se perdeu ou foi descartado silenciosamente (por exemplo, firewall com regra `drop` ou falta de rota de volta). Receber `Connection refused` instantaneamente prova que o pacote chegou até o destino (ou a um firewall com `reject`) e que ele respondeu ativamente com um segmento `RST` porque nenhum serviço escuta naquela porta.",
      },
      {
        question:
          "Por que as opções Window Scale e SACK só podem ser ativadas nos pacotes `SYN` e `SYN+ACK` e não no meio da conexão?",
        answer:
          "Porque ambos os lados precisam concordar com a interpretação do campo de janela e com a estrutura de blocos SACK antes de trocar dados. Se uma captura começar no meio de uma conexão já estabelecida (sem capturar o `SYN`), o Wireshark não sabe qual fator de escala de janela foi negociado e pode exibir tamanhos de janela aparentemente pequenos demais.",
      },
    ],
  }),

  defineTopic("rd-tcp-janelas-e-congestionamento", {
    summary:
      "Diferença entre controle de fluxo (`rwnd`) e controle de congestionamento (`cwnd`), produto atraso-banda (BDP) com Window Scaling, fases Slow Start e Congestion Avoidance, Zero Window, SACK, algoritmos CUBIC e BBR e sinalização ECN.",
    why: "É comum contratar um enlace de 1 Gbps entre duas cidades distantes e ver uma transferência TCP única estacionar em 20 Mbps sem nenhum erro de cabo. Com frequência o teto está na matemática da janela TCP e do controle de congestionamento: o emissor só pode manter em voo o mínimo entre o que o receptor suporta e o que a rede aguenta. Entender `rwnd`, `cwnd` e BDP explica a vazão real de ponta a ponta.",
    subtopics: [
      {
        id: "rd-tcp-janelas-e-congestionamento--rwnd-versus-cwnd",
        text: "A quantidade de bytes que o emissor TCP pode enviar sem esperar confirmação (bytes in flight) é limitada pelo MENOR entre dois valores: `rwnd` (Receive Window, anunciada pelo receptor para não transbordar seu próprio buffer — controle de fluxo) e `cwnd` (Congestion Window, estimada pelo emissor para não afogar roteadores no caminho — controle de congestionamento)",
      },
      {
        id: "rd-tcp-janelas-e-congestionamento--bdp-e-window-scaling",
        text: "O BDP (Bandwidth-Delay Product, produto atraso-banda) mede quantos bytes cabem 'em voo' no tubo da rede: `banda (bits/s) × RTT (s) ÷ 8`. Em um enlace de 1 Gbps com RTT de 40 ms, o BDP é `5.000.000 bytes` (~4,77 MiB). Como o campo Window original do cabeçalho TCP só vai até 65.535 bytes (~64 KiB), sem a opção Window Scale (RFC 7323) um único fluxo TCP nunca conseguiria preencher um enlace rápido de longa distância",
      },
      {
        id: "rd-tcp-janelas-e-congestionamento--slow-start-e-congestion-avoidance",
        text: "Uma conexão TCP nova não despeja 1 Gbps no primeiro milissegundo: ela começa com uma janela inicial (hoje geralmente 10 MSS, ~14,6 KB) na fase Slow Start, dobrando `cwnd` a cada RTT até atingir um limiar (`ssthresh`) ou detectar perda. Depois entra em Congestion Avoidance, crescendo mais devagar para sondar capacidade sem causar fila gigante nos roteadores",
      },
      {
        id: "rd-tcp-janelas-e-congestionamento--zero-window-e-gargalo-de-aplicacao",
        text: "Quando o processo receptor demora para ler os dados do buffer (por exemplo, disco lento salvando a gravação do recital na `matriz`), a janela anunciada `rwnd` cai até `TCP ZeroWindow`. O emissor pausa o envio e manda sondas periódicas (`ZeroWindowProbe`) até receber `Window Update`. Ver `ZeroWindow` numa captura absolve a rede e aponta gargalo no servidor receptor",
      },
      {
        id: "rd-tcp-janelas-e-congestionamento--sack-confirmacao-seletiva",
        text: "Sem SACK (Selective Acknowledgment, RFC 2018), perder dois pacotes diferentes numa mesma janela obrigava o emissor a descobrir um buraco por RTT ou reenviar pacotes que já haviam chegado bem. Com SACK, o receptor informa exatamente quais faixas de bytes após a lacuna chegaram intactas, permitindo retransmitir somente o que realmente sumiu",
      },
      {
        id: "rd-tcp-janelas-e-congestionamento--reno-cubic-e-bbr",
        text: "Os algoritmos de controle de congestionamento decidem como reagir a sinais da rede: o clássico NewReno corta `cwnd` pela metade na perda e cresce 1 MSS por RTT (lento em enlaces rápidos); o CUBIC (RFC 9438, padrão em Linux, Windows e macOS) usa função cúbica no tempo para recuperar banda rapidamente; já o BBR (Bottleneck Bandwidth and Round-trip propagation time) modela continuamente a banda de gargalo e o RTT mínimo em vez de esperar encher filas até perder pacotes",
      },
      {
        id: "rd-tcp-janelas-e-congestionamento--ecn-aviso-sem-descarte",
        text: "Em vez de só avisar congestionamento descartando pacotes quando a fila transborda, o ECN (Explicit Congestion Notification, RFC 3168) permite que roteadores compatíveis marquem dois bits no cabeçalho IP (`CE`, Congestion Experienced) enquanto a fila ainda está controlada. O receptor devolve a flag TCP `ECE` e o emissor reduz `cwnd` com `CWR` sem precisar retransmitir nada",
      },
      {
        id: "rd-tcp-janelas-e-congestionamento--observar-cwnd-no-linux",
        text: "No Linux, `ss -ti` durante uma transferência exibe `cwnd`, `ssthresh`, `rtt`, `send`, `retrans` e o algoritmo ativo (`cubic` ou `bbr`), e `sysctl net.ipv4.tcp_congestion_control` mostra qual controle está em vigor. Combinar isso com `tc netem` permite simular latência e perda de 0,5% em casa e medir na hora o efeito na vazão",
      },
    ],
    tools: [
      "`ss -ti` e `sysctl net.ipv4.tcp_congestion_control` no Linux",
      "`iperf3` (aprofundado no Quadro 11) combinado com `tc qdisc ... netem delay 40ms loss 0.5%` no laboratório Containerlab",
      "Calculadora ou Python para calcular BDP e vazão máxima teórica por tamanho de janela",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 9293 — TCP: Controle de Fluxo, Janelas e Opções",
        url: "https://www.rfc-editor.org/info/rfc9293",
        free: true,
        lang: "en",
        note: "Referência oficial dos mecanismos de janela deslizante e comportamento do emissor/receptor.",
      },
      {
        kind: "especificacao",
        title: "RFC 9438 — CUBIC for Fast and Long-Distance Networks",
        url: "https://www.rfc-editor.org/info/rfc9438",
        free: true,
        lang: "en",
        note: "Especificação Standards Track do algoritmo CUBIC usado por padrão nos sistemas modernos.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Controle de Congestionamento TCP",
        url: "https://book.systemsapproach.org/congestion/tcpcc.html",
        free: true,
        lang: "en",
        note: "Explica AIMD, Slow Start, Fast Recovery, CUBIC, BBR e ECN com gráficos claros.",
      },
    ],
    ai: {
      strategy:
        "Faça a conta de BDP e a estimativa de vazão máxima à mão antes de perguntar à IA, e peça a ela que desafie sua interpretação de uma saída de `ss -ti` (diferenciando limite por `rwnd`, por `cwnd` ou por perda de pacotes).",
      prompt:
        "Calculei o BDP e analisei uma queda de vazão TCP entre duas unidades fictícias e quero validar meu diagnóstico.\n\nDados do cenário (inventados):\n- Enlace contratado: [ex.: 500 Mbps]\n- RTT medido sem carga: [ex.: 50 ms]\n- Tamanho efetivo da janela anunciada (`rwnd`): [ex.: 64 KiB sem Window Scaling]\n- Vazão observada em 1 fluxo TCP: [ex.: ~10 Mbps]\n\nMinhas contas:\n- BDP necessário para encher o enlace: [seu cálculo em bytes/MiB]\n- Teto teórico imposto por essa janela: [seu cálculo em Mbps]\n\nVerifique minhas contas passo a passo (cuidando de bits vs bytes), diga se o gargalo é `rwnd`, `cwnd` ou aplicação, e explique como confirmar no Linux usando `ss -ti` e `sysctl` se o Window Scaling está ativo.",
    },
    challenge:
      "No enlace do laboratório Contratempo entre `matriz` e `farol`, aplique `tc qdisc add dev <iface> root netem delay 25ms` nas DUAS pontas do enlace (pois o `netem` atua apenas na saída; 25 ms em cada sentido somam 50 ms de RTT total, ou use `delay 50ms` em uma ponta só). Calcule primeiro no papel o BDP para 100 Mbps com RTT de 50 ms e descubra a vazão máxima teórica caso a janela ficasse presa em 64 KiB (sem Window Scaling). Depois execute dois testes de 10 segundos com `iperf3` (`iperf3 -s` no servidor e `iperf3 -c <ip> -t 10` no cliente): um com 0% de perda e outro atualizando a interface de envio com `tc qdisc change dev <iface> root netem delay 25ms loss 1%` (usando `change` em vez de `add` para alterar a fila existente sem erro `File exists`), capturando uma amostra de `ss -ti` no meio de cada teste. Entregue um relatório curto comparando a vazão medida, o `cwnd` observado e o impacto de apenas 1% de perda no algoritmo CUBIC.",
    mastery: [
      "Calcula o BDP de qualquer enlace e explica por que Window Scaling é indispensável em enlaces rápidos com RTT relevante.",
      "Separa controle de fluxo (`rwnd` e `ZeroWindow`) de controle de congestionamento (`cwnd`, Slow Start e perda).",
      "Compara o comportamento de NewReno, CUBIC e BBR diante de perda de pacotes e filas cheias.",
      "Lê `cwnd`, `rtt`, `retrans` e algoritmo ativo diretamente na saída de `ss -ti` no Linux.",
    ],
    selfCheck: [
      {
        question:
          "Num enlace de 1 Gbps com RTT de 80 ms e sem perda nenhuma, uma transferência TCP única não passa de 6,5 Mbps porque um equipamento antigo removeu a opção Window Scale (deixando a janela em 65.535 bytes). A conta fecha?",
        answer:
          "Sim. Sem Window Scale, o emissor só pode enviar 65.535 bytes (524.280 bits) a cada RTT de 0,08 segundos: `524.280 ÷ 0,08 ≈ 6,55 Mbps`. Mesmo com 1 Gbps sobrando no cabo e zero perda, a janela pequena obriga o emissor a ficar quase o tempo todo parado esperando `ACK`.",
      },
      {
        question:
          "Na captura de uma transferência lenta, o servidor envia repetidamente `TCP ZeroWindow` com intervalo de alguns segundos. Trocar o link de internet resolve o problema?",
        answer:
          "Não. `TCP ZeroWindow` é o próprio servidor avisando que o buffer de recepção do sistema operacional encheu porque a aplicação não está drenando os dados rápido o suficiente (CPU saturada, disco travado ou bloqueio de banco de dados). Aumentar o enlace só faria o buffer encher ainda mais rápido; o gargalo está na máquina receptora.",
      },
      {
        question:
          "Por que uma pequena taxa de perda de pacotes (por exemplo 1%) derruba muito mais a vazão de uma conexão TCP com RTT de 80 ms do que com RTT de 2 ms?",
        answer:
          "Porque a recuperação da janela de congestionamento (`cwnd`) após uma perda depende de receber confirmações `ACK` a cada RTT. Com RTT de 2 ms, o emissor recebe 500 rodadas de confirmação por segundo e volta rápido à taxa anterior; com RTT de 80 ms, só recebe 12,5 rodadas por segundo, demorando segundos inteiros para reconquistar a banda perdida.",
      },
    ],
  }),

  defineTopic("rd-mtu-mss-e-fragmentacao", {
    summary:
      "Relação entre MTU (1500 B) e MSS (1460 B em IPv4 e 1440 B em IPv6), fragmentação IPv4 versus proibição em roteadores IPv6, Path MTU Discovery e buracos negros, MSS clamping em túneis e Jumbo Frames.",
    why: "Um dos defeitos mais frustrantes em produção acontece quando `ping` pequeno funciona, o handshake TCP completa e a página começa a abrir, mas toda transferência maior trava em silêncio. Esse comportamento tem nome e sobrenome: buraco negro de Path MTU Discovery, típico em enlaces PPPoE, VPN IPsec ou VXLAN onde o túnel come bytes do pacote e um firewall bloqueou o aviso ICMP. Dominar MTU e MSS resolve esse mistério na hora.",
    subtopics: [
      {
        id: "rd-mtu-mss-e-fragmentacao--mtu-versus-mss",
        text: "MTU (Maximum Transmission Unit) é o maior pacote de camada 3 (IP + transporte + dados) que cabe na carga útil de um quadro do enlace — `1500 bytes` no Ethernet padrão. MSS (Maximum Segment Size) é o maior bloco de DADOS da aplicação dentro de um segmento TCP: subtraindo 20 B de IPv4 e 20 B de TCP obtém-se `MSS = 1460 B`; em IPv6 (cabeçalho fixo de 40 B), `MSS = 1440 B`",
      },
      {
        id: "rd-mtu-mss-e-fragmentacao--fragmentacao-ipv4-df-mf-offset",
        text: "No IPv4, se um pacote excede o MTU de saída e a flag `DF` (Don't Fragment) está em `0`, o roteador pode fatiá-lo em fragmentos menores marcados com mesmo ID, bit `MF` (More Fragments) e `Fragment Offset` (em múltiplos de 8 bytes), que só são remontados no destino final. Fragmentar em roteadores custa CPU, piora a perda (perder 1 fragmento descarta o pacote inteiro) e quebra filtros de porta L4",
      },
      {
        id: "rd-mtu-mss-e-fragmentacao--ipv6-nao-fragmenta-no-meio",
        text: "Para eliminar o custo de fragmentação no núcleo da rede, o IPv6 (RFC 8200) PROÍBE roteadores intermediários de fragmentar pacotes. Todo pacote IPv6 maior que o MTU do próximo salto é descartado e o roteador devolve `ICMPv6 Packet Too Big` (Tipo 2) informando o MTU suportado, obrigando a origem a ajustar o tamanho",
      },
      {
        id: "rd-mtu-mss-e-fragmentacao--pmtud-e-buraco-negro",
        text: "O PMTUD (Path MTU Discovery, RFC 1191 para IPv4 e RFC 8201 para IPv6) envia pacotes com `DF=1` esperando receber ICMP `Fragmentation Needed` (IPv4 Tipo 3 Código 4) ou `Packet Too Big` (IPv6) caso haja um enlace mais estreito no trajeto. Se um firewall mal configurado bloqueia todo ICMP, o aviso nunca chega à origem, que continua retransmitindo pacotes grandes para o vazio — criando um PMTUD blackhole",
      },
      {
        id: "rd-mtu-mss-e-fragmentacao--plpmtud-rfc8899",
        text: "Como bloqueios de ICMP são comuns na internet real, a RFC 8899 (DPLPMTUD — Packetization Layer PMTUD) permite que protocolos de transporte como TCP e QUIC descubram o MTU do caminho sondando com pacotes de tamanhos crescentes sem depender exclusivamente de respostas ICMP de roteadores intermediários",
      },
      {
        id: "rd-mtu-mss-e-fragmentacao--overhead-tuneis-e-mss-clamping",
        text: "Encapsulamentos adicionam cabeçalhos extras que encolhem o espaço útil dentro de um enlace de 1500 B: PPPoE consome 8 B (MTU 1492), GRE consome 24 B, IPsec ESP varia cerca de 50–80 B, WireGuard usa 60 B (IPv4) ou 80 B (IPv6) e VXLAN consome 50–54 B. Como contorno pragmático em bordas TCP, o MSS clamping faz o roteador reescrever a opção MSS nos pacotes `SYN`/`SYN+ACK` (por exemplo para `1360` ou `1400`) evitando que o TCP ultrapasse o túnel",
      },
      {
        id: "rd-mtu-mss-e-fragmentacao--testar-mtu-com-ping-df",
        text: "Para medir o MTU real ponta a ponta no Linux, envia-se `ping -M do -s 1472 <ip>` (`1472` dados + `8` ICMP + `20` IPv4 = `1500` bytes sem fragmentar; no Windows PowerShell/CMD a sintaxe equivalente é `ping -f -l 1472 <ip>`). Reduzindo o tamanho em busca binária até o `ping` passar revela o MTU exato do trecho mais estreito do caminho",
      },
      {
        id: "rd-mtu-mss-e-fragmentacao--jumbo-frames-9000",
        text: "Em redes internas de data center ou enlaces de transporte (underlay de VXLAN no Quadro 10), costuma-se elevar o MTU para Jumbo Frames (comumente `9000` ou `9216` bytes) para absorver cabeçalhos de túnel e reduzir pacotes por segundo. A regra de ouro é: TODOS os equipamentos naquele domínio L2/VLAN precisam concordar com o mesmo MTU, senão quadros grandes são descartados silenciosamente como giants",
      },
    ],
    tools: [
      "`ping -M do -s <bytes>` no Linux (ou `ping -f -l <bytes>` no Windows) para busca binária de Path MTU",
      "`ip link set dev eth1 mtu 1400` no laboratório Containerlab para reproduzir um gargalo de MTU",
      "`nftables` (introduzido no Quadro 4 e aprofundado no Quadro 9; `tcp option maxseg size set rt mtu`) ou `iptables` para testar MSS clamping",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 1191 — Path MTU Discovery (IPv4)",
        url: "https://www.rfc-editor.org/info/rfc1191",
        free: true,
        lang: "en",
        note: "Define o uso do bit DF e das mensagens ICMP Fragmentation Needed com Next-Hop MTU.",
      },
      {
        kind: "especificacao",
        title: "RFC 8201 — Path MTU Discovery for IP version 6",
        url: "https://www.rfc-editor.org/info/rfc8201",
        free: true,
        lang: "en",
        note: "Explica a obrigatoriedade de ICMPv6 Packet Too Big e o MTU mínimo de 1280 bytes no IPv6.",
      },
      {
        kind: "especificacao",
        title: "RFC 8899 — Packetization Layer Path MTU Discovery (DPLPMTUD)",
        url: "https://www.rfc-editor.org/info/rfc8899",
        free: true,
        lang: "en",
        note: "Padrão moderno de descoberta de MTU resistente a firewalls que descartam ICMP.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que simule um incidente de túnel VPN ou PPPoE em que apenas páginas com resposta grande ou uploads de áudio falham, e teste seu cálculo de overhead (MTU útil e MSS correspondente) antes de pedir a revisão.",
      prompt:
        "Quero praticar o cálculo de MTU e MSS através de túneis e diagnosticar um buraco negro de PMTUD.\n\nCenário fictício:\n- O Contratempo ligou `matriz` e `farol` sobre um acesso PPPoE (MTU 1492) carregando um túnel VPN que acrescenta [escolha um overhead entre 60 e 80 bytes] de cabeçalhos.\n- Sintoma: `ping` padrão passa, o `ssh` pede senha, mas ao rodar `ls -la` num diretório grande o terminal trava.\n\nResponda depois que eu enviar meus cálculos:\n1. Qual o MTU máximo que cabe dentro do túnel sem fragmentação externa?\n2. Qual MSS máximo (em IPv4 com 20 B IP + 20 B TCP, considerando também 12 B opcionais de TCP Timestamps) eu devo anunciar ou aplicar no MSS clamping?\n3. Por que o `ssh` abriu e pediu senha (pacotes curtos) mas travou justamente no `ls -la`?\n4. Qual comando `ping` com bit DF prova o limite exato do enlace no Linux?",
    },
    challenge:
      "No laboratório Containerlab do Contratempo (`sala` -> `matriz` -> `olaria` -> `farol` -> `piano`), reduza de propósito o MTU do enlace `matriz`–`olaria` para `1400` bytes (`ip link set eth1 mtu 1400` nos dois lados). Primeiro, a partir de `sala`, rode `ping -M do -s 1472 10.42.10.11` e observe o erro ICMP `Frag needed and DF set (mtu = 1400)`; em seguida ache o maior valor `-s` que passa limpo (deve ser `1372`, pois `1372 + 28 = 1400`). Depois bloqueie temporariamente ICMP em `matriz` (simulando um firewall mal configurado), transfira um arquivo de 1 MiB de `sala` para `piano` (`10.42.10.11`) e observe o travamento clássico de PMTUD blackhole. Restaure o ICMP e explique em meia página por que o bloqueio indiscriminado de ICMP quebra redes com túneis.",
    mastery: [
      "Calcula corretamente MSS a partir do MTU para IPv4 e IPv6, descontando cabeçalhos de túneis e opções TCP.",
      "Executa busca de Path MTU usando `ping` com bit Don't Fragment (`-M do` no Linux / `-f` no Windows).",
      "Explica como nasce um buraco negro de PMTUD e por que nunca se deve bloquear ICMP Fragmentation Needed / Packet Too Big.",
      "Aplica e justifica os limites do MSS clamping e a exigência de uniformidade L2 em Jumbo Frames.",
    ],
    selfCheck: [
      {
        question:
          "Se o MTU do enlace é 1500 bytes, por que `ping -M do -s 1500 <ip>` falha no Linux enquanto `-s 1472` funciona?",
        answer:
          "Porque a opção `-s` do `ping` define apenas o tamanho da carga útil (payload) dentro do pacote ICMP. Somando 8 bytes do cabeçalho ICMP e 20 bytes do cabeçalho IPv4, `1472 + 8 + 20 = 1500 bytes`, preenchendo exatamente o MTU de 1500. Pedir `-s 1500` gera um pacote IP de 1528 bytes, que exige fragmentação proibida por `-M do`.",
      },
      {
        question:
          "Você aplicou MSS clamping para `1360` no roteador de borda e as conexões TCP passaram a funcionar sobre a VPN, mas chamadas UDP grandes continuam sumindo. Por quê?",
        answer:
          "Porque MSS clamping atua apenas reescrevendo a opção MSS dentro de pacotes TCP `SYN` e `SYN+ACK`. Tráfego UDP (como QUIC, DNS grande ou RTP) não tem opção MSS; para ele funcionar sem queda, o MTU da interface de túnel precisa estar ajustado e as mensagens ICMP de PMTUD precisam chegar livres à origem.",
      },
      {
        question:
          "Um engenheiro aumentou o MTU para `9000` apenas nos dois servidores de gravação ligados ao mesmo switch da `matriz`, sem mudar o MTU nas portas do switch. O que vai acontecer?",
        answer:
          "Pings pequenos e handshakes TCP funcionarão normalmente, mas assim que um servidor enviar um pacote maior que 1500 bytes, o switch descartará o quadro como oversized/giant. Para usar Jumbo Frames em uma VLAN, cada porta do switch, trunk e interface roteada no caminho precisa suportar o MTU maior de ponta a ponta.",
      },
    ],
  }),

  defineTopic("rd-tls-http-e-quic", {
    summary:
      "Como TLS 1.3 reduz o aperto de mão cifrado para 1-RTT com SNI e ALPN, o problema de bloqueio de cabeça de fila (HoL) do HTTP/2 sobre TCP, o funcionamento do QUIC e HTTP/3 sobre UDP/443 com migração de conexão e o impacto operacional em firewalls e NATs.",
    why: "Grande parte do tráfego que atravessa redes corporativas e provedores viaja cifrado, e uma fatia crescente já migrou do TCP para o QUIC sobre UDP/443. Quem ainda projeta firewalls bloqueando UDP de saída ou espera inspecionar cabeçalhos em texto claro quebra sites modernos e perde diagnósticos preciosos. Entender TLS 1.3, HTTP/2 e QUIC pela ótica da rede explica latência de abertura, migração Wi-Fi/4G e o que continua visível no fio.",
    subtopics: [
      {
        id: "rd-tls-http-e-quic--tls-13-handshake-1rtt",
        text: "O TLS 1.3 (Transport Layer Security, RFC 8446) encurtou a negociação criptográfica de 2 RTTs (no TLS 1.2) para apenas 1 RTT: o cliente já envia sua lista de cifras e chave efêmera Diffie-Hellman no `ClientHello`, e o servidor devolve `ServerHello`, certificado (já cifrado) e `Finished` de uma só vez. Além disso, removeu cifras fracas e garantiu sigilo futuro (Perfect Forward Secrecy) obrigatório",
      },
      {
        id: "rd-tls-http-e-quic--sni-alpn-e-visibilidade-no-fio",
        text: "Mesmo com os dados cifrados, o `ClientHello` tradicional ainda expõe duas extensões úteis para balanceadores e firewalls: o SNI (Server Name Indication, nome do domínio pedido como `partituras.contratempo.example`, que permite vários sites HTTPS no mesmo IP) e a ALPN (Application-Layer Protocol Negotiation, que negocia `h2` ou `http/1.1` sem rodada extra). A extensão ECH (Encrypted Client Hello) busca cifrar também o SNI usando chaves publicadas no DNS",
      },
      {
        id: "rd-tls-http-e-quic--http2-e-hol-blocking-tcp",
        text: "O HTTP/2 multiplexa vários pedidos e arquivos (imagens, scripts, partituras) em fluxos paralelos dentro de uma única conexão TCP. Porém, como o TCP enxerga apenas um fluxo sequencial de bytes, perder UM único pacote TCP no meio do caminho trava a entrega de TODOS os fluxos HTTP/2 até aquele pacote ser retransmitido — esse gargalo chama-se Head-of-Line (HoL) blocking na camada de transporte",
      },
      {
        id: "rd-tls-http-e-quic--quic-sobre-udp-e-streams-independentes",
        text: "O QUIC (RFC 9000) foi padronizado pelo IETF sobre UDP (normalmente porta `443`) com TLS 1.3 embutido no próprio transporte: transporte e criptografia negociam juntos em 1 RTT (e até 0-RTT em reconexões com ressalva de replay). Cada fluxo (stream) interno é independente — perder um pacote do stream 4 não segura os dados prontos do stream 8, eliminando o HoL blocking de transporte",
      },
      {
        id: "rd-tls-http-e-quic--http3-e-descoberta-alt-svc",
        text: "O HTTP/3 (RFC 9114) roda a semântica HTTP diretamente sobre streams QUIC, usando compressão de cabeçalhos QPACK. O navegador descobre que um servidor aceita HTTP/3 pelo cabeçalho HTTP `Alt-Svc` em uma visita anterior ou por registros DNS `HTTPS`/`SVCB`, mantendo fallback automático para TCP/HTTPS caso o UDP/443 esteja bloqueado na rede",
      },
      {
        id: "rd-tls-http-e-quic--migracao-de-conexao-connection-id",
        text: "No TCP, mudar de IP (por exemplo, sair do Wi-Fi da `matriz` para a rede celular na rua) mata todas as conexões porque o TCP depende da 5-tupla de IPs e portas. O QUIC identifica a sessão por um Connection ID (CID) independente do IP; assim, o celular migra a conexão para o novo IP sem refazer handshake nem derrubar o download ou chamada",
      },
      {
        id: "rd-tls-http-e-quic--impacto-em-firewalls-e-nats",
        text: "No QUIC, até números de pacote e confirmações vão cifrados, deixando visíveis aos roteadores e firewalls apenas o cabeçalho UDP, flags externas e o Connection ID. Além disso, firewalls antigos ou NATs com timeout curto de UDP (30 s) derrubam sessões QUIC ociosas; redes corporativas que bloqueiam UDP/443 forçam fallback silencioso para HTTP/2 sobre TCP, e redes que liberam QUIC precisam revisar políticas de visibilidade",
      },
      {
        id: "rd-tls-http-e-quic--testar-tls-e-http3-no-terminal",
        text: "Com `openssl s_client -connect <host>:443 -servername <nome> -tls1_3` você inspeciona certificado, versão TLS e ALPN diretamente no terminal, e versões recentes de `curl --http3 -I <url>` (ou `curl -v --http2 -I`) mostram no cabeçalho qual protocolo foi negociado, sem depender de adivinhação (semântica de APIs HTTP fica em Back-end)",
      },
    ],
    tools: [
      "`openssl s_client` para inspecionar handshake TLS 1.3, SNI, cadeia de certificados e ALPN",
      "`curl -I -v` (`--http2`, `--http3` quando compilado com suporte) para medir tempos de conexão e negociação",
      "Wireshark com coluna de protocolo exibindo `TLSv1.3` e `QUIC` e chaves `SSLKEYLOGFILE` em laboratório próprio",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3",
        url: "https://www.rfc-editor.org/info/rfc8446",
        free: true,
        lang: "en",
        note: "Especificação oficial do handshake 1-RTT, cifras modernas e sigilo futuro do TLS 1.3.",
      },
      {
        kind: "especificacao",
        title: "RFC 9000 — QUIC: A UDP-Based Multiplexed and Secure Transport",
        url: "https://www.rfc-editor.org/info/rfc9000",
        free: true,
        lang: "en",
        note: "Especificação oficial de streams independentes, Connection ID, migração e controle de fluxo no QUIC.",
      },
      {
        kind: "especificacao",
        title: "RFC 9114 — HTTP/3",
        url: "https://www.rfc-editor.org/info/rfc9114",
        free: true,
        lang: "en",
        note: "Define o mapeamento de pedidos e respostas HTTP sobre o transporte QUIC.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar a linha do tempo de RTTs entre TCP+TLS 1.2, TCP+TLS 1.3 e QUIC/HTTP3 em um enlace de alta latência, verificando cada ida e volta desenhada antes de aceitar o total.",
      prompt:
        "Estou explicando para a equipe do conservatório por que habilitar HTTP/3/QUIC ajuda alunos que acessam partituras em conexões móveis com latência de 70 ms e pequenas perdas ocasionais.\n\nFaça uma análise comparativa estruturada entre:\n- Cenário A: TCP + TLS 1.2 + HTTP/2\n- Cenário B: TCP + TLS 1.3 + HTTP/2\n- Cenário C: QUIC (TLS 1.3 embutido) + HTTP/3\n\nPara cada cenário, detalhe:\n1. Quantos RTTs se passam desde o primeiro pacote até o primeiro byte útil de resposta HTTP em uma conexão nova (considere RTT = 70 ms).\n2. O que acontece com outros 3 arquivos em paralelo se 1 pacote se perder no meio do caminho.\n3. O que acontece se o celular do aluno trocar do Wi-Fi `visita` para o 4G no meio do download.\n4. Quais cuidados o firewall de borda da `matriz` precisa ter ao liberar UDP/443 (timeout NAT, PMTUD e visibilidade de SNI).",
    },
    challenge:
      "No seu terminal Linux (ou macOS/WSL), escolha dois sites públicos grandes (por exemplo `example.com` e `cloudflare.com`) e inspecione a negociação de transporte e TLS sem capturar dados pessoais: (1) rode `openssl s_client -connect example.com:443 -servername example.com -alpn h2,http/1.1 </dev/null` e registre versão TLS, cifra negociada, ALPN escolhida e validade do certificado; (2) rode `curl -I -sS -w 'dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s\n' -o /dev/null https://example.com` e calcule em milissegundos quanto tempo custou o DNS, o handshake TCP e o handshake TLS. Por fim, escreva dois parágrafos explicando o que muda nessa linha do tempo quando o navegador passa a usar QUIC/HTTP3 sobre UDP/443.",
    mastery: [
      "Explica a redução de RTT no handshake do TLS 1.3 e o papel das extensões SNI e ALPN.",
      "Diferencia o Head-of-Line blocking do HTTP/2 sobre TCP dos streams independentes do QUIC.",
      "Descreve como o Connection ID do QUIC permite migração de conexão ao trocar de endereço IP.",
      "Avalia o impacto do QUIC cifrado sobre UDP/443 em firewalls, timeouts de NAT e monitoramento de rede.",
    ],
    selfCheck: [
      {
        question:
          "Se o HTTP/2 já permite vários pedidos em paralelo na mesma conexão, por que ele ainda sofre com perda de pacotes em redes Wi-Fi ruidosas?",
        answer:
          "Porque todos os streams HTTP/2 dividem o mesmo fluxo sequencial de bytes do TCP. Quando um único pacote TCP se perde, o kernel segura todos os segmentos seguintes no buffer de recepção — mesmo os que pertencem a outros streams HTTP/2 completos — até o pacote perdido ser retransmitido, congelando todas as transferências daquela aba.",
      },
      {
        question:
          "A equipe de segurança bloqueou saída UDP/443 no firewall da `matriz` e ninguém reclamou que a internet caiu, mas alguns vídeos e páginas ficaram ligeiramente mais lentos para abrir. Por que os sites não pararam de funcionar?",
        answer:
          "Porque navegadores implementam fallback automático para TCP/443 (HTTP/2 ou HTTP/1.1) quando o handshake QUIC sobre UDP/443 não recebe resposta. O bloqueio não derruba o acesso, mas desperdiça o tempo de tentativa/corrida de fallback e impede o uso de streams independentes e migração do QUIC.",
      },
      {
        question:
          "Se o tráfego HTTPS com TLS 1.3 é cifrado, como um balanceador L4 ou firewall sem descriptografia ainda consegue saber para qual domínio (`partituras.contratempo.example`) a conexão está indo?",
        answer:
          "Lendo a extensão SNI (Server Name Indication) que trafega em texto claro dentro da mensagem inicial `ClientHello` do handshake TLS (salvo quando o cliente e o servidor utilizam a extensão ECH, Encrypted Client Hello, que cifra também o `ClientHello` interno usando chaves publicadas via DNS).",
      },
    ],
  }),

  defineTopic("rd-captura-com-wireshark-e-tcpdump", {
    summary:
      "Onde posicionar a captura (host, porta SPAN/mirror e TAP físico), filtros de captura BPF no `tcpdump`, filtros de exibição no Wireshark e `tshark`, reconstrução de fluxos, gráfico de Stevens e separação entre atraso de rede e atraso do servidor.",
    why: "Quando o time de aplicação diz que a rede está lenta e o time de rede diz que o servidor está lento, opinião não encerra discussão — pacote capturado no fio encerra. Saber gravar um arquivo `.pcap` cirúrgico sem encher o disco com `tcpdump` e abrir no Wireshark para medir o delta de RTT versus o tempo de resposta da aplicação entrega a prova irrefutável de onde o atraso ou a perda nasceu.",
    subtopics: [
      {
        id: "rd-captura-com-wireshark-e-tcpdump--onde-capturar-host-span-tap",
        text: "O ponto de captura define o que você consegue ver: capturar direto no host (`tcpdump` na interface) é imediato e mostra o que o kernel envia/recebe (mas cuidado com offloading de NIC que exibe pacotes maiores que o MTU antes da placa fatiá-los); uma porta SPAN/mirror no switch espelha tráfego de outra porta (pode descartar pacotes sob pico ou remover FCS); um TAP óptico/elétrico físico copia o sinal de forma passiva e fiel sem alterar tempos",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--filtros-bpf-no-tcpdump",
        text: "Em produção, capturar sem filtro lota o disco e derruba pacotes. O `tcpdump` (comando nativo em Linux/macOS; no Windows usa-se `dumpcap`/Wireshark com Npcap) usa sintaxe BPF (Berkeley Packet Filter) antes de gravar: `tcpdump -nn -i eth0 -w /tmp/recital.pcap 'host 10.42.10.11 and (tcp port 443 or icmp)'` desativa DNS reverso (`-nn`), grava o arquivo bruto (`-w`) e captura só o alvo",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--rotacao-de-arquivos-e-snaplen",
        text: "Para capturas longas esperando um defeito intermitente, use anel rotativo: `tcpdump -nn -i eth0 -s 128 -C 50 -W 10 -w /tmp/anel.pcap` mantém no máximo 10 arquivos de 50 MB cada, sobrescrevendo os mais antigos, e `-s 128` captura apenas os primeiros 128 bytes (suficiente para Ethernet, IP e TCP/UDP sem gravar dados sensíveis da aplicação)",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--filtros-de-exibicao-wireshark",
        text: "Ao contrário do BPF de captura, o filtro de exibição do Wireshark (display filter) nunca apaga pacotes do `.pcap` e aceita milhares de campos decodificados: `ip.addr == 10.40.10.11 && tcp.port == 443`, `tcp.analysis.flags` (realça retransmissões, DupACKs, ZeroWindow e fora de ordem), `dns.flags.rcode != 0` (erros DNS) ou `icmp.type == 3`",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--tshark-no-terminal",
        text: "Quando o `.pcap` está em um servidor Linux remoto sem interface gráfica, o `tshark` (versão de linha de comando do Wireshark) aplica os mesmos filtros de exibição e gera resumos estatísticos diretos: `tshark -r recital.pcap -Y 'tcp.analysis.retransmission'` ou `tshark -r recital.pcap -q -z conv,tcp` listando todas as conversas TCP, volumes e durações",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--acompanhar-fluxo-e-conversas",
        text: "Em uma captura movimentada, clicar com o botão direito num pacote e escolher Follow TCP Stream (ou filtrar `tcp.stream eq 0`) isola apenas aquela 5-tupla do início ao fim. O menu Statistics -> Conversations e Protocol Hierarchy revela rapidamente quem consome mais banda e se há tempestades de ARP, broadcast ou retransmissões concentradas num único par",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--grafico-de-stevens",
        text: "O gráfico Time-Sequence (Stevens) do Wireshark plota tempo no eixo X e número de sequência TCP no eixo Y. Uma linha inclinada contínua e suave mostra fluxo saudável; degraus horizontais planos denunciam pausas por `ZeroWindow`, retransmissões ou silêncio da aplicação; pontos soltos abaixo da linha principal indicam segmentos retransmitidos",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--delta-rtt-versus-tempo-do-servidor",
        text: "Para encerrar o jogo de empurra entre rede e servidor, compare dois deltas no mesmo fluxo capturado próximo ao cliente: (1) o intervalo entre `SYN` e `SYN+ACK` mede o RTT puro da rede (por exemplo, `12 ms`); (2) o intervalo entre o pedido enviado (`GET` ou comando) e o primeiro pacote de resposta com dados mede RTT + processamento do servidor (por exemplo, `840 ms`). Se o `ACK` puro do kernel servidor chegou em `12 ms` e os dados só vieram `828 ms` depois, a demora está na aplicação ou banco de dados, e não na rede",
      },
      {
        id: "rd-captura-com-wireshark-e-tcpdump--privacidade-e-cuidado-com-pcaps",
        text: "Um `.pcap` completo pode conter credenciais em texto claro, cookies de sessão, nomes de usuários e dados internos. Trate arquivos de captura com o mesmo sigilo de logs sensíveis: capture com `-s` limitado quando só precisar de cabeçalhos, remova dados pessoais antes de compartilhar e nunca suba `.pcap` de produção para repositórios públicos ou assistentes de IA",
      },
    ],
    tools: [
      "`tcpdump` no Linux (filtros BPF, `-nn`, `-e`, `-w`, `-C`/`-W`, `-s`)",
      "Wireshark (interface gráfica com display filters, Expert Information e gráfico Time-Sequence Stevens)",
      "`tshark` no terminal para extrair estatísticas (`-z conv,tcp`, `-z io,stat,1`) de arquivos `.pcap`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Wireshark User's Guide — Captura, análise de fluxos e gráficos TCP",
        url: "https://www.wireshark.org/docs/wsug_html/",
        free: true,
        lang: "en",
        note: "Manual oficial completo do Wireshark cobrindo filtros, estatísticas e gráficos de sequência.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual oficial do tshark — Análise de pacotes em linha de comando",
        url: "https://www.wireshark.org/docs/man-pages/tshark.html",
        free: true,
        lang: "en",
        note: "Referência de `-r`, `-Y`, `-T fields` e relatórios `-z`.",
      },
      {
        kind: "datasheet-manual",
        title: "Referência oficial de filtros de exibição do Wireshark (`wireshark-filter`)",
        url: "https://www.wireshark.org/docs/man-pages/wireshark-filter.html",
        free: true,
        lang: "en",
        note: "Sintaxe de operadores lógicos, comparações e filtragem por campos de protocolo.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual oficial do tcpdump — Opções de captura e filtros BPF",
        url: "https://www.tcpdump.org/manpages/tcpdump.1.html",
        free: true,
        lang: "en",
        note: "Documentação oficial de `-nn`, `-i`, `-s`, `-C`, `-W` e expressões BPF.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir perguntas de diagnóstico em filtros BPF (`tcpdump`) e filtros de exibição do Wireshark, mas teste sempre o filtro num `.pcap` de laboratório seu — e nunca cole capturas com dados pessoais, cookies ou tráfego corporativo real.",
      prompt:
        "Preciso montar filtros precisos de `tcpdump` e `tshark`/Wireshark para investigar um incidente de lentidão no meu laboratório (sem dados reais nem capturas confidenciais).\n\nCenário de laboratório:\n- Cliente `sala` (`10.40.10.11`) acessando servidor `midia` (`10.40.40.20`) na porta TCP `8443`.\n- Sintoma: travamentos esporádicos de 2 segundos durante envios de 5 minutos.\n\nGere e explique:\n1. Um comando `tcpdump` com filtro BPF e rotação de arquivos para capturar apenas os cabeçalhos (sem payload completo) desse par.\n2. Três filtros de exibição do Wireshark para isolar: (a) retransmissões e DupACKs, (b) eventos de Zero Window, e (c) apenas os pacotes `SYN` e `SYN+ACK` para medir RTT.\n3. Um comando `tshark` com `-T fields` que imprima timestamp relativo, IP origem, flags TCP e `tcp.time_delta` para eu conferir no terminal se o atraso de 2 segundos está na rede ou na resposta do servidor.",
    },
    challenge:
      "No laboratório Containerlab do Contratempo, injete `delay 30ms` e `loss 2%` no enlace entre `matriz` e `farol` usando `tc netem` e faça uma transferência HTTP ou `nc` de um arquivo de 2 MiB entre `sala` (`10.40.10.11`) e `piano` (`10.42.10.11`), gravando o tráfego no nó `sala` com `tcpdump -nn -i eth1 -w /tmp/lab-tcp.pcap 'host 10.42.10.11'`. Abra o `.pcap` no Wireshark ou analise com `tshark`: (1) meça o RTT inicial entre `SYN` e `SYN+ACK`; (2) conte quantas retransmissões e DupACKs apareceram usando `tcp.analysis.retransmission` e `tcp.analysis.duplicate_ack`; (3) compare o delta de rede com o delta de resposta do servidor; e (4) entregue um resumo de 1 página com os comandos exatos e as evidências encontradas.",
    mastery: [
      "Escolhe corretamente entre captura no host, porta SPAN e TAP físico conhecendo as limitações de cada ponto.",
      "Escreve filtros BPF no `tcpdump` com `-nn`, `-w` e rotação de arquivos sem sobrecarregar o sistema.",
      "Combina filtros de exibição no Wireshark e `tshark` (`tcp.analysis.flags`, `tcp.stream`) para isolar anomalias.",
      "Separa com evidência de timestamps o atraso de rede (RTT no handshake) do atraso de processamento do servidor.",
    ],
    selfCheck: [
      {
        question:
          "Você capturou um fluxo TCP no próprio servidor Linux e o Wireshark mostrou pacotes IP de 8.000 bytes num enlace com MTU 1500. O servidor está violando o MTU?",
        answer:
          "Não. Isso é efeito do TSO/GSO (TCP/Generic Segmentation Offload): o kernel Linux entrega um bloco grande para a placa de rede fatiar em segmentos de 1460 bytes em hardware, e o `tcpdump` no host captura o pacote antes de ele sair pela placa. Na rede física real (visto por um TAP ou no destino), os quadros saem respeitando o MTU de 1500.",
      },
      {
        question:
          "Num `.pcap` gravado no cliente, `SYN` sai em `t=0,000 s`, `SYN+ACK` volta em `t=0,015 s`, a requisição HTTP `GET` sai em `t=0,016 s`, o `ACK` do servidor volta em `t=0,031 s`, e a resposta `HTTP 200 OK` chega só em `t=1,850 s`. Onde está o gargalo?",
        answer:
          "No servidor de aplicação (ou no banco/serviço atrás dele). A rede entregou o handshake em 15 ms e o kernel do servidor confirmou o recebimento do `GET` em exatos 15 ms (`0,031 - 0,016`). Os cerca de 1,82 segundos restantes foram gastos pelo servidor processando o pedido antes de escrever a resposta no soquete.",
      },
      {
        question:
          "Qual é a diferença prática entre passar um filtro BPF no `tcpdump` e aplicar um filtro de exibição no Wireshark?",
        answer:
          "O filtro BPF atua no momento da captura e descarta tudo que não casa antes mesmo de gravar no disco (reduzindo CPU, espaço e risco de perda de pacotes na captura). O filtro de exibição no Wireshark apenas oculta visualmente pacotes de um arquivo `.pcap` já gravado, permitindo mudar o filtro quantas vezes quiser sem perder os outros pacotes.",
      },
    ],
  }),
];
