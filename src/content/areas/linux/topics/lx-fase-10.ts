import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-operacao-e-incidentes: janela de mudança, plano de volta, inventário, runbook, plantão,
//   comunicação, relatório sem culpado, manutenção de muitas máquinas.
// - lx-preparacao-lpic-1: objetivos por peso, 101 e 102; o que não apareceu na travessia: X11 e
//   Wayland, ambientes gráficos, VNC e RDP, acessibilidade, CUPS; SysVinit e ferramentas antigas;
//   simulados. LPIC 106.1 a 106.3 e 108.4.
// - lx-preparacao-rhcsa: objetivos vigentes da EX200, prova prática em que tudo precisa
//   sobreviver ao reinício, roteiro de laboratório por objetivo, gestão do tempo, conferência
//   final.
// - lx-portfolio-e-entrevista: repositório que refaz o laboratório, relatório de pane, currículo
//   por resultado, pergunta ao vivo no terminal, raciocínio em voz alta.
export const LX_FASE_10: Topic[] = [];
