import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-laboratorio-de-redes",
  opening:
    "Você terminou de entender camadas, bits, cabos e terminal, mas não tem três roteadores físicos nem quilômetros de fibra óptica sobre a mesa de casa. Sem praticar em equipamentos reais, rotas e protocolos ficam só na imaginação; já testar direto na rede da empresa derruba o ensaio inteiro. Como subir os três roteadores do Contratempo em poucos segundos no seu notebook, quebrar um enlace de propósito e reconstruir tudo limpo a partir de um único arquivo de texto?",
  goal: "No fim você entende como contêineres e pares `veth` constroem topologias virtuais leves, escreve e valida um arquivo `.clab.yml`, explica o papel do `zebra`, do `/etc/frr/daemons` e do `vtysh`, compara simuladores e versiona laboratórios no Git sem sujeira temporária.",
  chapters: [
    {
      id: "conteineres-veth-e-requisitos",
      title: "Contêineres, pares `veth` e onde o Containerlab roda",
      covers: [
        "rd-laboratorio-de-redes--conteineres-e-veth",
        "rd-laboratorio-de-redes--requisito-de-sistema",
      ],
      blocks: [
        {
          k: "texto",
          text: "Emular três roteadores em máquinas virtuais completas exige copiar um sistema operacional inteiro e reservar gigabytes de memória RAM para cada equipamento. O Containerlab resolve isso de outro jeito: cada roteador ou estação roda como um contêiner Linux leve que compartilha o mesmo kernel do hospedeiro, mas mantém isolados seus próprios processos, arquivos, interfaces de rede e tabela de rotas (em um network namespace próprio).",
        },
        {
          k: "texto",
          text: "Para ligar dois contêineres como se existisse um cabo de rede entre eles, o Containerlab cria pares `veth` (virtual Ethernet): um tubo virtual dentro do kernel Linux com duas pontas. Tudo o que sai pela interface `eth1` do contêiner `matriz` entra instantaneamente na interface `eth1` do contêiner `olaria`, permitindo capturar pacotes, derrubar o link e testar protocolos reais sem gastar memória com hardware emulado. Além das interfaces do laboratório (`eth1`, `eth2`), o Containerlab cria automaticamente uma interface `eth0` dedicada à gerência do contêiner para que você consiga entrar nele mesmo que derrube todas as interfaces de teste.",
        },
        {
          k: "diagrama",
          caption:
            "O anel do Contratempo no Containerlab: três contêineres FRR ligados por pares `veth`",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "matriz", label: "matriz (FRR)", hint: "eth1 e eth2", accent: true },
              { id: "olaria", label: "olaria (FRR)", hint: "eth1 e eth2" },
              { id: "farol", label: "farol (FRR)", hint: "eth1 e eth2", accent: true },
            ],
            edges: [
              { from: "matriz", to: "olaria", label: "veth eth1-eth1" },
              { from: "olaria", to: "farol", label: "veth eth2-eth2" },
              { from: "farol", to: "matriz", label: "veth eth1-eth2" },
            ],
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Requisitos de sistema no Windows, macOS e Linux",
          text: "Como o Containerlab depende de namespaces de rede do kernel Linux e de Docker (ou runtime compatível), ele roda diretamente em Linux ou dentro do Ubuntu no WSL 2 no Windows, e não no PowerShell puro. No macOS, o caminho é executá-lo dentro de uma máquina virtual Linux leve como Lima ou Multipass.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-por-que-conteineres-veth",
            kind: "quiz",
            level: "aquecimento",
            title: "Por que dez roteadores FRR cabem num notebook com Containerlab?",
            prompt:
              "Um estudante sobe dez roteadores FRRouting no Containerlab em um notebook comum, enquanto dez máquinas virtuais completas travavam a memória. Qual característica explica essa diferença?",
            options: [
              {
                text: "Contêineres compartilham o kernel Linux do hospedeiro, isolando processos e namespaces de rede.",
                correct: true,
                feedback:
                  "Exato: sem duplicar um sistema operacional completo nem emular hardware pesado por nó, o consumo de RAM e o tempo de subida caem drasticamente.",
              },
              {
                text: "O Containerlab roda todos os roteadores na nuvem da internet e abre apenas uma tela remota.",
                correct: false,
                feedback:
                  "O Containerlab executa localmente na sua máquina Linux (ou WSL 2 / VM Linux) sem depender de nuvem.",
              },
              {
                text: "Os contêineres dividem a mesma tabela de rotas, economizando memória.",
                correct: false,
                feedback:
                  "Cada contêiner tem sua própria tabela de rotas e interfaces isoladas em um network namespace independente.",
              },
              {
                text: "O Containerlab desliga a camada IP e simula apenas nomes de texto.",
                correct: false,
                feedback:
                  "Os pacotes trafegam de verdade pela pilha TCP/IP real do kernel Linux através dos pares `veth`.",
              },
            ],
            hints: [
              "Compare o que uma máquina virtual duplica (kernel e hardware emulado) com o que um contêiner compartilha.",
            ],
            explain:
              "Compartilhar o kernel mantendo namespaces de rede separados entrega a fidelidade da pilha Linux real com o peso de poucos megabytes por roteador.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-pecas-do-laboratorio",
            kind: "associar",
            level: "aquecimento",
            title: "Conecte cada peça do laboratório à sua função",
            prompt:
              "Relacione cada termo usado na montagem do laboratório virtual do Contratempo ao papel que desempenha.",
            pairs: [
              {
                left: "Par `veth`",
                right: "Cabo Ethernet virtual de duas pontas ligando dois contêineres no kernel",
              },
              {
                left: "WSL 2",
                right: "Ambiente Linux real no Windows onde Docker e Containerlab conseguem rodar",
              },
              {
                left: "Arquivo `.clab.yml`",
                right: "Declaração em texto dos nós, imagens, montagens e enlaces do laboratório",
              },
              {
                left: "Console `vtysh`",
                right: "Interface unificada para configurar e inspecionar os daemons do FRRouting",
              },
            ],
            hints: [
              "Pense em quem faz o papel do cabo (`veth`), do mapa (`clab.yml`), do ambiente no Windows (`WSL 2`) e do console de roteamento (`vtysh`).",
            ],
            explain:
              "Separar a camada de laboratório (Containerlab + `veth`) da pilha de roteamento dentro do nó (FRR + `vtysh`) deixa claro o que ajustar quando algo não sobe.",
          },
        },
      ],
    },
    {
      id: "anatomia-clab-e-ciclo",
      title: "Anatomia do `.clab.yml` e o ciclo descartável",
      covers: [
        "rd-laboratorio-de-redes--anatomia-clab-yml",
        "rd-laboratorio-de-redes--ciclo-subir-inspecionar-destruir",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Toda topologia no Containerlab nasce em um arquivo YAML declarativo com extensão `.clab.yml`. Ele tem três blocos principais: `name` (o nome do laboratório, usado como prefixo dos contêineres), `topology.nodes` (cada equipamento, a imagem de contêiner e os arquivos de configuração montados via `binds`) e `topology.links` (a lista de cabos virtuais em pares `["noA:iface", "noB:iface"]`).',
        },
        {
          k: "codigo",
          lang: "yaml",
          title: "Exemplo mínimo do anel do Contratempo (`contratempo.clab.yml`)",
          code: `name: contratempo
topology:
  nodes:
    matriz:
      kind: linux
      image: quay.io/frrouting/frr:10.0.1
      binds:
        - configs/matriz/daemons:/etc/frr/daemons
        - configs/matriz/frr.conf:/etc/frr/frr.conf
    olaria:
      kind: linux
      image: quay.io/frrouting/frr:10.0.1
      binds:
        - configs/olaria/daemons:/etc/frr/daemons
        - configs/olaria/frr.conf:/etc/frr/frr.conf
    farol:
      kind: linux
      image: quay.io/frrouting/frr:10.0.1
      binds:
        - configs/farol/daemons:/etc/frr/daemons
        - configs/farol/frr.conf:/etc/frr/frr.conf
  links:
    - endpoints: ["matriz:eth1", "olaria:eth1"]
    - endpoints: ["matriz:eth2", "farol:eth1"]
    - endpoints: ["olaria:eth2", "farol:eth2"]`,
          notes: [
            {
              from: 1,
              to: 1,
              text: "Nome do laboratório; gera contêineres `clab-contratempo-matriz`, etc.",
            },
            {
              from: 7,
              to: 9,
              text: "`binds` monta os arquivos locais de configuração dentro do roteador.",
            },
            {
              from: 21,
              to: 24,
              text: "Cada par `endpoints` cria um cabo virtual `veth` entre duas interfaces.",
            },
          ],
        },
        {
          k: "texto",
          text: "Com o arquivo pronto, o ciclo diário é completamente descartável e reproduzível: `sudo containerlab deploy -t contratempo.clab.yml` cria todos os nós e enlaces; `sudo containerlab inspect` lista os nomes e IPs de gerência; `docker exec -it clab-contratempo-matriz sh` entra no roteador para rodar `ip` ou `vtysh`; e `sudo containerlab destroy -t contratempo.clab.yml --cleanup` remove tudo sem deixar sobras. Se você bagunçar um roteador durante um experimento, destruir e subir de novo devolve o cenário limpo em segundos.",
        },
        {
          k: "pense",
          question:
            "O que acontece se você editar a configuração rodando dentro do contêiner via `vtysh` e depois rodar `containerlab destroy --cleanup` sem copiar a mudança para a pasta `configs/`?",
          answer:
            "A menos que o arquivo `/etc/frr/frr.conf` esteja montado via `binds` diretamente no arquivo do hospedeiro e você tenha salvado com `write memory`, mudanças feitas apenas na memória do contêiner desaparecem ao destruir o laboratório. Manter a fonte da verdade nos arquivos locais garante reprodutibilidade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-ciclo-descartavel",
            kind: "ordenar",
            level: "aquecimento",
            title: "A sequência completa de um experimento no Containerlab",
            prompt:
              "Ordene as cinco etapas do ciclo de trabalho descartável para testar uma mudança no anel do Contratempo.",
            items: [
              "Escrever ou ajustar nós, `binds` e enlaces no arquivo `contratempo.clab.yml`",
              "Subir a topologia com `sudo containerlab deploy -t contratempo.clab.yml`",
              "Listar os nós e IPs de gerência com `sudo containerlab inspect`",
              "Entrar em um roteador com `docker exec -it <no> sh` para testar rotas e `vtysh`",
              "Limpar o ambiente ao terminar com `sudo containerlab destroy -t contratempo.clab.yml --cleanup`",
            ],
            hints: [
              "Primeiro o arquivo declarativo, depois subir (`deploy`), inspecionar (`inspect`), testar dentro do nó (`docker exec`) e por fim limpar (`destroy --cleanup`).",
            ],
            explain:
              "Tratar o laboratório como algo descartável elimina o medo de quebrar configurações: o estado oficial mora nos arquivos de texto, não nos contêineres rodando.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-validar-enlaces-clab",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Valide a seção `links` de um `.clab.yml` antes do `deploy`",
            prompt:
              'Um erro fácil em arquivos `.clab.yml` é digitar o nome de um nó errado, ligar um nó nele mesmo ou reutilizar a mesma interface em dois cabos.\nComplete `validar_enlaces(nos, links)`:\n- `nos` é uma coleção de nomes de nós declarados em `topology.nodes`.\n- `links` é uma lista de pares `["noA:ifaceA", "noB:ifaceB"]`.\n- Devolva uma lista ordenada alfabeticamente e sem duplicatas com os erros encontrados:\n  - `"no-inexistente:<no>"` para cada nó citado que não esteja em `nos`.\n  - `"auto-enlace:<no>"` quando os dois lados do mesmo link pertencem ao mesmo nó.\n  - `"interface-duplicada:<no:iface>"` quando a mesma ponta `no:iface` aparece mais de uma vez em `links` (inclusive se repetida no mesmo link).\n- Se não houver erro, devolva `[]`.',
            starter: `def validar_enlaces(nos, links):
    erros = []
    for a, b in links:
        no_a = a.split(":")[0]
        if no_a not in nos:
            erros.append(f"no-inexistente:{no_a}")
    return sorted(erros)


print(validar_enlaces(["matriz", "olaria", "farol"], [["matriz:eth1", "olaria:eth1"]]))
`,
            solution: `def validar_enlaces(nos, links):
    validos = set(nos)
    erros = set()
    vistas = set()
    for a, b in links:
        no_a = a.split(":")[0]
        no_b = b.split(":")[0]
        if no_a not in validos:
            erros.add(f"no-inexistente:{no_a}")
        if no_b not in validos:
            erros.add(f"no-inexistente:{no_b}")
        if no_a == no_b:
            erros.add(f"auto-enlace:{no_a}")
        for ponta in (a, b):
            if ponta in vistas:
                erros.add(f"interface-duplicada:{ponta}")
            vistas.add(ponta)
    return sorted(erros)


print(validar_enlaces(["matriz", "olaria", "farol"], [["matriz:eth1", "olaria:eth1"]]))
`,
            tests: [
              {
                name: "anel limpo do Contratempo não acusa erros",
                expr: 'validar_enlaces(["matriz", "olaria", "farol"], [["matriz:eth1", "olaria:eth1"], ["matriz:eth2", "farol:eth1"], ["olaria:eth2", "farol:eth2"]])',
                expect: "[]",
              },
              {
                name: "detecta interface duplicada em dois enlaces diferentes",
                hint: "Guarde todas as pontas já usadas num `set()` para flagrar reutilização de `matriz:eth1`.",
                expr: 'validar_enlaces(["matriz", "olaria", "farol"], [["matriz:eth1", "olaria:eth1"], ["matriz:eth1", "farol:eth1"]])',
                expect: "['interface-duplicada:matriz:eth1']",
              },
              {
                name: "detecta nó inexistente na segunda ponta e auto-enlace",
                expr: 'validar_enlaces(["matriz", "olaria"], [["matriz:eth1", "farol:eth1"], ["olaria:eth1", "olaria:eth2"]])',
                expect: "['auto-enlace:olaria', 'no-inexistente:farol']",
              },
              {
                name: "detecta ponta idêntica nos dois lados do mesmo link sem duplicar erro",
                expr: 'validar_enlaces(["matriz"], [["matriz:eth1", "matriz:eth1"]])',
                expect: "['auto-enlace:matriz', 'interface-duplicada:matriz:eth1']",
              },
              {
                name: "lista vazia de links devolve lista vazia",
                expr: 'validar_enlaces(["matriz"], [])',
                expect: "[]",
              },
            ],
            hints: [
              "Verifique tanto a primeira quanto a segunda ponta (`a` e `b`) em `validos`.",
              "Use `set()` para acumular `erros` sem duplicatas e `vistas` para detectar qualquer `no:iface` repetida.",
            ],
            explain:
              "Validar referências de nós e interfaces antes do `containerlab deploy` pega os erros de digitação mais frequentes em arquivos YAML logo na bancada.",
          },
        },
      ],
    },
    {
      id: "frrouting-vtysh-e-daemons",
      title: "FRRouting, daemon `zebra`, `/etc/frr/daemons` e `vtysh`",
      covers: [
        "rd-laboratorio-de-redes--frrouting-e-vtysh",
        "rd-laboratorio-de-redes--habilitar-daemons-frr",
      ],
      blocks: [
        {
          k: "texto",
          text: "Dentro de cada contêiner roteador do Contratempo roda o FRRouting (FRR), uma suíte aberta de roteamento usada tanto em laboratórios quanto em provedores e data centers reais. Em vez de um bloco único monolítico, o FRR separa cada função em um processo independente (chamado daemon).",
        },
        {
          k: "tabela",
          caption: "Principais processos (daemons) do FRRouting e seu papel",
          head: ["Daemon", "Responsabilidade", "Quando entra na jornada"],
          rows: [
            [
              "`zebra`",
              "Gerente central que conversa com o kernel Linux e instala as melhores rotas na tabela de encaminhamento",
              "Sempre ativo em qualquer roteador FRR",
            ],
            [
              "`ospfd` / `ospf6d`",
              "Calcula rotas internas dinâmicas (OSPF para IPv4 e OSPFv3 para IPv6)",
              "Fase de roteamento interno (Quadro 6)",
            ],
            [
              "`bgpd`",
              "Troca rotas externas entre sistemas autônomos e borda de internet (BGP)",
              "Fase de BGP (Quadro 7)",
            ],
            [
              "`bfdd`",
              "Detecta queda de enlace em frações de segundo (BFD)",
              "Fase de convergência e alta disponibilidade",
            ],
          ],
        },
        {
          k: "texto",
          text: "Para não precisar abrir um terminal diferente para cada daemon, o FRR oferece o `vtysh`, um console unificado com comandos no estilo clássico de roteadores (`show interface brief`, `show ip route`, `configure terminal`). Toda a configuração salva fica unificada em `/etc/frr/frr.conf`.",
        },
        {
          k: "texto",
          text: "Antes de o FRR subir, porém, ele lê o arquivo `/etc/frr/daemons` para decidir quais processos iniciar (`zebra=yes`, `ospfd=yes`, `bgpd=no`). Esquecer de trocar `no` para `yes` nesse arquivo é uma pegadinha clássica: o contêiner sobe normalmente, mas o protocolo esperado não roda e o `vtysh` recusa ou ignora parte dos comandos. Depois de subir a topologia, dois comandos rápidos no `vtysh` confirmam a saúde do nó: `show version` mostra a versão do FRR em execução e `show interface brief` confirma que as interfaces `eth1` e `eth2` criadas pelo Containerlab aparecem ativas para o roteador.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-papel-do-zebra",
            kind: "quiz",
            level: "pratica",
            title: "O que acontece se o daemon `zebra` não estiver ativo?",
            prompt:
              "Você subiu o roteador `matriz` no Containerlab, entrou no `vtysh` e notou que o daemon `zebra` ficou desabilitado em `/etc/frr/daemons`. Qual é o efeito direto no encaminhamento de pacotes?",
            options: [
              {
                text: "As rotas calculadas não são instaladas na tabela do kernel Linux.",
                correct: true,
                feedback:
                  "Correto: `zebra` é a ponte entre os daemons de roteamento do FRR e a tabela real do kernel Linux que encaminha os pacotes.",
              },
              {
                text: "O Containerlab apaga automaticamente o arquivo `.clab.yml` da pasta.",
                correct: false,
                feedback:
                  "O arquivo `.clab.yml` no hospedeiro nunca é apagado por um daemon parado dentro do contêiner.",
              },
              {
                text: "O cabo virtual `veth` passa a operar em 10 Mbps half-duplex.",
                correct: false,
                feedback:
                  "Pares `veth` virtuais no kernel não dependem do `zebra` para manter seu enlace lógico.",
              },
              {
                text: "Nada muda, porque `ospfd` e `bgpd` gravam diretamente na placa de rede sem o `zebra`.",
                correct: false,
                feedback:
                  "Na arquitetura do FRR, `zebra` centraliza a arbitragem entre protocolos e a comunicação com o kernel.",
              },
            ],
            hints: ["Lembre qual processo do FRR conversa diretamente com o kernel Linux."],
            explain:
              "Manter `zebra=yes` em `/etc/frr/daemons` é o primeiro item de verificação sempre que uma rota aparece no protocolo mas não aparece no `ip route` do Linux.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-conferir-daemons-frr",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Confira o arquivo `/etc/frr/daemons` antes de subir o roteador",
            prompt:
              'Complete `verificar_daemons(conteudo, requeridos)`:\n- `conteudo` é uma string com o texto de `/etc/frr/daemons` (linhas como `zebra=yes`, `ospfd=no`, comentários começando com `#` e linhas em branco).\n- `requeridos` é uma lista de daemons desejados (ex.: `["ospfd", "bgpd"]`).\n- `zebra` é sempre obrigatório, mesmo que não venha citado em `requeridos`.\n- Aceite espaços ao redor do `=` e não diferencie maiúsculas de minúsculas (ex.: `Zebra = YES`).\n- Devolva `{"ok": bool, "faltando": [...]}` onde `faltando` lista em ordem alfabética todos os daemons obrigatórios que estão ausentes ou diferentes de `yes`, e `ok` é `True` somente quando `faltando` está vazia.',
            starter: `def verificar_daemons(conteudo, requeridos):
    ativos = {}
    for linha in conteudo.splitlines():
        if "=" in linha:
            k, v = linha.split("=", 1)
            ativos[k] = v
    faltando = [d for d in requeridos if ativos.get(d) != "yes"]
    return {"ok": len(faltando) == 0, "faltando": faltando}


print(verificar_daemons("zebra=yes\\nospfd=no\\n", ["ospfd"]))
`,
            solution: `def verificar_daemons(conteudo, requeridos):
    ativos = {}
    for linha in conteudo.splitlines():
        limpa = linha.strip()
        if not limpa or limpa.startswith("#") or "=" not in limpa:
            continue
        k, v = limpa.split("=", 1)
        ativos[k.strip().lower()] = v.strip().lower()
    obrigatorios = set(d.strip().lower() for d in requeridos)
    obrigatorios.add("zebra")
    faltando = sorted(d for d in obrigatorios if ativos.get(d) != "yes")
    return {"ok": len(faltando) == 0, "faltando": faltando}


print(verificar_daemons("zebra=yes\\nospfd=no\\n", ["ospfd"]))
`,
            tests: [
              {
                name: "aprova quando zebra e todos os requeridos estão em yes (mesmo com espaços e comentários)",
                expr: 'verificar_daemons("# FRR\\nzebra = YES\\nospfd=yes\\nbgpd=no\\n", ["ospfd"])',
                expect: "{'ok': True, 'faltando': []}",
              },
              {
                name: "exige zebra mesmo quando não aparece em requeridos",
                hint: 'Sempre inclua `"zebra"` no conjunto de daemons obrigatórios.',
                expr: 'verificar_daemons("zebra=no\\nospfd=yes\\n", ["ospfd"])',
                expect: "{'ok': False, 'faltando': ['zebra']}",
              },
              {
                name: "ignora linha comentada com #zebra=yes e lista faltantes em ordem alfabética",
                expr: 'verificar_daemons("#zebra=yes\\nospfd=no\\n", ["bgpd", "ospfd"])',
                expect: "{'ok': False, 'faltando': ['bgpd', 'ospfd', 'zebra']}",
              },
              {
                name: "lista vazia de requeridos ainda confere zebra",
                expr: 'verificar_daemons("zebra=yes\\n", [])',
                expect: "{'ok': True, 'faltando': []}",
              },
            ],
            hints: [
              "Ignore linhas vazias e linhas que começam com `#` após `.strip()`.",
              'Normalize chave e valor com `.strip().lower()` e monte `obrigatorios = set(...) | {"zebra"}`.',
            ],
            explain:
              "Um verificador simples em Python evita subir três roteadores no laboratório apenas para descobrir depois que `zebra` ou `ospfd` ficou comentado ou em `no`.",
          },
        },
      ],
    },
    {
      id: "comparacao-de-ferramentas",
      title: "Containerlab versus Packet Tracer, GNS3 e EVE-NG",
      covers: ["rd-laboratorio-de-redes--comparacao-com-outras-ferramentas"],
      blocks: [
        {
          k: "texto",
          text: "Não existe uma ferramenta única melhor para todos os momentos. Escolher o simulador certo depende do objetivo de estudo e da memória disponível no seu computador.",
        },
        {
          k: "tabela",
          caption: "Comparação prática das principais ferramentas de laboratório de redes",
          head: ["Ferramenta", "Como funciona", "Ponto forte", "Principal limite"],
          rows: [
            [
              "Cisco Packet Tracer",
              "Simulador gráfico fechado em software",
              "Muito leve e fácil para cliques iniciais sem instalar Linux",
              "Simula apenas um subconjunto de comandos e protocolos Cisco",
            ],
            [
              "GNS3 e EVE-NG",
              "Orquestram VMs e imagens de fabricantes reais com interface gráfica",
              "Ótimos para praticar interfaces exatas de equipamentos proprietários",
              "Consomem muita RAM e exigem imagens obtidas com licença própria",
            ],
            [
              "Containerlab",
              "Contêineres Linux e pares `veth` descritos em `.clab.yml`",
              "Pouca memória, pilha real (Linux, FRR, SONiC) e automação no Git/CI",
              "Exige Linux, WSL 2 ou VM Linux e uso predominante de terminal",
            ],
          ],
        },
        {
          k: "texto",
          text: "Neste roadmap adotamos Containerlab com FRRouting porque ele é gratuito, leve, roda a pilha TCP/IP real do Linux e permite evoluir do primeiro laboratório de três roteadores até testes automatizados em CI/CD nas fases avançadas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-escolher-simulador",
            kind: "associar",
            level: "aquecimento",
            title: "Qual ferramenta encaixa melhor em cada necessidade?",
            prompt:
              "Relacione cada cenário de estudo ou operação à ferramenta de laboratório mais adequada.",
            pairs: [
              {
                left: "Quero clicar em cabos no Windows sem instalar Linux para primeiros testes visuais",
                right: "Cisco Packet Tracer",
              },
              {
                left: "Preciso rodar uma imagem proprietária de VM de fabricante com tela gráfica",
                right: "GNS3 ou EVE-NG",
              },
              {
                left: "Quero subir o anel do Contratempo com pouca RAM, versionar em YAML e testar no Git",
                right: "Containerlab com FRRouting",
              },
            ],
            hints: [
              "Compare leveza gráfica sem Linux (Packet Tracer), VMs proprietárias pesadas (GNS3/EVE-NG) e contêineres declarativos em texto (Containerlab).",
            ],
            explain:
              "Conhecer o espaço de cada ferramenta evita perder tempo tentando forçar um simulador fechado a fazer testes reais de pilha ou tentando subir dez VMs pesadas num notebook de 8 GB de RAM.",
          },
        },
      ],
    },
    {
      id: "versionar-topologia-no-git",
      title: "Versionando o laboratório no Git sem lixo temporário",
      covers: ["rd-laboratorio-de-redes--versionar-topologia-no-git"],
      blocks: [
        {
          k: "texto",
          text: "Uma das maiores vantagens de descrever a rede em texto (`.clab.yml`, `daemons` e `frr.conf`) é poder guardar todo o laboratório em um repositório Git. A cada experimento você vê o que mudou com `git diff`, volta a uma versão funcional em segundos e compartilha o cenário com colegas em poucos kilobytes, sem enviar imagens gigantes nem segredos.",
        },
        {
          k: "texto",
          text: "Quando você roda `containerlab deploy`, porém, a ferramenta cria automaticamente uma pasta local `clab-<nome>/` cheia de arquivos temporários de execução, certificados locais de gerência e dados da sessão atual. Essa pasta nunca deve entrar no Git: basta listar `clab-*` dentro do arquivo `.gitignore` na raiz do repositório. Assim o repositório guarda apenas o que realmente define a topologia: o `.clab.yml`, os arquivos `daemons` e `frr.conf` de cada nó dentro de `configs/`, o `.gitignore` e um `README.md` com os comandos de verificação. Nunca grave senhas ou chaves reais nesses arquivos de laboratório.",
        },
        {
          k: "lista",
          ordered: false,
          items: [
            "Versione o arquivo `.clab.yml`, os arquivos de `configs/` e o `.gitignore`.",
            "Ignore `clab-*` no `.gitignore` para não commitar estado efêmero nem certificados temporários.",
            "Use `git diff` antes de cada commit para conferir exatamente qual interface, rota ou daemon foi alterado.",
            "Valide a reprodutibilidade destruindo o lab com `--cleanup` e subindo novamente do zero.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-lb-boas-praticas-git",
            kind: "lacunas",
            level: "aquecimento",
            title: "Complete o checklist de versionamento do laboratório",
            prompt:
              "Preencha as quatro lacunas sobre organização de um laboratório Containerlab no Git.",
            lang: "texto",
            template:
              "1. A topologia inteira fica declarada no arquivo com extensao {{1}}.\n2. Para impedir que pastas temporarias de execucao entrem no repositorio, adicionamos o padrao {{2}} ao arquivo .gitignore.\n3. Antes de um commit, o comando git {{3}} mostra exatamente quais linhas de configuracao foram alteradas.\n4. Os daemons habilitados do FRRouting ficam registrados em /etc/frr/{{4}}.",
            blanks: [
              { accept: [".clab.yml", "clab.yml"], ignoreCase: true },
              { accept: ["clab-*", "clab-*/"], ignoreCase: true },
              { accept: ["diff"], ignoreCase: true },
              { accept: ["daemons"], ignoreCase: true },
            ],
            hints: [
              "Lembre do padrão de pasta temporária gerado pelo Containerlab (`clab-*`).",
              "Qual subcomando do Git compara alterações antes do commit?",
            ],
            explain:
              "Versionar apenas os arquivos declarativos e ignorar `clab-*` garante que qualquer pessoa clone o repositório e suba um laboratório idêntico ao seu.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-lb-gerar-topologia-contratempo",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Audite um repositório de laboratório Containerlab antes do commit",
    prompt:
      'Complete `auditar_repositorio_lab(arquivos, topo)` para checar se o repositório do Contratempo está pronto para commit e `deploy`.\nEntradas:\n- `arquivos`: lista de caminhos relativos no repositório (ex.: `["contratempo.clab.yml", ".gitignore", "configs/matriz/daemons"]`).\n- `topo`: dicionário `{"name": str, "nodes": {nome: {"binds": [...]}}, "links": [[ponta_a, ponta_b], ...]}`.\nRegras (devolva uma lista ordenada alfabeticamente e sem duplicatas com os problemas encontrados, ou `[]` se tudo estiver limpo):\n- Se algum caminho em `arquivos` começar com `"clab-"` ou contiver `"/clab-"`, adicione `"estado-temporario-no-git"`.\n- Se `".gitignore"` não estiver em `arquivos`, adicione `"falta-gitignore"`.\n- Para cada nó em `topo["nodes"]`, se nenhum item da lista `binds` terminar com `":/etc/frr/daemons"`, adicione `f"falta-daemons:{nome}"`.\n- Para cada enlace `[a, b]` em `topo["links"]`: verifique nó inexistente (`f"no-inexistente:{no}"`), auto-enlace (`f"auto-enlace:{no}"`) e interface duplicada (`f"interface-duplicada:{ponta}"`).',
    starter: `def auditar_repositorio_lab(arquivos, topo):
    erros = set()
    if ".gitignore" not in arquivos:
        erros.add("falta-gitignore")
    return sorted(erros)


topo_ok = {
    "name": "contratempo",
    "nodes": {
        "matriz": {"binds": ["configs/matriz/daemons:/etc/frr/daemons"]},
        "olaria": {"binds": ["configs/olaria/daemons:/etc/frr/daemons"]},
    },
    "links": [["matriz:eth1", "olaria:eth1"]],
}
print(auditar_repositorio_lab([".gitignore", "contratempo.clab.yml"], topo_ok))
`,
    solution: `def auditar_repositorio_lab(arquivos, topo):
    erros = set()
    if ".gitignore" not in arquivos:
        erros.add("falta-gitignore")
    for caminho in arquivos:
        if caminho.startswith("clab-") or "/clab-" in caminho:
            erros.add("estado-temporario-no-git")
    nodes = topo.get("nodes", {})
    for nome, cfg in nodes.items():
        binds = cfg.get("binds", [])
        if not any(b.endswith(":/etc/frr/daemons") for b in binds):
            erros.add(f"falta-daemons:{nome}")
    vistas = set()
    for a, b in topo.get("links", []):
        no_a = a.split(":")[0]
        no_b = b.split(":")[0]
        if no_a not in nodes:
            erros.add(f"no-inexistente:{no_a}")
        if no_b not in nodes:
            erros.add(f"no-inexistente:{no_b}")
        if no_a == no_b:
            erros.add(f"auto-enlace:{no_a}")
        for ponta in (a, b):
            if ponta in vistas:
                erros.add(f"interface-duplicada:{ponta}")
            vistas.add(ponta)
    return sorted(erros)


topo_ok = {
    "name": "contratempo",
    "nodes": {
        "matriz": {"binds": ["configs/matriz/daemons:/etc/frr/daemons"]},
        "olaria": {"binds": ["configs/olaria/daemons:/etc/frr/daemons"]},
    },
    "links": [["matriz:eth1", "olaria:eth1"]],
}
print(auditar_repositorio_lab([".gitignore", "contratempo.clab.yml"], topo_ok))
`,
    tests: [
      {
        name: "repositório limpo com anel válido do Contratempo devolve lista vazia",
        expr: 'auditar_repositorio_lab([".gitignore", "contratempo.clab.yml"], {"name": "contratempo", "nodes": {"matriz": {"binds": ["configs/matriz/daemons:/etc/frr/daemons"]}, "olaria": {"binds": ["configs/olaria/daemons:/etc/frr/daemons"]}, "farol": {"binds": ["configs/farol/daemons:/etc/frr/daemons"]}}, "links": [["matriz:eth1", "olaria:eth1"], ["matriz:eth2", "farol:eth1"], ["olaria:eth2", "farol:eth2"]]})',
        expect: "[]",
      },
      {
        name: "detecta pasta clab-* versionada, falta de .gitignore e falta de binds de daemons",
        hint: 'Verifique `caminho.startswith("clab-") or "/clab-" in caminho` e se algum `bind` do nó termina com `":/etc/frr/daemons"`.',
        expr: 'auditar_repositorio_lab(["contratempo.clab.yml", "clab-contratempo/topology-data.json"], {"name": "contratempo", "nodes": {"matriz": {"binds": []}, "olaria": {"binds": ["configs/olaria/frr.conf:/etc/frr/frr.conf"]}}, "links": [["matriz:eth1", "olaria:eth1"]]})',
        expect:
          "['estado-temporario-no-git', 'falta-daemons:matriz', 'falta-daemons:olaria', 'falta-gitignore']",
      },
      {
        name: "detecta clab-* em subpasta e erros de enlaces (nó inexistente, auto-enlace e interface duplicada)",
        expr: 'auditar_repositorio_lab([".gitignore", "labs/clab-teste/x"], {"name": "t", "nodes": {"matriz": {"binds": ["d:/etc/frr/daemons"]}}, "links": [["matriz:eth1", "matriz:eth2"], ["matriz:eth1", "farol:eth1"]]})',
        expect:
          "['auto-enlace:matriz', 'estado-temporario-no-git', 'interface-duplicada:matriz:eth1', 'no-inexistente:farol']",
      },
    ],
    hints: [
      "Reaproveite a mesma lógica de validação de `links` feita no capítulo 2.",
      'Use `any(b.endswith(":/etc/frr/daemons") for b in cfg.get("binds", []))` para conferir cada nó.',
    ],
    explain:
      "Essa auditoria junta as boas práticas de laboratório em um portão automático: sem estado temporário no Git, todos os nós com `daemons` montado e topologia livre de enlaces quebrados.",
  },
  recap: [
    "O Containerlab sobe roteadores como contêineres leves compartilhando o kernel Linux e ligados por pares `veth`.",
    "A topologia inteira vive no arquivo declarativo `.clab.yml` (`name`, `nodes`, `binds` e `links`), permitindo `deploy` e `destroy --cleanup` reproduzíveis.",
    "No FRRouting, o daemon `zebra` instala as rotas no kernel Linux, o arquivo `/etc/frr/daemons` ativa cada processo e o `vtysh` unifica a operação.",
    "Packet Tracer ajuda em cliques iniciais sem Linux; GNS3/EVE-NG rodam VMs pesadas de fabricantes; Containerlab entrega pilha real leve e automação.",
    "Versionar `.clab.yml` e configurações no Git ignorando `clab-*` no `.gitignore` mantém o laboratório limpo e compartilhável.",
  ],
};
