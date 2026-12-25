import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "cs-cv-frente-escolhida",
    group: "curriculo",
    text: "Currículo de uma página voltado a uma frente (defesa, ofensiva autorizada, aplicações, nuvem ou governança), com o cargo pretendido no topo.",
    why: "“Segurança da informação” é amplo demais. Quem tria precisa ver em segundos para qual vaga você serve.",
  },
  {
    id: "cs-cv-laboratorio-como-experiencia",
    group: "curriculo",
    text: "Seção de projetos com o laboratório descrito como trabalho: ambiente, o que você fez, o que mediu e o link. Escreva que é laboratório próprio.",
    why: "Sem experiência formal, laboratório documentado é a sua evidência. Apresentá-lo como se fosse cliente destrói a confiança na primeira pergunta.",
  },
  {
    id: "cs-cv-verbo-ferramenta-resultado",
    group: "curriculo",
    text: "Cada projeto em 2 ou 3 linhas com ação, técnica e resultado que você mediu, como “escrevi e testei oito regras Sigma, com falso positivo documentado”.",
    why: "Resultado que você consegue demonstrar vira assunto da entrevista. Número inventado cai na segunda pergunta.",
  },
  {
    id: "cs-cv-nada-sigiloso",
    group: "curriculo",
    text: "Nenhum nome de cliente, falha não divulgada, endereço interno ou detalhe de incidente real no currículo.",
    why: "Quem expõe o empregador anterior num documento público mostra como trataria o próximo.",
  },
  {
    id: "cs-cv-certificacoes-honestas",
    group: "curriculo",
    text: "Certificações e cursos com nome correto, organização e situação: concluída, em andamento com data ou vencida.",
    why: "A verificação é simples, e inconsistência em segurança pesa mais que a falta do certificado.",
  },
  // --- LinkedIn ---
  {
    id: "cs-li-titulo-especifico",
    group: "linkedin",
    text: "Título com frente e tecnologias que você sabe usar, como “Analista de SOC em formação | Sigma, Wazuh, Windows, Linux”. Sem “hacker” como cargo.",
    why: "O título aparece em toda busca e diz para qual conversa você serve.",
  },
  {
    id: "cs-li-texto-que-ensina",
    group: "linkedin",
    text: "Ao menos dois textos curtos que ensinam algo do seu laboratório, com foco em detecção ou correção, sem mostrar sistema de terceiros.",
    why: "Mostra como você explica e que você entende o limite entre estudo e exposição.",
  },
  {
    id: "cs-li-comunidade",
    group: "linkedin",
    text: "Participação visível em comunidade: evento, grupo de estudo, capítulo da OWASP, time de CTF ou tradução de material aberto.",
    why: "Segurança contrata muito por confiança, e confiança se constrói com gente que já viu você trabalhar.",
  },
  {
    id: "cs-li-exposicao-propria",
    group: "linkedin",
    text: "Faça OSINT de você mesmo e ajuste o perfil: segundo fator ligado, dado pessoal desnecessário removido, nada que entregue detalhe de sistema do empregador.",
    why: "Recrutador da área costuma olhar isso, e golpista também.",
  },
  // --- GitHub ---
  {
    id: "cs-gh-tres-repositorios",
    group: "github",
    text: "Três repositórios fixados que cubram laboratório, defesa e relatório, por exemplo ambiente como código, regras de detecção e pentest de máquina de treino.",
    why: "Poucos projetos completos, dos dois lados do problema, dizem mais que dezenas de scripts soltos.",
  },
  {
    id: "cs-gh-readme-com-escopo",
    group: "github",
    text: "README de cada projeto com objetivo, como reproduzir, resultado, limitações e a frase de escopo: ambiente próprio ou autorizado.",
    why: "Deixar o limite escrito mostra maturidade e evita que o material seja lido como convite a abuso.",
  },
  {
    id: "cs-gh-sem-segredo-no-historico",
    group: "github",
    text: "Busca de segredos rodada em todo o histórico, credenciais encontradas já trocadas, e verificação ligada nos novos envios.",
    why: "Vaga de segurança com chave exposta no próprio repositório encerra a conversa.",
  },
  {
    id: "cs-gh-writeups-permitidos",
    group: "github",
    text: "Writeups só de desafios cuja publicação é permitida, sem flag nem senha, sempre com causa, correção e detecção.",
    why: "Quebrar a regra da plataforma é sinal de que você quebraria a regra de engajamento.",
  },
  {
    id: "cs-gh-nada-perigoso-pronto",
    group: "github",
    text: "Nenhuma ferramenta pronta para abuso, amostra de malware ou dado vazado em repositório público. Amostra se referencia pelo hash.",
    why: "Protege terceiros, protege você e evita suspensão da conta.",
  },
  // --- Candidatura ---
  {
    id: "cs-ca-relatorio-de-amostra",
    group: "candidatura",
    text: "Um relatório de amostra pronto para enviar: pentest de laboratório, incidente simulado ou dossiê de inteligência, com resumo de uma página para a gestão.",
    why: "Escrever é parte grande do trabalho, e quase nenhum candidato leva prova disso.",
  },
  {
    id: "cs-ca-perguntas-da-vaga",
    group: "candidatura",
    text: "Lista dos requisitos da vaga com a evidência que você tem para cada um e a lacuna que admite, com plano para fechá-la.",
    why: "Vira roteiro de estudo e resposta honesta para “você já usou esta ferramenta?”.",
  },
  {
    id: "cs-ca-casos-em-voz-alta",
    group: "candidatura",
    text: "Três casos ensaiados em voz alta, de dois a três minutos: um alerta investigado, uma falha corrigida e um erro seu com o que mudou depois.",
    why: "Entrevista da área costuma ser um caso em aberto. Quem tem método calmo se destaca de quem decora ferramenta.",
  },
  {
    id: "cs-ca-dilema-etico",
    group: "candidatura",
    text: "Resposta pronta e sincera para o dilema ético: o que você faz ao achar uma falha sem autorização, ou ao receber um pedido fora do escopo.",
    why: "É a pergunta que elimina. A organização vai dar acesso privilegiado a quem ela contratar.",
  },
  {
    id: "cs-ca-golpe-de-vaga",
    group: "candidatura",
    text: "Confira a vaga antes de enviar documento ou rodar teste técnico: domínio da empresa, contato por outro canal e execução de código desconhecido só em máquina virtual isolada.",
    why: "Falsas entrevistas com arquivo malicioso são um golpe conhecido, e reconhecê-lo já é uma demonstração prática.",
  },
];
