import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "fe-cv-link-no-topo",
    group: "curriculo",
    text: "O link do portfólio está no topo do currículo, é curto, funciona sem login e abre bem no celular.",
    why: "Em vaga de interface, a primeira prova é o próprio site. Muita gente vai abrir o link no telefone, entre uma reunião e outra.",
  },
  {
    id: "fe-cv-decisao-e-efeito",
    group: "curriculo",
    text: 'Cada experiência ou projeto diz o problema, a decisão que foi sua e o efeito observado. Exemplo só de formato: "Cortei o cadastro de 11 para 5 campos; no teste, 6 de 6 pessoas concluíram sem ajuda".',
    why: "Lista de tecnologias não diferencia ninguém. Decisão com efeito puxa conversa, e você só escreve o que consegue explicar.",
  },
  {
    id: "fe-cv-habilidades-com-prova",
    group: "curriculo",
    text: "Cada habilidade listada aponta para um projeto onde ela aparece, e não há barra, estrela nem porcentagem de domínio.",
    why: "Nível em porcentagem não quer dizer nada. Quem lê procura onde você usou aquilo e com que resultado.",
  },
  {
    id: "fe-cv-arquivo-legivel",
    group: "curriculo",
    text: "O currículo é um PDF com texto selecionável, uma coluna, títulos claros e contraste adequado, e continua compreensível quando copiado para um editor simples.",
    why: "Sistemas de triagem e leitores de tela leem o texto na ordem do arquivo. Duas colunas e texto dentro de imagem embaralham tudo, e em front-end isso ainda pega mal.",
  },
  {
    id: "fe-cv-uso-de-ia-descrito",
    group: "curriculo",
    text: "O uso de IA aparece como método concreto (briefing, revisão por captura, testes, skill própria), e não como uma lista de ferramentas.",
    why: "Dizer que usa IA informa pouco. Dizer como dirige e confere mostra o que continua sendo trabalho seu.",
  },

  // --- LinkedIn ---
  {
    id: "fe-li-titulo-com-foco",
    group: "linkedin",
    text: "O título do perfil diz o tipo de interface que você faz e para quem, e combina com o currículo e com o portfólio.",
    why: "Título genérico não aparece na busca certa, e versões diferentes em cada lugar geram dúvida.",
  },
  {
    id: "fe-li-antes-e-depois",
    group: "linkedin",
    text: "Há pelo menos uma publicação com antes e depois de uma tela, explicando três decisões e o que ainda não ficou bom.",
    why: "Mostra olhar e honestidade em um minuto. Captura bonita sem explicação vira enfeite na linha do tempo.",
  },
  {
    id: "fe-li-destaque-que-se-usa",
    group: "linkedin",
    text: "A seção Em destaque leva a algo que a pessoa consegue usar no celular, com um vídeo curto de reserva.",
    why: "Interface se avalia mexendo. O vídeo garante que o trabalho seja visto se o link cair.",
  },
  {
    id: "fe-li-credito-e-autoria",
    group: "linkedin",
    text: "Trabalho em equipe traz o crédito de cada pessoa e a parte que foi sua; estudo e redesenho não solicitado aparecem identificados como tal.",
    why: "Recrutadores e colegas se conhecem. Apresentar exercício como projeto da marca derruba a confiança no resto.",
  },

  // --- GitHub ---
  {
    id: "fe-gh-site-no-ar",
    group: "github",
    text: "Os dois ou três repositórios fixados têm link do site no ar, captura atualizada, como rodar e uma seção com as decisões e os limites.",
    why: "Quem avalia front-end abre o site antes do código. Sem link, muitas vezes nem chega ao código.",
  },
  {
    id: "fe-gh-teclado-e-zoom",
    group: "github",
    text: "Você percorreu cada projeto fixado só com teclado, em 320 px de largura, com zoom de 400% e com texto comprido, e corrigiu o que quebrou.",
    why: "São os testes de dois minutos que um bom entrevistador faz na sua frente.",
  },
  {
    id: "fe-gh-medicao-registrada",
    group: "github",
    text: "O README traz uma medição de desempenho e uma de acessibilidade com data, aparelho e rede, e diz o que a ferramenta automática não cobre.",
    why: "Nota solta de auditoria é fácil de contestar. Medição com condição escrita mostra método.",
  },
  {
    id: "fe-gh-historico-em-passos",
    group: "github",
    text: "O histórico tem commits pequenos com mensagem clara, e nenhum projeto principal é um único commit gigante gerado de uma vez.",
    why: "O histórico conta como você pensa e revisa. Um só commit com milhares de linhas sugere que ninguém leu o que entrou.",
  },
  {
    id: "fe-gh-licencas-conferidas",
    group: "github",
    text: "Fontes, ícones, fotos e trechos de terceiros têm licença conferida e crédito, e as imagens geradas por IA estão identificadas.",
    why: "Recurso usado sem licença num repositório público é um risco que a empresa enxerga na hora.",
  },
  {
    id: "fe-gh-sem-chaves-no-navegador",
    group: "github",
    text: "Nenhuma chave de API aparece no código, no histórico nem no JavaScript entregue ao navegador; você conferiu isso na aba Network do site publicado.",
    why: "Tudo que vai para o navegador é público, mesmo minificado. É um erro comum em projeto com IA feito às pressas. Se vazou, revogue na hora, leve a chamada para o servidor e só então use a chave nova: apagar o arquivo não desfaz o vazamento.",
  },

  // --- Candidatura ---
  {
    id: "fe-cand-caso-em-cinco-minutos",
    group: "candidatura",
    text: "Você treinou contar um caso em cinco minutos: problema, evidência, duas alternativas, a escolha, o resultado e o que faria diferente.",
    why: "É o centro da entrevista de interface. Sem treino, o tempo vai embora descrevendo a tela que a pessoa já está vendo.",
  },
  {
    id: "fe-cand-usar-o-produto",
    group: "candidatura",
    text: "Antes da conversa, você concluiu uma tarefa no produto da empresa e levou duas observações com evidência e uma pergunta.",
    why: "Mostra interesse e método ao mesmo tempo. Leve como curiosidade, sem dar aula sobre o trabalho dos outros.",
  },
  {
    id: "fe-cand-regras-do-desafio",
    group: "candidatura",
    text: "No desafio técnico, você perguntou se IA é permitida, qual é o tempo esperado e o que será avaliado, e descreveu na entrega o que usou e como conferiu.",
    why: "As regras variam, e combinar antes evita eliminação. Desafio sem limite de tempo também pede um limite seu, declarado na entrega.",
  },
  {
    id: "fe-cand-codigo-ao-vivo",
    group: "candidatura",
    text: "Você treinou construir um componente pequeno ao vivo, sem IA e falando o que faz: um campo com sugestões, um modal ou uma lista com carregamento e erro.",
    why: "Avalia base e comunicação. Quem começa pelo HTML e pelos estados costuma se sair melhor do que quem corre para o visual.",
  },
  {
    id: "fe-cand-ouvir-critica",
    group: "candidatura",
    text: "Você ensaiou receber uma crítica ao seu trabalho e responder com pergunta, critério ou teste, sem se defender por reflexo.",
    why: "Muitas entrevistas provocam de propósito. A reação mostra como será trabalhar com você numa revisão de verdade.",
  },
];
