import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_02: Topic[] = [
  defineTopic("rd-switch-e-tabela-cam", {
    summary:
      "Como um comutador Ethernet aprende endereços MAC pelo tráfego de origem, decide entre encaminhar, inundar ou filtrar, gerencia o envelhecimento da tabela CAM e separa domínios de colisão de domínios de broadcast.",
    why: "Um comutador parece uma régua de tomadas mágica que funciona só de ligar na energia, até o dia em que um tráfego estranho inunda todas as portas ou um endereço MAC fica oscilando entre dois cabos. Entender a lógica simples e implacável da tabela CAM permite prever o trajeto de cada quadro na rede local e inspecionar a comutação em Linux sem depender de hardware caro.",
    subtopics: [
      {
        id: "rd-switch-e-tabela-cam--hub-bridge-e-switch",
        text: "Um hub (repetidor L1 obsoleto) replica os sinais elétricos para todas as portas ao mesmo tempo, criando um único domínio de colisão em half-duplex. A bridge (ponte L2) passou a filtrar quadros por MAC em software, e o comutador (switch) moderno é uma bridge multiporta acelerada em silício (ASIC), onde cada porta opera em full-duplex no seu próprio domínio de colisão",
      },
      {
        id: "rd-switch-e-tabela-cam--aprendizado-pelo-mac-origem",
        text: "O switch constrói sua tabela de endereços — chamada tabela CAM (Content Addressable Memory) ou FDB (Forwarding Database) no Linux — observando sempre o MAC de ORIGEM de cada quadro recebido. Quando `sala` (`02:40:10:00:00:11`) envia um quadro pela porta 4, o switch grava `02:40:10:00:00:11 -> porta 4` junto com um cronômetro de validade",
      },
      {
        id: "rd-switch-e-tabela-cam--encaminhamento-filtragem-e-flooding",
        text: "Para decidir para onde mandar o quadro, o switch olha o MAC de DESTINO na tabela CAM: se conhece a porta e ela é diferente da entrada, encaminha (forward) só para aquela porta; se o destino está na mesma porta de entrada, descarta (filter); se o destino é desconhecido (unknown unicast) ou broadcast (`ff:ff:ff:ff:ff:ff`), inunda (flood) todas as outras portas daquela mesma rede, exceto a de origem",
      },
      {
        id: "rd-switch-e-tabela-cam--envelhecimento-aging-da-tabela",
        text: "Entradas dinâmicas na tabela CAM expiram após um tempo de inatividade (aging time, frequentemente 300 segundos por padrão em muitos switches e bridges Linux). Cada novo quadro vindo daquele MAC zera o cronômetro; se um notebook muda de sala e envia tráfego por outra porta, o switch atualiza o mapeamento imediatamente para a porta nova",
      },
      {
        id: "rd-switch-e-tabela-cam--dominio-colisao-versus-broadcast",
        text: "Cada porta de um switch cria um domínio de colisão independente, mas todas as portas na mesma rede local ainda compartilham um único domínio de broadcast: qualquer ARP Request ou quadro para `ff:ff:ff:ff:ff:ff` alcança todas as placas conectadas. Colocar centenas de máquinas num domínio de broadcast único desperdiça CPU e banda com ruído local",
      },
      {
        id: "rd-switch-e-tabela-cam--linux-bridge-e-fdb",
        text: "O kernel Linux implementa um comutador L2 completo via interface `bridge`. Com `ip link add br0 type bridge`, anexando interfaces com `ip link set eth1 master br0` e rodando `bridge fdb show br br0`, você inspeciona a tabela CAM real em laboratório Containerlab vendo MAC, interface, tipo dinâmico ou permanente e estado",
      },
      {
        id: "rd-switch-e-tabela-cam--mac-flapping-e-instabilidade",
        text: "Se o mesmo MAC aparece ora na porta 1, ora na porta 2 em frações de segundo (MAC flapping), a tabela CAM fica sobrescrevendo a entrada sem parar. Esse sintoma denuncia um loop físico de camada 2 (assunto de Spanning Tree) ou dois dispositivos usando o mesmo MAC clonado no segmento",
      },
      {
        id: "rd-switch-e-tabela-cam--exaustao-da-tabela-cam",
        text: "A memória CAM de um switch físico tem limite finito de entradas (de alguns milhares em switches de acesso a centenas de milhares em switches de núcleo). Se a tabela lota (por falha de software ou inundação maliciosa de MACs forjados), o switch não consegue aprender novos endereços e passa a inundar quadros unicast para todas as portas — a defesa contra isso entra em segurança L2 no Quadro 9",
      },
    ],
    tools: [
      "Linux `bridge` (`bridge fdb show`, `bridge link`) dentro do laboratório Containerlab",
      "Containerlab com um nó Linux atuando como bridge L2 entre três estações da `matriz`",
      "Quadro manual de rastreamento da tabela CAM após cada envio de quadro",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Manual Linux bridge(8) — Tabela FDB, links e filtragem de bridge",
        url: "https://man7.org/linux/man-pages/man8/bridge.8.html",
        free: true,
        lang: "en",
        note: "Referência oficial dos subcomandos `bridge fdb`, `bridge link` e `bridge vlan`.",
      },
      {
        kind: "documentacao",
        title: "Documentação oficial de redes do Kernel Linux",
        url: "https://www.kernel.org/doc/html/latest/networking/index.html",
        free: true,
        lang: "en",
        note: "Documentação do subsistema de bridge e encaminhamento L2 no Linux.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Comutação e Bridges Ethernet",
        url: "https://book.systemsapproach.org/internetworking/switching.html",
        free: true,
        lang: "en",
        note: "Explica aprendizado de MAC, encaminhamento, flooding e limites de bridges.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar sequências de 5 ou 6 quadros chegando a um switch vazio e simule você mesmo o estado da tabela CAM e quais portas recebem cada quadro antes de pedir a conferência.",
      prompt:
        "Vamos simular um comutador Ethernet de 4 portas (`p1`, `p2`, `p3`, `p4`) iniciando com a tabela CAM completamente vazia.\n\nCrie uma sequência de 5 eventos numerados de envio de quadros entre estações fictícias da `matriz` (`A` na `p1`, `B` na `p2`, `C` na `p3`, `D` na `p4`), incluindo pelo menos um broadcast ARP, um unicast desconhecido e um unicast já aprendido.\nMostre apenas os 5 eventos e aguarde minha resposta.\n\nQuando eu responder, para cada evento, qual MAC foi aprendido, se houve forward ou flood e exatamente quais portas receberam o quadro, verifique passo a passo e aponte qualquer erro na ordem entre aprender pela origem e consultar o destino.",
    },
    challenge:
      "Monte no Containerlab (ou em namespaces Linux) uma pequena topologia da `matriz` com um nó bridge (`sw-matriz`) conectando três estações (`sala1`, `sala2` e `sala3`) na faixa `10.40.10.0/24`. Antes de gerar tráfego, rode `bridge fdb show br br0` no switch e confirme que os MACs das estações não constam. Em seguida, dispare um único `ping -c 1` de `sala1` para `sala2`, inspecione `bridge fdb show` novamente e explique por escrito: quais MACs apareceram, por que o primeiro ARP foi inundado até `sala3` mesmo sem envolvê-la, por que o Echo Reply seguinte saiu apenas para a porta de `sala1` e o que aconteceria se você desligasse o cabo de `sala2` e esperasse o tempo de aging expirar.",
    mastery: [
      "Prevê corretamente forward, filter e flood para qualquer quadro observando a tabela CAM atual.",
      "Distingue domínio de colisão (por porta do switch) de domínio de broadcast (compartilhado por toda a LAN).",
      "Inspeciona entradas dinâmicas e portas associadas usando `bridge fdb show` em um switch Linux.",
      "Explica as consequências de aging expirado, MAC flapping e exaustão de tabela CAM.",
    ],
    selfCheck: [
      {
        question:
          "Quando um switch recebe um quadro cujo MAC de destino ainda não está na tabela CAM, ele descarta o quadro ou envia uma pergunta ARP?",
        answer:
          "Nenhum dos dois. O switch não usa ARP para encaminhar tráfego de clientes: ele primeiro aprende o MAC de origem na porta de entrada e depois faz flooding do quadro unicast desconhecido por todas as outras portas daquela mesma rede local (exceto a de entrada). Quando o destino responder, o switch aprenderá sua porta e os próximos quadros seguirão em unicast direto.",
      },
      {
        question:
          "Se uma estação recebe um quadro enviado para o broadcast `ff:ff:ff:ff:ff:ff`, o switch adiciona `ff:ff:ff:ff:ff:ff` como origem na tabela CAM?",
        answer:
          "Não. O endereço de broadcast nunca é endereço de origem válido e jamais é gravado como entrada aprendida na tabela CAM. O switch aprende apenas o MAC unicast de origem da estação que enviou o broadcast e inunda o quadro para todas as demais portas do mesmo domínio de broadcast.",
      },
      {
        question:
          "Por que `bridge fdb show` continua exibindo o MAC de um servidor mesmo que o servidor não tenha recebido pacotes novos há dois minutos?",
        answer:
          "Porque a tabela CAM renova o temporizador de aging com base no tráfego enviado (MAC de origem) e mantém a entrada ativa até completar o tempo configurado (como 300 segundos). Enquanto o cronômetro não zerar sem novos quadros de origem, o switch preserva o mapeamento para evitar inundações desnecessárias.",
      },
    ],
  }),

  defineTopic("rd-vlans-e-trunk-8021q", {
    summary:
      "Segmentação lógica de domínios de broadcast com VLANs, o cabeçalho IEEE 802.1Q de 4 bytes, portas de acesso (untagged/PVID) versus portas trunk (tagged), risco de VLAN nativa divergente e configuração em bridge Linux.",
    why: "Sem VLANs, separar a rede de visitantes da rede de gerência de roteadores ou dos estúdios de gravação exigiria um switch físico e um cabo separado para cada setor do conservatório. As VLANs IEEE 802.1Q permitem carregar várias redes lógicas isoladas sobre os mesmos switches e enlaces de fibra, reduzindo o alcance de broadcasts e impedindo que o celular de um convidado enxergue diretamente a porta de administração de um roteador.",
    subtopics: [
      {
        id: "rd-vlans-e-trunk-8021q--segmentacao-de-broadcast-contratempo",
        text: "Uma VLAN (Virtual Local Area Network) divide um switch físico em múltiplos domínios de broadcast independentes em camada 2. Na `matriz` do Contratempo separamos quatro VLANs principais: VLAN 10 `sala` (aulas e estúdios), VLAN 20 `visita` (convidados), VLAN 30 `gerencia` (switches e roteadores fora de banda) e VLAN 40 `midia` (áudio de recitais)",
      },
      {
        id: "rd-vlans-e-trunk-8021q--tag-8021q-de-4-bytes",
        text: "O padrão IEEE 802.1Q insere uma etiqueta (tag) de 4 bytes logo após o MAC de origem do quadro Ethernet: 2 bytes de TPID (`0x8100`, avisando que há tag 802.1Q) e 2 bytes de TCI divididos em PCP (3 bits de prioridade de classe de serviço), DEI (1 bit de elegibilidade a descarte) e VID (12 bits para o identificador da VLAN)",
      },
      {
        id: "rd-vlans-e-trunk-8021q--espaco-de-ids-de-vlan",
        text: "Com 12 bits no campo VID existem 4096 combinações (`0` a `4095`), das quais `0` (prioridade sem VLAN) e `4095` (reservada) não são atribuídas a redes comuns, deixando 4094 VLANs válidas (`1` a `4094`). A VLAN `1` costuma vir como padrão de fábrica em muitos equipamentos e, por boa prática operacional, é evitada para tráfego de produção e gerência",
      },
      {
        id: "rd-vlans-e-trunk-8021q--porta-de-acesso-e-pvid",
        text: "Uma porta de acesso (access port) liga estações finais como o computador `sala` ou uma impressora, que não entendem tags 802.1Q. O quadro chega sem etiqueta (untagged), recebe internamente o PVID (Port VLAN ID) configurado na porta — por exemplo VLAN 10 — e, ao sair de volta para o computador, o switch remove a etiqueta",
      },
      {
        id: "rd-vlans-e-trunk-8021q--porta-trunk-e-lista-permitida",
        text: "Uma porta trunk interliga switches entre si ou um switch a um roteador/servidor, transportando várias VLANs no mesmo cabo com quadros etiquetados (tagged) para que o outro lado saiba a qual VLAN cada quadro pertence. Restringir explicitamente a lista de VLANs permitidas no trunk evita propagar broadcasts desnecessários para salas que nem usam aquela VLAN",
      },
      {
        id: "rd-vlans-e-trunk-8021q--vlan-nativa-e-mismatch",
        text: "Em um trunk 802.1Q, uma única VLAN pode ser configurada como nativa (untagged): quadros dela atravessam o trunk sem etiqueta. Se um lado do enlace define a VLAN nativa como 10 e o outro como 20 (native VLAN mismatch), o tráfego sem tag pula silenciosamente de uma VLAN para outra — uma falha grave de isolamento que se evita usando uma VLAN nativa dedicada e igual nas duas pontas ou etiquetando todas as VLANs",
      },
      {
        id: "rd-vlans-e-trunk-8021q--tabela-cam-por-vlan",
        text: "Switches modernos mantêm aprendizado independente por VLAN (IVL, Independent VLAN Learning): cada entrada na tabela CAM guarda o trio `(VLAN, MAC, porta)`. Assim, quadros da VLAN 10 nunca são encaminhados nem inundados para portas da VLAN 20, mesmo estando no mesmo switch físico; para conversar entre VLANs é obrigatório passar por camada 3 (próximo tópico)",
      },
      {
        id: "rd-vlans-e-trunk-8021q--vlan-filtering-no-linux-bridge",
        text: "No Linux, um bridge aceita VLANs 802.1Q reais ativando `vlan_filtering 1`: `ip link add br0 type bridge vlan_filtering 1`, configurando portas de acesso com `bridge vlan add dev eth1 vid 10 pvid untagged` (removendo a VLAN 1 padrão) e trunks com `bridge vlan add dev eth3 vid 10` e `vid 20`, conferindo a tabela resultante com `bridge vlan show`",
      },
      {
        id: "rd-vlans-e-trunk-8021q--overhead-4-bytes-e-mtu",
        text: "A inserção da tag 802.1Q aumenta o tamanho máximo do quadro Ethernet de 1518 para 1522 bytes (incluindo FCS), mantidos transparentemente pelos switches compatíveis com 802.1Q sem reduzir a carga IP de 1500 bytes. Já ao empilhar duas tags (Q-in-Q, 802.1ad, comum em operadoras), os 4 bytes extras precisam ser considerados no MTU da interface",
      },
    ],
    tools: [
      "Linux `ip link` e `bridge vlan` (`vlan_filtering 1`, `bridge vlan add`, `bridge vlan show`)",
      "Containerlab com dois switches Linux ligados por trunk e estações nas VLANs 10 e 20",
      "Wireshark ou `tcpdump -e` (aprofundados no Quadro 3) para enxergar o EtherType `0x8100` e o VID no trunk",
    ],
    resources: [
      {
        kind: "norma",
        title: "IEEE 802.1Q — Padrão oficial de Bridges e Redes Virtuais (VLANs)",
        url: "https://standards.ieee.org/ieee/802.1Q/10323/",
        free: true,
        lang: "en",
        note: "Norma que define a etiqueta 802.1Q de 4 bytes, PVID e operação de portas access e trunk.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux bridge(8) — Seção `bridge vlan`",
        url: "https://man7.org/linux/man-pages/man8/bridge.8.html",
        free: true,
        lang: "en",
        note: "Referência exata das palavras-chave `pvid`, `untagged`, `self` e `bridge vlan show`.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Switches e VLANs",
        url: "https://book.systemsapproach.org/internetworking/switching.html",
        free: true,
        lang: "en",
        note: "Mostra o problema de domínios de broadcast grandes e como VLANs resolvem sem cabeamento extra.",
      },
    ],
    ai: {
      strategy:
        "Descreva à IA uma tabela de portas (`access` vs `trunk`, VLANs permitidas e VLAN nativa) de dois switches conectados e peça para ela simular um erro sutil — como VLAN faltando na lista permitida do trunk ou native VLAN mismatch — para você localizar o defeito.",
      prompt:
        "Monte um caso de falha envolvendo VLANs 802.1Q entre dois switches da `matriz` (`sw-andar1` e `sw-andar2`) conectados por um enlace trunk `eth3`, com estações nas VLANs 10 (`sala`), 20 (`visita`) e 40 (`midia`).\n\nRegras:\n- Invente a saída completa de `bridge vlan show` para `sw-andar1` e `sw-andar2`, introduzindo exatamente DOIS defeitos realistas (escolha entre: VLAN faltando no trunk, porta de acesso sem `pvid untagged`, ou VLAN nativa trocada entre os dois lados).\n- Descreva apenas quais pings funcionam e quais falham entre as estações, sem me contar os defeitos.\n- Espere eu apontar os dois erros e propor os comandos exatos `bridge vlan add/del` de correção; depois avalie minha correção linha por linha.",
    },
    challenge:
      "Construa no Containerlab dois switches Linux (`sw1` e `sw2`) com `vlan_filtering 1`, interligados por um trunk (`eth3`–`eth3`) carregando as VLANs 10 (`sala`) e 20 (`visita`) etiquetadas. Conecte `sala-a` (`10.40.10.11/24`) e `visita-a` (`10.40.20.11/24`) em portas de acesso de `sw1`, e `sala-b` (`10.40.10.12/24`) e `visita-b` (`10.40.20.12/24`) em portas de acesso de `sw2`. Prove com `ping` e com a saída de `bridge vlan show` que `sala-a` alcança `sala-b`, `visita-a` alcança `visita-b` e que `sala-a` não alcança `visita-b`. Depois remova temporariamente a VLAN 20 do trunk em `sw2`, registre o sintoma e restaure o enlace.",
    mastery: [
      "Explica cada campo da tag IEEE 802.1Q de 4 bytes (TPID `0x8100`, PCP, DEI e VID de 12 bits).",
      "Configura portas de acesso (`pvid untagged`) e portas trunk (tagged) em um Linux bridge com `vlan_filtering 1`.",
      "Diagnostica falhas de VLAN ausente no trunk e de native VLAN mismatch entre dois switches.",
      "Justifica a separação das VLANs `sala`, `visita`, `gerencia` e `midia` no conservatório Contratempo.",
    ],
    selfCheck: [
      {
        question:
          "Você colocou `sala-a` (`10.40.10.11/24`) na VLAN 10 e `sala-b` (`10.40.10.12/24`) na VLAN 20 do mesmo switch, sem roteador. Eles conseguem dar ping porque estão na mesma sub-rede IP?",
        answer:
          "Não. A VLAN isola a camada 2 completamente: o ARP Request em broadcast enviado por `sala-a` circula apenas nas portas da VLAN 10 e nunca chega à porta de `sala-b` na VLAN 20. Ter a mesma sub-rede IP não atravessa fronteiras de VLAN; além disso, boa prática exige uma sub-rede IP distinta para cada VLAN.",
      },
      {
        question:
          "Se o computador `sala-a` envia um quadro para uma porta de acesso configurada com PVID 10, o quadro sai da placa de rede do computador já com a tag `0x8100`?",
        answer:
          "Não. Computadores comuns conectados a portas de acesso enviam e recebem quadros Ethernet comuns sem tag (untagged). O switch associa o quadro à VLAN 10 ao entrar pela porta de acesso, aplica a tag 802.1Q se precisar enviá-lo por um trunk e remove a tag antes de entregar o quadro na porta de acesso de destino.",
      },
      {
        question:
          "Por que um descasamento de VLAN nativa (VLAN 10 de um lado do trunk e VLAN 20 do outro) é considerado um risco de segurança e não só um problema de conectividade?",
        answer:
          "Porque quadros da VLAN nativa atravessam o trunk sem etiqueta. Um quadro que saiu da VLAN 20 (`visita`) sem tag chega ao outro switch e é classificado na VLAN nativa local, a VLAN 10 (`sala`), vazando tráfego diretamente de uma rede de convidados para dentro da rede interna sem passar por nenhum firewall.",
      },
    ],
  }),

  defineTopic("rd-roteamento-entre-vlans", {
    summary:
      "Como conectar redes separadas em VLANs distintas através da camada 3: subinterfaces 802.1Q (router-on-a-stick), interfaces virtuais SVI em switches L3, portas roteadas e escolha entre gateway no switch ou no firewall.",
    why: "Isolar `sala`, `visita`, `gerencia` e `midia` em VLANs resolve a camada 2, mas usuários da sala de aula ainda precisam acessar o servidor de partituras e todos precisam sair para a internet. O roteamento entre VLANs cria pontos controlados de passagem em camada 3, permitindo escolher onde aplicar políticas de segurança e evitando que o enlace até o roteador vire um gargalo.",
    subtopics: [
      {
        id: "rd-roteamento-entre-vlans--por-que-precisa-de-camada-3",
        text: "Cada VLAN corresponde a um domínio de broadcast e a uma sub-rede IP própria (VLAN 10 `10.40.10.0/24`, VLAN 20 `10.40.20.0/24`, VLAN 30 `10.40.30.0/24`, VLAN 40 `10.40.40.0/24`). Como quadros não saltam entre VLANs na camada 2, qualquer conversa entre duas VLANs exige um roteador com um endereço gateway em cada sub-rede para rotear pacotes e reescrever a tag 802.1Q na saída",
      },
      {
        id: "rd-roteamento-entre-vlans--subinterfaces-router-on-a-stick",
        text: "Na arquitetura router-on-a-stick, uma única porta física do roteador liga-se a uma porta trunk do switch e é dividida em subinterfaces lógicas 802.1Q — no Linux `eth4.10` (`10.40.10.1/24`), `eth4.20` (`10.40.20.1/24`), `eth4.30` (`10.40.30.1/24`) e `eth4.40` (`10.40.40.1/24`). O tráfego entra etiquetado em uma VLAN, é roteado no kernel/FRR e sai pelo mesmo cabo com a tag da VLAN de destino",
      },
      {
        id: "rd-roteamento-entre-vlans--criar-subinterfaces-no-linux",
        text: "No Linux, cria-se uma subinterface 802.1Q com `ip link add link eth4 name eth4.10 type vlan id 10`, atribui-se o gateway com `ip addr add 10.40.10.1/24 dev eth4.10`, sobe-se a interface com `ip link set eth4.10 up` e ativa-se o encaminhamento IPv4 no kernel com `sysctl -w net.ipv4.ip_forward=1`. Sem `ip_forward=1`, o roteador responde ao próprio gateway mas recusa repassar pacotes entre VLANs",
      },
      {
        id: "rd-roteamento-entre-vlans--gargalo-hairpin-no-stick",
        text: "O router-on-a-stick é econômico em portas e ideal para redes pequenas ou laboratórios, mas cria tráfego em grampo (hairpin): um fluxo de 500 Mbps entre VLAN 10 e VLAN 40 sobe 500 Mbps pelo cabo até o roteador e desce outros 500 Mbps pelo mesmo cabo, dividindo a capacidade do enlace físico em dois e dependendo da CPU do roteador",
      },
      {
        id: "rd-roteamento-entre-vlans--svi-em-switches-camada-3",
        text: "Um switch camada 3 (multilayer switch) reúne comutação L2 e roteamento L3 no mesmo chassi em silício (ASIC). Em vez de subinterfaces num cabo externo, criam-se SVIs (Switched Virtual Interfaces, como `vlan10`, `vlan20` ou `interface Vlan10`), que são interfaces lógicas ligadas internamente a cada VLAN, roteando em velocidade de linha sem sair pelo cabo",
      },
      {
        id: "rd-roteamento-entre-vlans--portas-roteadas-no-switch-l3",
        text: "Switches camada 3 também suportam portas puramente roteadas (routed ports, sem pertencer a nenhuma VLAN, equivalentes a uma interface de roteador comum). Elas são usadas nos enlaces ponto a ponto `/31` entre switches de distribuição e roteadores de borda, eliminando Spanning Tree nesses trechos",
      },
      {
        id: "rd-roteamento-entre-vlans--gateway-no-switch-versus-firewall",
        text: "Onde terminar o gateway das VLANs é uma decisão de arquitetura: colocar as SVIs no switch L3 de distribuição garante latência mínima e altíssima vazão entre VLANs confiáveis (como `sala` e `midia`), mas exige listas de controle simples (ACLs). Colocar o gateway da VLAN `visita` diretamente no firewall permite inspeção com estado completa antes que qualquer pacote toque o resto do conservatório",
      },
      {
        id: "rd-roteamento-entre-vlans--integracao-com-frrouting",
        text: "No laboratório do Contratempo com Linux e FRRouting, o daemon `zebra` enxerga automaticamente tanto subinterfaces (`eth4.10`, `eth4.20`) quanto SVIs de bridge (`br0.10`, `br0.20`), instalando as sub-redes conectadas na tabela de rotas e permitindo anunciá-las adiante quando o roteamento dinâmico entrar no Quadro 6",
      },
    ],
    tools: [
      "`ip link add ... type vlan id <vid>` e `sysctl net.ipv4.ip_forward` no Linux",
      "Containerlab ligando `sw-matriz` (bridge com VLANs) ao roteador `matriz` (FRR) via trunk",
      "`vtysh` (`show interface brief` e `show ip route`) para conferir rotas conectadas das subinterfaces",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Manual Linux ip-link(8) — Interfaces do tipo `vlan` (802.1Q)",
        url: "https://man7.org/linux/man-pages/man8/ip-link.8.html",
        free: true,
        lang: "en",
        note: "Sintaxe oficial para criar subinterfaces 802.1Q no Linux.",
      },
      {
        kind: "documentacao",
        title: "FRRouting — Zebra e interfaces VLAN / roteamento local",
        url: "https://docs.frrouting.org/en/latest/zebra.html",
        free: true,
        lang: "en",
        note: "Como o FRR integra interfaces do kernel Linux na tabela de roteamento.",
      },
      {
        kind: "norma",
        title: "IEEE 802.1Q — Encapsulamento VLAN entre switches e roteadores",
        url: "https://standards.ieee.org/ieee/802.1Q/10323/",
        free: true,
        lang: "en",
        note: "Define como quadros etiquetados trafegam entre bridges e dispositivos de camada 3.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar trade-offs entre router-on-a-stick, SVI em switch L3 e gateway no firewall no seu cenário concreto de tráfego, exigindo que ela considere volume entre VLANs, custo de portas e necessidade de inspeção com estado.",
      prompt:
        "Preciso decidir onde colocar o gateway padrão das 4 VLANs de uma unidade de conservatório (dados inventados) e quero testar minha escolha contra um parecer técnico.\n\nPerfil de tráfego inventado:\n- VLAN 10 `sala` <-> VLAN 40 `midia`: transferências frequentes de gravações pesadas (~3 Gbps em picos).\n- VLAN 20 `visita`: apenas acesso à internet, zero acesso interno.\n- VLAN 30 `gerencia`: acesso restrito a poucos administradores.\n- Equipamentos disponíveis no desenho: um switch L3 de distribuição (portas 10 Gbps) e um firewall de borda (throughput stateful de 1 Gbps).\n\nMinha proposta: [descreva quais VLANs você colocaria como SVI no switch L3 e quais você terminaria no firewall]\n\nCritique minha proposta avaliando: (1) se o firewall vira gargalo de banda, (2) se o isolamento da VLAN `visita` continua rigoroso, (3) como evitar roteamento assimétrico entre o switch L3 e o firewall.",
    },
    challenge:
      "Evolua o laboratório da `matriz` no Containerlab conectando a porta trunk `eth4` de `sw-matriz` à interface `eth4` do roteador `matriz` (FRR). No roteador `matriz`, crie as subinterfaces `eth4.10` (`10.40.10.1/24`), `eth4.20` (`10.40.20.1/24`) e `eth4.40` (`10.40.40.1/24`), garanta `net.ipv4.ip_forward=1` e configure os gateways correspondentes nas estações `sala` (`10.40.10.11`) e `visita` (`10.40.20.11`). Prove com `ping` e `traceroute -n` saindo de `sala` para `visita` que o tráfego atravessa exatamente 1 salto L3 (`10.40.10.1`). Depois teste desativar `ip_forward=0`, observe que cada host ainda pinga o próprio gateway mas deixa de alcançar a outra VLAN, e documente o motivo.",
    mastery: [
      "Configura subinterfaces 802.1Q no Linux (`router-on-a-stick`) e habilita encaminhamento IPv4 entre VLANs.",
      "Explica a diferença estrutural e de desempenho entre subinterface em roteador externo, SVI em switch L3 e porta roteada.",
      "Escolhe conscientemente quais VLANs devem ter gateway no switch L3 e quais devem terminar no firewall.",
      "Diagnostica as causas mais frequentes de falha entre VLANs: tag ausente no trunk, `ip_forward` desligado ou gateway errado no host.",
    ],
    selfCheck: [
      {
        question:
          "Você configurou `eth4.10` (`10.40.10.1/24`) e `eth4.20` (`10.40.20.1/24`) no roteador Linux. `sala` consegue dar ping em `10.40.10.1` e `visita` consegue dar ping em `10.40.20.1`, mas `sala` não alcança `visita`. Qual é uma das primeiras checagens no roteador?",
        answer:
          "Verificar se o encaminhamento de pacotes está ativado no kernel (`sysctl net.ipv4.ip_forward` deve ser `1`) e se não há regra de firewall bloqueando a cadeia `forward`. Quando ambos conseguem alcançar seus próprios gateways, a camada 2 e as tags 802.1Q já estão funcionando; o travamento está no repasse em camada 3.",
      },
      {
        question:
          "Por que um switch L3 roteando via SVIs evita o efeito grampo (hairpin) do router-on-a-stick?",
        answer:
          "No router-on-a-stick, o pacote precisa subir do switch até o roteador externo por um cabo trunk e voltar pelo mesmo cabo para o switch entregar na outra VLAN, dobrando o uso desse enlace. Com SVIs dentro do switch L3, o roteamento ocorre diretamente no plano de dados interno (backplane/ASIC) do switch sem cruzar nenhum cabo externo duas vezes.",
      },
      {
        question:
          "Em um switch L3, quando faz sentido usar uma porta roteada (routed port) em vez de criar uma VLAN dedicada só para dois roteadores conversarem?",
        answer:
          "Em enlaces ponto a ponto `/31` entre o switch de distribuição e um roteador ou firewall vizinho. Uma porta roteada elimina a sobrecarga de camada 2 (broadcast, Spanning Tree e tabela CAM), simplifica a configuração e acelera a detecção de queda do enlace diretamente em camada 3.",
      },
    ],
  }),

  defineTopic("rd-spanning-tree-e-loops", {
    summary:
      "Por que enlaces redundantes em camada 2 causam tempestade de broadcast e instabilidade MAC, como STP/RSTP/MSTP elegem a Root Bridge e bloqueiam portas, as proteções de borda e quando substituir L2 por L3.",
    why: "Redundância física é indispensável — se um cabo entre dois switches da `matriz` arrebentar, a sala não pode parar. Só que em camada 2 não existe campo TTL no cabeçalho Ethernet: dois caminhos ativos ao mesmo tempo formam um loop que satura CPU e enlaces em poucos segundos. Entender Spanning Tree garante redundância segura sem transformar um cabo mal plugado em queda geral da unidade.",
    subtopics: [
      {
        id: "rd-spanning-tree-e-loops--tempestade-broadcast-e-sem-ttl",
        text: "Diferente do IP, um quadro Ethernet não possui contador TTL. Se dois switches ficam ligados por dois cabos ativos sem bloqueio lógico, um único ARP Request em broadcast circula infinitamente e se multiplica a cada volta (tempestade de broadcast), consumindo toda a banda dos enlaces, saturando a CPU dos switches e causando oscilação contínua da tabela CAM (MAC flapping)",
      },
      {
        id: "rd-spanning-tree-e-loops--eleicao-da-root-bridge",
        text: "O protocolo Spanning Tree troca quadros de controle chamados BPDUs (Bridge Protocol Data Units) para construir uma árvore lógica sem ciclos. Todos os switches elegem uma única Root Bridge (ponte raiz) comparando o Bridge ID: vence a MENOR prioridade (múltiplos de 4096, padrão `32768`) e, em empate, o menor endereço MAC. Nunca deixe a Root Bridge ao acaso — fixe manualmente prioridade baixa (como `4096`) no switch central desejado",
      },
      {
        id: "rd-spanning-tree-e-loops--papeis-de-porta-root-designated-blocked",
        text: "Depois de eleita a Root Bridge, cada switch não-raiz escolhe uma única Root Port (o caminho de menor custo acumulado até a raiz). Em cada segmento entre dois switches, elege-se uma Designated Port (a ponta mais próxima da raiz, ou de menor Bridge ID no desempate). Todas as demais portas que fechariam ciclos entram em estado de bloqueio (Alternate/Discarding), prontas para assumir se um enlace ativo cair",
      },
      {
        id: "rd-spanning-tree-e-loops--evolucao-stp-rstp-mstp",
        text: "O STP clássico (IEEE 802.1D) levava de 30 a 50 segundos para convergir passando pelos estados Listening e Learning. O RSTP (Rapid Spanning Tree, IEEE 802.1w, incorporado ao 802.1Q) usa handshake direto Proposal/Agreement entre switches para convergir em menos de 1 a 2 segundos, simplificando os estados para Discarding, Learning e Forwarding. Já o MSTP (IEEE 802.1s) agrupa várias VLANs em poucas instâncias de árvore para balancear links redundantes sem gastar recursos com uma árvore por VLAN",
      },
      {
        id: "rd-spanning-tree-e-loops--portfast-edge-e-bpdu-guard",
        text: "Portas ligadas a computadores ou impressoras não precisam esperar timers de convergência nem deveriam receber BPDUs. Marcar essas portas como Edge (PortFast) coloca-as em Forwarding imediatamente (evitando falha de DHCP ao ligar a máquina), e ativar BPDU Guard derruba a porta em erro (`err-disable`) caso alguém plugue um switch clandestino ou faça um loop com um cabo na parede",
      },
      {
        id: "rd-spanning-tree-e-loops--root-guard-e-loop-guard",
        text: "Root Guard impede que um switch ligado em uma porta de borda ou filial anuncie prioridade menor e sequestre o papel de Root Bridge, deslocando o tráfego inteiro do campus. Já Loop Guard protege links de fibra contra falhas unidirecionais (quando uma fibra recebe luz mas para de transmitir ou vice-versa), impedindo que uma porta bloqueada deixe de ouvir BPDUs e passe indevidamente para Forwarding",
      },
      {
        id: "rd-spanning-tree-e-loops--stp-no-linux-bridge",
        text: "No Linux, um bridge pode ativar STP básico com `ip link set br0 type bridge stp_state 1 priority 4096` e exibir estados de porta com `bridge -d link show`. Para RSTP completo em laboratórios avançados existem daemons dedicados (como `mstpd`), e já com o STP nativo do kernel você consegue observar uma porta entrando em `blocking` num triângulo de três switches no Containerlab",
      },
      {
        id: "rd-spanning-tree-e-loops--quando-trocar-l2-por-l3",
        text: "Spanning Tree protege a camada 2, mas desperdiça metade dos enlaces redundantes mantendo portas bloqueadas e espalha o raio de impacto de qualquer falha L2. Em projetos modernos de distribuição, núcleo e data center (Quadro 10), mantém-se L2 pequeno dentro do rack de acesso e usa-se roteamento L3 com caminhos iguais ativos (ECMP) entre os switches maiores",
      },
    ],
    tools: [
      "`ip link set br0 type bridge stp_state 1` e `bridge -d link show` no Linux",
      "Containerlab com três switches em triângulo para observar eleição de raiz e bloqueio de porta",
      "Tabela de custos de porta IEEE 802.1w/802.1Q (100 Mbps, 1 Gbps, 10 Gbps) para cálculo manual",
    ],
    resources: [
      {
        kind: "norma",
        title: "IEEE 802.1Q — Incorporação oficial de RSTP e MSTP",
        url: "https://standards.ieee.org/ieee/802.1Q/10323/",
        free: true,
        lang: "en",
        note: "Padrão vigente que unifica VLANs, Rapid Spanning Tree e Multiple Spanning Tree.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Algoritmo Spanning Tree",
        url: "https://book.systemsapproach.org/internetworking/switching.html",
        free: true,
        lang: "en",
        note: "Explica passo a passo a troca de mensagens de configuração e o corte de ciclos em bridges.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux bridge(8) — Estado STP das portas de bridge",
        url: "https://man7.org/linux/man-pages/man8/bridge.8.html",
        free: true,
        lang: "en",
        note: "Como consultar estados `forwarding`, `blocking`, `learning` e custos de porta no Linux.",
      },
    ],
    ai: {
      strategy:
        "Desenhe um triângulo ou quadrado de switches com prioridades, MACs e velocidades de enlace (1 Gbps e 10 Gbps), calcule manualmente quem vira Root Bridge e qual porta bloqueia, e só então peça à IA para conferir cada desempate.",
      prompt:
        "Vou resolver manualmente uma topologia RSTP de 4 switches e quero que você confira meus papéis de porta (Root, Designated, Alternate/Blocked).\n\nTopologia inventada (custos IEEE modernos: 10 Gbps = 2000, 1 Gbps = 20000):\n- `sw-core`: prioridade `4096`, MAC `02:40:00:00:00:01`\n- `sw-dist`: prioridade `8192`, MAC `02:40:00:00:00:02`\n- `sw-acesso1`: prioridade `32768`, MAC `02:40:00:00:00:03`\n- `sw-acesso2`: prioridade `32768`, MAC `02:40:00:00:00:04`\nEnlaces: `sw-core`–`sw-dist` (10G), `sw-core`–`sw-acesso1` (1G), `sw-dist`–`sw-acesso2` (1G), `sw-acesso1`–`sw-acesso2` (1G).\n\nMinhas respostas:\n- Root Bridge: [sua resposta]\n- Root Port de cada switch não-raiz: [sua resposta]\n- Porta(s) bloqueada(s) e motivo do desempate: [sua resposta]\n\nVerifique passo a passo e diga o que acontece se o enlace `sw-core`–`sw-acesso1` cair.",
    },
    challenge:
      "Suba no Containerlab um triângulo de três switches Linux (`sw-core`, `sw-a` e `sw-b`) com `stp_state 1`. Configure prioridade `4096` em `sw-core`, `8192` em `sw-a` e `32768` em `sw-b`. Use `bridge -d link show` nos três nós para identificar qual porta entrou em `blocking` e confirme que uma estação em `sw-a` consegue dar `ping` em uma estação em `sw-b` sem tempestade de broadcast. Depois derrube o enlace direto `sw-core`–`sw-b` com `ip link set <porta> down`, conte quanto tempo o `ping` interrompe até a porta bloqueada assumir em `forwarding` e explique por escrito por que o RSTP reduz drasticamente esse tempo em relação ao STP clássico.",
    mastery: [
      "Explica por que um loop em camada 2 satura a rede em segundos na ausência de TTL Ethernet.",
      "Determina manualmente Root Bridge, Root Ports, Designated Ports e portas bloqueadas em uma topologia com ciclos.",
      "Compara STP (802.1D), RSTP (802.1w) e MSTP (802.1s) em velocidade de convergência e aproveitamento de links.",
      "Especifica onde ativar PortFast/Edge, BPDU Guard, Root Guard e Loop Guard para endurecer switches de acesso.",
    ],
    selfCheck: [
      {
        question:
          "Um switch antigo de uma sala de aula tem prioridade padrão `32768` e um MAC muito baixo de fábrica, enquanto o switch central novo também ficou na prioridade padrão `32768` com MAC mais alto. Qual problema nasce desse descuido?",
        answer:
          "No empate de prioridade, o menor endereço MAC vence a eleição. O switch antigo da sala de aula vira Root Bridge, forçando todo o tráfego do prédio a convergir por um equipamento fraco e enlaces de borda subótimos. Definir prioridade explícita (como `4096` no núcleo primário e `8192` no secundário) elimina essa loteria.",
      },
      {
        question:
          "Por que ativar PortFast/Edge em uma porta ligada a um switch sem BPDU Guard é perigoso, enquanto ativar PortFast + BPDU Guard em portas de estação é boa prática?",
        answer:
          "Uma porta Edge entra imediatamente em Forwarding sem esperar a detecção de loop; se estiver ligada a outro switch, cria um loop instantâneo antes de ouvir BPDUs. Em portas de estações finais, combinar Edge com BPDU Guard entrega conectividade imediata ao computador e derruba automaticamente a porta caso alguém conecte um switch ali por engano.",
      },
      {
        question:
          "Se o Spanning Tree funciona bem para evitar loops, por que data centers e grandes campi preferem limitar a camada 2 e usar camada 3 entre switches de distribuição?",
        answer:
          "Porque o Spanning Tree bloqueia enlaces redundantes para cortar ciclos (deixando capacidade paga parada), mantém um domínio de falha de broadcast compartilhado e sofre impactos de convergência se algo instabilizar a árvore. Com roteamento em camada 3 e ECMP, todos os enlaces ficam ativos ao mesmo tempo e o TTL impede tempestades infinitas.",
      },
    ],
  }),

  defineTopic("rd-agregacao-lacp-e-mlag", {
    summary:
      "Agrupamento de múltiplos enlaces físicos em um único canal lógico com LACP (IEEE 802.1AX), distribuição por hash de fluxos e o limite de um fluxo único, redundância entre dois chassis com MLAG/vPC e Linux bonding `802.3ad`.",
    why: "Quando um único cabo de 1 Gbps entre dois switches da `matriz` lota ou corre risco de desconexão, ligar um segundo cabo comum só faz o Spanning Tree bloquear um deles. A agregação com LACP transforma dois ou mais cabos em um canal lógico ativo ao mesmo tempo, somando capacidade para múltiplos fluxos e mantendo o enlace no ar se um cabo falhar — sem enganar quem espera dobrar a velocidade de um único download.",
    subtopics: [
      {
        id: "rd-agregacao-lacp-e-mlag--problema-e-canal-logico",
        text: "A agregação de enlaces (LAG, Link Aggregation Group, também chamada EtherChannel ou Port-Channel) combina vários cabos físicos idênticos em uma única interface lógica. Para o Spanning Tree, aquele feixe conta como um único enlace, permitindo usar todos os cabos simultaneamente sem gerar loop de camada 2",
      },
      {
        id: "rd-agregacao-lacp-e-mlag--lacp-ativo-versus-passivo",
        text: "O LACP (Link Aggregation Control Protocol, IEEE 802.1AX) negocia dinamicamente o feixe trocando quadros LACPDUs para confirmar que os cabos vão realmente ao mesmo par e têm mesma velocidade e duplex. O modo `ativo` inicia o envio de LACPDUs; o modo `passivo` só responde quando recebe. Logo, `ativo`+`ativo` ou `ativo`+`passivo` fecham o canal, mas `passivo`+`passivo` nunca sobe",
      },
      {
        id: "rd-agregacao-lacp-e-mlag--por-que-evitar-modo-estatico",
        text: "Agregação estática (modo `on` sem LACP) força o canal sem verificar quem está do outro lado. Se um cabo for plugado no switch errado ou sofrer falha unidirecional de fibra, o switch continua enviando metade dos pacotes para um buraco negro; o LACP detecta a falta de LACPDUs e remove só o cabo defeituoso do feixe",
      },
      {
        id: "rd-agregacao-lacp-e-mlag--hash-de-fluxos-e-ordem-dos-pacotes",
        text: "Para evitar que pacotes de uma mesma conexão cheguem fora de ordem (o que prejudica gravemente o TCP), o switch NÃO alterna pacote a pacote (round-robin) entre os cabos. Ele calcula um hash determinístico sobre campos do cabeçalho (L2 MAC origem/destino, L3 IP origem/destino ou L3+L4 incluindo portas TCP/UDP) e fixa todos os pacotes daquele fluxo no mesmo cabo físico",
      },
      {
        id: "rd-agregacao-lacp-e-mlag--limite-de-um-unico-fluxo",
        text: "Consequência direta do hash por fluxo: um LAG com dois cabos de 1 Gbps entrega até 2 Gbps agregados para vários usuários ou várias conexões simultâneas, mas UMA ÚNICA conexão TCP (por exemplo, um backup solitário do estúdio `midia` para o servidor) continuará limitada à taxa de um único cabo (1 Gbps)",
      },
      {
        id: "rd-agregacao-lacp-e-mlag--escolha-da-politica-de-hash",
        text: "Se o switch agrega tráfego entre dois roteadores ou dois servidores de armazenamento usando hash apenas por L2 (MAC), os fluxos entre o mesmo par de roteadores compartilham o mesmo par de MACs e caem no mesmo cabo, deixando o segundo cabo ocioso. Mudar o hash para L3+L4 (`layer3+4`, usando IPs e portas) espalha muito melhor conexões distintas entre os cabos do feixe",
      },
      {
        id: "rd-agregacao-lacp-e-mlag--mlag-vpc-e-peer-link",
        text: "Um LAG comum protege contra queda de cabo, mas não contra queda de um switch inteiro. O MLAG (Multi-Chassis Link Aggregation, chamado vPC em equipamentos Cisco ou MC-LAG em outros fabricantes) faz dois switches físicos independentes sincronizarem estado por um `peer-link` e se apresentarem como um único parceiro LACP ao switch ou servidor abaixo, oferecendo redundância de chassi sem portas bloqueadas por STP",
      },
      {
        id: "rd-agregacao-lacp-e-mlag--linux-bonding-8023ad",
        text: "No Linux, o driver `bonding` implementa LACP real com `mode=802.3ad` (`ip link add bond0 type bond mode 802.3ad miimon 100 xmit_hash_policy layer3+4`), anexando as interfaces membros (`eth1`, `eth2`) como `master bond0`. A leitura de `/proc/net/bonding/bond0` (ou `ip -d link show bond0`) mostra o estado do agregador, o Partner MAC e quais enlaces estão ativos",
      },
    ],
    tools: [
      "Driver Linux `bonding` modo `802.3ad` com `ip link` e leitura de `/proc/net/bonding/bond0`",
      "Containerlab com dois nós Linux interligados por dois pares `veth` agregados em LACP",
      "`iperf3` (aprofundado no Quadro 11; 1 fluxo vs `-P 4` fluxos paralelos) para comprovar o comportamento do hash",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Documentação do Kernel Linux — Driver Ethernet Bonding (modo 802.3ad e hash)",
        url: "https://www.kernel.org/doc/html/latest/networking/bonding.html",
        free: true,
        lang: "en",
        note: "Referência completa de `mode=802.3ad`, `lacp_rate`, `miimon` e `xmit_hash_policy`.",
      },
      {
        kind: "norma",
        title: "IEEE 802.1AX — Link Aggregation (LACP)",
        url: "https://standards.ieee.org/ieee/802.1AX/7177/",
        free: true,
        lang: "en",
        note: "Norma oficial do protocolo de controle de agregação de enlaces.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ip-link(8) — Criação e parâmetros de interface `bond`",
        url: "https://man7.org/linux/man-pages/man8/ip-link.8.html",
        free: true,
        lang: "en",
        note: "Opções de linha de comando para montar interfaces agregadas com `iproute2`.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para checar diagnósticos de desequilíbrio de carga em LAGs e para revisar configurações de `bonding` Linux, sempre exigindo que ela verifique se ambos os lados têm taxa LACP compatível e política de hash adequada ao tipo de tráfego.",
      prompt:
        "Estou investigando por que um canal LACP de 2 x 1 Gbps entre um servidor de áudio e o switch da `matriz` só aproveita um dos cabos durante os ensaios.\n\nDados coletados (inventados):\n- Modo nas duas pontas: [ativo/passivo ou estático]\n- Política de hash no Linux: [ex.: `layer2`]\n- Perfil do tráfego: [ex.: 1 único fluxo TCP vs 8 fluxos de clientes diferentes via roteador]\n- Trecho de `/proc/net/bonding/bond0`: [descreva Aggregator ID e Partner MAC]\n\nAnalise em três pontos:\n1. Como confirmar pelo `Aggregator ID` se os dois cabos realmente entraram no mesmo feixe LACP.\n2. Por que a política de hash informada concentra o tráfego num cabo só e qual política (`layer2+3` ou `layer3+4`) resolveria — ou por que nem ela ajudaria se houver um único fluxo.\n3. O que aconteceria em caso de queda de um dos cabos e o que um MLAG acrescentaria a esse desenho.",
    },
    challenge:
      "Crie no Containerlab dois nós Linux (`sw-acesso` e `sw-dist`) ligados por dois enlaces (`eth1`–`eth1` e `eth2`–`eth2`) configurados como `bond0` em modo `802.3ad` com `xmit_hash_policy layer3+4` e `miimon 100`. Confira em `/proc/net/bonding/bond0` que ambos os membros compartilham o mesmo `Aggregator ID` e exibem o `Partner Mac Address` do vizinho. Atribua `10.40.254.10/31` e `10.40.254.11/31` sobre `bond0`, mantenha um `ping` rodando e derrube apenas `eth1` com `ip link set eth1 down`. Documente o comportamento do `ping`, a mudança no status de `/proc/net/bonding/bond0` e explique por que a transferência de um único arquivo TCP em um LAG `2 x 1 Gbps` não ultrapassa 1 Gbps.",
    mastery: [
      "Configura um canal LACP (`802.3ad`) no Linux e confirma negociação válida em `/proc/net/bonding/`.",
      "Explica por que LACP ativo/passivo protege contra erros de cabeamento onde o modo estático falha silenciosamente.",
      "Justifica por que o hash por fluxo preserva a ordem dos pacotes mas limita uma única conexão à taxa de um cabo.",
      "Descreve o papel do MLAG/vPC e do `peer-link` para eliminar o ponto único de falha de um switch.",
    ],
    selfCheck: [
      {
        question:
          "Se você agregar quatro cabos de 1 Gbps com LACP entre dois switches, uma única transferência FTP/TCP de um servidor para outro vai atingir 4 Gbps?",
        answer:
          "Não. Por causa do hash por fluxo, todos os pacotes daquela única 5-tupla (mesmo IP origem, IP destino, porta origem e porta destino) seguem sempre pelo mesmo cabo físico para evitar reordenação de pacotes TCP, ficando limitados a 1 Gbps. Os 4 Gbps aparecem quando vários fluxos diferentes (múltiplos usuários ou conexões paralelas) trafegam ao mesmo tempo.",
      },
      {
        question:
          "Você configurou LACP em modo `passivo` nas duas pontas de um enlace e os cabos estão `UP`, mas o canal agregado nunca sobe. Por quê?",
        answer:
          "No modo passivo, a interface apenas escuta e responde a quadros LACPDUs recebidos; ela nunca toma a iniciativa de enviar o primeiro quadro. Se ambas as pontas ficam esperando a outra falar primeiro, a negociação nunca começa. Pelo menos um dos lados (e preferencialmente ambos) deve estar em modo `ativo`.",
      },
      {
        question:
          "Qual problema o MLAG resolve que um LAG LACP tradicional entre dois switches não resolve?",
        answer:
          "Um LAG tradicional termina todos os cabos no mesmo switch físico: se esse switch perder energia ou precisar reiniciar para atualização, todos os enlaces do LAG caem juntos. O MLAG divide as pontas do mesmo canal LACP entre dois switches físicos diferentes sincronizados por um `peer-link`, mantendo os equipamentos conectados no ar mesmo durante a falha ou manutenção de um dos switches.",
      },
    ],
  }),

  defineTopic("rd-projeto-de-campus-e-poe", {
    summary:
      "Arquiteturas hierárquicas de campus em duas (collapsed core) e três camadas, taxa de oversubscription nos uplinks, dimensionamento real de PoE (802.3af/at/bt) e organização física de racks, patch panels e redundância.",
    why: "Ligar switches em cascata aleatoriamente conforme novas salas abrem cria uma rede frágil em que desligar um aparelho no segundo andar derruba o auditório inteiro. Projetar um campus com hierarquia clara, oversubscription consciente, orçamento de potência PoE fechado e cabeamento identificado evita gargalos ocultos, switches que desligam pontos de acesso no meio do recital e horas perdidas seguindo cabos sem etiqueta.",
    subtopics: [
      {
        id: "rd-projeto-de-campus-e-poe--tres-camadas-acesso-distribuicao-nucleo",
        text: "O desenho clássico de campus em três camadas separa funções: a camada de Acesso conecta usuários, pontos Wi-Fi e câmeras (VLANs, PoE, segurança de porta); a camada de Distribuição agrega switches de acesso, faz roteamento entre VLANs e aplica políticas; e o Núcleo (Core) fornece comutação/roteamento de altíssima velocidade e baixa latência entre prédios sem políticas complexas",
      },
      {
        id: "rd-projeto-de-campus-e-poe--duas-camadas-collapsed-core",
        text: "Para campi médios ou unidades como a `matriz` do Contratempo, manter um núcleo separado acrescenta custo e saltos sem ganho real. O desenho em duas camadas (collapsed core) junta Distribuição e Núcleo em um par redundante de switches L3 potentes, ligados em estrela (com uplinks duplos) a cada switch de acesso dos andares",
      },
      {
        id: "rd-projeto-de-campus-e-poe--oversubscription-nos-uplinks",
        text: "Oversubscription é a razão entre a soma das velocidades das portas de acesso e a velocidade total dos uplinks. Um switch com 48 portas de 1 Gbps e dois uplinks de 10 Gbps (20 Gbps totais) tem razão `48:20`, ou `2,4:1`. Como nem todos os usuários saturam 1 Gbps no mesmo instante, razões moderadas (como `4:1` a `20:1` em escritórios comuns) são normais, mas estúdios de áudio e vídeo exigem razão bem menor",
      },
      {
        id: "rd-projeto-de-campus-e-poe--padroes-poe-af-at-bt",
        text: "A família IEEE 802.3 PoE evoluiu em potência fornecida pelo switch (PSE) e disponível no dispositivo alimentado (PD, descontando perda no cabo de 100 m): 802.3af (PoE, Tipo 1) entrega até 15,4 W na porta / 12,95 W no PD; 802.3at (PoE+, Tipo 2) entrega até 30 W / 25,5 W; e 802.3bt (4PPoE) chega a 60 W (Tipo 3, ~51 W no PD) e 90 W (Tipo 4, ~71,3 W no PD)",
      },
      {
        id: "rd-projeto-de-campus-e-poe--orcamento-de-potencia-poe",
        text: "Um erro caro ao comprar switches de acesso é olhar só o suporte a PoE+ sem conferir o orçamento total de potência (PoE budget) da fonte do switch. Um switch de 24 portas PoE+ com orçamento de 370 W não consegue alimentar 24 pontos de acesso Wi-Fi 6E puxando 25 W cada (600 W necessários): ao ultrapassar o limite, as portas de menor prioridade desligam ou nem ligam",
      },
      {
        id: "rd-projeto-de-campus-e-poe--cabeamento-estruturado-mdf-idf",
        text: "O cabeamento estruturado (normas TIA-568 / ABNT NBR 14565) organiza o prédio entre uma sala técnica principal (MDF, Main Distribution Frame) e armários de andar (IDFs, Intermediate Distribution Frames). Os cabos fixos das salas terminam sempre em patch panels fixos no rack, e nunca direto no switch, ligando-se às portas do switch por cordões curtos (patch cords) fáceis de trocar",
      },
      {
        id: "rd-projeto-de-campus-e-poe--identificacao-cores-e-organizacao-rack",
        text: "Etiquetagem nas duas pontas de cada cabo (padrão como `IDF2-PP01-P14` identificando armário, patch panel e porta), guias de cabos horizontais e verticais e convenção limpa de cores de patch cords reduzem drasticamente erros humanos durante manutenções e evitam desligar um enlace de áudio achando que era uma tomada de sala vazia",
      },
      {
        id: "rd-projeto-de-campus-e-poe--redundancia-energia-e-falha-unica",
        text: "Redundância física de campus olha além dos cabos: fontes de alimentação duplas nos switches de distribuição ligadas a circuitos/nobreaks (UPS) distintos, uplinks em caminhos físicos diferentes quando possível, estoque de transceptores sobressalentes e cuidado com fluxo de ar e temperatura dentro dos armários fechados",
      },
    ],
    tools: [
      "Planilha de dimensionamento de portas, oversubscription e orçamento PoE por armário (IDF/MDF)",
      "Diagrama lógico e físico (draw.io / papel) diferenciando acesso, distribuição e uplinks",
      "Padrão de etiquetagem de portas e patch panels para documentação do campus",
    ],
    resources: [
      {
        kind: "norma",
        title: "IEEE 802.3 — Padrões Ethernet e Power over Ethernet (802.3af/at/bt)",
        url: "https://standards.ieee.org/ieee/802.3/10422/",
        free: true,
        lang: "en",
        note: "Referência oficial dos tipos e classes de potência PoE sobre par trançado.",
      },
      {
        kind: "documentacao",
        title: "Cisco Learning Network — Tópicos oficiais de arquitetura de campus (CCNA 200-301)",
        url: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
        free: true,
        lang: "en",
        note: "Lista estruturada dos conceitos de topologia 2-tier, 3-tier, PoE e redundância de campus.",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas Práticas de Infraestrutura e Operação de Redes",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
        note: "Recomendações técnicas em português aplicáveis a infraestrutura e operação no Brasil.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como revisora do seu cálculo de portas, oversubscription e orçamento PoE para um prédio real ou fictício. Forneça sempre a tabela de dispositivos e potências em watts e peça que ela teste cenários de falha (como queda de uma fonte ou de um uplink).",
      prompt:
        "Fiz o dimensionamento de rede de campus (acesso + collapsed core) para um prédio escolar fictício de 3 andares e quero uma revisão de engenharia antes de fechar o desenho.\n\nMeu levantamento (números inventados):\n- Andar 1, 2 e 3: [quantidade de pontos de dados, APs Wi-Fi e potência PoE de cada tipo]\n- Switches de acesso escolhidos por IDF: [número de portas, velocidade de uplink, orçamento PoE em W]\n- Par de distribuição/núcleo no MDF: [velocidade e quantidade de uplinks]\n\nVerifique estes quatro pontos sem inventar preços:\n1. Calcule a taxa de oversubscription em operação normal e durante a falha de 1 dos 2 uplinks de um IDF.\n2. Some a potência PoE real (com margem de 20% de folga) e diga se algum switch estoura o orçamento.\n3. Aponte qualquer ponto único de falha que ainda restou no desenho (energia, uplink ou cascata).\n4. Sugira um padrão curto e inequívoco de etiquetagem para os cabos entre MDF e IDFs.",
    },
    challenge:
      "Projete a camada de acesso e distribuição (collapsed core) da unidade `matriz` do Contratempo com números inventados: 3 armários de andar (IDF-1, IDF-2 e IDF-3), cada um atendendo 18 pontos de sala de aula (1 Gbps sem PoE), 6 pontos de acesso Wi-Fi (802.3at consumindo 22 W cada) e 4 câmeras IP (802.3af consumindo 9 W cada), além de 2 uplinks de fibra 10 Gbps por IDF indo um para cada switch do par de distribuição no MDF. Entregue: (1) o diagrama textual da topologia sem cascatas entre IDFs; (2) o cálculo de oversubscription por IDF em operação normal e com um uplink rompido; (3) o cálculo de orçamento PoE mínimo por switch de acesso considerando 20% de margem de segurança; e (4) o padrão de etiquetagem adotado para os cabos de patch panel.",
    mastery: [
      "Escolhe entre arquitetura de duas camadas (collapsed core) e três camadas conforme porte e tráfego do campus.",
      "Calcula taxa de oversubscription de uplinks em operação normal e degradada.",
      "Dimensiona o orçamento total de potência PoE diferenciando 802.3af, 802.3at e 802.3bt com margem de folga.",
      "Especifica organização MDF/IDF, patch panels, etiquetagem e redundância sem pontos únicos óbvios de falha.",
    ],
    selfCheck: [
      {
        question:
          "Um switch de acesso de 24 portas PoE+ (802.3at) tem orçamento total de 240 W. Você precisa ligar 12 pontos de acesso que consomem 24 W cada. Esse switch atende com segurança?",
        answer:
          "Não. Doze dispositivos a 24 W exigem 288 W apenas de carga contínua, ultrapassando o teto de 240 W do switch (além de não sobrar margem alguma). Os últimos pontos de acesso conectados ficarão sem alimentação ou o switch desligará portas conforme a prioridade PoE.",
      },
      {
        question:
          "Por que ligar os três switches de andar em fila (IDF-1 -> IDF-2 -> IDF-3 -> MDF) é uma armadilha clássica em projetos de campus?",
        answer:
          "Porque cria falhas em cascata e gargalo crescente: todo o tráfego do IDF-1 e do IDF-2 precisa atravessar o IDF-3 para alcançar o MDF. Se o switch do IDF-3 precisar reiniciar ou perder energia, os três andares inteiros caem ao mesmo tempo. Cada IDF deve ter uplinks independentes direto para o par de distribuição no MDF.",
      },
      {
        question:
          "Por que os cabos que vêm das tomadas das salas devem terminar em um patch panel em vez de serem crimpados com conector RJ45 direto nas portas do switch?",
        answer:
          "Cabos de instalação fixa usam condutor rígido (sólido), feito para ficar imóvel dentro de eletrodutos; dobrá-lo repetidamente ao manusear switches rompe o cobre interno e gera erros intermitentes de CRC. Terminar em patch panel fixo e usar cordões flexíveis (patch cords) até o switch preserva o cabeamento estruturado e facilita substituições.",
      },
    ],
  }),
];
