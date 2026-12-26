import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "lx-cv-cargo-no-topo",
    group: "curriculo",
    text: "Currículo de uma ou duas páginas com o cargo pretendido no topo (suporte, administração Linux, DevOps, nuvem), usando o nome que aparece nas vagas que você quer.",
    why: "Quem faz a triagem procura uma correspondência em segundos. “Profissional de TI” não corresponde a nada.",
  },
  {
    id: "lx-cv-projeto-com-resultado",
    group: "curriculo",
    text: "Cada projeto em duas ou três linhas com o que foi montado, com quê e o resultado medido, como “restaura 20 GB em 14 minutos numa máquina vazia”, com o seu número.",
    why: "Resultado medido por você vira assunto de entrevista. Número copiado cai na segunda pergunta.",
  },
  {
    id: "lx-cv-familias-de-distribuicao",
    group: "curriculo",
    text: "As duas famílias de distribuição que você já administrou, dizendo o que fez em cada uma, em vez de uma fila de logotipos.",
    why: "Muita empresa usa só uma delas. Saber traduzir de uma para a outra tira a dúvida de quem contrata.",
  },
  {
    id: "lx-cv-laboratorio-declarado",
    group: "curriculo",
    text: "Laboratório próprio escrito como laboratório próprio, separado da experiência em empresa.",
    why: "Laboratório bem documentado é evidência válida para vaga de entrada. Disfarçado de emprego, destrói a confiança.",
  },
  {
    id: "lx-cv-certificacao-com-estado",
    group: "curriculo",
    text: "Certificações com nome completo, ano e situação: obtida, com link de verificação, ou em preparação, com a data marcada da prova.",
    why: "O recrutador confere. “Em preparação” sem data costuma ser lido como intenção, não como plano.",
  },

  // --- LinkedIn ---
  {
    id: "lx-in-titulo-especifico",
    group: "linkedin",
    text: "Título com função e foco, como “Administração de servidores Linux, automação com Ansible”, e localização e disponibilidade para remoto preenchidas.",
    why: "É o texto que aparece na busca do recrutador, antes de qualquer clique no perfil.",
  },
  {
    id: "lx-in-sobre-com-historia",
    group: "linkedin",
    text: "Seção Sobre em até seis linhas: de onde você vem, o que sabe fazer hoje, qual projeto prova isso e o que procura.",
    why: "Transição de carreira precisa de uma explicação simples. Se você não der, o leitor inventa uma.",
  },
  {
    id: "lx-in-projeto-em-destaque",
    group: "linkedin",
    text: "O projeto do parque como código ou o relatório do dia de pane fixado em destaque, com uma imagem do diagrama.",
    why: "É o que diferencia seu perfil de outros com os mesmos cursos na lista.",
  },
  {
    id: "lx-in-aprendizado-publico",
    group: "linkedin",
    text: "Três publicações curtas contando um defeito, como você descobriu a causa e o que mudou depois, sem dado de empresa ou cliente.",
    why: "Mostra raciocínio de diagnóstico, que é o que a entrevista tenta medir, e atrai conversa com quem trabalha na área.",
  },

  // --- GitHub ---
  {
    id: "lx-gh-tres-repositorios",
    group: "github",
    text: "Três repositórios fixados: caixa de ferramentas em shell, servidor no ar e parque como código. O resto pode ficar, sem destaque.",
    why: "Quem avalia abre dois ou três. Escolha quais serão.",
  },
  {
    id: "lx-gh-readme-que-roda",
    group: "github",
    text: "README com o que é, como rodar, o que esperar na tela e limitações conhecidas, testado por outra pessoa numa máquina limpa.",
    why: "Projeto que ninguém consegue rodar vale pouco como prova. Limitação escrita mostra que você testou.",
  },
  {
    id: "lx-gh-sem-segredos",
    group: "github",
    text: "Histórico do Git conferido em busca de senha, chave privada, token e endereço real. O que já vazou foi trocado, não só apagado.",
    why: "Apagar no último commit não tira do histórico. Chave publicada deve ser tratada como roubada.",
  },
  {
    id: "lx-gh-scripts-revisados",
    group: "github",
    text: "ShellCheck nos scripts e `ansible-lint` nos playbooks, rodando a cada mudança, com o resultado visível no repositório.",
    why: "Indica que você trabalha com verificação automática, e poupa o avaliador de achar erro bobo.",
  },
  {
    id: "lx-gh-contribuicao-pequena",
    group: "github",
    text: "Uma contribuição aceita num projeto que você usa: correção de documentação, tradução, relato de defeito com passos para reproduzir.",
    why: "Mostra que você lê código alheio, segue regra de projeto e recebe revisão.",
  },

  // --- Candidatura ---
  {
    id: "lx-ap-dez-vagas-lidas",
    group: "candidatura",
    text: "Dez anúncios de vaga lidos e uma tabela com o que se repete, o que você já prova e o que falta. O próximo mês de estudo sai dela.",
    why: "Evita estudar o que ninguém pede e se candidatar sem saber onde vai apanhar.",
  },
  {
    id: "lx-ap-curriculo-ajustado",
    group: "candidatura",
    text: "Para cada candidatura, os três primeiros itens do currículo reordenados conforme o anúncio, sem inventar nada.",
    why: "O mesmo trabalho verdadeiro pode ser lido como suporte, infraestrutura ou DevOps, dependendo do que vem primeiro.",
  },
  {
    id: "lx-ap-diagnostico-em-voz-alta",
    group: "candidatura",
    text: "Cinco simulações gravadas respondendo “o site está fora do ar, e agora?”, dizendo o que confere, por quê e o que cada resultado significaria.",
    why: "A entrevista avalia o caminho. Quem pensa calado parece perdido mesmo quando está certo.",
  },
  {
    id: "lx-ap-terminal-sem-consulta",
    group: "candidatura",
    text: "Uma hora de prática por semana numa máquina limpa só com `man`: criar conta, unidade do systemd, volume no LVM, regra de firewall e script com laço.",
    why: "Prova prática e entrevista com terminal compartilhado cobram isso, sem buscador ao lado.",
  },
  {
    id: "lx-ap-perguntas-para-a-empresa",
    group: "candidatura",
    text: "Quatro perguntas prontas para a empresa: como é o plantão, quando foi a última restauração de backup, como uma mudança chega à produção e quem ensina quem entra.",
    why: "As respostas mostram como será o seu dia, e a pergunta mostra que você sabe o que importa.",
  },
  {
    id: "lx-ap-retorno-registrado",
    group: "candidatura",
    text: "Planilha com vaga, data, etapa e a pergunta que você não soube responder, revisada toda semana.",
    why: "Transforma recusa em lista de estudo e evita perder prazo de retorno.",
  },
];
