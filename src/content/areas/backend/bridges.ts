import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "be-terminal-e-linux",
    to: "lx-servicos-com-systemd",
    kind: "aprofunda",
    why: "Aqui você se vira no servidor. Lá você põe o serviço para subir no boot e acha no journal por que ele caiu.",
  },
  {
    from: "be-apis-rest-com-spring",
    to: "fe-dados-e-mutacoes",
    kind: "prepara",
    why: "A API que você desenha é a que a tela consome: veja o que acontece com cache, espera e erro do outro lado.",
  },
  {
    from: "be-seguranca-de-aplicacoes",
    to: "cs-owasp-top-10",
    kind: "aprofunda",
    why: "Depois de corrigir as falhas no código Java, siga um roteiro que testa a aplicação inteira, sem depender de palpite.",
  },
  {
    from: "be-docker-para-java",
    to: "lx-conteineres-com-podman",
    kind: "aprofunda",
    why: "A imagem é a mesma. Lá o assunto é manter o contêiner de pé: sem root, com dado guardado e log à mão.",
  },
  {
    from: "be-rag-com-java",
    to: "ia-recuperacao-avancada",
    kind: "aprofunda",
    why: "Quando o trecho certo não chega ao topo, é lá que estão as técnicas, o defeito que cada uma corrige e como medir.",
  },
  {
    from: "be-git-e-fluxo-de-trabalho",
    to: "fs-recortar-a-fatia",
    kind: "aprofunda",
    why: "Ramo curto depende de pedido curto. Lá se aprende a cortar o pedido.",
  },
  {
    from: "be-spring-data",
    to: "fs-duas-pessoas-editando",
    kind: "aprofunda",
    why: "A trava otimista está no servidor. Falta a tela que mostra as duas versões e deixa escolher.",
  },
  {
    from: "be-testes-de-integracao",
    to: "fs-fluxo-no-navegador",
    kind: "aprofunda",
    why: "A API passou. Lá o teste entra pela porta da pessoa e atravessa tudo.",
  },
  {
    from: "be-seguranca-de-aplicacoes",
    to: "fs-permissao-na-fatia-inteira",
    kind: "aprofunda",
    why: "O servidor recusa. Lá o botão, a lista e a ação contam a mesma história.",
  },
  {
    from: "be-ci-cd",
    to: "dv-pipeline-para-muitos",
    kind: "aprofunda",
    why: "O pipeline de um serviço está pronto. Aqui ele atende vinte sem virar vinte cópias.",
  },
  {
    from: "be-kubernetes-essencial",
    to: "dv-cluster-por-dentro",
    kind: "aprofunda",
    why: "Você já usa os objetos. Aqui descobre qual peça do cluster age quando algo muda.",
  },
  {
    from: "be-docker-para-java",
    to: "dv-registro-de-imagens",
    kind: "prepara",
    why: "A imagem existe. Falta dar nome certo, guardar, promover e fazer a faxina.",
  },
  {
    from: "be-observabilidade",
    to: "dv-coletor-no-meio",
    kind: "aprofunda",
    why: "O serviço já conta o que faz. Aqui os sinais de muitos passam por um lugar só.",
  },
  {
    from: "be-migracoes-de-banco",
    to: "dv-banco-na-publicacao",
    kind: "aprofunda",
    why: "A migração está escrita. Aqui dez cópias sobem juntas e só uma pode executá-la.",
  },
  {
    from: "be-microsservicos-e-resiliencia",
    to: "dv-servicos-que-combinam",
    kind: "aprofunda",
    why: "O corte entre serviços está feito. Aqui cada um vai ao ar sem marcar hora.",
  },
  {
    from: "be-performance-e-testes-de-carga",
    to: "dv-carga-antes-do-feriado",
    kind: "aprofunda",
    why: "Você sabe carregar um serviço. Aqui o ensaio parte da data do feriado e termina num plano.",
  },
  {
    from: "be-cloud-para-back-end",
    to: "dv-infra-em-arquivo",
    kind: "aprofunda",
    why: "Os serviços de nuvem foram criados. Aqui eles passam a existir por arquivo e revisão.",
  },
];
