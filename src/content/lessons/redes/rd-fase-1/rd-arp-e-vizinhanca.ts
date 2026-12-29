import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-arp-e-vizinhanca",
  opening:
    "Na sala de aula da `matriz` do Contratempo, você dispara `ping 10.40.10.99` a partir do computador `sala` (`10.40.10.11/24`) e recebe a mensagem `From 10.40.10.11 Destination Host Unreachable`. Por que o erro veio do seu PRÓPRIO endereço IP e o que aconteceu antes mesmo de o pacote sair pela placa de rede? Tudo passa pela resolução ARP e pela tabela de vizinhos.",
  goal: "No fim você explica o ciclo ARP Request/Reply, distingue quando o host resolve o destino final ou o gateway, interpreta os estados do `ip neigh` e implementa `simular_resolucao_arp` em Python.",
  chapters: [
    {
      id: "ponte-l3-l2-e-troca-arp",
      title: "A ponte entre IPv4 e MAC: ARP Request e ARP Reply",
      covers: [
        "rd-arp-e-vizinhanca--problema-que-arp-resolve",
        "rd-arp-e-vizinhanca--request-broadcast-e-reply-unicast",
      ],
      blocks: [
        {
          k: "texto",
          text: "Saber o endereço IPv4 do destinatário não basta para colocar um quadro Ethernet no cabo: a placa de rede exige 48 bits de endereço MAC de destino para montar o cabeçalho de camada 2. O ARP (Address Resolution Protocol, especificado na RFC 826) resolve exatamente essa ponte entre a camada 3 e a camada 2 dentro de um mesmo segmento local IPv4, descobrindo qual MAC pertence a determinado IPv4 e guardando o resultado em memória (tabela ou cache ARP).",
        },
        {
          k: "texto",
          text: "Quando `sala` (`10.40.10.11`, MAC `02:40:10:00:00:11`) precisa falar com o gateway `10.40.10.1` e não encontra esse IP em seu cache ARP, ela envia um quadro Ethernet com EtherType `0x0806` (ARP) para o endereço de broadcast `ff:ff:ff:ff:ff:ff`. Essa mensagem é o ARP Request, que pergunta a toda a rede local: quem possui o IP `10.40.10.1`, avise `10.40.10.11` (`02:40:10:00:00:11`).",
        },
        {
          k: "diagrama",
          caption:
            "Troca ARP Request (broadcast) seguida por ARP Reply (unicast) na rede da matriz",
          diagram: {
            type: "sequencia",
            actors: ["sala (10.40.10.11)", "outros hosts", "matriz (10.40.10.1)"],
            messages: [
              { from: 0, to: 1, label: "ARP Request (broadcast ff:ff:ff:ff:ff:ff)" },
              { from: 0, to: 2, label: "ARP Request: quem tem 10.40.10.1?" },
              {
                from: 2,
                to: 0,
                label: "ARP Reply (unicast): eu sou 02:40:00:00:00:01",
                dashed: true,
              },
            ],
          },
        },
        {
          k: "texto",
          text: "Dentro de uma mensagem ARP viajam quatro campos de endereçamento que vale conhecer: Sender MAC (MAC de quem pergunta), Sender IP (IP de quem pergunta), Target MAC (zerado `00:00:00:00:00:00` no pedido, porque ainda é desconhecido) e Target IP (o IP procurado). Todos os computadores na mesma rede local recebem o ARP Request, mas apenas o dono do IP `10.40.10.1` (a interface do roteador `matriz`) responde. A resposta, chamada ARP Reply, viaja em unicast direto para o MAC `02:40:10:00:00:11` de `sala`, informando o MAC `02:40:00:00:00:01`. De quebra, ao ler o pedido original, o roteador `matriz` já aprende e atualiza o MAC de `sala` em seu próprio cache.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ar-ordem-troca-arp",
            kind: "ordenar",
            level: "aquecimento",
            title: "Sequência completa de uma resolução ARP",
            prompt:
              "Ordene as etapas desde o momento em que `sala` decide enviar um pacote para um vizinho local até a transmissão do quadro IPv4.",
            items: [
              "Aplicar a máscara para confirmar que o destino está na mesma sub-rede",
              "Consultar a tabela ARP local e constatar que o MAC ainda não está em cache",
              "Enviar um ARP Request em broadcast (ff:ff:ff:ff:ff:ff) com EtherType 0x0806",
              "Receber o ARP Reply em unicast enviado pelo dono do IP consultado",
              "Gravar o par IP e MAC na tabela ARP e transmitir o quadro IPv4 encapsulado",
            ],
            hints: [
              "Primeiro o host verifica a sub-rede e o cache; só se faltar entrada ele dispara o broadcast ARP.",
            ],
            explain:
              "Como o cache guarda o resultado após a primeira troca, os pacotes seguintes saem imediatamente sem repetir o broadcast ARP.",
          },
        },
      ],
    },
    {
      id: "arp-local-versus-gateway",
      title: "ARP para vizinho local versus ARP para destino remoto",
      covers: ["rd-arp-e-vizinhanca--arp-local-versus-destino-remoto"],
      blocks: [
        {
          k: "texto",
          text: "Um ponto decisivo que separa quem domina redes de quem tropeça em diagnósticos é lembrar que o ARP nunca atravessa roteadores, porque quadros de broadcast L2 morrem na fronteira da rede local. Quando `sala` (`10.40.10.11/24`, gateway `10.40.10.1`) precisa enviar um pacote para o servidor de áudio na mesma rede (`10.40.10.50`), o teste de máscara confirma que o destino é local e `sala` faz ARP diretamente por `10.40.10.50`.",
        },
        {
          k: "texto",
          text: "Repare que o ARP só existe no IPv4: no IPv6 (Quadro 5), a descoberta de vizinhos deixa de usar broadcast e passa a usar mensagens multicast do NDP (Neighbor Discovery Protocol) sobre ICMPv6. Porém, quando `sala` (`10.40.10.11/24`) envia um pacote para o estúdio `piano` (`10.42.10.11`, no `farol`), o teste de máscara mostra que `10.42.10.11` está fora de `10.40.10.0/24`. Nesse caso, `sala` JAMAIS envia um ARP Request perguntando por `10.42.10.11`: ela consulta sua tabela de rotas, identifica o gateway padrão `10.40.10.1` e faz ARP pelo IP do GATEWAY (`10.40.10.1`). O pacote IPv4 continua levando `10.42.10.11` como IP de destino, mas o quadro Ethernet leva o MAC do roteador `matriz`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ar-quiz-arp-remoto",
            kind: "quiz",
            level: "aquecimento",
            title: "Por qual IP a estação sala pergunta no ARP?",
            prompt:
              "A estação `sala` (`10.40.10.11/24`, gateway `10.40.10.1`) está com o cache ARP vazio e vai enviar um pacote para `piano` (`10.42.10.11`, no `farol`). Qual endereço IP vai dentro da pergunta do ARP Request enviado por `sala`?",
            options: [
              {
                text: "`10.40.10.1`, o gateway padrão, pois `10.42.10.11` é remoto.",
                correct: true,
                feedback:
                  "Correto: para qualquer destino fora de `10.40.10.0/24`, `sala` resolve por ARP apenas o endereço IP do próximo salto local (seu gateway padrão).",
              },
              {
                text: "`10.42.10.11`, porque é o endereço final do servidor de piano no `farol`.",
                correct: false,
                feedback:
                  "Broadcast ARP não atravessa roteadores; ninguém na rede `10.40.10.0/24` possui `10.42.10.11`.",
              },
              {
                text: "`10.42.10.1`, porque esse é o gateway do estúdio `piano` no `farol`.",
                correct: false,
                feedback:
                  "`sala` não conhece a topologia interna do `farol` e só pode fazer ARP por endereços na sua própria rede `10.40.10.0/24`.",
              },
              {
                text: "`255.255.255.255`, para que todos os roteadores do Contratempo respondam.",
                correct: false,
                feedback:
                  "O ARP Request usa broadcast no MAC de destino (`ff:ff:ff:ff:ff:ff`), mas o campo de IP procurado é sempre um IP específico da rede local.",
              },
            ],
            hints: ["Compare `10.40.10.11/24` com `10.42.10.11`: eles estão na mesma sub-rede?"],
            explain:
              "O IP de destino do pacote L3 aponta para `piano`, mas o IP resolvido pelo ARP em L2 aponta sempre para o vizinho imediato no mesmo segmento (o gateway, quando o destino é remoto).",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ar-ip-alvo-arp",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Decida qual IP será consultado no ARP",
            prompt:
              "Complete `alvo_arp(host_ip, prefixo, gateway_ip, destino_ip)` em Python:\n- Se `destino_ip` pertencer à mesma sub-rede de `host_ip/prefixo`, devolva `destino_ip` (entrega direta local).\n- Caso contrário, devolva `gateway_ip` (entrega via roteador padrão).\n- Use `ipaddress` ou operação bit a bit com a máscara.",
            starter: `def alvo_arp(host_ip, prefixo, gateway_ip, destino_ip):
    return destino_ip


print(alvo_arp("10.40.10.11", 24, "10.40.10.1", "10.42.10.11"))
`,
            solution: `import ipaddress


def alvo_arp(host_ip, prefixo, gateway_ip, destino_ip):
    rede_local = ipaddress.IPv4Network(f"{host_ip}/{prefixo}", strict=False)
    destino = ipaddress.IPv4Address(destino_ip)
    if destino in rede_local:
        return destino_ip
    return gateway_ip


print(alvo_arp("10.40.10.11", 24, "10.40.10.1", "10.42.10.11"))
`,
            tests: [
              {
                name: "destino na mesma /24 consulta o próprio destino",
                expr: 'alvo_arp("10.40.10.11", 24, "10.40.10.1", "10.40.10.50")',
                expect: "'10.40.10.50'",
              },
              {
                name: "destino em outra unidade consulta o gateway padrão",
                hint: "`10.42.10.11` está fora de `10.40.10.0/24`.",
                expr: 'alvo_arp("10.40.10.11", 24, "10.40.10.1", "10.42.10.11")',
                expect: "'10.40.10.1'",
              },
              {
                name: "respeita prefixo /25 mais restrito na decisão local versus gateway",
                hint: "Em `/25`, `.11` fica em `.0/25` e `.140` fica em `.128/25`, exigindo o gateway.",
                expr: 'alvo_arp("10.40.10.11", 25, "10.40.10.1", "10.40.10.140")',
                expect: "'10.40.10.1'",
              },
              {
                name: "funciona com prefixo /22 cruzando o terceiro octeto",
                expr: 'alvo_arp("10.41.0.10", 22, "10.41.0.1", "10.41.3.200")',
                expect: "'10.41.3.200'",
              },
            ],
            hints: [
              'Construa a rede local com `ipaddress.IPv4Network(f"{host_ip}/{prefixo}", strict=False)`.',
              "Verifique `ipaddress.IPv4Address(destino_ip) in rede_local`.",
            ],
            explain:
              "Essa única decisão explica por que uma máscara configurada errada faz o computador tentar resolver por ARP quem não está local ou mandar ao gateway quem está ao lado.",
          },
        },
      ],
    },
    {
      id: "estados-e-expiracao-no-linux",
      title: "Estados da tabela ARP no Linux (ip neigh) e expiração do cache",
      covers: [
        "rd-arp-e-vizinhanca--estados-tabela-linux",
        "rd-arp-e-vizinhanca--expiracao-e-limpeza-cache",
      ],
      blocks: [
        {
          k: "texto",
          text: "No Linux, o comando `ip neigh show` exibe a tabela de vizinhos mantida pelo kernel (aviso: `ip neigh` é comando de Linux; no Windows PowerShell ou CMD use `arp -a` ou `Get-NetNeighbor`). Cada linha mostra o IP do vizinho, a interface de saída, o MAC descoberto (`lladdr`) e o estado atual na máquina de estados de vizinhança.",
        },
        {
          k: "terminal",
          title: "Saída típica de ip neigh show na estação sala da matriz",
          lines: [
            { cmd: "ip neigh show" },
            { out: "10.40.10.1 dev eth0 lladdr 02:40:00:00:00:01 REACHABLE" },
            { out: "10.40.10.50 dev eth0 lladdr 02:40:10:00:00:50 STALE" },
            { out: "10.40.10.99 dev eth0 FAILED" },
          ],
        },
        {
          k: "texto",
          text: "Os principais estados têm significado prático imediato no diagnóstico: `REACHABLE` indica que o vizinho foi confirmado recentemente e pode receber quadros direto; `STALE` significa que o tempo de confirmação expirou, mas a entrada continua aproveitável e dispara uma verificação unicast (`DELAY` e depois `PROBE`) se voltar a haver tráfego; `INCOMPLETE` indica que o ARP Request foi enviado e ainda aguarda resposta; e `FAILED` confirma que todas as tentativas expiraram sem resposta, gerando aquele erro `Destination Host Unreachable` vindo do próprio IP da origem que abriu a aula.",
        },
        {
          k: "texto",
          text: "No diagnóstico em campo, olhar o estado em `ip neigh show` separa rapidamente dois problemas parecidos. Se `10.40.10.1` aparece como `FAILED` na estação `sala`, o problema está no enlace local (cabo solto, porta na VLAN errada ou roteador desligado), pois o pedido ARP não obteve resposta. Se `10.40.10.1` aparece como `REACHABLE` com o MAC certo do roteador, a camada 2 local está saudável e a investigação pode subir para o roteamento em camada 3. Entradas ARP expiram de propósito para evitar que uma troca de placa de rede ou substituição de equipamento deixe mapeamentos antigos presos na memória. No Linux, o período `REACHABLE` dura dezenas de segundos (renovado automaticamente quando há tráfego confirmado), passando depois para `STALE` até ser revalidado ou removido pelo coletor do kernel. Em laboratório, você pode forçar a limpeza do cache numa interface com `ip neigh flush dev eth0` para observar a nova troca ARP do zero.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ar-associar-estados-neigh",
            kind: "associar",
            level: "aquecimento",
            title: "Interprete os estados exibidos por ip neigh",
            prompt:
              "Relacione cada estado da tabela de vizinhos do Linux ao comportamento correspondente do kernel.",
            pairs: [
              {
                left: "REACHABLE",
                right: "Vizinho confirmado há pouco tempo; pronto para envio imediato",
              },
              {
                left: "STALE",
                right: "Entrada antiga ainda utilizável, mas que pedirá revalidação ao trafegar",
              },
              {
                left: "INCOMPLETE",
                right: "Pedido ARP acabou de sair e o kernel aguarda a resposta",
              },
              {
                left: "FAILED",
                right: "Ninguém respondeu às sondas; o destino local é inalcançável",
              },
            ],
            hints: [
              "Acompanhe o ciclo de vida: `INCOMPLETE` -> `REACHABLE` -> `STALE`, ou `INCOMPLETE` -> `FAILED` sem resposta.",
            ],
            explain:
              "Ler `FAILED` em `ip neigh` economiza minutos de investigação: você já sabe que o pacote sequer conseguiu montar o quadro Ethernet na camada 2.",
          },
        },
      ],
    },
    {
      id: "gratuitous-arp-e-proxy-arp",
      title: "Gratuitous ARP e os riscos do Proxy ARP",
      covers: ["rd-arp-e-vizinhanca--gratuitous-arp", "rd-arp-e-vizinhanca--proxy-arp"],
      blocks: [
        {
          k: "texto",
          text: "Nem todo pacote ARP nasce de uma pergunta de outro equipamento. O Gratuitous ARP (GARP, ARP gratuito) é um anúncio ARP em broadcast enviado espontaneamente por uma interface informando seu próprio IP e seu próprio MAC, mesmo sem ninguém ter perguntado. Ele resolve dois problemas críticos em produção: primeiro, detectar conflito de IP duplicado assim que uma placa sobe (se outro host responder dizendo que já usa aquele IP, o sistema alerta o conflito); segundo, acelerar a troca de gateway em alta disponibilidade (Quadro 6). Quando um roteador reserva assume o IP `10.40.10.1` com um MAC diferente, o GARP atualiza instantaneamente comutadores e estações, sem esperar o cache antigo expirar.",
        },
        {
          k: "texto",
          text: "No Linux, o utilitário `arping` permite disparar sondas ARP controladas direto da linha de comando para testar se um IP responde em camada 2 ou se dois equipamentos estão brigando pelo mesmo endereço na VLAN. Já o Proxy ARP é um recurso no qual um roteador responde a pedidos ARP em nome de endereços IP que estão em OUTRA rede atrás dele, entregando o PRÓPRIO MAC para atrair o tráfego e depois roteá-lo. Embora tenha sido útil décadas atrás para máquinas antigas sem gateway configurado, hoje o Proxy ARP costuma ser desabilitado: ele infla o cache ARP das estações com dezenas de IPs remotos apontando para o mesmo MAC do roteador e esconde silenciosamente erros graves de máscara mal configurada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ar-quiz-garp",
            kind: "quiz",
            level: "pratica",
            title: "Como as estações descobrem um roteador reserva com o mesmo IP?",
            prompt:
              "O roteador principal `matriz` (`10.40.10.1`) falha durante um ensaio e um equipamento reserva assume imediatamente o mesmo IP `10.40.10.1`, mas com um endereço MAC diferente. Como o reserva avisa as estações da sala sem esperar o cache ARP expirar?",
            options: [
              {
                text: "Enviando um Gratuitous ARP em broadcast anunciando o par `10.40.10.1` com o novo MAC.",
                correct: true,
                feedback:
                  "Exato: o Gratuitous ARP atualiza imediatamente as tabelas ARP das estações e a tabela de portas dos comutadores para o novo MAC.",
              },
              {
                text: "Ativando Proxy ARP para redirecionar os pedidos antigos ao equipamento antigo.",
                correct: false,
                feedback:
                  "Proxy ARP serve para responder em nome de IPs em outras redes, não para anunciar a troca de MAC do próprio gateway.",
              },
              {
                text: "Enviando um pacote ICMP Time Exceeded para cada estação da VLAN.",
                correct: false,
                feedback:
                  "ICMP Time Exceeded indica expiração de TTL em roteamento e não altera mapeamentos IP-MAC.",
              },
              {
                text: "Reiniciando as placas de rede de todas as estações via EtherType `0x0800`.",
                correct: false,
                feedback:
                  "O roteador não reinicia placas das estações; a atualização de vizinhança acontece em camada 2 pelo anúncio GARP.",
              },
            ],
            hints: ["Pense no mecanismo ARP enviado espontaneamente sem pergunta prévia."],
            explain:
              "O Gratuitous ARP reduz o tempo de interrupção numa troca de roteador de dezenas de segundos para frações de segundo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ar-lacunas-proxy-arp",
            kind: "lacunas",
            level: "pratica",
            title: "Sintomas de Proxy ARP e limpeza do cache",
            prompt: "Complete os termos técnicos correspondentes ao comportamento do ARP.",
            lang: "texto",
            template:
              "1. Um anuncio ARP enviado espontaneamente para detectar IP duplicado ou atualizar o MAC apos troca de roteador chama-se {{1}} ARP.\n2. Quando um roteador responde a pedidos ARP por IPs de outra rede entregando seu proprio MAC, o recurso ativo e {{2}} ARP.\n3. No Linux, o subcomando de `ip neigh` usado para esvaziar o cache de vizinhos de uma interface e {{3}}.",
            blanks: [
              { accept: ["Gratuitous", "GARP"], ignoreCase: true },
              { accept: ["Proxy"], ignoreCase: true },
              { accept: ["flush"], ignoreCase: true },
            ],
            hints: [
              "As duas primeiras lacunas usam os nomes em inglês padronizados na literatura de redes.",
              "O comando completo no Linux é `ip neigh flush dev <interface>`.",
            ],
            explain:
              "Reconhecer GARP, Proxy ARP e `ip neigh flush` permite tanto validar failover quanto caçar máscaras erradas mascaradas pelo roteador.",
          },
        },
      ],
    },
    {
      id: "fronteira-e-confianca-cega",
      title: "Limites de confiança do ARP na rede local",
      covers: ["rd-arp-e-vizinhanca--fronteira-e-confianca-cega"],
      blocks: [
        {
          k: "texto",
          text: "O protocolo ARP da RFC 826 foi criado em 1982 partindo do pressuposto de que todos os equipamentos ligados ao mesmo cabo cooperam de boa-fé. Por isso, o ARP não possui autenticação nem assinatura criptográfica: qualquer estação na mesma rede local pode enviar um ARP Reply ou um Gratuitous ARP falso afirmando ser o gateway `10.40.10.1`, envenenando o cache das demais máquinas e desviando o tráfego local.",
        },
        {
          k: "texto",
          text: "Em redes com Proxy ARP ligado por descuido, um sinal clássico de defeito aparece em `ip neigh show`: vários endereços IP de outras unidades (como `10.42.10.11` e `10.42.10.12`) surgem na tabela ARP da estação `sala` todos apontando para o mesmo MAC do roteador `matriz`, denunciando máscara larga demais na estação. É importante conhecer essa fragilidade estrutural desde o primeiro contato com o protocolo. A defesa defensiva em comutadores corporativos, usando recursos como DHCP Snooping e Dynamic ARP Inspection (DAI), será construída no Quadro 9, enquanto o estudo ofensivo desses ataques pertence à área de Cibersegurança.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ar-prever-cache-arp",
            kind: "prever",
            lang: "python",
            level: "pratica",
            title: "Preveja o comportamento do cache ao consultar um vizinho",
            prompt:
              "Analise o trecho em Python simulando uma consulta simples na tabela de vizinhos da estação `sala` e preveja exatamente o que será impresso.",
            code: `cache = {
    "10.40.10.1": {"mac": "02:40:00:00:00:01", "estado": "REACHABLE"},
    "10.40.10.50": {"mac": "02:40:10:00:00:50", "estado": "STALE"},
    "10.40.10.99": {"mac": None, "estado": "FAILED"},
}
for ip in ("10.40.10.1", "10.40.10.50", "10.40.10.99"):
    ent = cache[ip]
    print(ip, ent["estado"], ent["mac"] or "BROADCAST_ARP")
`,
            accept: [
              "10.40.10.1 REACHABLE 02:40:00:00:00:01\n10.40.10.50 STALE 02:40:10:00:00:50\n10.40.10.99 FAILED BROADCAST_ARP",
            ],
            hints: [
              'Para `10.40.10.99`, `ent["mac"]` é `None`, então `None or "BROADCAST_ARP"` imprime `BROADCAST_ARP`.',
            ],
            explain:
              "Enquanto `REACHABLE` e `STALE` já possuem um MAC guardado para montar o quadro, uma entrada `FAILED` ou ausente obriga a disparar um ARP Request em broadcast.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-ar-simular-resolucao",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Simulador de resolução ARP e decisão local/gateway",
    prompt:
      'Implemente `simular_resolucao_arp(host, tabela_arp, destino_ip)` em Python:\n- `host` é um dicionário com `"ip"` (str), `"prefixo"` (int) e `"gateway"` (str).\n- `tabela_arp` é um dicionário que mapeia IP -> `{"mac": str | None, "estado": str}` (estados possíveis: `"REACHABLE"`, `"STALE"`, `"INCOMPLETE"`, `"FAILED"`).\n- Primeiro decida `destino_local` (`True` se `destino_ip` estiver na mesma sub-rede de `host["ip"]/host["prefixo"]`, senão `False`) e `ip_arp` (`destino_ip` se local, senão `host["gateway"]`).\n- Consulte `tabela_arp.get(ip_arp)`:\n  - Se existir com estado `"REACHABLE"` e `mac` preenchido: `acao = "envio_direto"`, `mac_destino = entrada["mac"]`, `disparar_arp = False`.\n  - Se existir com estado `"STALE"` e `mac` preenchido: `acao = "envio_com_revalidacao"`, `mac_destino = entrada["mac"]`, `disparar_arp = True`.\n  - Em qualquer outro caso (ausente, `"INCOMPLETE"`, `"FAILED"` ou `mac` vazio/`None`): `acao = "arp_request_broadcast"`, `mac_destino = "ff:ff:ff:ff:ff:ff"`, `disparar_arp = True`.\n- Devolva o dicionário com as chaves `destino_local`, `ip_arp`, `acao`, `mac_destino` e `disparar_arp`.',
    starter: `def simular_resolucao_arp(host, tabela_arp, destino_ip):
    ip_arp = destino_ip
    return {
        "destino_local": True,
        "ip_arp": ip_arp,
        "acao": "arp_request_broadcast",
        "mac_destino": "ff:ff:ff:ff:ff:ff",
        "disparar_arp": True,
    }


host_sala = {"ip": "10.40.10.11", "prefixo": 24, "gateway": "10.40.10.1"}
print(simular_resolucao_arp(host_sala, {}, "10.42.10.11"))
`,
    solution: `import ipaddress


def simular_resolucao_arp(host, tabela_arp, destino_ip):
    rede = ipaddress.IPv4Network(f"{host['ip']}/{host['prefixo']}", strict=False)
    destino_local = ipaddress.IPv4Address(destino_ip) in rede
    ip_arp = destino_ip if destino_local else host["gateway"]

    entrada = tabela_arp.get(ip_arp)
    if entrada and entrada.get("mac") and entrada.get("estado") == "REACHABLE":
        acao = "envio_direto"
        mac_destino = entrada["mac"]
        disparar_arp = False
    elif entrada and entrada.get("mac") and entrada.get("estado") == "STALE":
        acao = "envio_com_revalidacao"
        mac_destino = entrada["mac"]
        disparar_arp = True
    else:
        acao = "arp_request_broadcast"
        mac_destino = "ff:ff:ff:ff:ff:ff"
        disparar_arp = True

    return {
        "destino_local": destino_local,
        "ip_arp": ip_arp,
        "acao": acao,
        "mac_destino": mac_destino,
        "disparar_arp": disparar_arp,
    }


host_sala = {"ip": "10.40.10.11", "prefixo": 24, "gateway": "10.40.10.1"}
print(simular_resolucao_arp(host_sala, {}, "10.42.10.11"))
`,
    tests: [
      {
        name: "destino remoto com gateway REACHABLE envia direto ao MAC do gateway",
        hint: "`10.42.10.11` está fora de `10.40.10.0/24`, logo o ARP consulta `10.40.10.1`.",
        expr: 'simular_resolucao_arp({"ip": "10.40.10.11", "prefixo": 24, "gateway": "10.40.10.1"}, {"10.40.10.1": {"mac": "02:40:00:00:00:01", "estado": "REACHABLE"}, "10.42.10.11": {"mac": "02:42:10:00:00:11", "estado": "REACHABLE"}}, "10.42.10.11")',
        expect:
          "{'destino_local': False, 'ip_arp': '10.40.10.1', 'acao': 'envio_direto', 'mac_destino': '02:40:00:00:00:01', 'disparar_arp': False}",
      },
      {
        name: "vizinho local STALE usa MAC em cache e agenda revalidação",
        expr: 'simular_resolucao_arp({"ip": "10.40.10.11", "prefixo": 24, "gateway": "10.40.10.1"}, {"10.40.10.50": {"mac": "02:40:10:00:00:50", "estado": "STALE"}}, "10.40.10.50")',
        expect:
          "{'destino_local': True, 'ip_arp': '10.40.10.50', 'acao': 'envio_com_revalidacao', 'mac_destino': '02:40:10:00:00:50', 'disparar_arp': True}",
      },
      {
        name: "vizinho ausente ou FAILED dispara ARP Request em broadcast",
        expr: '[simular_resolucao_arp({"ip": "10.40.10.11", "prefixo": 24, "gateway": "10.40.10.1"}, {}, "10.40.10.99"), simular_resolucao_arp({"ip": "10.40.10.11", "prefixo": 24, "gateway": "10.40.10.1"}, {"10.40.10.99": {"mac": None, "estado": "FAILED"}}, "10.40.10.99")]',
        expect:
          "[{'destino_local': True, 'ip_arp': '10.40.10.99', 'acao': 'arp_request_broadcast', 'mac_destino': 'ff:ff:ff:ff:ff:ff', 'disparar_arp': True}, {'destino_local': True, 'ip_arp': '10.40.10.99', 'acao': 'arp_request_broadcast', 'mac_destino': 'ff:ff:ff:ff:ff:ff', 'disparar_arp': True}]",
      },
      {
        name: "destino remoto com gateway INCOMPLETE dispara ARP pelo gateway, não pelo destino final",
        expr: 'simular_resolucao_arp({"ip": "10.40.10.11", "prefixo": 24, "gateway": "10.40.10.1"}, {"10.40.10.1": {"mac": None, "estado": "INCOMPLETE"}}, "203.0.113.50")',
        expect:
          "{'destino_local': False, 'ip_arp': '10.40.10.1', 'acao': 'arp_request_broadcast', 'mac_destino': 'ff:ff:ff:ff:ff:ff', 'disparar_arp': True}",
      },
    ],
    hints: [
      "Primeiro calcule `destino_local` e escolha `ip_arp` (`destino_ip` ou `host['gateway']`).",
      "Só depois procure `ip_arp` em `tabela_arp`, verificando `estado` e se `mac` não é `None`.",
    ],
    explain:
      "Mesmo que `10.42.10.11` existisse por engano na tabela, o teste de sub-rede garante que o host consulte apenas o gateway `10.40.10.1` antes de montar o quadro Ethernet.",
  },
  recap: [
    "O ARP traduz um endereço IPv4 conhecido no endereço MAC de 48 bits do vizinho na rede local.",
    "ARP Request sai em broadcast (`ff:ff:ff:ff:ff:ff`) com EtherType `0x0806`; ARP Reply volta em unicast apenas do dono do IP.",
    "Para destinos fora da própria sub-rede, o host faz ARP pelo IP do gateway padrão, nunca pelo IP remoto.",
    "No Linux, `ip neigh show` mostra estados como `REACHABLE`, `STALE`, `INCOMPLETE` e `FAILED`.",
    "Gratuitous ARP atualiza vizinhos e detecta IP duplicado; Proxy ARP mascara erros de máscara e costuma ficar desabilitado.",
  ],
};
