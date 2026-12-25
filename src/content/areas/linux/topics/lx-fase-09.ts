import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-conteineres-com-podman: imagem e contêiner, porta, volume, rede, sem root, Containerfile,
//   Quadlet, log, limpeza, registro, comparação com Docker.
// - lx-namespaces-e-cgroups: `unshare`, `nsenter`, `pivot_root`, `ip netns`, cgroup v2,
//   overlayfs, runtime OCI: montar um contêiner à mão. Hardening de contêiner e Kubernetes ficam
//   em Cibersegurança.
// - lx-ansible: inventário, módulo, playbook, variável, modelo, handler, `--check --diff`,
//   idempotência medida com a segunda execução.
// - lx-ansible-em-equipe: role, coleção, Vault, Molecule, `ansible-lint`, revisão em Git, entrega
//   por pipeline, inventário dinâmico.
// - lx-maquinas-virtuais-e-cloud-init: KVM, libvirt, `virt-install`, imagem de nuvem,
//   `cloud-init`, clone com identidade nova (chave do SSH e `machine-id`), agente convidado. LPIC
//   102.6.
// - lx-linux-na-nuvem: instância, imagem, disco, rede virtual, grupo de segurança, identidade da
//   máquina sem chave fixa, metadados, console serial, OpenTofu, conta sem surpresa. Conceito
//   primeiro, sem prender em um provedor.
export const LX_FASE_09: Topic[] = [];
