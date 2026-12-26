---
situacao: rascunho
---

# Retomada: aulas interativas e Linux

Retomado em 2026-12-26. O lote piloto, os motores e o Linux estão prontos em `feature/aulas-interativas`,
sem PR.

## Pronto e integrado em `feature/aulas-interativas`

| Parte | Branch de origem |
|---|---|
| Área de Linux: 11 fases, 64 tópicos, tema e mapa | `feature/linux` |
| Mapas ilustrados das seis áreas | `feature/mapas` |
| Página dedicada por tópico, no lugar do painel lateral | `feature/aula-pagina` |
| 8 exercícios de resposta, moldura e progresso das aulas | `feature/aula-exercicios` |
| Bancada: circuito, sinal e registrador | `feature/bancada` |
| Editor e motores de Python, SQL, JavaScript e web | `feature/motor-web` |
| Motor C com placa simulada | `feature/motor-c` |
| Motor Java, conferido em 301 programas contra o JDK 21 | `feature/motor-java` |
| Lote piloto: 31 aulas de Hardware, Front-end e IA | `feature/aulas-*` |

| Terminal Linux, comparado com o `bash` em 495 scripts | `feature/motor-terminal` |

Aulas prontas: 39 de 410 tópicos, com 340 exercícios. As 31 do lote piloto passaram por três auditorias
independentes (122 achados, 19 graves) e foram corrigidas. A regra que saiu delas é a prova obrigatória,
em `<id>.proofs.ts`: ver `15-guia-aulas.md` e o ADR 0011.

Última verificação completa, em 2026-12-26: lint e tipos sem problemas, 2.480 testes, 591 checagens de
exercícios web, 105 exercícios resolvidos no site exportado, 296 checagens do export, 470 do pacote do
Claude e 55 testes de navegação.

## Ordem para continuar

1. Escrever as outras 371 aulas em lotes por fase, seguindo `15-guia-aulas.md` e `17-aulas-lotes.md`,
   depois que o dono do projeto escolher a ordem a partir da estimativa de tempo e uso.
2. Auditoria independente e correções a cada lote. Depois de cada merge: `npm run lessons:index` e
   `npm run ids:freeze` (`loaders.ts` e `saved-ids.json` são gerados e conflitam).
3. Avaliar dividir o conteúdo base por área: a página inicial passa de 1,5 MB comprimidos.
4. `verify:lessons` ainda não resolve circuito, sinal nem registrador; esses só são conferidos nos
   testes em Node.
5. Reconstruir e testar o container com a versão nova.

## A conferir

- **Linux, família Red Hat:** o site oficial recusa leitura automática. Confirmar em outra fonte
  `rd.break`, `grubby`, reinstalação do GRUB, `authselect` com faillock e `postgresql-setup`.
- **7 links de `docs.redhat.com`** respondem, mas caem na capa; 2 de `brendangregg.com` oscilam.
  Abrir num navegador.
- **Ordem dos tópicos de Linux:** permissões usa `sudo -u` antes do tópico de sudo; serviços, backup e
  firewall usam servidor web ou PostgreSQL antes da fase deles. A aula precisa de uma frase explicando.
- **Terminal:** `systemctl`, `apt`, `ufw`, `sshd`, `nginx` e o `sudo` seguem o formato conhecido do Ubuntu
  24.04, sem comparação com uma máquina real.
- **Hardware:** nada rodou em placa. O código que só existe no chip foi apenas compilado.
- **Protocolos:** os números de fabricante e norma não foram reconferidos na revisão das provas.
- **Firefox:** a solução de `ficha-que-acompanha` falhou uma vez em 30 aberturas, sem causa achada.
- Firefox, Safari, celular de verdade e leitor de tela ainda não foram testados.

## Depende de decisão

Abrir PR para `develop` e `main`, e fechar a versão 2.1.0.
