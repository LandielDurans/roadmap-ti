import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-tcp-ip-para-administradores: IPv4, IPv6, CIDR, gateway, tabela de rotas, ARP, TCP, UDP,
//   ICMP, portas conhecidas, `/etc/services`. LPIC 109.1.
// - lx-configurar-a-rede: `ip`, `nmcli`, `nmtui`, netplan, systemd-networkd, `hostnamectl`; o que
//   se perde no reinício. LPIC 109.2 e 109.3; RHCSA: IPv4 e IPv6.
// - lx-resolucao-de-nomes: `/etc/hosts`, `/etc/nsswitch.conf`, `/etc/resolv.conf`,
//   systemd-resolved, `dig`, `getent`, registros A, AAAA, CNAME, MX, TXT, cache e TTL. LPIC
//   109.4; RHCSA: resolução de nomes.
// - lx-ssh: par de chaves, agente, `~/.ssh/config`, `authorized_keys`, impressão digital do
//   servidor, `ProxyJump`, túneis, `scp`, `sftp`, endurecer o `sshd` sem se trancar. LPIC 110.3;
//   RHCSA: autenticação por chave e transferência segura.
// - lx-firewall: estado da conexão, negar por padrão, nftables, zonas do firewalld, ufw, regra
//   temporária e permanente, teste dos dois lados. RHCSA: firewall-cmd.
// - lx-diagnostico-de-rede: `ping`, `traceroute`, `tracepath`, `ss`, `nc`, `curl -v`, `tcpdump`,
//   `ethtool`, MTU; recusada contra tempo esgotado. LPIC 109.3.
// - lx-roteamento-e-vpn: encaminhamento, NAT de saída e de entrada, VLAN, bridge, bond, rota
//   estática, WireGuard ponto a ponto e servidor.
export const LX_FASE_05: Topic[] = [];
