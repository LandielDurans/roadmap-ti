import type { Role } from "@/domain/content";

// Oito portas de entrada e especialidades. Sem remuneração: só o que o cargo faz e como se preparar.
export const ROLES: Role[] = [
  {
    id: "cs-analista-soc-junior",
    name: "Analista de SOC Júnior",
    tag: "Monitoramento / Triagem",
    description:
      "Acompanha alertas, separa ruído de ameaça, junta evidência, registra a decisão e escala o que é incidente. É a entrada mais comum na área e ensina, na prática, como redes, Windows, Linux e identidade aparecem nos logs. Pode envolver turno.",
    coreTopicIds: [
      "cs-redes-tcp-ip",
      "cs-windows-para-seguranca",
      "cs-linux-para-seguranca",
      "cs-logs-e-siem",
      "cs-soc-e-triagem",
      "cs-engenharia-de-deteccao",
    ],
    portfolioProjectIds: ["cs-p01-laboratorio-em-casa", "cs-p05-mini-soc"],
    entryTips: [
      "Mostre dez alertas triados no seu mini SOC, com evidência, decisão e o que faria diferente: é uma amostra fiel do trabalho.",
      "Treine em voz alta: o que você confere, e em que ordem, num login suspeito, num e-mail denunciado e num processo estranho.",
      "Saiba explicar um falso positivo que você encontrou e como ajustou a regra sem perder a detecção.",
    ],
  },
  {
    id: "cs-analista-de-resposta-e-forense",
    name: "Analista de Resposta a Incidentes e Forense",
    tag: "DFIR",
    description:
      "Entra quando o alerta vira incidente: contém, investiga, preserva evidência, reconstrói a linha do tempo e ajuda a voltar ao normal. Pede calma, registro rigoroso e boa conversa com gestão, jurídico e comunicação. Costuma vir depois de um tempo em SOC ou infraestrutura.",
    coreTopicIds: [
      "cs-resposta-a-incidentes",
      "cs-forense-digital",
      "cs-threat-hunting",
      "cs-logs-e-siem",
      "cs-movimento-lateral-e-persistencia",
      "cs-relatorio-e-comunicacao",
    ],
    portfolioProjectIds: ["cs-p05-mini-soc", "cs-p06-dominio-atacado-e-defendido"],
    entryTips: [
      "Publique um relatório de incidente simulado com linha do tempo, contenção e lições, e a evidência que sustenta cada afirmação.",
      "Explique por que a ordem de coleta importa e o que se perde ao desligar a máquina cedo demais.",
      "Pratique o resumo de cinco linhas para a direção; escrever claro sob pressão pesa tanto quanto a técnica.",
    ],
  },
  {
    id: "cs-pentester-junior",
    name: "Pentester Júnior, com caminho para Red Team",
    tag: "Ofensiva autorizada",
    description:
      "Testa redes, aplicações e APIs dentro de escopo e autorização por escrito, prova o impacto com o mínimo de invasão e entrega relatório com correção. Boa parte do tempo é preparação, registro e escrita. Red team é um passo posterior, que exige entender também a defesa.",
    coreTopicIds: [
      "cs-etica-lei-e-autorizacao",
      "cs-metodologia-de-pentest",
      "cs-varredura-e-enumeracao",
      "cs-exploracao-em-laboratorio",
      "cs-escalacao-de-privilegios",
      "cs-owasp-top-10",
      "cs-active-directory",
      "cs-relatorio-e-comunicacao",
    ],
    portfolioProjectIds: [
      "cs-p03-pentest-de-laboratorio",
      "cs-p04-auditoria-de-aplicacao-web",
      "cs-p06-dominio-atacado-e-defendido",
    ],
    entryTips: [
      "Leve um relatório completo de máquina de treino: ele mostra método, escrita e correção melhor que uma lista de ferramentas.",
      "Saiba explicar a causa de cada falha do seu portfólio e como corrigi-la, sem citar o nome do exploit.",
      "Esteja pronto para a pergunta sobre limite: o que você faz se o alvo sair do escopo ou o serviço cair.",
    ],
  },
  {
    id: "cs-analista-appsec-devsecops",
    name: "Analista de Segurança de Aplicações (AppSec / DevSecOps)",
    tag: "Código / Pipeline",
    description:
      "Trabalha com times de desenvolvimento: modela ameaças, revisa código, cuida das verificações no pipeline, tria achados e cria padrões que evitam a falha na origem. Quem já programa costuma chegar mais rápido, porque ler código é metade do trabalho.",
    coreTopicIds: [
      "cs-como-a-web-funciona",
      "cs-owasp-top-10",
      "cs-injecoes",
      "cs-autenticacao-e-acesso-na-web",
      "cs-seguranca-de-apis",
      "cs-modelagem-de-ameacas",
      "cs-revisao-de-codigo-e-devsecops",
      "cs-cadeia-de-suprimentos",
    ],
    portfolioProjectIds: ["cs-p04-auditoria-de-aplicacao-web"],
    entryTips: [
      "Mostre uma falha corrigida no código com teste que falha antes e passa depois; é a prova que o time de desenvolvimento respeita.",
      "Conte como você reduziu alarme falso num pipeline e que critério usou para bloquear ou deixar passar.",
      "Treine explicar um risco a quem escreveu o código sem soar como fiscal.",
    ],
  },
  {
    id: "cs-analista-de-infra-e-nuvem",
    name: "Analista de Segurança de Infraestrutura e Nuvem",
    tag: "Identidade / Rede / Cloud",
    description:
      "Cuida da base: identidade, segmentação, hardening, correções, nuvem e contêineres. Automatiza a configuração segura e acompanha os desvios. É um caminho natural para quem vem de suporte, redes ou administração de sistemas.",
    coreTopicIds: [
      "cs-identidade-e-acesso",
      "cs-hardening",
      "cs-firewall-segmentacao-e-vpn",
      "cs-vulnerabilidades-cve-e-cvss",
      "cs-seguranca-em-nuvem",
      "cs-conteineres-e-kubernetes",
      "cs-active-directory",
    ],
    portfolioProjectIds: ["cs-p02-servidor-endurecido", "cs-p06-dominio-atacado-e-defendido"],
    entryTips: [
      "Publique o playbook que endurece um servidor, com a medição antes e depois e a lista de exceções justificadas.",
      "Explique como você priorizou correções com CVSS, EPSS, KEV e exposição, e o que decidiu adiar.",
      "Se vem de suporte ou redes, traduza sua experiência: controle de mudança, inventário e atendimento já são segurança.",
    ],
  },
  {
    id: "cs-analista-grc",
    name: "Analista de Governança, Riscos e Conformidade (GRC)",
    tag: "Normas / LGPD / Risco",
    description:
      "Liga a técnica à decisão: mapeia riscos, traduz norma e lei em controle, acompanha auditoria, fornecedor, política e indicador. Recebe bem quem vem de direito, administração, auditoria ou qualidade, desde que aprenda o básico técnico para não assinar o que não entende.",
    coreTopicIds: [
      "cs-etica-lei-e-autorizacao",
      "cs-panorama-da-ciberseguranca",
      "cs-modelagem-de-ameacas",
      "cs-governanca-riscos-e-normas",
      "cs-relatorio-e-comunicacao",
      "cs-exercicios-de-crise",
    ],
    portfolioProjectIds: ["cs-p02-servidor-endurecido", "cs-p08-exercicio-de-crise-nacional"],
    entryTips: [
      "Monte um registro de riscos de uma organização fictícia que ligue ameaça, controle técnico, requisito de norma e evidência.",
      "Mostre que você sabe testar um controle, e não só ler a política: diga que evidência pediria e como a conferiria.",
      "Leia a LGPD e a resolução da ANPD sobre comunicação de incidentes direto na fonte e resuma em uma página.",
    ],
  },
  {
    id: "cs-analista-de-inteligencia-e-defesa",
    name: "Analista de Inteligência de Ameaças e Defesa Cibernética",
    tag: "CTI / CTIR Gov / Defesa",
    description:
      "Acompanha adversários, avalia fontes, escreve com grau de confiança e orienta detecção e decisão. Existe em empresas, no CERT.br, no CTIR Gov, em setores de infraestrutura crítica e na defesa cibernética militar. Pede leitura constante, inglês e escrita honesta.",
    coreTopicIds: [
      "cs-apts-e-operacoes-de-estado",
      "cs-inteligencia-de-ameacas",
      "cs-engenharia-de-deteccao",
      "cs-infraestrutura-critica-e-ot",
      "cs-defesa-cibernetica-nacional",
      "cs-exercicios-de-crise",
    ],
    portfolioProjectIds: ["cs-p07-relatorio-de-inteligencia", "cs-p08-exercicio-de-crise-nacional"],
    entryTips: [
      "Leve um dossiê curto feito só com fontes públicas, com fato, avaliação e suposição separados e atribuição escrita como “atribuído por X”.",
      "Transforme um relatório público em três recomendações de detecção que um SOC consiga aplicar na mesma semana.",
      "Para órgão público e Forças Armadas, o ingresso segue edital, seleção ou designação própria: acompanhe as páginas oficiais e confira os requisitos antes de se planejar.",
    ],
  },
  {
    id: "cs-pesquisador-de-vulnerabilidades",
    name: "Pesquisador(a) de Vulnerabilidades e Malware",
    tag: "Binários / Fuzzing / Reversa",
    description:
      "Encontra falhas novas, analisa amostras em ambiente isolado, escreve ferramentas e trabalha com fabricantes na correção. É uma especialidade de fundo, com curva longa: C, assembly e sistemas operacionais vêm antes de qualquer resultado.",
    coreTopicIds: [
      "cs-c-memoria-e-arquitetura",
      "cs-assembly-e-depuracao",
      "cs-engenharia-reversa",
      "cs-corrupcao-de-memoria-e-mitigacoes",
      "cs-fuzzing-e-pesquisa-de-falhas",
      "cs-analise-de-malware",
      "cs-bug-bounty-e-divulgacao-responsavel",
    ],
    portfolioProjectIds: ["cs-p09-fuzzing-em-alvo-proprio", "cs-p10-red-team-de-assistente"],
    entryTips: [
      "Faça fuzzing de um projeto aberto pequeno, relate a falha com teste e correção e acompanhe até ela ser aceita.",
      "Publique a análise de um desafio do pwn.college ou de outra plataforma que permita, explicando a classe da falha e a mitigação.",
      "Mostre cuidado no relato: divulgação coordenada, nenhum exploit pronto contra alvo real e respeito ao prazo do fabricante.",
      "Se quiser pesquisar sistemas com IA, leve o red team do seu próprio assistente: plano por categoria, taxa medida com repetição e reteste dizem mais que a captura de uma resposta estranha.",
    ],
  },
];
