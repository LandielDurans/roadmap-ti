import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_04: Topic[] = [
  defineTopic("rd-dhcp-e-relay", {
    summary:
      "Atribuição automática de endereços IPv4 via DHCP em redes com múltiplas VLANs: troca DORA, renovação de concessões, opções essenciais, reservas estáticas, funcionamento do DHCP Relay (`giaddr`) e alta disponibilidade com ISC Kea.",
    why: "Configurar IP, máscara, gateway e DNS manualmente em cada notebook de aluno ou visitante no Contratempo é impraticável e convida conflitos de endereço. Ao mesmo tempo, um servidor DHCP só ouve broadcasts na própria VLAN; sem entender como o roteador encaminha esses pedidos via relay, uma rede segmentada simplesmente deixa estações inteiras presas em `169.254.x.x`. Dominar DHCP e relay mantém dezenas de VLANs abastecidas a partir de poucos servidores centrais.",
    subtopics: [
      {
        id: "rd-dhcp-e-relay--troca-dora-e-portas-udp",
        text: "O DHCPv4 (RFC 2131) opera sobre UDP na porta `67` (servidor) e `68` (cliente) seguindo o ciclo DORA: Discover (cliente sem IP envia broadcast `255.255.255.255`), Offer (servidor oferece um IP disponível e opções), Request (cliente escolhe e confirma a oferta, ainda em broadcast para avisar outros servidores) e Acknowledge (`ACK`, oficializando a concessão)",
      },
      {
        id: "rd-dhcp-e-relay--renovacao-t1-e-t2",
        text: "Cada endereço é emprestado por um tempo de concessão (lease time — por exemplo, 2 horas na VLAN `visita` para reciclar celulares rapidamente e 24 horas na VLAN `sala`). Ao atingir `T1` (por padrão metade do lease, 50%, salvo se o servidor definir outro valor na opção 58), o cliente tenta renovar em unicast direto com o servidor original; se não obtiver resposta, em `T2` (por padrão sete oitavos do lease, 87,5%, configurável pela opção 59) faz rebinding em broadcast aceitando qualquer servidor DHCP da rede",
      },
      {
        id: "rd-dhcp-e-relay--opcoes-dhcp-essenciais",
        text: "Além do endereço IP e da máscara (opção `1`), o servidor entrega parâmetros críticos via opções DHCP: opção `3` (gateway padrão/roteadores), opção `6` (servidores DNS), opção `15` (domínio padrão, como `contratempo.example`), opção `42` (servidores NTP) e opção `121` (rotas estáticas sem classe, usadas quando a estação precisa de rota específica além da padrão)",
      },
      {
        id: "rd-dhcp-e-relay--escopos-faixas-e-reservas",
        text: "Cada VLAN tem seu escopo próprio com uma faixa dinâmica (pool) menor que a sub-rede inteira, deixando espaço livre no início para gateways e servidores estáticos (por exemplo, pool `10.40.10.100`–`10.40.10.240` dentro de `10.40.10.0/24`). Impressoras e mesas de áudio podem usar reservas estáticas (amarrando o endereço MAC a um IP fixo dentro do DHCP), unindo previsibilidade com gestão centralizada",
      },
      {
        id: "rd-dhcp-e-relay--dhcp-relay-e-campo-giaddr",
        text: "Como o `DHCP Discover` nasce em broadcast L2 e roteadores não encaminham broadcast entre VLANs, ativa-se um agente DHCP Relay (`ip helper-address` em roteadores ou `dhcrelay` / `dhcp-helper` no Linux) nas interfaces das VLANs. O agente recebe o broadcast local, grava o IP da própria interface daquela VLAN no campo `giaddr` (Gateway IP Address) e envia o pacote em unicast ao servidor DHCP central (como o `kea-dhcp4`, que atua apenas como servidor)",
      },
      {
        id: "rd-dhcp-e-relay--como-o-servidor-escolhe-o-escopo",
        text: "Ao receber o pedido encaminhado pelo relay, o servidor DHCP central lê o campo `giaddr` (por exemplo `10.40.20.1`) e sabe exatamente que o cliente está na VLAN 20 (`10.40.20.0/24`), escolhendo o escopo correspondente e devolvendo a resposta em unicast para o relay, que entrega ao cliente na VLAN correta",
      },
      {
        id: "rd-dhcp-e-relay--esgotamento-de-pool-e-conflitos",
        text: "Em um recital lotado na VLAN `visita`, um lease de 24 horas esgota rapidamente um `/24` mesmo com pessoas entrando e saindo. Monitorar ocupação de escopos, ajustar lease curto em redes rotativas e evitar atribuir IPs fixos manualmente dentro do pool dinâmico previne falhas silenciosas de acesso e conflitos de endereço",
      },
      {
        id: "rd-dhcp-e-relay--alta-disponibilidade-com-isc-kea",
        text: "O ISC Kea (sucessor moderno do antigo ISC DHCPD, já encerrado) suporta alta disponibilidade nativa em dois modos: `hot-standby` (um servidor ativo replica concessões em tempo real para o reserva) e `load-balancing` (dois servidores dividem os pedidos e assumem a fatia do parceiro em falha). Configurar dois destinos no DHCP Relay garante continuidade se um servidor cair (a instalação completa no servidor SO é aprofundada em Linux)",
      },
    ],
    tools: [
      "ISC Kea (`kea-dhcp4`) em contêiner Linux no laboratório Containerlab",
      "Agente `dhcrelay` ou `dhcp-helper` no roteador Linux entre VLANs `sala` e `visita`",
      "`tcpdump -nn -i any 'udp port 67 or udp port 68'` para inspecionar o DORA e o campo `giaddr`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 2131 — Dynamic Host Configuration Protocol (DHCPv4)",
        url: "https://www.rfc-editor.org/info/rfc2131",
        free: true,
        lang: "en",
        note: "Especificação oficial do ciclo DORA, temporizadores T1/T2 e operação de agentes relay (`giaddr`).",
      },
      {
        kind: "documentacao",
        title: "ISC Kea — Manual oficial de administração (DHCPv4 e High Availability)",
        url: "https://kea.readthedocs.io/",
        free: true,
        lang: "en",
        note: "Documentação oficial de escopos, reservas, opções e hook `libdhcp_ha`.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Configuração Dinâmica com DHCP",
        url: "https://book.systemsapproach.org/internetworking/basic-ip.html",
        free: true,
        lang: "en",
        note: "Situa o DHCP dentro do ecossistema de inicialização de hosts IPv4.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar arquivos JSON do ISC Kea (verificando se escopos, opções e reservas respeitam a sub-rede) e para depurar capturas de DHCP Relay, conferindo sempre se o `giaddr` informado bate com o bloco do escopo.",
      prompt:
        "Montei uma configuração inicial de ISC Kea (`kea-dhcp4.conf`) para atender duas VLANs da `matriz` (`sala` `10.40.10.0/24` e `visita` `10.40.20.0/24`) através de um agente DHCP Relay no roteador `matriz`.\n\nMinha configuração (sem senhas nem dados reais):\n```json\n[cole aqui seu JSON kea-dhcp4 com subnet4, pools, options e valid-lifetime]\n```\n\nRevise o arquivo respondendo a quatro pontos:\n1. Os pools dinâmicos evitam colisão com o gateway (`.1`) e com os servidores estáticos reservados?\n2. Os tempos de concessão (`valid-lifetime`, `renew-timer` T1 e `rebind-timer` T2) são adequados ao perfil diferente de `sala` e `visita`?\n3. Se o servidor Kea estiver hospedado na VLAN 30 (`10.40.30.12`) e receber pacotes via relay com `giaddr = 10.40.20.1`, ele conseguirá casar o escopo certo? O que precisa existir na rota de volta do servidor Kea?\n4. Qual linha de `tcpdump` prova que o relay realmente preencheu `giaddr` e não deixou o pacote morrer na VLAN 20?",
    },
    challenge:
      "No laboratório Containerlab da `matriz` (com VLAN 10 `sala` e VLAN 20 `visita` roteadas por `matriz`), coloque um único servidor ISC Kea na rede `gerencia` (`10.40.30.12/24`) com dois escopos: `10.40.10.100–10.40.10.200` (lease 8 horas, gateway `.1`, DNS `10.40.30.53`, reserva fixa `10.40.10.11` para o MAC do host `sala`) e `10.40.20.50–10.40.20.250` (lease 1 hora, gateway `.1`, DNS `10.40.30.53`). Ative um agente DHCP Relay em `matriz` apontando para `10.40.30.12`. Capture com `tcpdump` o pedido de `visita` obtendo IP novo e entregue: (1) a saída mostrando `Discover`, `Offer`, `Request`, `ACK` e o valor do campo `giaddr`; (2) a confirmação de que `sala` recebeu exatamente `10.40.10.11`; e (3) a explicação de como o servidor Kea distinguiu os dois pedidos.",
    mastery: [
      "Rastreia as quatro mensagens do ciclo DORA e os momentos de renovação em T1 (unicast) e T2 (broadcast).",
      "Explica como o agente DHCP Relay preenche `giaddr` e como o servidor central seleciona o escopo correto.",
      "Configura escopos, opções (3, 6, 15, 42, 121), tempos de concessão adequados e reservas por MAC no ISC Kea.",
      "Descreve o funcionamento de alta disponibilidade (`hot-standby` e `load-balancing`) e diagnostica esgotamento de pool.",
    ],
    selfCheck: [
      {
        question:
          "Você configurou o DHCP Relay no roteador `matriz` apontando para o servidor DHCP em `10.40.30.12`, e o `tcpdump` mostra os pacotes `Discover` chegando ao servidor com `giaddr = 10.40.20.1`, mas nenhum cliente recebe IP. O que conferir no servidor DHCP?",
        answer:
          "Confira três pontos: (1) se existe no servidor DHCP um escopo cadastrado que englobe `10.40.20.1` (`10.40.20.0/24`); (2) se o servidor DHCP tem rota de volta para alcançar `10.40.20.1` (gateway padrão ou rota estática via roteador); e (3) se o firewall do servidor não está bloqueando UDP `67` de entrada ou saída.",
      },
      {
        question:
          "Por que o cliente envia o `DHCP Request` em broadcast mesmo já sabendo o endereço IP do servidor que lhe mandou o `DHCP Offer`?",
        answer:
          "Porque podem existir dois ou mais servidores DHCP redundantes na rede e todos eles podem ter enviado um `Offer`, reservando temporariamente um IP cada um. Enviar o `Request` em broadcast contendo o identificador do servidor escolhido informa ao vencedor para efetivar a concessão e avisa os demais para liberarem imediatamente os IPs ofertados.",
      },
      {
        question:
          "Se o servidor DHCP sair do ar por 20 minutos durante um recital, todas as estações da `matriz` que já estavam ligadas com lease de 8 horas caem imediatamente?",
        answer:
          "Não. Cada estação continua operando normalmente com o IP concedido até o fim completo do lease. Quem atingir `T1` durante os 20 minutos tentará renovar sem sucesso e continuará insistindo até o servidor voltar; somente dispositivos novos tentando entrar na rede ou concessões que realmente expirarem durante a parada ficarão sem endereço.",
      },
    ],
  }),

  defineTopic("rd-dns-arquitetura-e-resolucao", {
    summary:
      "A hierarquia mundial do DNS da raiz aos servidores autoritativos, diferença entre resolvedor stub, recursivo e autoritativo, rastreio com `dig +trace`, tipos de registros essenciais, TTL com cache negativo e quando o DNS troca UDP por TCP.",
    why: "Quando o DNS falha ou fica lento, toda a rede parece fora do ar mesmo com cabos, switches e roteamento perfeitos. Entender a árvore de delegação da raiz até o servidor autoritativo, saber ler a saída completa do `dig` e compreender como TTL e cache negativo (`NXDOMAIN`) funcionam transforma 'o site não abre' em diagnóstico exato em poucos segundos.",
    subtopics: [
      {
        id: "rd-dns-arquitetura-e-resolucao--arvore-hierarquica-dns",
        text: "O DNS (Domain Name System, RFC 1034 e RFC 1035) é uma base distribuída em árvore lida da direita para a esquerda: a raiz `.` (13 conjuntos lógicos `a.root-servers.net` a `m.root-servers.net`, distribuídos mundialmente via anycast) delega para os TLDs (Top-Level Domains como `.br`, `.com`, `.org`), que delegam para domínios como `contratempo.example` e seus subdomínios",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--stub-recursivo-e-autoritativo",
        text: "Três papéis distintos cooperam numa resolução: o resolvedor stub vive no sistema operacional da estação (e apenas repassa a pergunta ao DNS configurado via DHCP); o resolvedor recursivo (cache, como Unbound ou DNS do provedor) percorre a árvore fazendo consultas iterativas em nome do cliente e guarda respostas em cache; e o servidor autoritativo detém a zona oficial do domínio e responde com a flag `aa` (Authoritative Answer)",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--rastreio-com-dig-trace",
        text: "O comando `dig +trace <dominio>` imita o trabalho de um resolvedor recursivo a partir dos servidores raiz, exibindo cada delegação `NS` passo a passo: da raiz para o TLD, do TLD para o servidor autoritativo do domínio e deste para o registro final. É a ferramenta decisiva para descobrir se uma falha está na delegação do registro ou no cache local",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--registros-a-aaaa-cname-ns-ptr",
        text: "Cada registro de recurso (RR) cumpre uma função clara: `A` mapeia nome para IPv4, `AAAA` mapeia para IPv6, `CNAME` cria um apelido para outro nome canônico (não pode coexistir com outros registros no ápice da zona), `NS` aponta os servidores autoritativos da zona e `PTR` faz resolução reversa de IP para nome (usando zonas `in-addr.arpa` e `ip6.arpa`)",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--registros-mx-txt-srv-soa-caa",
        text: "Registros operacionais completam a zona: `MX` define servidores de e-mail com prioridade numérica (menor valor = maior preferência); `TXT` carrega metadados legíveis como SPF/DKIM/DMARC e validações; `SRV` informa host e porta de serviços; `SOA` (Start of Authority) guarda servidor primário, serial e temporizadores da zona; e `CAA` restringe quais autoridades certificadoras podem emitir certificados TLS para o domínio",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--ttl-e-planejamento-de-mudancas",
        text: "O campo TTL (Time to Live, em segundos) indica por quanto tempo um resolvedor recursivo pode responder a partir do cache sem consultar o autoritativo novamente. TTL longo (por exemplo `3600` ou `86400` s) reduz carga e latência, mas atrasa migrações de IP; antes de trocar o servidor de partituras do Contratempo de IP, abaixa-se o TTL com antecedência (por exemplo para `60` ou `300` s) pelo menos um ciclo completo do TTL antigo antes da virada",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--cache-negativo-nxdomain-e-rcodes",
        text: "Resolvedores também guardam respostas negativas em cache (RFC 2308), usando o menor valor entre o TTL do registro `SOA` e seu campo `MINIMUM`. Ler o código de status no `dig` guia o diagnóstico: `NOERROR` (sucesso), `NXDOMAIN` (nome não existe na zona), `SERVFAIL` (recursivo falhou ao alcançar o autoritativo ou falhou na validação DNSSEC) e `REFUSED` (servidor recusou a consulta por política)",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--udp-versus-tcp-no-dns",
        text: "Consultas DNS comuns usam UDP na porta `53` pela baixa latência, mas o TCP na porta `53` é OBRIGATÓRIO no protocolo (RFC 7766): quando a resposta excede o limite UDP negociado (EDNS0, hoje comumente 1232 bytes para evitar fragmentação IP), o servidor devolve a flag `TC` (Truncated) e o cliente repete o pedido via TCP/53; transferências de zona (`AXFR`/`IXFR`) também rodam sobre TCP/53",
      },
      {
        id: "rd-dns-arquitetura-e-resolucao--ler-a-saida-do-dig",
        text: "Ao rodar `dig @10.40.30.53 partituras.contratempo.example A`, observe quatro blocos: cabeçalho (`status`, flags `qr rd ra aa tc`), `QUESTION SECTION`, `ANSWER SECTION` (com TTL decrescente a cada consulta em cache) e rodapé (`Query time` e `SERVER`). Se o `dig` funcionar mirando o servidor autoritativo mas falhar no recursivo local, o defeito está no cache, no encaminhamento ou no firewall de saída",
      },
    ],
    tools: [
      "`dig` (com `+trace`, `+short`, `@servidor`, tipo de registro `A`/`AAAA`/`MX`/`SOA`/`TXT`)",
      "Resolvedor recursivo Unbound em laboratório para observar cache e TTL decrescente",
      "`tcpdump -nn 'port 53'` para ver o fallback de UDP para TCP quando a flag `TC` aparece",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 1034 — Domain Names: Concepts and Facilities",
        url: "https://www.rfc-editor.org/info/rfc1034",
        free: true,
        lang: "en",
        note: "Define a arquitetura em árvore, delegação, cache e papéis do DNS.",
      },
      {
        kind: "especificacao",
        title: "RFC 1035 — Domain Names: Implementation and Specification",
        url: "https://www.rfc-editor.org/info/rfc1035",
        free: true,
        lang: "en",
        note: "Especifica formato de mensagens, flags (`aa`, `tc`, `rd`, `ra`), tipos de registros e RCODES.",
      },
      {
        kind: "documentacao",
        title: "NLnet Labs — Documentação oficial do Unbound (resolvedor recursivo)",
        url: "https://unbound.docs.nlnetlabs.nl/",
        free: true,
        lang: "en",
        note: "Documentação oficial de resolução recursiva, cache, prefetch e validação DNSSEC.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para decifrar saídas reais (anonimizadas) de `dig` e para treinar planos de migração de TTL antes de trocar registros em produção, conferindo sempre se ela não confundiu `NXDOMAIN` com `SERVFAIL`.",
      prompt:
        "Estou planejando migrar o servidor `partituras.contratempo.example` de um IP de laboratório para outro sem deixar alunos presos no IP antigo, e quero validar meu roteiro de DNS.\n\nSituação atual (números inventados):\n- Registro atual: `partituras.contratempo.example. 86400 IN A 192.0.2.10`\n- Novo IP: `192.0.2.50`\n- Registro `SOA` da zona tem `MINIMUM = 3600`.\n- Janela de migração marcada para sábado às 22h.\n\nMinha proposta de passos:\n[escreva em 4 linhas quando você reduziria o TTL, quando trocaria o registro A e quando voltaria o TTL ao normal]\n\nRevise meu roteiro verificando:\n1. Com quantas horas de antecedência antes de sábado 22h o TTL precisa ser reduzido para que nenhum cache respeitoso ainda tenha o valor de 86400 s?\n2. O que aconteceria se um cliente consultasse um subdomínio novo antes de ele ser criado (efeito do cache negativo e do `MINIMUM = 3600`)?\n3. Quais dois comandos `dig` eu rodo na janela para comparar a resposta direto do autoritativo com a resposta de um recursivo?",
    },
    challenge:
      "Use o comando `dig` no seu terminal Linux (ou WSL) para inspecionar um domínio público real como `nic.br` ou `example.com`: (1) rode `dig +trace example.com A` e anote a cadeia completa de delegação (raiz -> TLD -> autoritativo -> resposta final); (2) consulte `dig nic.br NS`, `dig nic.br MX`, `dig nic.br SOA` e `dig nic.br CAA`; (3) consulte o mesmo registro `A` duas vezes com 5 segundos de intervalo no seu resolvedor padrão e mostre o número do TTL diminuindo no cache; e (4) provoque um `NXDOMAIN` consultando um subdomínio inexistente (`naoexiste-teste.example.com`) e identifique qual registro aparece na `AUTHORITY SECTION` controlando o tempo de cache negativo.",
    mastery: [
      "Descreve o fluxo completo de resolução entre stub, recursivo, servidores raiz, TLD e autoritativo.",
      "Lê flags (`aa`, `ra`, `tc`), RCODES (`NOERROR`, `NXDOMAIN`, `SERVFAIL`, `REFUSED`) e TTL na saída do `dig`.",
      "Diferencia a função e as restrições dos registros `A`, `AAAA`, `CNAME`, `NS`, `MX`, `TXT`, `SRV`, `PTR`, `SOA` e `CAA`.",
      "Explica por que bloquear TCP/53 em firewalls quebra respostas DNS grandes e transferências de zona.",
    ],
    selfCheck: [
      {
        question:
          "Você trocou o IP do registro `A` no servidor autoritativo e reduziu o TTL de `86400` para `60` no MESMO momento. Por que vários usuários continuam acessando o IP antigo por horas?",
        answer:
          "Porque os resolvedores recursivos que já tinham consultado o nome antes da mudança guardaram a resposta antiga junto com o TTL antigo de `86400` segundos (24 horas) e não voltam ao autoritativo para descobrir o novo TTL até o antigo expirar. A redução de TTL precisa ser feita com pelo menos 24 horas de antecedência da troca do IP.",
      },
      {
        question:
          "Qual a diferença prática entre receber `NXDOMAIN` e receber `SERVFAIL` ao consultar um domínio no `dig`?",
        answer:
          "`NXDOMAIN` é uma resposta autoritativa válida dizendo que o domínio existe (ou a zona pai existe), mas aquele nome específico definitivamente não foi cadastrado. Já `SERVFAIL` indica que o resolvedor recursivo não conseguiu obter uma resposta válida — seja porque os servidores autoritativos estão fora do ar, inacessíveis por firewall, ou porque a assinatura DNSSEC falhou na validação.",
      },
      {
        question:
          "Um administrador liberou apenas `UDP/53` no firewall de saída do resolvedor recursivo da `matriz`, bloqueando `TCP/53`. Tudo parece funcionar até certos domínios assinados com DNSSEC falharem aleatoriamente. Por quê?",
        answer:
          "Respostas com registros grandes (como chaves/assinaturas DNSSEC ou muitos registros TXT) excedem o limite seguro do pacote UDP. O servidor autoritativo responde com a flag `TC` (Truncated) pedindo que o resolvedor refaça a consulta por `TCP/53`; como o firewall bloqueou `TCP/53`, a consulta falha em timeout ou `SERVFAIL`.",
      },
    ],
  }),

  defineTopic("rd-dns-operacao-e-dnssec", {
    summary:
      "Separação operacional entre resolvedor recursivo (Unbound) e servidor autoritativo (BIND 9), replicação primário/secundário com SOA serial e NOTIFY, split-horizon, validação criptográfica DNSSEC (RFC 9364), DNS cifrado (DoT/DoH) e delegação no Registro.br.",
    why: "Rodar DNS interno e externo no mesmo processo sem separação expõe a rede a ataques de amplificação e vazamento de nomes internos. Além disso, o DNS clássico trafega sem autenticação nem sigilo: sem DNSSEC um ataque de envenenamento de cache redireciona tráfego silenciosamente, e sem DoT/DoH qualquer ponto no caminho enxerga cada nome consultado. Operar DNS com higiene e criptografia é parte essencial da infraestrutura.",
    subtopics: [
      {
        id: "rd-dns-operacao-e-dnssec--unbound-versus-bind9",
        text: "Uma prática segura é separar papéis em serviços distintos: o Unbound (NLnet Labs) é enxuto, focado em ser resolvedor recursivo com cache, validação DNSSEC e DNS cifrado para os clientes da rede interna; o BIND 9 (ISC) é referência consolidada como servidor autoritativo de zonas completas (e também pode atuar como recursivo, desde que com `recursion` restrita por ACL — nunca deixe um resolvedor aberto para a internet)",
      },
      {
        id: "rd-dns-operacao-e-dnssec--primario-secundario-soa-notify",
        text: "Uma zona autoritativa nunca deve depender de um único servidor. O servidor primário mantém o arquivo mestre da zona; cada alteração exige incrementar o campo `Serial` do registro `SOA` (formato comum `AAAAMMDDNN`, como `2026122801`). Ao recarregar, o primário envia uma mensagem `NOTIFY` aos secundários, que puxam apenas as mudanças via `IXFR` ou a zona inteira via `AXFR` sobre TCP/53, autenticados com chave TSIG",
      },
      {
        id: "rd-dns-operacao-e-dnssec--split-horizon-dns",
        text: "No split-horizon (DNS dividido em visões), o mesmo domínio `contratempo.example` devolve respostas diferentes conforme quem pergunta: clientes internos recebem o IP privado `10.40.40.20` para evitar sair e voltar pela borda, enquanto consultas vindas da internet recebem apenas os serviços públicos (`192.0.2.20`) sem expor nomes internos como `sw-core.contratempo.example`",
      },
      {
        id: "rd-dns-operacao-e-dnssec--dnssec-cadeia-de-confianca",
        text: "O DNSSEC (resumo de boas práticas na RFC 9364) garante autenticidade e integridade das respostas DNS — mas NÃO cifra a consulta — construindo uma cadeia criptográfica da raiz até o domínio. A zona publica suas chaves públicas (`DNSKEY`), assina cada conjunto de registros (`RRSIG`) e publica um resumo (`DS`, Delegation Signer) na zona pai (como `.br`), provando que a chave pertence legitimamente ao domínio",
      },
      {
        id: "rd-dns-operacao-e-dnssec--nsec-nsec3-e-servfail",
        text: "Para provar criptograficamente que um nome NÃO existe sem permitir falsificação, o DNSSEC usa registros `NSEC` (ou `NSEC3`, com hash para dificultar a enumeração direta da zona). Se uma assinatura expira, o `DS` no pai não bate com a `DNSKEY` ou o relógio do resolvedor está errado, o resolvedor validador devolve `SERVFAIL` — derrubando o domínio inteiro para clientes validadores, e por isso o monitoramento de DNSSEC é crítico",
      },
      {
        id: "rd-dns-operacao-e-dnssec--validar-dnssec-com-dig",
        text: "Com `dig +dnssec <dominio>` verifica-se a presença dos registros `RRSIG` e da flag `ad` (Authenticated Data) no cabeçalho devolvido por um resolvedor validador como o Unbound. Comparar `dig <dominio>` com `dig +cd <dominio>` (Checking Disabled, que desliga validação temporariamente) confirma na hora se um `SERVFAIL` está sendo causado por quebra de DNSSEC",
      },
      {
        id: "rd-dns-operacao-e-dnssec--dot-e-doh-privacidade-no-transporte",
        text: "Como o DNSSEC não esconde qual domínio você está consultando, surgiram transportes cifrados entre cliente e resolvedor recursivo: DoT (DNS over TLS, RFC 7858, porta dedicada `TCP/853`) e DoH (DNS over HTTPS, RFC 8484, encapsulado sobre HTTPS `TCP/443`). DoT é fácil de controlar e observar na porta `853` em redes corporativas, enquanto DoH se mistura ao tráfego web comum e exige política clara de gestão de navegadores",
      },
      {
        id: "rd-dns-operacao-e-dnssec--registro-br-e-nic-br",
        text: "No Brasil, domínios sob `.br` são delegados pelo Registro.br (NIC.br), que exige pelo menos dois servidores autoritativos respondendo consistentemente pela zona e oferece publicação direta do registro `DS` para ativar DNSSEC, além de alertas e ferramentas oficiais de teste de delegação e validação de cadeia antes de colocar mudanças no ar",
      },
    ],
    tools: [
      "Unbound (resolvedor recursivo validador com suporte a DoT) em laboratório Linux/Containerlab",
      "BIND 9 (`named`, `named-checkzone`, `named-checkconf`) como autoritativo primário/secundário",
      "`dig +dnssec`, `dig +cd` e `delv` para auditar assinaturas e cadeias DNSSEC",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 9364 — DNS Security Extensions (DNSSEC, BCP 237)",
        url: "https://www.rfc-editor.org/info/rfc9364",
        free: true,
        lang: "en",
        note: "Referência oficial unificada de boas práticas e especificações do DNSSEC.",
      },
      {
        kind: "documentacao",
        title: "BIND 9 Administrator Reference Manual — Zonas, Views e DNSSEC",
        url: "https://bind9.readthedocs.io/",
        free: true,
        lang: "en",
        note: "Manual oficial do BIND 9 cobrindo primário/secundário, `dnssec-policy`, NOTIFY e split-horizon.",
      },
      {
        kind: "documentacao",
        title: "NLnet Labs — Documentação do Unbound (validação DNSSEC e DoT)",
        url: "https://unbound.docs.nlnetlabs.nl/",
        free: true,
        lang: "en",
        note: "Configuração oficial de `auto-trust-anchor-file`, ACLs de recursão e encaminhamento TLS.",
      },
      {
        kind: "documentacao",
        title: "Registro.br — Delegação de domínios `.br` e DNSSEC",
        url: "https://registro.br/",
        free: true,
        lang: "pt-BR",
        note: "Portal oficial do NIC.br com orientações de servidores autoritativos e registro DS no Brasil.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que simule incidentes reais de operação DNS — como serial SOA esquecido sem incrementar ou registro DS desatualizado após troca de chave — e resolva você mesmo o passo de diagnóstico com `dig` antes de conferir a resposta.",
      prompt:
        "Crie um diagnóstico prático em duas partes sobre operação de DNS autoritativo e DNSSEC na zona fictícia `contratempo.example`.\n\nParte 1: O administrador atualizou o registro `A` de `recital.contratempo.example` no BIND 9 primário, mas o servidor secundário continua servindo o IP antigo meia hora depois.\nParte 2: Após girar a chave de assinatura DNSSEC, clientes usando o Unbound interno passaram a receber `SERVFAIL` ao consultar `contratempo.example`.\n\nAntes de dar a solução, liste 4 sintomas em saídas fictícias de `dig` (2 para cada parte) e aguarde eu indicar:\n- O comando exato de diagnóstico (`dig @primario`, `dig +cd`, `dig DS`) para confirmar cada causa.\n- O passo exato de correção segura em cada incidente.\nDepois corrija minha resposta destacando riscos de deixar o servidor como resolvedor aberto.",
    },
    challenge:
      "Monte no laboratório Containerlab do Contratempo uma infraestrutura DNS em dois nós: (1) um servidor BIND 9 autoritativo (`ns1`) servindo a zona `contratempo.example` com registros `SOA`, `NS`, `A` para `matriz.contratempo.example` (`10.40.255.1`), `sala.contratempo.example` (`10.40.10.11`) e `piano.contratempo.example` (`10.42.10.11`), validando o arquivo com `named-checkzone`; e (2) um resolvedor Unbound (`dns-rec`, `10.40.30.53`) permitindo consultas apenas de `10.40.0.0/16` e encaminhando a zona `contratempo.example` para `ns1`. Prove com `dig` que `sala` resolve `piano.contratempo.example`, que um host fora da ACL recebe `REFUSED` e, em paralelo contra um domínio público assinado (como `nic.br` ou `registro.br`), rode `dig +dnssec` e aponte a flag `ad` e os registros `RRSIG` e `DNSKEY`.",
    mastery: [
      "Separa responsabilidades entre resolvedor recursivo restrito (Unbound) e servidor autoritativo (BIND 9).",
      "Explica a replicação primário/secundário com incremento do SOA serial, NOTIFY e AXFR/IXFR.",
      "Traça a cadeia de confiança do DNSSEC (`DS` -> `DNSKEY` -> `RRSIG`) e usa `dig +cd` para isolar `SERVFAIL` de validação.",
      "Compara DNSSEC (autenticidade), DoT (sigilo na porta 853) e DoH (sigilo sobre HTTPS) com seus impactos na rede.",
    ],
    selfCheck: [
      {
        question:
          "Ativar DNSSEC no domínio `contratempo.example` impede que o provedor de internet ou alguém no Wi-Fi enxergue quais sites os alunos estão consultando?",
        answer:
          "Não. O DNSSEC assina digitalmente as respostas para garantir autenticidade e integridade (evitar falsificação), mas tanto a pergunta quanto a resposta continuam trafegando em texto claro se usarem DNS tradicional na porta 53. Para cifrar o transporte da consulta contra escuta no caminho é preciso usar DoT (porta 853) ou DoH (HTTPS).",
      },
      {
        question:
          "Um domínio começou a devolver `SERVFAIL` para clientes atrás do Unbound, mas ao rodar `dig +cd <dominio>` o endereço IP volta normalmente. O que esse teste acabou de provar?",
        answer:
          "Provou que o servidor autoritativo está respondendo e a rede está alcançável, mas a validação criptográfica DNSSEC falhou (`+cd` desativa a checagem de assinatura). As causas típicas são assinatura `RRSIG` expirada, registro `DS` na zona pai incompatível com a `DNSKEY` atual ou relógio desalinhado no servidor resolvedor.",
      },
      {
        question:
          "Por que deixar um servidor DNS recursivo respondendo para qualquer IP da internet (open resolver) é um erro operacional grave?",
        answer:
          "Porque invasores falsificam o IP de origem de consultas UDP pequenas (IP spoofing) e usam o open resolver para disparar respostas DNS dezenas de vezes maiores contra vítimas, transformando o servidor da organização em amplificador de ataques DDoS e saturando o próprio enlace.",
      },
    ],
  }),

  defineTopic("rd-nat-pat-e-cgnat", {
    summary:
      "Tradução de endereços NAT 1:1, NAT dinâmico, PAT/masquerade, tabela de estados `conntrack` e esgotamento de portas, DNAT com hairpin NAT, CGNAT na faixa `100.64.0.0/10`, alocação determinística e guarda de registros no Brasil.",
    why: "Com o esgotamento dos endereços IPv4 públicos, redes internas costumam usar blocos privados RFC 1918 para sair à internet por meio de tradução de endereços e portas. Saber como o roteador reescreve IPs, gerencia a tabela `conntrack` e organiza logs sob CGNAT evita bloqueios misteriosos por falta de portas, acesso quebrado por hairpin NAT e descumprimento da legislação brasileira de rastreabilidade.",
    subtopics: [
      {
        id: "rd-nat-pat-e-cgnat--nat-estatico-dinamico-e-pat",
        text: "O NAT (Network Address Translation, RFC 3022) reescreve endereços IP na borda entre a rede privada e a rede pública: o NAT estático (1:1) mapeia um IP privado fixo a um IP público fixo; o NAT dinâmico empresta IPs de um pool público 1 para 1; já o PAT (Port Address Translation, NAPT ou `masquerade` no Linux) traduz vários hosts privados para UM mesmo IP público diferenciando cada fluxo pela porta de origem",
      },
      {
        id: "rd-nat-pat-e-cgnat--conntrack-e-limite-de-portas",
        text: "Para devolver as respostas ao cliente interno certo, o roteador NAT guarda cada sessão ativa na tabela de rastreamento de conexões (`conntrack` no Linux, inspecionada com `conntrack -L` ou `/proc/net/nf_conntrack`). Como existem até 64.512 portas não privilegiadas (`1024–65535`) por IP público para um mesmo destino e protocolo, redes grandes atrás de um único IP podem esgotar portas ou lotar `nf_conntrack_max`, derrubando novas conexões",
      },
      {
        id: "rd-nat-pat-e-cgnat--snat-dnat-e-port-forwarding",
        text: "O SNAT (Source NAT) altera o endereço de ORIGEM na saída (pós-roteamento), escondendo `10.40.10.11` atrás de `192.0.2.1` ao falar com a internet. O DNAT (Destination NAT / port forwarding) altera o endereço e/ou porta de DESTINO na entrada (pré-roteamento), direcionando acessos externos para `192.0.2.20:443` até o servidor interno `10.40.40.20:443`",
      },
      {
        id: "rd-nat-pat-e-cgnat--hairpin-nat-nat-loopback",
        text: "Um tropeço clássico acontece quando um equipamento tenta acessar um servidor NA MESMA SUB-REDE usando o IP público `192.0.2.20` (por exemplo, uma estação da VLAN 40 acessando `10.40.40.20` via `192.0.2.20`, ou `sala` `10.40.10.11` acessando um servidor local na VLAN 10 como `10.40.10.20` publicado por DNAT). O roteador traduz o destino para o servidor interno, mas o servidor vê a origem na mesma LAN e responde diretamente em camada 2 sem voltar pelo roteador; o cliente descarta a resposta porque esperava retorno de `192.0.2.20`. Resolve-se com split-horizon DNS (preferível) ou Hairpin NAT (aplicando SNAT também nesse retorno)",
      },
      {
        id: "rd-nat-pat-e-cgnat--nat-no-linux-com-nftables",
        text: 'No Linux moderno, o `nftables` realiza NAT em cadeias ligadas aos ganchos `prerouting` (DNAT) e `postrouting` (SNAT/`masquerade`). Exemplo de saída na borda da `matriz`: `ip saddr 10.40.0.0/16 oifname "eth0" snat to 192.0.2.1` (mais previsível que `masquerade` quando o IP público é fixo, evitando reconsultas a cada pacote)',
      },
      {
        id: "rd-nat-pat-e-cgnat--cgnat-e-faixa-rfc6598",
        text: "Quando provedores de internet não têm IPv4 público para cada residência, aplicam CGNAT (Carrier-Grade NAT, também chamado NAT444): entregam ao roteador do assinante um endereço da faixa compartilhada `100.64.0.0/10` (RFC 6598) e traduzem centenas de assinantes para poucos IPs públicos na borda do provedor. Isso impede abrir portas de entrada em IPv4 no assinante e exige planejamento cuidadoso de portas por usuário",
      },
      {
        id: "rd-nat-pat-e-cgnat--alocacao-deterministica-rfc7422",
        text: "Registrar cada conexão individual num CGNAT de provedor gera terabytes de logs por dia. A alocação determinística (RFC 7422) reduz radicalmente esse volume atribuindo a cada assinante um bloco fixo e calculável de portas externas em determinado IP público (por exemplo, 1.024 ou 2.048 portas por assinante) por fórmula matemática ou blocos PBA (Port Block Allocation), registrando apenas o bloco alocado",
      },
      {
        id: "rd-nat-pat-e-cgnat--marco-civil-e-logs-no-brasil",
        text: "No Brasil (consulta em 12/2026), o art. 13 da Lei nº 12.965/2014 (Marco Civil da Internet) obriga o administrador de sistema autônomo (provedor de conexão) a manter registros de conexão sob sigilo por 1 ano, disponibilizando-os somente mediante ordem judicial (com exceções e cautelares de guarda estendida previstas em lei); provedores de aplicação seguem regra própria no art. 15 (prazo de 6 meses), e redes internas sem sistema autônomo próprio ficam fora do escopo do art. 13. Sob CGNAT, embora o texto original de 2014 não citasse literalmente a porta lógica, a jurisprudência consolidada do STJ (como no REsp 1.784.156/SP) e as boas práticas do NIC.br exigem registrar também a porta lógica de origem e carimbo temporal preciso em UTC para individualizar o assinante — motivo adicional para acelerar a adoção do IPv6",
      },
    ],
    tools: [
      "`nftables` (`nft list ruleset`) no Linux para configurar SNAT, masquerade e DNAT no laboratório",
      "`conntrack -L` (pacote `conntrack-tools`) para observar traduções ativas na tabela de estados",
      "`tcpdump` simultâneo na interface interna e externa do roteador de borda para provar a reescrita de IP/porta",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 3022 — Traditional IP Network Address Translator (NAT e NAPT)",
        url: "https://www.rfc-editor.org/info/rfc3022",
        free: true,
        lang: "en",
        note: "Define NAT básico, NAPT/PAT e implicações para protocolos que embutem IPs na carga útil.",
      },
      {
        kind: "especificacao",
        title: "RFC 6598 — IANA-Reserved IPv4 Prefix for Shared Address Space (100.64.0.0/10)",
        url: "https://www.rfc-editor.org/info/rfc6598",
        free: true,
        lang: "en",
        note: "Especifica o bloco reservado para operar CGNAT sem colidir com RFC 1918.",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas Práticas de CGNAT e Transição para IPv6 no Brasil",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
        note: "Orientações técnicas em português sobre dimensionamento de portas, logging e CGNAT determinístico.",
      },
      {
        kind: "documentacao",
        title: "Wiki oficial do nftables — Performing Network Address Translation (NAT)",
        url: "https://wiki.nftables.org/",
        free: true,
        lang: "en",
        note: "Sintaxe oficial de cadeias `prerouting`/`postrouting`, `snat`, `dnat` e `masquerade`.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para verificar cálculos de razão de compartilhamento de CGNAT (assinantes por IP público e portas por assinante) e para revisar regras `nftables` de SNAT/DNAT antes de aplicá-las no laboratório.",
      prompt:
        "Estou dimensionando um bloco de CGNAT determinístico de estudo e revisando regras `nftables` de borda.\n\nParâmetros inventados:\n- Pool público disponível para CGNAT: `192.0.2.0/26` (64 IPs públicos).\n- Número de assinantes simultâneos previstos: 2.048 assinantes.\n- Faixa de portas alocáveis por IP público: `1024` a `65535` (`64.512` portas).\n\nResponda passo a passo:\n1. Qual a razão de assinantes por IP público e quantas portas TCP/UDP fixas cabem para cada assinante?\n2. Esse número de portas por assinante é confortável para navegação moderna com múltiplas abas e celulares na mesma casa? Que sintoma aparece se um assinante estourar a cota?\n3. Escreva um bloco mínimo de `nftables` (sem credenciais) fazendo SNAT da rede `10.40.0.0/16` para `192.0.2.1` na interface `eth0` e DNAT de `192.0.2.20:443` para `10.40.40.20:443`.\n4. Por que o relógio sincronizado em UTC é obrigatório nos logs desse CGNAT?",
    },
    challenge:
      "No laboratório Containerlab do Contratempo, configure o roteador `matriz` para fazer SNAT (com `nftables`) traduzindo a rede interna `10.40.10.0/24` para o IP de documentação externo `198.51.100.1` na interface voltada ao nó `provedora` (`198.51.100.0/31`). A partir de `sala` (`10.40.10.11`), abra uma conexão TCP ou `ping` até um servidor simulado em `provedora` (`203.0.113.10`). Capture os pacotes ao mesmo tempo na interface interna (`eth4.10`) e na externa (`eth0`) de `matriz`, mostre a entrada gerada em `conntrack -L` e escreva uma análise curta explicando: (1) qual IP e porta mudaram entre a entrada e a saída; (2) como o roteador sabe devolver a resposta exatamente para `10.40.10.11`; e (3) por que `provedora` nunca precisa ter rota para `10.40.10.0/24`.",
    mastery: [
      "Diferencia NAT 1:1, NAT dinâmico, PAT (`snat`/`masquerade`) e DNAT na borda da rede.",
      "Lê a tabela `conntrack` no Linux e diagnostica esgotamento de portas ou da tabela de estados.",
      "Explica a causa do problema de hairpin NAT e compara a solução via split-horizon DNS com NAT loopback.",
      "Descreve o funcionamento do CGNAT (`100.64.0.0/10`), alocação determinística (RFC 7422) e requisitos de guarda de logs com porta lógica de origem no Brasil.",
    ],
    selfCheck: [
      {
        question:
          "Por que o provedor usa `100.64.0.0/10` (RFC 6598) no enlace até o roteador do assinante em vez de usar `192.168.0.0/16` ou `10.0.0.0/8`?",
        answer:
          "Porque roteadores residenciais e corporativos costumam usar `192.168.x.x` ou `10.x.x.x` na rede interna (LAN). Se o provedor entregasse o mesmo bloco na interface externa (WAN), o roteador do cliente teria sub-redes sobrepostas entre LAN e WAN e quebraria o roteamento local. O bloco `100.64.0.0/10` foi reservado exclusivamente para evitar essa colisão.",
      },
      {
        question:
          "Se um equipamento interno em `10.40.10.11` acessa o IP público do próprio servidor web interno (`192.0.2.20`) na mesma VLAN, por que a conexão trava sem Hairpin NAT nem split-horizon DNS?",
        answer:
          "O pacote vai de `10.40.10.11` ao gateway, que traduz o destino para o IP privado do servidor (por exemplo `10.40.10.20`), mantendo a origem `10.40.10.11`. O servidor responde diretamente na camada 2 para `10.40.10.11` sem passar de volta pelo gateway; como o cliente abriu o `SYN` para `192.0.2.20` e recebeu um `SYN+ACK` vindo de `10.40.10.20`, sua pilha TCP descarta o pacote como inválido.",
      },
      {
        question:
          "Sob CGNAT, por que guardar apenas o IP público traduzido e o horário no log do provedor não basta para atender uma ordem judicial baseada no Marco Civil da Internet?",
        answer:
          "Porque dezenas ou centenas de assinantes compartilham aquele mesmo IP público no mesmo segundo. Sem a porta lógica de origem (junto com protocolo e timestamp preciso sincronizado em UTC), o provedor não consegue individualizar qual assinante abriu aquela sessão específica.",
      },
    ],
  }),

  defineTopic("rd-ntp-e-sincronismo", {
    summary:
      "Por que relógios desalinhados quebram TLS, DNSSEC, RPKI e correlação de logs, a hierarquia de estratos NTP (Stratum 0 a 15), offset, jitter e drift, ajuste suave (`slew`) versus salto (`step`), sincronismo com NTP.br via `chrony`, NTS e PTP.",
    why: "Poucos problemas passam tão despercebidos quanto um relógio atrasado cinco minutos num roteador ou servidor. De repente certificados TLS válidos acusam erro, respostas DNSSEC falham com `SERVFAIL`, eventos de queda no syslog não batem entre `matriz` e `farol`, e logs de CGNAT perdem valor probatório. Sincronizar toda a malha com precisão e segurança é um alicerce silencioso da operação de redes.",
    subtopics: [
      {
        id: "rd-ntp-e-sincronismo--o-que-quebra-sem-hora-certa",
        text: "Relógios desalinhados causam falhas em cascata: validação de janelas de validade em certificados TLS e assinaturas DNSSEC/RPKI recusa dados legítimos; protocolos de autenticação como Kerberos e tokens TOTP falham; e durante um incidente no anel do Contratempo, comparar logs de `matriz`, `olaria` e `farol` com horários defasados torna impossível saber qual evento aconteceu primeiro",
      },
      {
        id: "rd-ntp-e-sincronismo--hierarquia-stratum-0-a-15",
        text: "O NTP (Network Time Protocol, RFC 5905, sobre `UDP/123`) organiza fontes de tempo em camadas chamadas estratos (Stratum): Stratum 0 são relógios físicos de referência (relógios atômicos ou receptores GNSS/GPS); Stratum 1 são servidores ligados diretamente a um Stratum 0; Stratum 2 sincronizam com Stratum 1 pela rede, e assim por diante até Stratum 15 (`Stratum 16` significa relógio não sincronizado)",
      },
      {
        id: "rd-ntp-e-sincronismo--offset-delay-jitter-e-drift",
        text: "O NTP troca quatro carimbos de tempo (`T1` a `T4`) para compensar o atraso da rede e calcular quatro métricas: `offset` (diferença atual entre o relógio local e a referência), `delay` (RTT até o servidor), `jitter` (variação estatística entre medições seguidas — alta variação degrada a precisão) e `drift` (velocidade com que o cristal do computador naturalmente adianta ou atrasa em partes por milhão)",
      },
      {
        id: "rd-ntp-e-sincronismo--slew-versus-step",
        text: "Para corrigir pequenos desvios, o cliente NTP aplica `slew`: acelera ou desacelera levemente o relógio do sistema até alcançar a hora certa sem nunca voltar no tempo (evitando quebrar bancos de dados, cronômetros e ordem de logs). Quando o desvio é grande (por exemplo na partida da máquina), aplica-se `step`, pulando o relógio de uma vez só",
      },
      {
        id: "rd-ntp-e-sincronismo--ntp-br-e-arquitetura-interna",
        text: "No Brasil, o projeto oficial NTP.br (mantido pelo NIC.br com relógios atômicos e referência à Hora Legal Brasileira do Observatório Nacional) oferece servidores gratuitos públicos no pool geral `pool.ntp.br` (além dos servidores Stratum 1 dedicados `a.st1.ntp.br`, `b.st1.ntp.br`, etc., que suportam NTS). Em redes corporativas como o Contratempo, 2 ou 3 servidores internos sincronizam com o NTP.br (sempre em UTC), e todos os switches, roteadores e estações sincronizam com esses servidores internos",
      },
      {
        id: "rd-ntp-e-sincronismo--operacao-com-chrony-no-linux",
        text: "O `chrony` é a implementação padrão moderna de NTP no Linux: converge muito rápido, lida bem com máquinas virtuais/notebooks suspensos e mede drift com precisão. Os comandos de conferência são `chronyc tracking` (mostra Stratum, referência, offset e frequência de drift) e `chronyc sources -v` (lista cada fonte, alcance octal `377` = 8 últimas sondas bem-sucedidas e marca `*` na fonte selecionada)",
      },
      {
        id: "rd-ntp-e-sincronismo--nts-autenticacao-moderna-do-ntp",
        text: "O NTP clássico trafega sem autenticação, permitindo que um intermediário manipule o relógio de um roteador para aceitar certificados expirados ou derrubar DNSSEC. O NTS (Network Time Security, RFC 8915) resolve isso negociando chaves via TLS (porta `TCP/4460`) e autenticando criptograficamente cada pacote NTP (`UDP/123`), já suportado diretamente no `chrony` e em servidores públicos compatíveis",
      },
      {
        id: "rd-ntp-e-sincronismo--quando-ntp-nao-basta-ptp-ieee1588",
        text: "O NTP alcança precisão de milissegundos na internet e sub-milissegundo em LANs limpas — mais que suficiente para roteadores, logs e serviços web. Quando a aplicação exige precisão de microssegundos ou nanossegundos (como áudio profissional distribuído via AES67/Dante no estúdio de gravação da `matriz`, telecomunicações 5G ou bolsas financeiras), entra o PTP (Precision Time Protocol, IEEE 1588) com carimbo de tempo em hardware nas placas e switches",
      },
    ],
    tools: [
      "`chrony` (`chronyc tracking`, `chronyc sources -v`, `chronyc sourcestats`) no Linux",
      "Servidores públicos do NTP.br (`pool.ntp.br`) configurados com `iburst` e UTC",
      "Checagem de fuso e relógio com `timedatectl` no Linux (sempre mantendo hardware/logs em UTC)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 5905 — Network Time Protocol Version 4 (NTPv4)",
        url: "https://www.rfc-editor.org/info/rfc5905",
        free: true,
        lang: "en",
        note: "Define estratos, cálculo de offset/delay com 4 timestamps e algoritmos de seleção de fontes.",
      },
      {
        kind: "documentacao",
        title: "NTP.br (NIC.br) — Hora Legal Brasileira e guias de configuração",
        url: "https://ntp.br/",
        free: true,
        lang: "pt-BR",
        note: "Referência oficial no Brasil com servidores públicos Stratum 1/2 e boas práticas de configuração.",
      },
      {
        kind: "documentacao",
        title: "Chrony — Documentação oficial (`chrony.conf`, `chronyc` e NTS)",
        url: "https://chrony-project.org/",
        free: true,
        lang: "en",
        note: "Manual completo de configuração de clientes, servidores locais e Network Time Security.",
      },
    ],
    ai: {
      strategy:
        "Cole saídas reais de `chronyc sources -v` e `chronyc tracking` e tente interpretar sozinho a coluna `Reach` (em octal), os símbolos `^*`, `^+`, `^-`, `^?` e o `System time` antes de pedir à IA que revise sua leitura.",
      prompt:
        "Inspecionei o sincronismo NTP de um roteador Linux usando `chronyc` e quero conferir se minha leitura dos campos está correta.\n\nSaída capturada no laboratório (IPs de documentação):\n```\n[cole aqui a saída de chronyc tracking e chronyc sources -v]\n```\n\nMinha interpretação:\n- Fonte principal escolhida: [qual linha tem `^*`]\n- Se todas as últimas 8 sondas responderam: [interprete o valor octal de `Reach`]\n- Desvio atual (`System time` / `Last offset`): [em ms ou µs]\n\nConfirme minha leitura, explique o que significaria ver `Reach = 0` ou `Stratum = 16`, e revise um trecho mínimo de `/etc/chrony/chrony.conf` para sincronizar o Contratempo com `pool.ntp.br` usando `iburst` e permitindo apenas `10.40.0.0/16` como clientes internos.",
    },
    challenge:
      "Configure (ou inspecione no seu Linux/WSL/VM) o cliente `chrony` apontando para `pool.ntp.br` com a opção `iburst` e `makestep 1.0 3`. Rode `timedatectl`, `chronyc tracking` e `chronyc sources -v` e entregue uma ficha técnica curta respondendo: (1) qual o Stratum atual da sua máquina e qual servidor foi marcado com `^*`; (2) o que o número octal na coluna `Reach` indica sobre a estabilidade da rede até os servidores NTP; (3) por que `makestep 1.0 3` permite salto (`step`) apenas nas três primeiras atualizações e depois exige ajuste suave (`slew`); e (4) por que o estúdio de gravação multicanal da `matriz` precisaria de PTP (IEEE 1588) se exigir sincronismo abaixo de 10 microssegundos entre interfaces de áudio.",
    mastery: [
      "Explica o impacto de relógio dessincronizado em TLS, DNSSEC, RPKI, autenticação e correlação de logs.",
      "Interpreta Stratum, offset, jitter, drift, `Reach` octal e seleção de fontes no `chronyc tracking` e `chronyc sources -v`.",
      "Distingue ajuste suave (`slew`) de salto (`step`) e projeta uma hierarquia NTP interna sincronizada ao NTP.br em UTC.",
      "Identifica quando habilitar NTS para autenticar NTP e quando migrar de NTP para PTP (IEEE 1588).",
    ],
    selfCheck: [
      {
        question:
          "Por que a documentação recomenda configurar pelo menos 3 ou 4 servidores NTP independentes no cliente em vez de apenas 2?",
        answer:
          "Com apenas 2 servidores, se um deles começar a anunciar a hora errada (falseticker), o cliente não consegue saber qual dos dois está mentindo. Com 3 ou mais fontes independentes, o algoritmo de interseção do NTP identifica e descarta a fonte divergente mantendo sincronismo com a maioria consistente.",
      },
      {
        question:
          "Na saída de `chronyc sources -v`, uma fonte aparece com `Reach = 377` e outra com `Reach = 0`. O que esses números querem dizer?",
        answer:
          "`Reach` é um registrador de 8 bits exibido em base octal representando as últimas 8 tentativas de consulta. `377` em octal corresponde a `11111111` em binário, provando que todas as últimas 8 sondas tiveram resposta. `0` (`00000000`) indica que nenhuma sonda obteve resposta — típico de firewall bloqueando `UDP/123` ou servidor fora do ar.",
      },
      {
        question:
          "Por que roteadores e servidores de rede devem manter o relógio e os logs em UTC em vez de usar horário local com variações de fuso?",
        answer:
          "UTC é contínuo e universal: não sofre saltos para trás nem repetições de hora em mudanças de fuso ou horário de verão, e permite correlacionar instantaneamente eventos entre unidades em fusos diferentes, provedores externos, certificados TLS e requisições legais de logs de CGNAT sem risco de erro de conversão.",
      },
    ],
  }),

  defineTopic("rd-balanceamento-l4-e-l7", {
    summary:
      "Distribuição de tráfego entre múltiplos servidores em camada 4 (incluindo Direct Server Return) e camada 7 (terminação TLS, `X-Forwarded-For` e PROXY Protocol), algoritmos de escolha, health checks ativos/passivos, HAProxy, Envoy e anycast com BGP.",
    why: "Quando o portal de partituras ou o servidor de transmissão de recitais do Contratempo roda em uma única máquina, qualquer atualização ou falha de disco tira o serviço do ar. O balanceador de carga esconde vários servidores atrás de um único endereço virtual, remove automaticamente instâncias doentes e permite escalar horizontalmente — mas escolher entre camada 4 e camada 7 altera completamente desempenho, preservação do IP real do cliente e visibilidade.",
    subtopics: [
      {
        id: "rd-balanceamento-l4-e-l7--camada-4-versus-camada-7",
        text: "Um balanceador L4 encaminha conexões olhando apenas IPs e portas TCP/UDP (sem abrir HTTP nem decifrar TLS), oferecendo altíssima taxa de pacotes e latência mínima para qualquer protocolo. Um balanceador L7 (proxy reverso) termina a conexão TCP e o TLS, inspeciona caminho HTTP, cabeçalho `Host` ou cookies e abre uma nova conexão até o backend certo — permitindo rotear `/partituras` para um grupo e `/recitais` para outro",
      },
      {
        id: "rd-balanceamento-l4-e-l7--dsr-direct-server-return",
        text: "No modo L4 DSR (Direct Server Return), apenas os pacotes de ENTRADA passam pelo balanceador (que reescreve o MAC de destino ou encapsula sem mudar o IP virtual de destino); o servidor backend tem o VIP configurado na loopback e devolve a resposta diretamente ao cliente pelo roteador. Como respostas de vídeo e áudio são muito maiores que os pedidos, o DSR evita que o balanceador vire gargalo de saída",
      },
      {
        id: "rd-balanceamento-l4-e-l7--preservar-ip-do-cliente-xff-e-proxy-protocol",
        text: "Em balanceamento L7 ou L4 com SNAT, o servidor backend enxerga o IP do balanceador como origem em vez do IP real do cliente, atrapalhando logs e controle de acesso. Em HTTP resolve-se inserindo cabeçalhos confiáveis como `X-Forwarded-For` ou `Forwarded` (descartando valores forjados vindos da internet); em protocolos TCP genéricos ou TLS passthrough usa-se o PROXY Protocol (criado pelo HAProxy) para prefixar a 5-tupla original",
      },
      {
        id: "rd-balanceamento-l4-e-l7--algoritmos-de-distribuicao",
        text: "A escolha do backend segue o perfil da carga: `round-robin` alterna em sequência (com pesos para máquinas diferentes); `least-connections` envia ao servidor com menos sessões abertas (ideal quando pedidos têm durações muito distintas); `source-ip hash` ou hash consistente fixa um cliente ou chave no mesmo backend para melhorar taxa de acerto em cache sem depender de sessão central",
      },
      {
        id: "rd-balanceamento-l4-e-l7--health-checks-ativos-e-passivos",
        text: "Balancear sem checar saúde só distribui erros. Health checks ativos testam periodicamente cada backend — mas testar apenas abertura de porta TCP (`L4`) não detecta uma aplicação travada devolvendo HTTP 500; checagens HTTP (`GET /healthz` esperando `200 OK`) com limiares `rise`/`fall` evitam oscilações (flapping). Checagens passivas (detecção de outliers) retiram rapidamente um backend que começa a devolver erros em tráfego real",
      },
      {
        id: "rd-balanceamento-l4-e-l7--haproxy-e-envoy",
        text: "Duas ferramentas abertas dominam a operação moderna: o HAProxy é célebre pela eficiência, simplicidade de configuração em blocos `frontend`/`backend`, suporte sólido a L4 (`mode tcp`), L7 (`mode http`), PROXY Protocol e página de estatísticas; o Envoy Proxy (projeto CNCF) traz configuração dinâmica por API (xDS), suporte avançado a HTTP/2, HTTP/3/QUIC, gRPC e telemetria detalhada para ambientes distribuídos",
      },
      {
        id: "rd-balanceamento-l4-e-l7--evitar-ponto-unico-de-falha-no-balanceador",
        text: "Colocar dois servidores web atrás de UM único balanceador apenas move o ponto único de falha. Em produção, implanta-se um par de balanceadores compartilhando o IP virtual via VRRP/Keepalived (ativo/passivo na mesma rede local, visto no Quadro 6) ou vários balanceadores anunciando o mesmo IP `/32` via BGP + ECMP (ativo/ativo em escala)",
      },
      {
        id: "rd-balanceamento-l4-e-l7--anycast-com-bgp",
        text: "Em escala geográfica (como os servidores raiz do DNS, CDNs e grandes portais), o anycast (RFC 4786) anuncia o MESMO prefixo IP a partir de múltiplos locais diferentes usando BGP. O roteamento da internet encaminha cada usuário automaticamente para a instância topologicamente mais próxima, reduzindo latência e absorvendo quedas regionais ou picos de tráfego (os detalhes de BGP entram no Quadro 7)",
      },
    ],
    tools: [
      "HAProxy (`haproxy -c -f` para validar sintaxe e `mode tcp` / `mode http`) em laboratório Linux",
      "Envoy Proxy para comparar configuração estática/dinâmica e observabilidade L7",
      "`curl -I` e `ss -tan` para confirmar distribuição entre backends e preservação de `X-Forwarded-For`",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "HAProxy — Documentação oficial de configuração (L4, L7, health checks e PROXY Protocol)",
        url: "https://docs.haproxy.org/",
        free: true,
        lang: "en",
        note: "Referência oficial dos modos `tcp`/`http`, algoritmos `leastconn`/`roundrobin` e `option httpchk`.",
      },
      {
        kind: "documentacao",
        title: "Envoy Proxy — Arquitetura de Balanceamento de Carga e Health Checking",
        url: "https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancing",
        free: true,
        lang: "en",
        note: "Explica algoritmos de distribuição, prioridade de zonas e detecção de outliers.",
      },
      {
        kind: "especificacao",
        title: "RFC 4786 — Operation of Anycast Services (BCP 126)",
        url: "https://www.rfc-editor.org/info/rfc4786",
        free: true,
        lang: "en",
        note: "Boas práticas oficiais para distribuir serviços críticos como DNS usando anycast sobre BGP.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar configurações de HAProxy ou Envoy e testar cenários de falha (como backend travado devolvendo 503 ou cabeçalho `X-Forwarded-For` falsificado), sempre validando a sintaxe gerada com `haproxy -c -f` no laboratório.",
      prompt:
        "Escrevi uma configuração de HAProxy para balancear dois servidores de partituras (`10.40.40.21:8080` e `10.40.40.22:8080`) atrás de um frontend na `matriz` (`10.40.40.20:80`) e quero uma revisão focada em produção.\n\nMeu `haproxy.cfg` (sem senhas nem chaves reais):\n```\n[cole aqui seus blocos defaults, frontend e backend]\n```\n\nAnalise quatro pontos:\n1. Os timeouts (`connect`, `client`, `server`) estão definidos para evitar conexões penduradas?\n2. O health check confere uma rota HTTP real (`/healthz`) com `inter`, `fall` e `rise` coerentes, ou apenas abre TCP?\n3. A configuração protege contra um cliente malicioso enviando um `X-Forwarded-For` falso antes de repassar o IP real?\n4. Como essa arquitetura mudaria se o tráfego principal fosse streaming pesado de vídeo (onde DSR faz sentido) em vez de páginas HTTP?",
    },
    challenge:
      "No laboratório Containerlab (ou em três contêineres Docker locais), suba dois backends HTTP mínimos em Python na porta `8080` usando `http.server.BaseHTTPRequestHandler` (um micro-script de 5 linhas cujo `do_GET` imprime `self.headers.get('X-Forwarded-For')` com `flush=True` e responde `200 OK` com o corpo `srv-a` ou `srv-b`, já que `python3 -m http.server` não registra cabeçalhos HTTP) atrás de um nó HAProxy em `mode http` com `balance roundrobin`, `option httpchk GET /`, `fall 2 rise 2` e `option forwardfor`. Execute 6 requisições `curl -s` em sequência mostrando a alternância entre `srv-a` e `srv-b`, confira no terminal dos backends que o IP real do cliente chegou no cabeçalho `X-Forwarded-For`, pare o processo em `srv-a`, confirme que as requisições seguintes vão sem erro para `srv-b` e, por fim, explique em um parágrafo quando você trocaria esse desenho para L4 DSR.",
    mastery: [
      "Compara balanceamento L4 (incluindo DSR) e L7 (terminação TLS, roteamento por conteúdo) escolhendo o adequado a cada carga.",
      "Preserva o IP real do cliente usando `X-Forwarded-For` sanitizado (L7) ou PROXY Protocol (L4/TCP).",
      "Configura algoritmos (`roundrobin`, `leastconn`, hash) e health checks de aplicação no HAProxy ou Envoy.",
      "Explica como eliminar o ponto único de falha do balanceador e como anycast sobre BGP distribui serviços globalmente.",
    ],
    selfCheck: [
      {
        question:
          "Você configurou um balanceador L4 que checa apenas abertura TCP na porta 8080. Um dos dois servidores travou o banco de dados e começou a responder HTTP 500 instantaneamente, mas o balanceador continua mandando metade dos clientes para ele. Por quê?",
        answer:
          "Porque a checagem L4 verifica somente se o kernel do backend completa o 3-way handshake TCP na porta 8080 — o que continua funcionando mesmo quando a aplicação interna falha com HTTP 500. Para retirar automaticamente a instância doente, é preciso usar health check em camada 7 (`GET /healthz` validando status `200`) ou detecção passiva de erros.",
      },
      {
        question:
          "No balanceamento L4 com Direct Server Return (DSR), por que o tráfego de vídeo consegue escalar muito mais que no balanceamento L7 tradicional?",
        answer:
          "Porque no DSR apenas os pequenos pacotes de pedido entram pelo balanceador; os pacotes volumosos de resposta saem diretamente dos servidores backend para o roteador rumo ao cliente sem atravessar o balanceador na volta. Assim, a capacidade de saída agregada escala com o número de backends, e não com a placa do balanceador.",
      },
      {
        question:
          "Um desenvolvedor confia cegamente no primeiro IP do cabeçalho `X-Forwarded-For` recebido atrás de um proxy L7 que apenas acrescenta o IP do cliente sem limpar o cabeçalho anterior. Qual o risco?",
        answer:
          "Qualquer cliente externo pode enviar na requisição um cabeçalho `X-Forwarded-For: 10.40.10.1` forjado. Se o balanceador apenas anexar o IP real no fim sem sobrescrever ou descartar o cabeçalho vindo da borda não confiável, a aplicação que ler o primeiro valor da lista será enganada sobre a origem real do pedido.",
      },
    ],
  }),
];
