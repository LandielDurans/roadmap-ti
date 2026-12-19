import type { ChecklistGroup, ChecklistItem } from "@/domain/content";

export const CHECKLIST_GROUPS: { id: ChecklistGroup; label: string }[] = [
  { id: "curriculo", label: "Currículo" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "github", label: "GitHub" },
  { id: "candidatura", label: "Candidatura" },
];

// 21 itens de 02 §5.7. ats1..ats7 preservam o id e o sentido da v1 (textos revistos).
export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "ats1",
    group: "curriculo",
    text: "Currículo de 1 página, em coluna única, sem gráficos nem barras de nível de habilidade.",
    why: "Layouts complexos (colunas, tabelas, ícones, texto dentro de imagem) podem ser mal interpretados por sistemas de triagem, e quem lê rápido encontra o essencial com mais facilidade num texto linear.",
  },
  {
    id: "ats2",
    group: "curriculo",
    text: "Seção de habilidades técnicas agrupada por categoria: linguagens (C, C++, Python), embarcados (FreeRTOS, Zephyr, STM32, ESP32), protocolos (I2C, SPI, UART, CAN, MQTT) e ferramentas (Linux, Git, KiCad, GDB). Liste só o que você sabe explicar.",
    why: "Agrupar facilita a leitura e a busca por termos; listar só o que você domina evita perguntas que você não consegue responder.",
  },
  {
    id: "ats3",
    group: "curriculo",
    text: 'Cada projeto tem 2 a 3 bullets no formato verbo de ação + tecnologia + resultado verificável. Exemplo hipotético, só para mostrar o formato: "Reduzi o tempo de leitura do sensor usando DMA no SPI, medido com analisador lógico". Use números que você realmente mediu.',
    why: "Resultados concretos mostram impacto e viram assunto da entrevista; um número que você não sabe explicar ou que não mediu destrói a credibilidade do resto.",
  },
  {
    id: "ats7",
    group: "curriculo",
    text: "Links clicáveis para GitHub, LinkedIn e e-mail profissional no topo do currículo.",
    why: "Quem avalia quer ver o código em um clique; link quebrado ou só em texto não clicável é uma barreira desnecessária.",
  },
  {
    id: "cv-palavras-da-vaga",
    group: "curriculo",
    text: "Adapte cada envio usando os termos exatos da vaga (por exemplo `FreeRTOS`, `Yocto`, `CAN`) nas competências que você realmente tem.",
    why: "Recrutadores e sistemas de triagem costumam buscar pelos termos da descrição; espelhar a linguagem da vaga, sem inventar, aumenta a chance de o currículo ser encontrado e lido.",
  },
  {
    id: "cv-pdf-texto-selecionavel",
    group: "curriculo",
    text: "Exporte em PDF com texto selecionável e teste: copie tudo e cole num editor de texto puro; a ordem e os caracteres devem sair corretos.",
    why: "PDF gerado como imagem ou com fontes mal embutidas pode virar texto vazio ou embaralhado na extração automática.",
  },
  // --- LinkedIn ---
  {
    id: "ats5",
    group: "linkedin",
    text: 'Headline clara com a área e as tecnologias principais que você domina (ex.: "Sistemas Embarcados | C/C++ | FreeRTOS | Linux | IoT").',
    why: "A headline aparece em buscas e em toda interação; ela diz em uma linha para que vagas você é relevante.",
  },
  {
    id: "ats6",
    group: "linkedin",
    text: "Pelo menos 2 posts técnicos mostrando bastidores reais dos seus projetos (captura de protocolo, PCB no KiCad, medição de consumo, inferência TinyML).",
    why: "Posts técnicos mostram como você pensa e comunica, e dão a recrutadores e engenheiros um motivo concreto para abrir seu perfil.",
  },
  {
    id: "li-sobre-tecnico",
    group: "linkedin",
    text: "Seção Sobre com 3 a 5 frases: o que você faz, com quais tecnologias, quais projetos provam isso e que tipo de vaga procura.",
    why: "É o resumo que a pessoa lê depois da headline; texto genérico não diferencia você de ninguém.",
  },
  {
    id: "li-projetos-em-destaque",
    group: "linkedin",
    text: "Seção Em destaque com links para os 2 ou 3 melhores repositórios, simulações ou vídeos de demonstração.",
    why: "Coloca a prova de trabalho a um clique de quem visita o perfil.",
  },
  {
    id: "li-recomendacoes-reais",
    group: "linkedin",
    text: "Recomendações só de pessoas que trabalharam ou estudaram com você de verdade (orientador, colega de projeto, supervisor), descrevendo algo concreto.",
    why: "Recomendação específica de quem viu seu trabalho tem peso; troca de recomendações genéricas não convence ninguém.",
  },
  // --- GitHub ---
  {
    id: "ats4",
    group: "github",
    text: "3 a 5 repositórios fixados no perfil, todos com README completo, diagrama de arquitetura e GIF, vídeo ou link de simulação funcionando.",
    why: "É a primeira coisa que aparece no perfil; poucos projetos completos comunicam mais que muitos inacabados.",
  },
  {
    id: "gh-readme-perfil",
    group: "github",
    text: "README de perfil curto: quem você é, áreas de interesse, tecnologias e links para os projetos principais.",
    why: "Orienta quem chega ao perfil sem precisar abrir repositório por repositório.",
  },
  {
    id: "gh-licenca-e-ci",
    group: "github",
    text: "Cada projeto fixado tem licença declarada e um workflow de CI que pelo menos compila e roda os testes.",
    why: "Licença deixa claro como o código pode ser usado; CI verde prova que o projeto compila fora da sua máquina.",
  },
  {
    id: "gh-sem-segredos",
    group: "github",
    text: "Nenhuma senha de Wi-Fi, token, chave privada ou certificado com chave em nenhum commit; segredos ficam em arquivos ignorados pelo `.gitignore` ou em variáveis de ambiente.",
    why: "Segredo publicado continua no histórico mesmo depois de apagado e é coletado automaticamente; para quem avalia, é sinal de descuido com segurança.",
  },
  {
    id: "gh-issues-e-commits-claros",
    group: "github",
    text: "Commits pequenos com mensagens que explicam o porquê, e issues registrando bugs, decisões e próximos passos.",
    why: "O histórico mostra como você trabalha em equipe, mesmo num projeto individual.",
  },
  // --- Candidatura ---
  {
    id: "cand-ler-a-vaga",
    group: "candidatura",
    text: "Leia a vaga inteira e separe requisitos obrigatórios de desejáveis antes de decidir; candidate-se mesmo sem cumprir todos os desejáveis.",
    why: "Desejáveis são diferenciais, não filtros absolutos; ler com cuidado também revela a área real da vaga e sinais de alerta.",
  },
  {
    id: "cand-registro-de-candidaturas",
    group: "candidatura",
    text: "Mantenha uma planilha com cada candidatura: empresa, vaga, link, data, versão do currículo enviada, etapa, contato e retorno.",
    why: "Evita enviar duas vezes, permite fazer acompanhamento no tempo certo e mostra quais versões do currículo funcionam melhor.",
  },
  {
    id: "cand-abordagem-respeitosa",
    group: "candidatura",
    text: "Ao contatar engenheiros ou gestores, envie mensagem curta e específica (quem você é, qual vaga, um projeto relevante) e respeite o silêncio.",
    why: "Mensagem objetiva e educada tem mais chance de resposta; insistência e mensagens genéricas queimam o contato.",
  },
  {
    id: "cand-preparar-perguntas",
    group: "candidatura",
    text: "Prepare 3 a 5 perguntas para o entrevistador: como o time testa o firmware, como é o CI, como é a bancada, como acontece a revisão de código, o que se espera nos primeiros meses.",
    why: "Boas perguntas mostram interesse técnico e ajudam você a avaliar se a vaga é boa para o seu desenvolvimento.",
  },
  {
    id: "cand-pos-entrevista",
    group: "candidatura",
    text: "Depois de cada entrevista, anote as perguntas, o que respondeu bem e o que errou; estude as lacunas e, se fizer sentido, envie um agradecimento breve.",
    why: "Cada entrevista vira material de estudo; os temas se repetem e a próxima fica mais fácil.",
  },
];
