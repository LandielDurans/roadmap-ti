import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_12: Topic[] = [
  defineTopic("rd-python-para-redes", {
    summary:
      "Automatizar validação de sub-redes, geração determinística de configurações com Jinja2 e consultas seguras por SSH ou HTTP em Python, separando dados de topologia da lógica do script.",
    why: "Editar manualmente vinte arquivos do FRRouting ou conferir dezenas de VLANs em planilhas abre caminho para máscaras trocadas, sub-redes sobrepostas e prefixos esquecidos na janela de mudança. No cenário fictício do Contratempo, quando novas salas entram na Matriz ou o plano de endereçamento cresce, Python oferece a primeira camada de automação reproduzível: o módulo padrão `ipaddress` valida blocos sem erro aritmético, Jinja2 renderiza arquivos idênticos a partir de YAML/JSON e o script aplica ou audita dispositivos sem depender de copiar e colar.",
    subtopics: [
      {
        id: "rd-python-para-redes--modulo-ipaddress",
        text: "Biblioteca padrão `ipaddress`: validar endereços IPv4 e IPv6, iterar sub-redes com `.subnets()`, checar colisões com `.overlaps()` e sumarizar blocos adjacentes com `collapse_addresses()` sem escrever aritmética binária manual",
      },
      {
        id: "rd-python-para-redes--dados-em-yaml-e-json",
        text: "Separar dados estruturados da lógica: descrever VLANs, ASNs e links do Contratempo em arquivos YAML ou JSON validados, evitando endereços fixos espalhados pelo código Python",
      },
      {
        id: "rd-python-para-redes--templates-jinja2-strict",
        text: "Geração determinística de configurações com Jinja2: laços `for`, filtros e `StrictUndefined` para abortar a renderização imediatamente se faltar alguma variável obrigatória (como um ASN ou gateway), impedindo arquivos incompletos",
      },
      {
        id: "rd-python-para-redes--parsing-saidas-cli",
        text: "Extrair dados de saídas semiestruturadas de CLI com TextFSM ou expressões regulares defensivas, entendendo por que preferir saída JSON nativa (como `ip -j route` e `vtysh -c 'show bgp summary json'`) sempre que disponível",
      },
      {
        id: "rd-python-para-redes--acesso-ssh-e-http",
        text: "Automação de transporte via bibliotecas especializadas de SSH (Netmiko ou Scrapli para prompts de rede) e clientes HTTP (`urllib.request` ou `httpx`) falando com APIs de equipamentos e sistemas IPAM (gestão de endereços IP, detalhada no tópico de NetBox)",
      },
      {
        id: "rd-python-para-redes--credenciais-fora-do-codigo",
        text: 'Higiene de credenciais em scripts de rede: ler tokens e chaves exclusivamente de variáveis de ambiente (`os.environ["NET_API_TOKEN"]`) ou cofre local, sem nunca gravar senhas, chaves ou tokens literais no repositório Git',
      },
      {
        id: "rd-python-para-redes--timeouts-excecoes-e-dry-run",
        text: "Resiliência em produção: definir timeouts explícitos de conexão e leitura, tratar falhas parciais por roteador sem derrubar o lote inteiro, limitar retries a operações de leitura e oferecer modo `--dry-run` com exibição de diff",
      },
      {
        id: "rd-python-para-redes--testes-unitarios-de-plano-ip",
        text: "Testar o próprio script de rede antes de tocar nos roteadores: validar com asserções que nenhuma sub-rede do YAML colide, que todos os enlaces ponto a ponto são `/31` e que o template renderizado passa no parser do FRR",
      },
    ],
    tools: [
      "Python 3 com biblioteca padrão (`ipaddress`, `json`, `os`, `urllib.request`)",
      "Jinja2 (`StrictUndefined`) e PyYAML para gerar arquivos `frr.conf`",
      "Netmiko ou Scrapli para coleta automatizada via SSH em equipamentos de rede",
      "Containerlab executando a topologia Contratempo como alvo seguro de validação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: módulo ipaddress (Manipulação de IPv4/IPv6)",
        url: "https://docs.python.org/pt-br/3/library/ipaddress.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Jinja2: documentação oficial",
        url: "https://jinja.palletsprojects.com/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: módulo json",
        url: "https://docs.python.org/pt-br/3/library/json.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo os e leitura de variáveis de ambiente",
        url: "https://docs.python.org/pt-br/3/library/os.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para escrever testes de borda do seu validador `ipaddress` (prefixos inválidos, sobreposição parcial, `/31` sem broadcast) e revisar templates Jinja2 contra espaços ou variáveis faltantes. Sempre rode o código gerado localmente sem credenciais reais.",
      prompt:
        "Escrevi um gerador Python + Jinja2 para renderizar arquivos `frr.conf` do anel Contratempo (`matriz`, `olaria`, `farol`) a partir de um YAML de inventário.\n\nEstrutura do meu YAML (dados fictícios):\n[cole o esquema YAML com interfaces, `/31` e ASNs]\n\nTrecho do template Jinja2:\n[cole aqui]\n\nFaça uma revisão crítica voltada para automação de redes:\n1. Aponte onde uma variável ausente no YAML produziria configuração silenciosamente quebrada e mostre como travar isso com `StrictUndefined` e validação prévia.\n2. Escreva uma função Python com `ipaddress.ip_network` que rejeite qualquer sobreposição entre sub-redes do inventário antes da renderização.\n3. Indique como substituir parsing frágil de texto por leitura JSON de `vtysh` e como ler o token da API via `os.environ` sem valores fixos no código.",
    },
    challenge:
      "Crie um repositório local de automação para o anel Contratempo contendo um arquivo `inventario.yaml` (descrevendo `matriz`, `olaria`, `farol`, suas loopbacks, enlaces `/31` e VLANs), um script `validar_e_gerar.py` usando `ipaddress` + Jinja2 (`StrictUndefined`) e o template `frr.conf.j2`. O script deve abortar com erro claro se você introduzir propositalmente uma sub-rede sobreposta ou omitir um campo, e gerar os três arquivos finais válidos quando o YAML estiver limpo. Entregue o script, o template, o YAML válido, o teste de erro provocado e a prova de carga dos arquivos no FRR via Containerlab.",
    mastery: [
      "Valida planos IPv4 e IPv6 e detecta colisões de prefixos automaticamente com o módulo `ipaddress`.",
      "Separa dados de topologia em YAML/JSON de templates Jinja2 configurados com `StrictUndefined`.",
      "Trata timeouts, exceções e modo dry-run lendo credenciais apenas de variáveis de ambiente.",
      "Consome saídas estruturadas JSON de `iproute2` e FRR evitando parsing frágil por regex quando há alternativa.",
    ],
    selfCheck: [
      {
        question:
          "Por que habilitar `StrictUndefined` no ambiente Jinja2 ao gerar configurações de roteadores?",
        answer:
          "Por padrão, o Jinja2 substitui uma variável não definida por string vazia sem levantar erro. Em automação de redes, isso pode gerar linhas truncadas como `neighbor  remote-as 64501` ou omitir um prefixo de filtro silenciosamente. Com `StrictUndefined`, qualquer campo faltante ou digitado errado interrompe o script antes que o arquivo defeituoso chegue ao roteador.",
      },
      {
        question:
          "Por que fazer retry automático cego em comandos de escrita via SSH pode ser perigoso num equipamento de rede?",
        answer:
          "Se o timeout ocorreu depois de o roteador receber e começar a aplicar a mudança, reenviar o comando pode duplicar entradas em listas, acumular alterações parciais ou derrubar sessões. Retries automáticos são seguros em consultas de leitura idempotentes; em escritas, é preciso verificar o estado atual ou usar protocolos transacionais como NETCONF (próximo tópico).",
      },
    ],
  }),

  defineTopic("rd-modelos-yang-netconf-e-restconf", {
    summary:
      "Substituir automação frágil baseada em texto de CLI por contratos estruturados em YANG 1.1 e OpenConfig, aplicando alterações transacionais com validação e rollback automático via NETCONF, RESTCONF e gNMI.",
    why: "Automatizar roteadores raspando tela de CLI quebra toda vez que o fabricante muda uma coluna de saída ou traduz uma mensagem após atualizar o sistema operacional. Pior: enviar linhas soltas via SSH não garante atomicidade — se o terceiro comando derrubar o enlace de gerência, o roteador fica preso no meio da mudança. Modelos de dados YANG 1.1 (RFC 7950) combinados a NETCONF (RFC 6241), RESTCONF (RFC 8040) e gNMI trazem esquema tipado, separação entre intenção e estado operacional e transações seguras com `commit confirmed`.",
    subtopics: [
      {
        id: "rd-modelos-yang-netconf-e-restconf--limite-do-screen-scraping",
        text: "Por que screen scraping de CLI não escala: sintaxe feita para leitura humana, falta de esquema validável antes do envio, ausência de transação atômica e quebra silenciosa a cada atualização de firmware",
      },
      {
        id: "rd-modelos-yang-netconf-e-restconf--yang-11-rfc7950",
        text: "Linguagem de modelagem YANG 1.1 (RFC 7950): estrutura em árvore com `module`, `container`, `list`, `leaf`, tipos restritos e distinção explícita entre dados editáveis (`config true`) e estado operacional somente leitura (`config false`)",
      },
      {
        id: "rd-modelos-yang-netconf-e-restconf--modelos-nativos-vs-openconfig",
        text: "Ecossistema de modelos YANG: modelos nativos de cada fabricante (cobertura máxima de recursos proprietários, mas código acoplado) versus modelos neutros IETF e OpenConfig (portáveis entre fabricantes diferentes, como em interfaces e BGP)",
      },
      {
        id: "rd-modelos-yang-netconf-e-restconf--netconf-rfc6241-datastores",
        text: "NETCONF (RFC 6241) sobre SSH na porta TCP 830 com carga XML: separação entre datastores `running`, `candidate` e `startup`, bloqueio exclusivo (`<lock>`) contra edições concorrentes e `<validate>` antes de aplicar",
      },
      {
        id: "rd-modelos-yang-netconf-e-restconf--commit-confirmed-e-rollback",
        text: "Transação atômica e `<commit><confirmed/></commit>` no NETCONF: a mudança entra em vigor com um cronômetro de segurança; se a alteração cortar o acesso de gerência e o operador não confirmar dentro do prazo, o equipamento desfaz automaticamente tudo para o estado anterior",
      },
      {
        id: "rd-modelos-yang-netconf-e-restconf--restconf-rfc8040",
        text: "RESTCONF (RFC 8040) sobre HTTPS usando JSON ou XML e verbos HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) mapeados diretamente aos caminhos YANG: curva de entrada menor para equipes habituadas a APIs REST, porém sem o mesmo controle de sessão e datastores travados do NETCONF",
      },
      {
        id: "rd-modelos-yang-netconf-e-restconf--gnmi-set-get-subscribe",
        text: "gNMI além da telemetria: unificar leitura (`Get`), configuração estruturada (`Set`) e streaming (`Subscribe`) sobre um único canal gRPC/HTTP2 com codificação binária Protocol Buffers orientada a OpenConfig",
      },
      {
        id: "rd-modelos-yang-netconf-e-restconf--inspecao-com-pyang-e-escolha",
        text: "Inspeção local de árvores YANG com `pyang -f tree` e critério prático de escolha: NETCONF para mudanças transacionais críticas multi-bloco, RESTCONF para integrações web rápidas e gNMI onde a frota já adota OpenConfig",
      },
    ],
    tools: [
      "`pyang` (ferramenta aberta Python) para validar e imprimir árvores de módulos YANG OpenConfig/IETF",
      "`ncclient` (Python) ou cliente `netconf-console` para testes NETCONF sobre SSH/830",
      "`curl` / `httpx` para consultas RESTCONF retornando JSON estruturado",
      "`gnmic` para experimentar operações `get` e `set` em nós de laboratório compatíveis",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 7950: The YANG 1.1 Data Modeling Language",
        url: "https://www.rfc-editor.org/info/rfc7950",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 6241: Network Configuration Protocol (NETCONF)",
        url: "https://www.rfc-editor.org/info/rfc6241",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8040: RESTCONF Protocol",
        url: "https://www.rfc-editor.org/info/rfc8040",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenConfig: modelos YANG e especificação gNMI",
        url: "https://www.openconfig.net/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir caminhos da árvore `pyang -f tree` em payloads XML (NETCONF) ou JSON (RESTCONF) válidos e conferir namespaces YANG. Valide sempre o payload gerado contra o esquema real usando `pyang` ou `<validate>` no laboratório antes de enviar.",
      prompt:
        "Estou migrando a configuração de interfaces e BGP da borda do Contratempo de comandos CLI para modelos YANG OpenConfig.\n\nTrecho da árvore `pyang -f tree` do módulo usado:\n[cole 15 a 30 linhas da saída do pyang]\n\nObjetivo da mudança: [ex.: alterar descrição e MTU da interface de uplink e adicionar vizinho BGP `198.51.100.0`]\nProtocolo alvo: [NETCONF, RESTCONF ou gNMI]\n\nEntregue em três partes:\n1. Monte o payload mínimo válido (XML para NETCONF ou JSON para RESTCONF) respeitando os nós `config true` da árvore fornecida.\n2. Mostre a sequência exata de operações RPC de segurança (`lock`, `edit-config`, `validate`, `commit confirmed`, confirmação final e `unlock`) se o protocolo for NETCONF, ou explique a limitação equivalente no RESTCONF.\n3. Aponte quais campos da árvore são `config false` (estado operacional) para checar imediatamente após aplicar.",
    },
    challenge:
      "Instale `pyang` localmente, baixe os módulos oficiais `openconfig-interfaces.yang` e `openconfig-bgp.yang` (ou os equivalentes IETF `ietf-interfaces.yang`) e gere a visualização em árvore (`pyang -f tree`) destacando nós `rw` (`config true`) e `ro` (`config false`). Em seguida, escreva um documento técnico prático comparando uma mesma alteração de interface do Contratempo (MTU 1600 na interface do spine-leaf) em três formatos: payload XML NETCONF (com fluxo `lock` -> `candidate` -> `validate` -> `commit confirmed`), requisição `PATCH` RESTCONF em JSON e chamada `gnmic set`. Entregue as árvores filtradas, os três payloads validados e uma matriz de decisão explicando quando escolher cada protocolo.",
    mastery: [
      "Lê uma árvore `pyang -f tree` distinguindo folhas configuráveis (`rw`) de contadores operacionais (`ro`).",
      "Explica o ciclo transacional do NETCONF com datastore `candidate`, bloqueio e `commit confirmed`.",
      "Compara NETCONF, RESTCONF e gNMI por transporte, codificação, atomicidade e suporte a telemetria.",
      "Justifica a adoção de modelos neutros OpenConfig frente a modelos proprietários em ambientes multifabricante.",
    ],
    selfCheck: [
      {
        question:
          "Qual problema prático o `commit confirmed` do NETCONF resolve que um script SSH comum não resolve sozinho?",
        answer:
          "Se você aplicar uma ACL ou alterar uma rota que corte a sua própria conexão SSH com o roteador, um script CLI perde o acesso e deixa o equipamento isolado exigindo intervenção física ou console fora de banda. Com `commit confirmed` (por exemplo, prazo de 120 segundos), o roteador exige uma confirmação explícita dentro da janela; se o acesso caiu, ninguém confirma e o equipamento volta sozinho à configuração anterior íntegra.",
      },
      {
        question:
          "No modelo YANG, qual é a diferença entre os ramos marcados como `rw` (`config true`) e `ro` (`config false`)?",
        answer:
          "Nós `config true` (`rw`) representam a intenção administrativa que pode ser escrita, salva e versionada (como o MTU desejado ou o ASN de um vizinho). Nós `config false` (`ro`) representam o estado operacional real medido pelo equipamento (como velocidade negociada, estado atual da sessão BGP ou contadores de erro) e não aceitam edição.",
      },
    ],
  }),

  defineTopic("rd-fonte-da-verdade-com-netbox", {
    summary:
      "Usar o NetBox como Fonte da Verdade de IPAM (gestão de endereços IP) e DCIM (infraestrutura física de data center) para registrar o estado pretendido de sites, racks, cabos, VLANs, prefixos, VRFs e ASNs, gerando inventários e detectando desvios automaticamente.",
    why: "Planilhas de endereçamento e diagramas desenhados à mão começam a mentir na semana seguinte à inauguração da rede: alguém ativa uma porta emergencial, cria uma VLAN temporária e esquece de atualizar o arquivo compartilhado. Na operação fictícia do Contratempo, quando três unidades, quatro VLANs, três VRFs e a fábrica spine-leaf convivem, não dá para adivinhar o que deveria estar configurado olhando apenas para o roteador. O NetBox centraliza o estado pretendido (intended state) com banco relacional e API, virando o ponto de partida da automação.",
    subtopics: [
      {
        id: "rd-fonte-da-verdade-com-netbox--intended-vs-operational-state",
        text: "Separação entre estado pretendido (o que a engenharia aprovou e documentou na fonte da verdade) e estado operacional (o que está rodando agora nos roteadores), entendendo que diferença entre os dois é desvio (drift) a investigar",
      },
      {
        id: "rd-fonte-da-verdade-com-netbox--ipam-prefixos-vlans-vrfs-asns",
        text: "Modelagem IPAM no NetBox: hierarquia de agregados, prefixos (`10.40.0.0/16` e `2001:db8:40::/48` do Contratempo), faixas de IPs, grupos de VLANs, VRFs com Route Targets e registro de ASNs (`AS 64500` na borda e `AS 65100`–`AS 65103` na sala técnica)",
      },
      {
        id: "rd-fonte-da-verdade-com-netbox--dcim-sites-racks-interfaces-cabos",
        text: "Modelagem DCIM (infraestrutura física): sites (`matriz`, `olaria`, `farol`), racks, tipos de dispositivo, papéis (`spine`, `leaf`, `border`), interfaces com transceptores, cabos documentados ponta a ponta e circuitos de operadoras",
      },
      {
        id: "rd-fonte-da-verdade-com-netbox--api-rest-e-graphql",
        text: "Consumo programático pela API REST (`/api/ipam/prefixes/`, `/api/dcim/devices/`) e API GraphQL do NetBox: reduzir dezenas de requisições paginadas para uma única consulta GraphQL trazendo dispositivo, interfaces, VLANs e IPs de uma vez",
      },
      {
        id: "rd-fonte-da-verdade-com-netbox--autenticacao-segura-no-cliente",
        text: 'Integração segura em scripts Python: ler o cabeçalho de autorização exclusivamente via `os.environ["NETBOX_TOKEN"]` carregado fora do controle de versão e usar tokens somente leitura para scripts de auditoria',
      },
      {
        id: "rd-fonte-da-verdade-com-netbox--geracao-de-config-e-inventario",
        text: "Do NetBox à configuração: alimentar automaticamente templates Jinja2, inventários de ferramentas de automação como Ansible e Nornir (próximo tópico) e alvos do Prometheus a partir das tags, papéis e contextos de configuração (`Config Contexts`) do NetBox",
      },
      {
        id: "rd-fonte-da-verdade-com-netbox--deteccao-de-drift",
        text: "Detecção contínua de desvio (drift detection): coletar periodicamente interfaces, IPs e VLANs reais dos roteadores e comparar contra o NetBox para apontar portas não documentadas, descrições fora do padrão ou rotas inseridas manualmente",
      },
      {
        id: "rd-fonte-da-verdade-com-netbox--governanca-primeiro-na-fonte",
        text: "Regra cultural de governança: nenhuma mudança entra na rede antes de ser registrada no NetBox (com status `Planned` passando para `Active` após a janela), evitando que a ferramenta vire apenas mais um museu desatualizado",
      },
    ],
    tools: [
      "NetBox rodando localmente em contêiner (`netbox-docker` para laboratório)",
      'Python (`urllib.request`, `json` ou `pynetbox`) consultando a API REST e GraphQL com `os.environ["NETBOX_TOKEN"]`',
      "Schema interativo OpenAPI/Swagger embutido no próprio NetBox",
      "Scripts de auditoria comparando estado coletado do Containerlab com os objetos do NetBox",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NetBox: documentação oficial",
        url: "https://netboxlabs.com/docs/netbox/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: urllib.request para consumo de APIs HTTP",
        url: "https://docs.python.org/pt-br/3/library/urllib.request.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo json",
        url: "https://docs.python.org/pt-br/3/library/json.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "NIC.br: Boas Práticas Operacionais (BCP)",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para gerar consultas GraphQL enxutas do NetBox e estruturar a lógica de comparação de drift (normalizando formatos de interface e prefixos antes do diff). Nunca cole URLs internas produtivas nem tokens de API reais no chat.",
      prompt:
        'Modelei a rede fictícia do Contratempo numa instância local do NetBox (`10.40.30.30`) com sites `matriz`, `olaria` e `farol`, VRFs `vrf-producao` e `vrf-visita` e prefixos IPv4/IPv6.\n\nO que preciso automatizar:\n- Buscar todos os dispositivos ativos com papel `[ex.: leaf ou border]`, suas interfaces habilitadas, IPs primários e VLANs atribuídas.\n- Comparar essa lista com o estado coletado em JSON (`ip -j addr`) dos contêineres do Containerlab.\n\nEscreva:\n1. Uma consulta GraphQL do NetBox retornando apenas os campos necessários numa única chamada.\n2. Um esqueleto Python usando `urllib.request` lendo o token de `os.environ["NETBOX_TOKEN"]` (sem token literal) que produza um relatório claro de drift: itens presentes no NetBox mas ausentes no roteador, e itens presentes no roteador mas ausentes no NetBox.\n3. Três erros comuns de modelagem no NetBox (como duplicar prefixos sem associar VRF) que quebram a geração automática de configs.',
    },
    challenge:
      'Suba uma instância local do NetBox em contêiner e cadastre o plano completo do Contratempo: os três sites (`matriz`, `olaria`, `farol`), as quatro VLANs (`10`, `20`, `30`, `40`), os blocos IPv4/IPv6, as VRFs, os ASNs e os cabos entre os roteadores. Depois escreva um script Python (lendo o token de `os.environ["NETBOX_TOKEN"]`) que consulte a API do NetBox, gere automaticamente a configuração de interfaces de um nó e em seguida execute uma verificação de drift após você adicionar manualmente um IP não autorizado no contêiner. Entregue o script de consulta/auditoria, a saída da detecção de drift e a lista de objetos modelados.',
    mastery: [
      "Explica a diferença entre estado pretendido na fonte da verdade e estado operacional nos equipamentos.",
      "Modela sites, dispositivos, cabos, VLANs, prefixos IPv4/IPv6, VRFs e ASNs de forma relacional no NetBox.",
      "Consulta a API REST e GraphQL do NetBox em Python sem expor tokens literais no código.",
      "Implementa uma rotina de drift detection capaz de acusar alterações manuais feitas fora da governança.",
    ],
    selfCheck: [
      {
        question:
          "Por que não se deve simplesmente importar automaticamente tudo que está nos roteadores para sobrescrever o NetBox toda noite?",
        answer:
          "Se um script sobrescreve o NetBox com o estado atual dos roteadores, o NetBox deixa de ser Fonte da Verdade (estado pretendido) e vira apenas um sistema de inventário passivo (espelho do estado operacional). Qualquer erro manual aplicado num roteador passaria a ser tratado como correto. O fluxo saudável detecta o drift e gera um alerta para decidir se o roteador deve ser corrigido ou se a mudança precisa ser aprovada no NetBox.",
      },
      {
        question:
          "Em que cenário a API GraphQL do NetBox substitui vantajosamente várias chamadas REST separadas?",
        answer:
          "Ao gerar configurações de dezenas de roteadores que dependem simultaneamente de dados de dispositivo, interfaces, IPs, VLANs, VRFs e cabeamento. Na API REST tradicional isso costuma exigir várias chamadas encadeadas e paginação; no GraphQL, uma única consulta declarativa devolve exatamente os campos necessários em JSON compacto.",
      },
    ],
  }),

  defineTopic("rd-automacao-com-ansible-e-nornir", {
    summary:
      "Aplicar mudanças idempotentes e auditáveis em frotas de roteadores usando Ansible Network e Nornir integrados ao NetBox, comparando execução declarativa em YAML e automação concorrente em Python puro.",
    why: "Um script Python solto resolve bem três roteadores em casa, mas vira manutenção pesada quando você precisa aplicar uma política BGP em vinte unidades, garantir backup prévio, ver o diff antes de gravar e repetir a execução sem duplicar linhas. Ansible Network traz uma camada declarativa acessível para times inteiros com módulos de recurso e modo `--check --diff`; já o Nornir devolve o controle total de Python com concorrência real por threads quando a lógica condicional ou a velocidade de execução passam a importar.",
    subtopics: [
      {
        id: "rd-automacao-com-ansible-e-nornir--ansible-network-conexoes",
        text: "Arquitetura agentless do Ansible Network: plugins de conexão voltados a equipamentos sem Python interno (`network_cli`, `netconf`, `httpapi`) executando a lógica no nó de controle e conversando sobre SSH ou API",
      },
      {
        id: "rd-automacao-com-ansible-e-nornir--modulos-recurso-e-idempotencia",
        text: "Módulos de recurso estruturados versus módulos de comando bruto: controlar o estado (`merged`, `replaced`, `overridden`, `deleted`) para garantir idempotência real — rodar o playbook duas vezes produz zero alterações na segunda passagem",
      },
      {
        id: "rd-automacao-com-ansible-e-nornir--check-diff-e-backup-previo",
        text: "Segurança operacional com `--check` (simulação) e `--diff` (exibição linha a linha do que mudará) acompanhados de tarefa obrigatória de backup da configuração ativa antes de qualquer escrita",
      },
      {
        id: "rd-automacao-com-ansible-e-nornir--inventario-dinamico-netbox",
        text: "Inventário dinâmico alimentado pelo NetBox (`netbox.netbox.nb_inventory` no Ansible ou `nornir-netbox`): agrupar roteadores automaticamente por site (`matriz`, `olaria`, `farol`), papel ou tag sem manter arquivos `hosts.ini` estáticos",
      },
      {
        id: "rd-automacao-com-ansible-e-nornir--segredos-em-cofre-e-ambiente",
        text: "Gestão segura de credenciais na automação: usar Ansible Vault ou variáveis de ambiente injetadas na execução sem jamais commitar senhas, comunidades ou tokens no repositório de playbooks",
      },
      {
        id: "rd-automacao-com-ansible-e-nornir--limites-yaml-e-nornir-python",
        text: "Quando YAML vira gargalo e entra o Nornir: framework em Python puro com inventário tipado, plugins (`nornir-scrapli`, `nornir-napalm`, `nornir-jinja2`), execução concorrente por threads (ThreadedRunner) e depuração com `pdb` e testes padrão Python",
      },
      {
        id: "rd-automacao-com-ansible-e-nornir--controle-de-blast-radius",
        text: "Reduzir o raio de impacto (blast radius) em mudanças de frota: usar `--limit`, `serial: 1` (um roteador ou um spine por vez) e pausas de verificação automática de adjacências OSPF/BGP antes de avançar para o próximo equipamento",
      },
      {
        id: "rd-automacao-com-ansible-e-nornir--criterio-ansible-vs-nornir",
        text: "Critério técnico de escolha entre Ansible Network e Nornir: curva de adoção do time, complexidade das transformações de dados, volume de dispositivos simultâneos e maturidade dos módulos oficiais para os fabricantes da sua rede",
      },
    ],
    tools: [
      "Ansible Network (`ansible-playbook --check --diff`) rodando contra contêineres FRR/Linux do Contratempo",
      "Nornir em Python (`nornir`, `nornir-utils`, `nornir-scrapli` ou `nornir-netmiko`)",
      "Plugin de inventário dinâmico do NetBox (lendo token do ambiente)",
      "Containerlab fornecendo o parque de seis a oito nós para medir concorrência e idempotência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Ansible: Getting Started with Ansible for Network Automation",
        url: "https://docs.ansible.com/ansible/latest/network/getting_started/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Nornir: documentação oficial",
        url: "https://nornir.readthedocs.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NetBox: documentação oficial",
        url: "https://netboxlabs.com/docs/netbox/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting: documentação do Zebra e gerenciamento",
        url: "https://docs.frrouting.org/en/latest/zebra.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para converter um playbook Ansible cheio de filtros Jinja confusos numa tarefa Nornir limpa (ou vice-versa) e revisar se todas as etapas são idempotentes e respeitam `serial: 1`. Sempre teste com `--check --diff` no Containerlab antes de aprovar.",
      prompt:
        "Quero aplicar uma atualização de servidores NTP e políticas de `prefix-list` nos seis roteadores fictícios do Contratempo (`spine1`, `spine2`, `leaf1`..`leaf3`, `farol`) sem derrubar os dois spines ao mesmo tempo.\n\nRequisitos:\n- Fazer backup da configuração atual em pasta datada antes de aplicar\n- Aplicar em modo lote seguro (um spine de cada vez, checando adjacências BGP após cada nó)\n- Mostrar diff antes da gravação e garantir que a segunda execução reporte zero mudanças\n- Ler credenciais apenas do ambiente/cofre (sem literais)\n\nCompare as duas abordagens para este caso:\n1. Esqueleto de playbook Ansible Network com `serial`, tarefa de backup, modo diff e verificação pós-mudança.\n2. Esqueleto equivalente em Python com Nornir separando a fase de coleta/validação concorrente da aplicação controlada.\n3. Indique em qual ponto o modo `overridden` num módulo de recurso poderia apagar interfaces válidas por acidente.",
    },
    challenge:
      "Implemente a mesma automação no laboratório Contratempo (pelo menos quatro roteadores FRR no Containerlab) de duas formas: primeiro um playbook Ansible que gera backup local, renderiza e aplica uma política de `prefix-list` com `--check --diff` e `serial: 1`, provando idempotência numa segunda execução sem alterações; depois um script Nornir em Python que coleta concorrentemente `show bgp summary json` de todos os nós, valida se todas as sessões estão `Established` e imprime um resumo colorido de saúde. Entregue o playbook, o script Nornir, o inventário sem credenciais literais e a saída real comprovando idempotência e validação.",
    mastery: [
      "Executa mudanças idempotentes com backup prévio e revisão `--check --diff` no Ansible Network.",
      "Conecta inventário dinâmico do NetBox eliminando listas manuais de equipamentos desatualizadas.",
      "Controla o raio de impacto com `serial` e verificações automáticas de adjacência entre nós.",
      "Escreve tarefas concorrentes em Nornir e justifica quando escolher Python puro frente a playbooks YAML.",
    ],
    selfCheck: [
      {
        question:
          "Qual é a diferença de risco entre usar o estado `merged` e o estado `overridden` num módulo de recurso de VLANs ou interfaces no Ansible Network?",
        answer:
          "O modo `merged` apenas garante que os itens declarados no playbook existam com os atributos desejados, preservando demais configurações já presentes no equipamento. O modo `overridden` substitui toda a seção pela sua lista declarada, apagando qualquer interface ou VLAN que esteja no roteador mas não conste na fonte da verdade — poderoso contra drift, mas destrutivo se o inventário estiver incompleto.",
      },
      {
        question:
          "Por que automatizar os dois spines de uma fábrica spine-leaf em paralelo sem `serial` pode causar queda total mesmo com redundância física?",
        answer:
          "Se a alteração tiver um erro de sintaxe de filtro BGP ou reiniciar o daemon de roteamento simultaneamente em `spine1` e `spine2`, ambos saem de serviço ao mesmo tempo e isolam todos os leafs. Aplicando em `serial: 1` com verificação automática de saúde entre um spine e outro, qualquer defeito trava a esteira no primeiro nó enquanto o segundo mantém o tráfego vivo.",
      },
    ],
  }),

  defineTopic("rd-ci-cd-e-validacao-de-rede", {
    summary:
      "Validar alterações de roteamento, ACLs e topologias antes da janela de manutenção combinando revisão em Git, análise formal estática com Batfish e testes dinâmicos de conectividade no Containerlab.",
    why: "Testar uma regra de firewall ou um `route-map` BGP apenas durante a janela de produção transforma os usuários em cobaias da sua mudança. Na rede fictícia do Contratempo, um erro de uma linha num `prefix-list` pode isolar o estúdio `piano` ou vazar rotas privadas para `provedora`. Trazer disciplina de rede como código com validação pré-mudança — primeiro estaticamente modelando todas as tabelas de rotas no Batfish, depois subindo a topologia real no Containerlab — detecta loops, bloqueios indevidos e quebras de adjacência antes do primeiro pacote produtivo ser afetado.",
    subtopics: [
      {
        id: "rd-ci-cd-e-validacao-de-rede--git-como-historico-de-rede",
        text: "Versionamento de intenção e configurações de rede no Git: pull requests focados em diff de políticas de roteamento e firewall, revisão por pares exigindo rastreabilidade para chamado ou plano de mudança (MOP — Method of Procedure, detalhado na Fase 13) e bloqueio de alteração direta em produção",
      },
      {
        id: "rd-ci-cd-e-validacao-de-rede--validacao-estatica-sintaxe-esquema",
        text: "Primeira barreira de validação sem subir equipamentos: lint de YAML/Jinja2, checagem de esquema de inventário, validação `ipaddress` contra sobreposição de sub-redes e auditoria para impedir credenciais no repositório",
      },
      {
        id: "rd-ci-cd-e-validacao-de-rede--batfish-analise-formal",
        text: "Análise estática de plano de controle e dados com Batfish (`pybatfish`): ler snapshots de configurações dos roteadores e construir matematicamente RIBs, FIBs e tabelas de ACL sem precisar executar imagens pesadas dos dispositivos",
      },
      {
        id: "rd-ci-cd-e-validacao-de-rede--consultas-batfish-alcance-acl-bgp",
        text: "Asserções práticas no Batfish antes do deploy: verificar alcance entre `10.42.10.0/24` e `10.40.40.0/24`, detectar loops de roteamento, identificar linhas inalcançáveis (shadowed) em ACLs, validar sessões BGP incompatíveis e simular falha de um enlace",
      },
      {
        id: "rd-ci-cd-e-validacao-de-rede--validacao-dinamica-containerlab",
        text: "Validação dinâmica na esteira com Containerlab: subir a topologia Contratempo descartável com as configurações candidatas, aguardar convergência OSPF/BGP/EVPN e executar asserções reais de plano de dados (`ping`, `vtysh json`, `curl`)",
      },
      {
        id: "rd-ci-cd-e-validacao-de-rede--estatico-vs-dinamico-e-limites",
        text: "Complementaridade entre Batfish e Containerlab: Batfish prova propriedades sobre milhões de fluxos possíveis em segundos, mas não pega bugs de firmware ou comportamento de timers BFD/QoS sob carga — onde o laboratório dinâmico cobre a lacuna",
      },
      {
        id: "rd-ci-cd-e-validacao-de-rede--portao-pre-janela-e-aprovacao",
        text: "Portão de qualidade pré-janela: o pipeline automatizado valida, gera o artefato exato de diff e o plano de mudança, mas a aplicação na rede produtiva aguarda aprovação humana na janela autorizada e respeita períodos de congelamento",
      },
      {
        id: "rd-ci-cd-e-validacao-de-rede--testes-pos-mudanca-e-regressao",
        text: "Reaproveitar a mesma suíte de asserções (sessões BGP esperadas, contagem de prefixos, alcance crítico e isolamento da VLAN `visita`) imediatamente após a janela em produção para confirmar sucesso objetivo ou acionar rollback",
      },
    ],
    tools: [
      "Batfish e cliente Python `pybatfish` para análise formal de snapshots de rede",
      "Containerlab + `pytest` para validação dinâmica de topologias FRR descartáveis",
      "Git com revisão de diff e hooks de verificação contra segredos e sobreposição IP",
      "`vtysh -c '... json'` para asserções determinísticas de estado de roteamento",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Pybatfish: documentação oficial do Batfish",
        url: "https://pybatfish.readthedocs.io/",
        free: true,
        lang: "en",
        note: "Consultas de alcance, análise de ACLs, sessões BGP e testes diferenciais.",
      },
      {
        kind: "ferramenta",
        title: "Containerlab: Quickstart",
        url: "https://containerlab.dev/quickstart/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Pro Git (em português)",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "FRRouting: documentação de BGP e saída JSON",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para transformar requisitos de segurança e roteamento escritos em português em asserções objetivas para `pybatfish` e `pytest` sobre Containerlab (incluindo testes negativos provando o que deve ser bloqueado). Sempre execute as asserções quebrando uma regra de propósito para provar que o teste realmente reprova.",
      prompt:
        "Estou montando a suíte de validação pré-mudança para o repositório de rede como código do Contratempo.\n\nPolíticas que nunca podem quebrar numa mudança:\n1. VLAN 20 `visita` (`10.40.20.0/24`) nunca alcança VLAN 30 `gerencia` (`10.40.30.0/24`) nem `piano` (`10.42.10.11`).\n2. `AS 64500` anuncia apenas `192.0.2.0/24` para `provedora` e `provedorb` (zero vazamento de `10.40.0.0/16`).\n3. O estúdio `piano` segue alcançando `10.40.40.20` mesmo se o enlace `matriz`–`farol` cair.\n\nEscreva:\n1. Três consultas conceituais em `pybatfish` (análise diferencial entre snapshot atual e proposto) cobrindo políticas de filtro, rotas BGP anunciadas e falha de enlace.\n2. Três testes dinâmicos em Python/`pytest` lendo JSON do FRR dentro do Containerlab.\n3. Um exemplo de defeito artificial para cada teste que prove que a esteira realmente falha quando a política é violada.",
    },
    challenge:
      "Monte uma suíte automatizada de validação local para a topologia Contratempo: um script que (1) valida o YAML/Jinja2 e impede sobreposição CIDR, (2) sobe o laboratório no Containerlab com as configurações geradas e (3) executa pelo menos cinco asserções automatizadas em Python (`pytest` ou script de saída não zero) verificando adjacências OSPF/BGP estabelecidas, prefixos exatos anunciados para `provedora`, alcance entre `piano` e `midia` e bloqueio estrito entre `visita` e `gerencia`. Provoque propositalmente uma quebra de filtro e comprove que a esteira barra a mudança antes da aprovação. Entregue a suíte de testes, o log da execução reprovada no defeito e o log verde após o conserto.",
    mastery: [
      "Estrutura a validação de rede em camadas complementares: sintaxe/esquema, análise formal (Batfish) e laboratório dinâmico (Containerlab).",
      "Escreve asserções positivas (alcance e adjacências) e negativas (isolamento e ausência de vazamento BGP).",
      "Testa a própria suíte injetando falhas conhecidas para provar que os portões não dão falso verde.",
      "Separa validação automática em pull request da janela controlada de aplicação em produção.",
    ],
    selfCheck: [
      {
        question:
          "Qual vantagem a análise estática com Batfish tem sobre testar uma mudança apenas rodando `ping` num laboratório Containerlab?",
        answer:
          "Um teste com `ping` valida apenas o par específico de IP e porta que você lembrou de testar. O Batfish analisa matematicamente todas as tabelas de roteamento e filtros de um snapshot inteiro, conseguindo provar em segundos se existe qualquer combinação de origem/destino que violaria o isolamento da VLAN `visita` ou se alguma linha de ACL ficou sombreada e inútil.",
      },
      {
        question:
          "Se o Batfish aprovou todas as tabelas estáticas de uma mudança BGP/BFD, por que ainda faz sentido rodar o teste dinâmico no Containerlab?",
        answer:
          "Porque a análise estática modela o estado de equilíbrio teórico, mas não executa o daemon real em tempo de execução. Problemas de negociação de capacidades BGP, incompatibilidade de timers BFD, comportamento real de MTU/encapsulamento VXLAN ou bugs específicos de versão do FRR só aparecem quando os processos realmente sobem e trocam pacotes no Containerlab.",
      },
    ],
  }),
];
