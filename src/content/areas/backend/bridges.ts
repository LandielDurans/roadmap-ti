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
];
