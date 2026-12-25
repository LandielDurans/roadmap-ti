import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_01: Topic[] = [
  defineTopic("cs-redes-tcp-ip", {
    summary:
      "Como os dados viajam entre máquinas, do quadro na rede local à aplicação, e como ler uma captura de tráfego para contar o que aconteceu.",
    why: "Quase todo ataque e quase toda defesa passam pela rede. Quem não lê um pacote depende do que a ferramenta diz, e a ferramenta erra. Saber TCP/IP de verdade permite separar uma conexão recusada de uma bloqueada, reconhecer uma varredura no log e explicar por que um serviço ficou exposto sem ninguém perceber.",
    subtopics: [
      {
        id: "cs-redes-tcp-ip--camadas-e-encapsulamento",
        text: "Camadas e encapsulamento: quadro Ethernet, pacote IP, segmento TCP ou datagrama UDP e dados da aplicação. Que endereço vale em cada camada e o que muda a cada salto",
      },
      {
        id: "cs-redes-tcp-ip--enderecamento-e-sub-redes",
        text: "IPv4, IPv6 e sub-redes: máscara CIDR, faixas privadas da RFC 1918, gateway e rota padrão. Calcular quantos hosts cabem num `/26` e dizer se dois endereços se enxergam sem roteador",
      },
      {
        id: "cs-redes-tcp-ip--arp-e-rede-local",
        text: "ARP e a rede local: como um IP vira endereço MAC, por que o protocolo confia em qualquer resposta e como a troca suspeita de MAC aparece na tabela e na captura",
      },
      {
        id: "cs-redes-tcp-ip--tcp-estados-e-flags",
        text: "TCP por dentro: SYN, SYN-ACK, ACK, números de sequência, FIN e RST. Porta aberta responde SYN-ACK, fechada responde RST e filtrada costuma ficar em silêncio",
      },
      {
        id: "cs-redes-tcp-ip--udp-icmp-e-diagnostico",
        text: "UDP e ICMP: sem conexão e sem garantia, mas essenciais para DNS, tempo e diagnóstico. O que `ping` e `traceroute` provam e o que não provam",
      },
      {
        id: "cs-redes-tcp-ip--dns-na-pratica",
        text: "DNS: resolvedor, servidor autoritativo, registros A, AAAA, CNAME, MX, TXT e NS, cache e TTL. Nome estranho e muito longo, em volume, pode indicar túnel de dados",
      },
      {
        id: "cs-redes-tcp-ip--tls-visto-de-fora",
        text: "O que se vê num tráfego TLS sem decifrar: endereços, volumes, horários e, em geral, o nome do servidor no início da conexão (SNI). O conteúdo não aparece",
      },
      {
        id: "cs-redes-tcp-ip--captura-e-filtros",
        text: "Capturar com `tcpdump` e ler no Wireshark: filtro de captura (`tcp port 443`) é diferente de filtro de exibição (`tcp.port == 443`); seguir um fluxo e olhar as estatísticas de conversas",
      },
      {
        id: "cs-redes-tcp-ip--rastros-de-varredura",
        text: "Reconhecer varredura e anomalia: muitos SYN sem conclusão, uma origem tocando muitas portas, saída para destino incomum. Escrever a linha do tempo com horário e evidência",
      },
      {
        id: "cs-redes-tcp-ip--negacao-de-servico",
        text: "Negação de serviço: por volume (enche o link), por protocolo (esgota estado, como a fila de conexões) e por aplicação (pedido legítimo e caro). Sinais no gráfico de tráfego, limite de taxa, cache, filtro no provedor e plano combinado antes. Teste de carga, só em sistema seu ou autorizado",
      },
    ],
    tools: [
      "Wireshark e `tshark`",
      "`tcpdump`, `ip`, `ss`, `dig` e `traceroute`",
      "Zeek para transformar pacotes em registros de conexão",
      "Arquivos de exemplo do próprio Wireshark",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Wireshark: guia do usuário",
        url: "https://www.wireshark.org/docs/wsug_html_chunked/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Wireshark: capturas de exemplo",
        url: "https://wiki.wireshark.org/SampleCaptures",
        free: true,
        lang: "en",
        note: "Material de treino pronto, sem precisar capturar a rede de ninguém.",
      },
      {
        kind: "especificacao",
        title: "RFC 9293: TCP",
        url: "https://www.rfc-editor.org/info/rfc9293/",
        free: true,
        lang: "en",
        note: "Leia os diagramas de estado e o estabelecimento da conexão.",
      },
      {
        kind: "documentacao",
        title: "Manual do tshark",
        url: "https://www.wireshark.org/docs/man-pages/tshark.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CERT.br: fascículo Redes",
        url: "https://cartilha.cert.br/fasciculos/",
        free: true,
        lang: "pt-BR",
        note: "Para explicar o básico a quem não é técnico.",
      },
    ],
    ai: {
      strategy:
        "Cole o resumo textual de uma captura do seu laboratório (saída do `tshark`, sem conteúdo sensível) e peça hipóteses, não veredito. A IA costuma afirmar ataque onde há só retransmissão. Exija que cada conclusão cite o número do pacote e confirme no Wireshark.",
      prompt:
        'Analise uma captura feita no meu laboratório isolado. Objetivo: entender o que aconteceu, não atacar nada.\n\nTopologia: [máquinas e endereços]. Horário e duração: [dados]. O que eu fiz durante a captura: [ações, ou "não sei, quero descobrir"].\n\nSaída do tshark:\n```text\n[cole aqui as linhas com número, tempo, origem, destino, protocolo e informação]\n```\n\nTarefa:\n1. Conte a história em ordem cronológica, em linguagem simples, citando o número dos pacotes.\n2. Separe: fato observado, hipótese provável e o que esta captura não permite afirmar.\n3. Para cada comportamento incomum, dê a explicação inocente e a suspeita, e diga qual pacote ou log decide entre as duas.\n4. Escreva 3 filtros de exibição do Wireshark para eu confirmar e o que devo ver em cada um.\nRegras: não chame de ataque sem evidência. Se um campo não está no texto, diga que falta.',
    },
    challenge:
      "No laboratório, capture o tráfego de quatro ações suas: resolver um nome, abrir uma página HTTP do alvo de treino, abrir uma página HTTPS e tentar conectar numa porta fechada e numa filtrada. Entregue o arquivo de captura e um relatório de uma página com a linha do tempo, os números dos pacotes que provam cada ação, o que dá para saber da conexão HTTPS sem decifrá-la e a diferença observada entre porta fechada e filtrada. Capture só a sua rede de laboratório: interceptar comunicação de terceiros é crime.",
    mastery: [
      "Lê uma captura e reconstrói quem iniciou, o que pediu e o que recebeu.",
      "Diferencia porta aberta, fechada e filtrada olhando só os pacotes.",
      "Calcula sub-redes e explica por que duas máquinas se alcançam ou não.",
      "Aponta numa captura os sinais de uma varredura e descarta um falso alarme com argumento.",
    ],
    selfCheck: [
      {
        question: "Você envia um SYN e não recebe nada. A porta está fechada?",
        answer:
          "Provavelmente está filtrada. Uma porta fechada numa máquina acessível costuma responder com RST. O silêncio sugere que um firewall descartou o pacote ou que a máquina está fora do ar. Repita, teste outra porta da mesma máquina e só então conclua.",
      },
      {
        question: "O tráfego é HTTPS. O que um observador no meio do caminho ainda descobre?",
        answer:
          "Ele vê endereços, portas, horários, tamanhos e duração e, em geral, o nome do site no início da conexão. Também pode ver a consulta DNS, se ela não estiver cifrada. Não vê caminho, cabeçalhos, cookies nem conteúdo.",
      },
      {
        question: "Por que o ARP permite que uma máquina se passe por outra na rede local?",
        answer:
          "Porque ele não autentica: a máquina aceita uma resposta dizendo que tal IP mora em tal MAC. A defesa vem de fora do protocolo, com inspeção de ARP no switch, segmentação e tráfego cifrado, e o sinal é o mesmo IP trocando de MAC.",
      },
    ],
  }),

  defineTopic("cs-linux-para-seguranca", {
    summary:
      "Administrar e investigar um Linux pelo terminal: usuários, permissões, processos, serviços, logs e os pontos em que a configuração errada abre a porta.",
    why: "Servidores, contêineres, nuvem e quase toda ferramenta de segurança rodam em Linux. Quem defende precisa responder rápido quem entrou, o que está rodando e o que mudou. Quem testa precisa entender por que aquela permissão era demais. É o mesmo conhecimento, visto dos dois lados.",
    subtopics: [
      {
        id: "cs-linux-para-seguranca--terminal-e-fluxos",
        text: "Terminal com fluência: redirecionamento, `|`, `grep`, `awk`, `sort`, `uniq -c`, `find` e `xargs`. Ler o manual com `man` antes de copiar comando",
      },
      {
        id: "cs-linux-para-seguranca--usuarios-grupos-e-senhas",
        text: "Usuários e grupos: `/etc/passwd`, `/etc/shadow` e `/etc/group`; UID 0 é root seja qual for o nome da conta; conta de serviço não precisa de shell de login",
      },
      {
        id: "cs-linux-para-seguranca--permissoes-e-acl",
        text: "Permissões: `rwx` em arquivo e em diretório têm sentido diferente, `umask`, sticky bit e ACL com `getfacl`. Diretório gravável por todos no caminho de um programa privilegiado é falha",
      },
      {
        id: "cs-linux-para-seguranca--suid-e-capabilities",
        text: "SUID, SGID e capabilities: programa que roda com poder de outro dono. Listar com `find / -perm -4000 -type f` e `getcap -r /`, comparar com uma instalação limpa e retirar o que não se usa",
      },
      {
        id: "cs-linux-para-seguranca--sudo-e-privilegio-minimo",
        text: "`sudo` com privilégio mínimo: regras por comando, risco de `NOPASSWD` e de liberar programa que abre shell, edição segura com `visudo` e registro de uso",
      },
      {
        id: "cs-linux-para-seguranca--processos-servicos-e-portas",
        text: "Processos, serviços e portas: `ps`, `/proc`, `systemctl`, `ss -tulpn`. Ligar cada porta aberta a um processo, a um pacote e a um dono",
      },
      {
        id: "cs-linux-para-seguranca--logs-e-auditoria",
        text: "Logs: `journalctl`, `/var/log`, autenticação por SSH e `sudo`. `auditd` registra acesso a arquivo sensível; log só local some quando o invasor vira root",
      },
      {
        id: "cs-linux-para-seguranca--persistencia-comum",
        text: "Onde a persistência se esconde: `cron`, timers do systemd, chaves em `authorized_keys`, arquivos de perfil do shell e serviços novos. Montar uma linha de base para notar a diferença",
      },
      {
        id: "cs-linux-para-seguranca--pacotes-e-confianca",
        text: "Pacotes: repositório assinado, `apt` ou `dnf`, verificação de integridade com `debsums` ou `rpm -V`. Script baixado e executado direto como root pula toda essa proteção",
      },
    ],
    tools: [
      "Debian, Ubuntu ou Fedora em máquina virtual",
      "`auditd` e `journalctl`",
      "Lynis para auditoria local",
      "OverTheWire Bandit e pwn.college para prática legal",
    ],
    resources: [
      {
        kind: "curso",
        title: "OverTheWire: Bandit",
        url: "https://overthewire.org/wargames/bandit/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "O Manual do(a) Administrador(a) Debian",
        url: "https://www.debian.org/doc/manuals/debian-handbook/index.pt-br.html",
        free: true,
        lang: "pt-BR",
        note: "Leia os capítulos de serviços e de segurança.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: capabilities",
        url: "https://man7.org/linux/man-pages/man7/capabilities.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "pwn.college: Linux Luminarium",
        url: "https://pwn.college/linux-luminarium/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: sudoers",
        url: "https://man7.org/linux/man-pages/man5/sudoers.5.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar cada parte de um comando antes de rodá-lo e para dizer o que ele altera. Ela é boa em montar filtro de log e ruim em saber o que é normal na sua máquina: a linha de base é você quem faz. Nunca rode como root um comando que não sabe explicar.",
      prompt:
        "Me ajude a auditar um servidor Linux do meu laboratório. Distribuição: [nome e versão]. Função dele: [ex.: servidor web de treino]. Tenho autorização, a máquina é minha.\n\nSaídas coletadas:\n```text\n[usuários com shell e UID]\n[ss -tulpn]\n[arquivos SUID]\n[getcap -r /]\n[regras de sudo]\n[timers e cron]\n```\n\nTarefa:\n1. Para cada item, classifique em esperado, desnecessário ou suspeito para ESTA função, com o motivo.\n2. Para cada item desnecessário ou suspeito, diga como confirmar (de que pacote veio, desde quando, quem usa) antes de mexer.\n3. Dê a correção, o comando para desfazer e o teste que mostra que o serviço continua no ar.\n4. Diga que linha de log apareceria se alguém abusasse do item.\nRegras: não proponha apagar nada sem confirmação. Se depender da distribuição, avise. Marque o que você não tem como saber pelas saídas.",
    },
    challenge:
      "Suba uma máquina Linux de laboratório e escreva um roteiro que gere a linha de base dela: contas com shell, portas e processos, arquivos SUID, capabilities, regras de `sudo`, timers, `cron` e chaves SSH autorizadas. Tire um snapshot, peça a um colega (ou a você mesmo na semana seguinte) para fazer cinco mudanças discretas e encontre todas comparando as duas coletas. Entregue o roteiro, as duas coletas, o `diff` comentado e, para cada mudança, o log que a registrou ou a explicação de por que nenhum registrou.",
    mastery: [
      "Liga uma porta aberta ao processo, ao pacote e ao motivo de ela existir.",
      "Explica o que o bit SUID muda e decide se um arquivo com ele é aceitável.",
      "Escreve uma regra de `sudo` que libera uma tarefa sem entregar root.",
      "Encontra uma mudança não autorizada comparando com a linha de base.",
    ],
    selfCheck: [
      {
        question:
          "Um diretório tem permissão de escrita para você, mas o arquivo dentro dele pertence ao root e é só leitura. Você consegue trocar o arquivo?",
        answer:
          "Em geral, sim. Apagar e criar dependem da permissão do diretório, não do arquivo: você pode remover o antigo e colocar outro com o mesmo nome. O sticky bit, como em `/tmp`, impede isso para arquivos de outros donos. Por isso, diretório gravável no caminho de um programa privilegiado é falha séria.",
      },
      {
        question: "Por que enviar os logs para outra máquina?",
        answer:
          "Porque quem vira root pode apagar ou editar o que está no disco local. Com cópia remota, enviada na hora, a trilha sobrevive e a lacuna fica visível. Também facilita cruzar eventos de máquinas diferentes.",
      },
      {
        question: "Liberar `sudo` só para um editor de texto é seguro?",
        answer:
          "Costuma não ser. Muitos editores abrem um shell ou gravam em qualquer arquivo, e isso rodaria como root. A alternativa é `sudoedit` para arquivos específicos ou um roteiro restrito que faz só a tarefa.",
      },
    ],
  }),

  defineTopic("cs-windows-para-seguranca", {
    summary:
      "Como o Windows decide quem pode o quê: contas, tokens, permissões, serviços, registro, PowerShell e os eventos que contam a história de um ataque.",
    why: "A maior parte dos computadores de empresa e quase todo domínio corporativo rodam Windows. É ali que chega o anexo malicioso e é ali que o SOC olha primeiro. Sem entender token, serviço e log de eventos, o alerta é um código sem sentido. Com isso, ele vira uma frase: tal conta entrou por tal caminho e iniciou tal programa.",
    subtopics: [
      {
        id: "cs-windows-para-seguranca--contas-sid-e-grupos",
        text: "Contas, grupos e SID: diferença entre conta local, de domínio e de serviço. O grupo Administradores e a conta SYSTEM têm poderes diferentes, e o nome da conta pode mudar sem o SID mudar",
      },
      {
        id: "cs-windows-para-seguranca--tokens-e-uac",
        text: "Token de acesso, privilégios e UAC (controle de conta de usuário): o administrador trabalha com token limitado até confirmar. A Microsoft não trata o UAC como fronteira de segurança",
      },
      {
        id: "cs-windows-para-seguranca--permissoes-ntfs-e-acl",
        text: "Permissões NTFS e listas de acesso: herança, negação explícita e leitura com `icacls`. Pasta de programa gravável por usuário comum é caminho de escalação",
      },
      {
        id: "cs-windows-para-seguranca--servicos-tarefas-e-registro",
        text: "Serviços, tarefas agendadas e chaves `Run` do registro: como um programa sobe com o sistema. Conferir com o Autoruns o que não tem assinatura ou origem conhecida",
      },
      {
        id: "cs-windows-para-seguranca--autenticacao-ntlm-kerberos",
        text: "Autenticação: SAM, LSASS, NTLM e Kerberos em visão geral. Por que o segredo em memória interessa ao invasor e o que proteção de LSA e Credential Guard fazem",
      },
      {
        id: "cs-windows-para-seguranca--log-de-eventos",
        text: "Log de eventos: 4624 (logon), 4625 (falha), 4672 (privilégios especiais), 4688 (processo criado), 4720 (conta criada), 7045 (serviço instalado) e 1102 (log de auditoria limpo)",
      },
      {
        id: "cs-windows-para-seguranca--tipos-de-logon",
        text: "Tipos de logon no evento 4624: 2 é interativo, 3 é rede e 10 é área de trabalho remota. O tipo muda a interpretação de um mesmo nome de usuário",
      },
      {
        id: "cs-windows-para-seguranca--powershell-para-defesa",
        text: "PowerShell para investigar: `Get-WinEvent` com filtro, `Get-Service`, `Get-CimInstance`, objetos no lugar de texto. Registro de bloco de script (evento 4104) mostra o que foi executado",
      },
      {
        id: "cs-windows-para-seguranca--sysmon-e-sysinternals",
        text: "Sysmon e Sysinternals: processo com linha de comando e hash, conexão por processo, Process Explorer para ver árvore e assinatura. Configuração sem filtro vira ruído",
      },
    ],
    tools: [
      "Windows em máquina virtual de avaliação",
      "Sysinternals: Sysmon, Process Explorer, Autoruns e AccessChk",
      "PowerShell",
      "Visualizador de Eventos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft Sysinternals: ferramentas e documentação",
        url: "https://learn.microsoft.com/en-us/sysinternals/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Sysmon: eventos e configuração",
        url: "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PowerShell 101",
        url: "https://learn.microsoft.com/pt-br/powershell/scripting/learn/ps101/00-introduction",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Windows: tokens de acesso",
        url: "https://learn.microsoft.com/en-us/windows/win32/secauthz/access-tokens",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Evento 4624: logon bem-sucedido",
        url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar consultas de `Get-WinEvent` e para traduzir um evento em frase. Confira o significado de cada ID e de cada campo na documentação da Microsoft, porque ela troca números com facilidade. Remova nomes reais de usuário e máquina antes de colar qualquer log.",
      prompt:
        "Sou analista em treinamento e estou estudando logs de uma máquina Windows do meu laboratório. Os nomes já foram trocados.\n\nContexto: função da máquina [estação/servidor], política de auditoria ligada [quais categorias], Sysmon [sim/não]. Período: [início e fim].\n\nEventos:\n```text\n[cole os eventos com ID, hora, conta, tipo de logon, processo e processo pai]\n```\n\nTarefa:\n1. Transforme cada evento em uma frase simples: quem fez o quê, de onde e com qual resultado.\n2. Monte a linha do tempo e aponte relações entre eventos pelo identificador de logon e pelo processo pai.\n3. Marque o que é comum neste tipo de máquina e o que merece investigação, com a explicação inocente e a suspeita.\n4. Diga quais eventos eu deveria ter e não tenho, e qual configuração de auditoria os geraria.\n5. Escreva uma consulta `Get-WinEvent` com `-FilterHashtable` para achar ocorrências parecidas.\nRegras: para cada ID, diga o significado e me peça para confirmar na documentação oficial se houver dúvida. Não invente campo.",
    },
    challenge:
      "Numa máquina virtual Windows sua, ative a auditoria de criação de processo com linha de comando e instale o Sysmon com uma configuração simples. Depois execute seis ações: errar a senha três vezes, entrar, criar uma conta, colocá-la no grupo Administradores, criar uma tarefa agendada e instalar um serviço de teste. Escreva um roteiro PowerShell que extraia esses eventos e produza uma linha do tempo em CSV. Entregue o roteiro, o CSV e uma tabela que liga cada ação ao ID de evento, ao campo decisivo e ao que faltaria se a auditoria estivesse no padrão.",
    mastery: [
      "Explica por que um administrador ainda precisa confirmar uma elevação.",
      "Traduz uma sequência de eventos em uma história com hora, conta e processo.",
      "Lista os pontos de inicialização automática e justifica cada entrada.",
      "Escreve uma consulta que acha falhas de logon seguidas de sucesso.",
    ],
    selfCheck: [
      {
        question:
          "O mesmo usuário aparece em vários eventos 4624 por minuto num servidor de arquivos. É invasão?",
        answer:
          "Pode ser normal. Logon do tipo 3 é acesso pela rede, e cada abertura de compartilhamento pode gerar um. O que levanta suspeita é origem nova, horário incomum, conta de serviço usada de uma estação ou uma rajada de falhas antes do sucesso. Compare com a linha de base.",
      },
      {
        question: "O evento 1102 aparece no log de segurança. O que ele indica?",
        answer:
          "Que o log de auditoria foi limpo e qual conta fez isso. Raramente há motivo legítimo fora de uma manutenção planejada, então ele merece alerta. Se os eventos já saíam para um coletor central, a história anterior continua disponível lá.",
      },
      {
        question: "Conta de administrador local com a mesma senha em todas as estações é problema?",
        answer:
          "É um dos piores. Quem obtém a credencial em uma máquina passa a entrar em todas. O Windows LAPS resolve ao gerar e trocar uma senha diferente por máquina, guardada no diretório com acesso controlado.",
      },
    ],
  }),

  defineTopic("cs-python-e-bash", {
    summary:
      "Escrever scripts pequenos e confiáveis para coletar, filtrar e cruzar dados, com entrada validada, erro tratado e sem criar uma falha nova.",
    why: "Segurança tem muita tarefa repetida: ler mil linhas de log, conferir cem máquinas, comparar duas listas. Quem automatiza isso ganha tempo para pensar. E quem escreve código entende melhor o código dos outros, inclusive a ferramenta que está prestes a rodar. Um script descuidado, porém, vaza senha no histórico ou apaga a evidência.",
    subtopics: [
      {
        id: "cs-python-e-bash--bash-seguro",
        text: "Bash que falha cedo: `set -euo pipefail`, variáveis entre aspas, `mktemp` e `trap` para limpar. Passar o ShellCheck antes de confiar",
      },
      {
        id: "cs-python-e-bash--pipelines-de-texto",
        text: "Pipelines de texto: filtrar, contar e ordenar log com `grep`, `awk`, `sort` e `uniq -c`; tratar JSON com `jq` em vez de recortar no braço",
      },
      {
        id: "cs-python-e-bash--python-base-para-seguranca",
        text: "Python para o dia a dia: funções, dicionários e conjuntos, `pathlib`, `csv`, `json`, `re`, `datetime` com fuso e `argparse` para uma linha de comando decente",
      },
      {
        id: "cs-python-e-bash--subprocess-sem-injecao",
        text: "Chamar programas sem injeção: `subprocess.run` com lista de argumentos e `check=True`, nunca `shell=True` com texto vindo de fora",
      },
      {
        id: "cs-python-e-bash--rede-com-python",
        text: "Rede com Python: `socket` com tempo limite, `ipaddress` para validar faixa e biblioteca HTTP que confere certificado. Desligar a verificação de TLS esconde o problema",
      },
      {
        id: "cs-python-e-bash--segredos-e-aleatoriedade",
        text: "Segredos e acaso: `secrets` para token, `random` só para simulação; ler credencial de variável de ambiente ou cofre, nunca de literal no código ou de argumento visível em `ps`",
      },
      {
        id: "cs-python-e-bash--dados-nao-confiaveis",
        text: "Entrada não confiável: nada de `eval`, `pickle` de origem desconhecida ou caminho montado com texto do usuário. Validar tipo, tamanho e faixa antes de usar",
      },
      {
        id: "cs-python-e-bash--testes-e-reproducao",
        text: "Testes e reprodução: `pytest` com amostra pequena de log, ambiente virtual, versões fixadas e código no Git. Script sem teste vira resultado sem prova",
      },
      {
        id: "cs-python-e-bash--escopo-no-codigo",
        text: "Escopo no código: lista de alvos permitidos, limite de velocidade, modo de simulação e registro do que foi feito. O script se recusa a sair do laboratório",
      },
    ],
    tools: ["Python 3 com ambiente virtual", "ShellCheck", "`jq`", "`pytest`", "Git"],
    resources: [
      {
        kind: "documentacao",
        title: "Tutorial oficial do Python em português",
        url: "https://docs.python.org/pt-br/3/tutorial/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo subprocess",
        url: "https://docs.python.org/pt-br/3/library/subprocess.html",
        free: true,
        lang: "pt-BR",
        note: "Leia a seção de considerações de segurança.",
      },
      {
        kind: "documentacao",
        title: "Python: considerações de segurança da biblioteca padrão",
        url: "https://docs.python.org/pt-br/3/library/security_warnings.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual do Bash",
        url: "https://www.gnu.org/software/bash/manual/bash.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT Missing Semester: ferramentas de shell e scripts",
        url: "https://missing.csail.mit.edu/2020/shell-tools/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o esqueleto e os testes, e escreva você a parte que decide. Revise em especial chamadas de sistema, caminhos de arquivo e tratamento de erro, onde ela costuma cortar caminho com `shell=True` ou `except` vazio. Rode primeiro em cópia dos dados e dentro do laboratório.",
      prompt:
        "Escreva comigo um script defensivo em Python para uso no meu laboratório.\n\nTarefa do script: [ex.: ler o log de autenticação do SSH e listar origens com falhas seguidas de sucesso]. Entrada: [formato, com 5 linhas de exemplo anonimizadas]. Saída: [CSV ou JSON, com colunas]. Ambiente: Python [versão], só biblioteca padrão [ou liste as permitidas].\n\nRegras:\n1. Antes do código, diga as premissas sobre o formato e pergunte o que estiver ambíguo.\n2. Use `argparse`, funções pequenas, tipos anotados e erros com mensagem clara. Nada de `shell=True`, `eval` ou `except` vazio.\n3. Linha que não casa com o formato deve ser contada e relatada, nunca ignorada em silêncio.\n4. Entregue também testes com `pytest`: caso normal, linha quebrada, arquivo vazio e fuso horário.\n5. No fim, liste as limitações do método e um caso em que ele daria falso positivo.\nNão inclua nenhuma função que acesse máquina fora de uma lista de alvos que eu informe.",
    },
    challenge:
      "Escreva uma ferramenta de linha de comando em Python que lê um log de autenticação do seu laboratório e aponta: origens com muitas falhas, falhas seguidas de sucesso na mesma conta e contas que nunca tinham aparecido. Ela aceita arquivo e limite por argumento, sai em CSV, conta as linhas que não entendeu e tem ao menos seis testes com `pytest`. Faça também a versão mínima em Bash de uma das perguntas e compare as duas numa tabela: tamanho, clareza, erros tratados e em que momento a versão em Python passou a valer a pena.",
    mastery: [
      "Escreve um script que falha com mensagem clara em vez de seguir com dado errado.",
      "Explica por que `shell=True` com texto do usuário permite injeção de comando.",
      "Cobre o caso estranho com teste antes de confiar no resultado.",
      "Lê um script de terceiro e diz o que ele acessa e altera antes de rodar.",
    ],
    selfCheck: [
      {
        question: "Qual o problema de montar um comando juntando texto e chamar com `shell=True`?",
        answer:
          "O shell interpreta caracteres especiais. Se o nome de arquivo ou o endereço vier de fora, parte dele pode virar outro comando. Com uma lista de argumentos e sem shell, o valor chega inteiro ao programa, como dado. Validar a entrada continua necessário, porque o próprio programa chamado pode ter opções perigosas.",
      },
      {
        question: "Por que não usar `random` para gerar um token de sessão?",
        answer:
          "Porque ele foi feito para simulação, e seu estado pode ser previsto a partir de saídas anteriores. O módulo `secrets` usa a fonte de aleatoriedade do sistema operacional, adequada a segredos. A diferença não aparece no teste, só no ataque.",
      },
    ],
  }),

  defineTopic("cs-como-a-web-funciona", {
    summary:
      "O caminho de uma requisição, do navegador ao banco e de volta: HTTP, cookies, sessão, origem, API e o que cada parte confia que a outra fez.",
    why: "Toda falha web nasce de uma confiança mal colocada: o servidor acreditou no navegador, o navegador acreditou no servidor ou os dois acharam que o outro conferia. Só enxerga isso quem sabe o que realmente trafega. Antes de aprender XSS ou injeção, é preciso ler uma requisição crua e dizer o que nela é controlado pelo usuário: quase tudo.",
    subtopics: [
      {
        id: "cs-como-a-web-funciona--requisicao-e-resposta",
        text: "Requisição e resposta HTTP: método, caminho, cabeçalhos e corpo; códigos 2xx, 3xx, 4xx e 5xx. A diferença entre 401 (não autenticado) e 403 (sem permissão)",
      },
      {
        id: "cs-como-a-web-funciona--metodos-e-seguranca",
        text: "Métodos: `GET` não deve mudar estado, `POST`, `PUT`, `PATCH` e `DELETE` mudam. Efeito colateral em `GET` abre problema com cache, histórico e requisição forjada",
      },
      {
        id: "cs-como-a-web-funciona--cookies-e-atributos",
        text: "Cookies: `HttpOnly` impede leitura por JavaScript, `Secure` exige HTTPS e `SameSite` limita o envio entre sites. Escopo de domínio amplo demais entrega o cookie a subdomínios",
      },
      {
        id: "cs-como-a-web-funciona--sessao-e-token",
        text: "Sessão no servidor e token assinado: onde fica o estado, como se revoga e o que acontece se vazar. Identificador de sessão precisa mudar após o login",
      },
      {
        id: "cs-como-a-web-funciona--origem-e-cors",
        text: "Origem é esquema, host e porta. A política de mesma origem impede um site de ler a resposta de outro; CORS é a exceção que o servidor concede, não um firewall",
      },
      {
        id: "cs-como-a-web-funciona--cliente-nunca-e-confiavel",
        text: "O cliente nunca é confiável: campo oculto, validação em JavaScript, cabeçalho e cookie podem ser alterados. Toda regra que importa se repete no servidor",
      },
      {
        id: "cs-como-a-web-funciona--apis-e-json",
        text: "APIs: REST e JSON, autenticação por token, identificadores no caminho e erros que falam demais. A tela esconder um botão não impede a chamada",
      },
      {
        id: "cs-como-a-web-funciona--observar-com-devtools-e-proxy",
        text: "Observar com as ferramentas do navegador e um proxy local (Burp Suite ou ZAP): ver, repetir e alterar uma requisição da aplicação de laboratório",
      },
    ],
    tools: [
      "Ferramentas de desenvolvedor do navegador",
      "Burp Suite Community ou ZAP",
      "`curl`",
      "OWASP Juice Shop em rede isolada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: HTTP em português",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: uso de cookies",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: política de mesma origem",
        url: "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9110: semântica do HTTP",
        url: "https://www.rfc-editor.org/info/rfc9110/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ZAP: primeiros passos",
        url: "https://www.zaproxy.org/getting-started/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para interrogar uma requisição: quem controla cada campo e o que o servidor deveria conferir. Ela explica bem o protocolo e erra detalhes de comportamento de navegador, que mudam; confirme no MDN e com um teste no laboratório. Tire tokens e cookies reais antes de colar.",
      prompt:
        "Me ensine a ler esta troca HTTP da minha aplicação de laboratório ([nome do alvo de treino]). Os segredos já foram trocados por valores falsos.\n\n```http\n[cole a requisição]\n```\n```http\n[cole a resposta]\n```\n\nTarefa:\n1. Explique linha a linha, em uma frase cada, o que é e quem controla o valor (usuário, navegador ou servidor).\n2. Liste cada decisão de segurança que o servidor parece tomar com base em dado controlado pelo cliente.\n3. Avalie os atributos do cookie e os cabeçalhos de segurança: o que está presente, o que falta e que falha isso permitiria. Não sugira payload.\n4. Para cada problema, diga onde a correção mora (servidor, configuração ou navegador) e como eu testo que funcionou.\n5. Faça 3 perguntas para conferir se entendi.\nRegras: separe o que a troca prova do que é suposição. Se algo depende do navegador, diga e aponte a página do MDN.",
    },
    challenge:
      "Escolha três ações da OWASP Juice Shop no seu laboratório: criar conta, entrar e pôr um item na cesta. Para cada uma, registre a requisição e a resposta e monte uma tabela com cada campo, quem o controla, o que o servidor deveria conferir e o que aconteceria se não conferisse. Desenhe o caminho completo da ação de login, do clique ao cookie. Por fim, escreva um servidor mínimo (qualquer linguagem) que crie sessão com `HttpOnly`, `Secure` e `SameSite` e troque o identificador depois do login, com um teste que prove cada atributo.",
    mastery: [
      "Lê uma requisição crua e aponta cada valor controlado pelo usuário.",
      "Explica o que cada atributo de cookie impede e o que não impede.",
      "Mostra por que esconder um botão na tela não protege a operação.",
      "Diz quando um erro de CORS é proteção e quando é configuração errada.",
    ],
    selfCheck: [
      {
        question:
          "A política de mesma origem impede que outro site envie uma requisição ao meu servidor?",
        answer:
          "Não. Ela impede, por padrão, que o outro site leia a resposta. Muitas requisições simples ainda são enviadas, e o cookie pode ir junto conforme o `SameSite`. É por isso que existe defesa específica contra requisição forjada, com token e conferência de origem.",
      },
      {
        question: 'A API devolve 200 com a mensagem "não autorizado" no corpo. Qual o problema?',
        answer:
          "O código diz sucesso, então proxies, monitoramento e outros sistemas tratam como sucesso. Alertas de tentativa negada deixam de disparar. O certo é 401 quando falta autenticação e 403 quando falta permissão, com uma mensagem que não revele detalhes internos.",
      },
    ],
  }),

  defineTopic("cs-c-memoria-e-arquitetura", {
    summary:
      "O que acontece abaixo da linguagem: registradores, pilha, heap e ponteiros em C, com o depurador aberto e as proteções do compilador ligadas.",
    why: "Falhas de memória estão por trás de muitas vulnerabilidades graves em navegadores, sistemas e equipamentos de rede. Para entender um alerta desses, decidir a urgência ou escrever a correção, é preciso saber o que é um buffer, onde mora o endereço de retorno e por que a linguagem não avisou. É também a base da análise de binários e de malware, mais adiante.",
    subtopics: [
      {
        id: "cs-c-memoria-e-arquitetura--como-a-cpu-executa",
        text: "Como a CPU executa: registradores, ponteiro de instrução, ponteiro de pilha e o ciclo buscar, decodificar e executar. Endianness na leitura de um valor na memória",
      },
      {
        id: "cs-c-memoria-e-arquitetura--mapa-de-memoria",
        text: "Mapa de um processo: código, dados, heap, bibliotecas e pilha, com permissões de leitura, escrita e execução. Ver em `/proc/<pid>/maps`",
      },
      {
        id: "cs-c-memoria-e-arquitetura--pilha-e-chamadas",
        text: "Pilha e chamada de função: quadro, variáveis locais, parâmetros e endereço de retorno. Acompanhar no GDB a entrada e a saída de uma função",
      },
      {
        id: "cs-c-memoria-e-arquitetura--ponteiros-e-strings",
        text: "Ponteiros, vetores e strings em C: tamanho não viaja com o ponteiro, o byte zero encerra a string e a linguagem não confere limite",
      },
      {
        id: "cs-c-memoria-e-arquitetura--heap-e-tempo-de-vida",
        text: "Heap e tempo de vida: `malloc`, `free`, vazamento, uso após liberação e liberação dupla. Quem é dono da memória precisa estar escrito no código",
      },
      {
        id: "cs-c-memoria-e-arquitetura--classes-de-falha",
        text: "Classes de falha e sua causa: escrita fora do limite, estouro de inteiro no cálculo de tamanho, uso após liberação e string de formato vinda do usuário. A correção de cada uma",
      },
      {
        id: "cs-c-memoria-e-arquitetura--ferramentas-que-acham",
        text: "Ferramentas que acham cedo: avisos do compilador, AddressSanitizer e UndefinedBehaviorSanitizer, Valgrind e análise estática. Rodar no teste, não só na depuração",
      },
      {
        id: "cs-c-memoria-e-arquitetura--mitigacoes-do-compilador",
        text: "Mitigações: canário de pilha, pilha não executável, ASLR com PIE e `FORTIFY_SOURCE`. Elas dificultam o abuso, mas não consertam o defeito; linguagem com segurança de memória evita a classe",
      },
    ],
    tools: [
      "GCC ou Clang com `-Wall -Wextra -g`",
      "GDB",
      "AddressSanitizer e Valgrind",
      "Compiler Explorer e Python Tutor para visualizar",
    ],
    resources: [
      {
        kind: "curso",
        title: "pwn.college: Computing 101",
        url: "https://pwn.college/computing-101/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "CS50 (Harvard): C e memória",
        url: "https://cs50.harvard.edu/x/",
        free: true,
        lang: "en",
        note: "As semanas sobre C, vetores e memória bastam para este tópico.",
      },
      {
        kind: "livro-livre",
        title: "Operating Systems: Three Easy Pieces",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
        free: true,
        lang: "en",
        note: "Leia a parte de virtualização de memória.",
      },
      {
        kind: "documentacao",
        title: "Clang: AddressSanitizer",
        url: "https://clang.llvm.org/docs/AddressSanitizer.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Python Tutor: visualizar pilha e ponteiros em C",
        url: "https://pythontutor.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para prever o conteúdo da pilha e compare com o GDB: quando os dois discordam, o depurador está certo e você aprendeu algo. Use-a para revisar código seu em busca de erro de tamanho e de tempo de vida, sempre confirmando com o AddressSanitizer. O objetivo é achar e corrigir, não abusar.",
      prompt:
        "Revise este trecho de C que eu escrevi para estudar segurança de memória. Quero entender o defeito e corrigi-lo.\n\nCompilador e opções: [ex.: gcc com -Wall -Wextra -g -fsanitize=address]. Arquitetura: [x86-64 ou ARM64]. Saída da ferramenta, se houver:\n```text\n[cole aqui]\n```\nCódigo:\n```c\n[cole aqui]\n```\n\nTarefa:\n1. Explique o que cada variável ocupa (pilha, heap ou dados) e quanto tempo vive.\n2. Aponte cada leitura ou escrita que pode sair do limite, cada conta de tamanho que pode estourar e cada uso após liberação. Cite a linha e o valor de entrada que provoca o problema.\n3. Mostre a correção mínima e uma versão melhor, com o tamanho sempre junto do ponteiro.\n4. Escreva um teste que falha com o código antigo e passa com o novo, usando o AddressSanitizer.\n5. Diga qual mitigação do compilador reduziria o dano e por que ela não substitui a correção.\nRegras: não escreva exploit. Se a conclusão depender da arquitetura ou da otimização, diga.",
    },
    challenge:
      "Escreva quatro programas pequenos em C, cada um com um defeito clássico: escrita fora do limite, uso após liberação, estouro de inteiro no cálculo de tamanho e leitura de string sem terminador. Para cada um, entregue a saída do AddressSanitizer ou do UndefinedBehaviorSanitizer, uma explicação de meia página com o desenho da memória no momento do erro, a correção e um teste que falha antes e passa depois. Feche com uma tabela de quais avisos o compilador já dava e quais só a execução mostrou.",
    mastery: [
      "Desenha a pilha de uma chamada e aponta o endereço de retorno.",
      "Lê um relatório do AddressSanitizer e chega à linha culpada.",
      "Corrige um estouro de buffer sem trocar por um corte silencioso de dados.",
      "Explica o que ASLR, canário e pilha não executável dificultam e o que não resolvem.",
    ],
    selfCheck: [
      {
        question: "O programa roda sem erro. Isso prova que não há acesso fora do limite?",
        answer:
          "Não. Escrever fora do limite é comportamento indefinido: pode parecer funcionar, corromper outra variável ou falhar só em outra máquina. Por isso se testa com AddressSanitizer e entradas de tamanho extremo, em vez de confiar na execução normal.",
      },
      {
        question: "Por que trocar `strcpy` por `strncpy` nem sempre conserta?",
        answer:
          "Porque `strncpy` não garante o byte zero no fim quando a origem é maior que o limite, e aí a próxima leitura passa do ponto. Também pode cortar o dado sem avisar. O conserto certo confere o tamanho antes, trata o caso de não caber e garante o terminador.",
      },
    ],
  }),
];
