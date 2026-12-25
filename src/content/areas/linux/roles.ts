import type { Role } from "@/domain/content";

// Oito portas de entrada e especialidades. Sem remuneração: só o que o cargo faz e como se preparar.
export const ROLES: Role[] = [
  {
    id: "lx-suporte-e-infraestrutura-junior",
    name: "Analista de Suporte e Infraestrutura Júnior",
    tag: "Porta de entrada",
    description:
      "Atende chamados, cria contas, confere backup, acompanha alertas e resolve o que já tem procedimento escrito. Costuma misturar Linux, Windows e rede. É onde se aprende a conversar com usuário, registrar o que fez e pedir ajuda na hora certa.",
    coreTopicIds: [
      "lx-terminal-e-shell",
      "lx-usuarios-e-grupos",
      "lx-permissoes",
      "lx-servicos-com-systemd",
      "lx-diagnostico-de-rede",
      "lx-logs-e-journal",
    ],
    portfolioProjectIds: ["lx-p01-laboratorio-e-caderno", "lx-p02-caixa-de-ferramentas-em-shell"],
    entryTips: [
      "Leve o caderno do laboratório: um procedimento claro, com como desfazer, mostra mais que uma lista de comandos conhecidos.",
      "Treine dizer em voz alta o que você confere primeiro quando alguém relata “o sistema não abre”.",
      "Conte um chamado ou defeito que você não resolveu sozinho e o que levou pronto para quem ajudou.",
    ],
  },
  {
    id: "lx-administrador-linux",
    name: "Administrador de Sistemas Linux",
    tag: "SysAdmin",
    description:
      "Responde pelos servidores do começo ao fim: instala, atualiza, protege, mede, faz backup e recupera. Planeja mudança, executa fora do horário quando precisa e deixa escrito. Em empresa pequena faz tudo; em empresa grande cuida de uma parte com muita gente dependendo dela.",
    coreTopicIds: [
      "lx-lvm",
      "lx-backup-e-restauracao",
      "lx-configurar-a-rede",
      "lx-ssh",
      "lx-selinux",
      "lx-desempenho",
      "lx-recuperacao-de-desastre",
    ],
    portfolioProjectIds: ["lx-p04-servidor-de-arquivos", "lx-p05-site-no-ar", "lx-p07-dia-de-pane"],
    entryTips: [
      "Mostre um backup restaurado, com tempo medido. Quase todo candidato fala de backup; poucos mostram a volta.",
      "Saiba recuperar uma máquina que não liga sem consultar nada nos primeiros passos: é pergunta clássica e situação real.",
      "RHCSA ou LPIC-1 ajudam a passar pela triagem; o relatório do dia de pane ajuda a passar pela entrevista.",
    ],
  },
  {
    id: "lx-devops-junior",
    name: "Engenheiro DevOps Júnior",
    tag: "Automação / Entrega",
    description:
      "Encurta o caminho entre o código e o servidor: automatiza configuração, mantém a esteira de publicação, empacota aplicações em contêiner e ajuda os times a enxergar o que está no ar. Boa parte do trabalho é Linux, script e leitura de log de outra pessoa.",
    coreTopicIds: [
      "lx-scripts-robustos",
      "lx-conteineres-com-podman",
      "lx-namespaces-e-cgroups",
      "lx-ansible",
      "lx-ansible-em-equipe",
      "lx-servidor-web-e-proxy",
    ],
    portfolioProjectIds: [
      "lx-p03-servico-que-se-recupera",
      "lx-p05-site-no-ar",
      "lx-p08-parque-como-codigo",
    ],
    entryTips: [
      "Mostre a segunda execução do playbook com `changed=0` e explique por que isso importa.",
      "Saiba explicar o que é um contêiner com `namespaces` e `cgroups`, sem usar a palavra “leve”.",
      "Peça a alguém para clonar seu repositório e subir o projeto só com o README, e corrija onde a pessoa travar.",
    ],
  },
  {
    id: "lx-sre-em-formacao",
    name: "SRE em formação",
    tag: "Confiabilidade",
    description:
      "Trata operação como problema de engenharia: define o que é estar funcionando, mede, automatiza a tarefa repetida, participa do plantão e escreve relatório sem procurar culpado. Costuma vir depois de um tempo como administrador ou desenvolvedor.",
    coreTopicIds: [
      "lx-metricas-e-alertas",
      "lx-desempenho",
      "lx-strace-perf-e-ebpf",
      "lx-operacao-e-incidentes",
      "lx-recuperacao-de-desastre",
      "lx-scripts-robustos",
    ],
    portfolioProjectIds: [
      "lx-p06-servidor-vigiado",
      "lx-p07-dia-de-pane",
      "lx-p08-parque-como-codigo",
    ],
    entryTips: [
      "Leve um relatório de incidente do seu laboratório com linha do tempo e ação de prevenção que você de fato implementou.",
      "Prepare-se para programar: a entrevista costuma pedir um script ou programa pequeno além de diagnóstico.",
      "Explique um alerta que você apagou e por que o serviço ficou melhor sem ele.",
    ],
  },
  {
    id: "lx-engenheiro-de-nuvem-junior",
    name: "Engenheiro de Nuvem Júnior",
    tag: "Cloud",
    description:
      "Monta e mantém servidores, redes e armazenamento em provedor de nuvem, quase sempre por código. O sistema debaixo continua sendo Linux: quem sabe ler boot, disco, rota e permissão resolve o que o painel do provedor não explica.",
    coreTopicIds: [
      "lx-linux-na-nuvem",
      "lx-maquinas-virtuais-e-cloud-init",
      "lx-tcp-ip-para-administradores",
      "lx-roteamento-e-vpn",
      "lx-ansible",
      "lx-metricas-e-alertas",
    ],
    portfolioProjectIds: ["lx-p05-site-no-ar", "lx-p08-parque-como-codigo"],
    entryTips: [
      "Crie e destrua o ambiente inteiro por código e mostre que nada ficou para trás na conta.",
      "Saiba dizer por que uma máquina na nuvem não responde: grupo de segurança, rota, firewall local ou serviço, nessa ordem e com o teste de cada um.",
      "Depois da base de Linux, escolha um provedor e estude a certificação de entrada dele; dois ao mesmo tempo confundem.",
    ],
  },
  {
    id: "lx-analista-de-seguranca-linux",
    name: "Analista de Segurança de Servidores Linux",
    tag: "Endurecimento / Auditoria",
    description:
      "Define e confere a configuração segura dos servidores, cuida de correções, contas, SELinux ou AppArmor e trilha de auditoria, e ajuda a investigar quando algo sai do normal. Trabalha entre a infraestrutura e o time de segurança.",
    coreTopicIds: [
      "lx-endurecimento",
      "lx-selinux",
      "lx-apparmor-e-isolamento",
      "lx-pam-e-contas-centralizadas",
      "lx-auditoria-e-integridade",
      "lx-cifragem-e-assinaturas",
    ],
    portfolioProjectIds: ["lx-p06-servidor-vigiado", "lx-p05-site-no-ar"],
    entryTips: [
      "Mostre um servidor com SELinux em `enforcing` rodando um serviço fora do padrão e a negação que levou a cada ajuste.",
      "Leve uma exceção ao guia de endurecimento justificada por escrito: saber o que não aplicar também é o trabalho.",
      "Combine com a área de Cibersegurança deste site, que cobre ataque, detecção e resposta com profundidade.",
    ],
  },
  {
    id: "lx-administrador-de-hospedagem",
    name: "Administrador de Hospedagem e Provedor",
    tag: "Web / DNS / E-mail",
    description:
      "Mantém sites, bancos, DNS e e-mail de muitos clientes no mesmo parque. Vive de migração, certificado, fila de e-mail, disco cheio e cliente que gasta mais do que devia. É uma boa escola de diagnóstico, porque o volume de casos é grande.",
    coreTopicIds: [
      "lx-servidor-web-e-proxy",
      "lx-https-e-certificados",
      "lx-banco-de-dados",
      "lx-dns-dhcp-e-email",
      "lx-resolucao-de-nomes",
      "lx-logs-e-journal",
    ],
    portfolioProjectIds: ["lx-p05-site-no-ar", "lx-p04-servidor-de-arquivos"],
    entryTips: [
      "Migre um site entre dois servidores do laboratório com queda mínima e explique o papel do TTL do DNS nisso.",
      "Entenda SPF, DKIM e DMARC a ponto de ler o cabeçalho de um e-mail recusado e dizer o motivo.",
      "Pratique leitura de log de acesso com filtros: boa parte dos chamados se resolve ali.",
    ],
  },
  {
    id: "lx-consultor-linux",
    name: "Consultor ou prestador de serviço em Linux",
    tag: "Autônomo",
    description:
      "Atende empresas pequenas que não têm administrador: monta servidor, organiza backup, corrige lentidão e deixa documentado. Além da técnica, pede proposta clara, limite do que está incluído e cuidado com acesso e dados do cliente.",
    coreTopicIds: [
      "lx-compartilhar-arquivos",
      "lx-backup-e-restauracao",
      "lx-firewall",
      "lx-roteamento-e-vpn",
      "lx-endurecimento",
      "lx-operacao-e-incidentes",
    ],
    portfolioProjectIds: [
      "lx-p04-servidor-de-arquivos",
      "lx-p05-site-no-ar",
      "lx-p06-servidor-vigiado",
    ],
    entryTips: [
      "Comece por um serviço pequeno e fechado, como organizar e testar o backup, com o entregável escrito antes.",
      "Entregue sempre a documentação e os acessos ao cliente: depender de você não pode ser o modelo de negócio.",
      "Trabalhe com conta própria e registro do que fez, nunca com a senha do dono da empresa.",
    ],
  },
];
