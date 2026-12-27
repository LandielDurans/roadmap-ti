---
situacao: rascunho
---

# 20 — Guia: publicar uma área nova

Decisões em [ADR 0014](../adr/0014-area-em-vaga-reservada.md) (vaga reservada) e [ADR 0013](../adr/0013-conteudo-por-area-sob-demanda.md) (sob demanda). Fronteiras entre áreas na seção 4 de [18-base-20-areas.md](18-base-20-areas.md). `<id>` e o prefixo já existem em `src/domain/areas.ts`: não mudam.

## O que a branch pode tocar
Só isto. Se precisar de outro arquivo, a base tem um defeito: conserte lá, em branch própria.

| Pasta | O que vai nela |
|---|---|
| `src/content/areas/<id>/` | O roadmap: os arquivos que `linux/` tem |
| `src/components/areas/<id>/` | A cara: tema, personagem, ilustração, mapa, desenho da aula |
| `src/content/lessons/<id>/` e `src/content/lessons/<id>.test.ts` | As aulas |

Exceções:
- Ícone que falte em `src/components/ui/icons.tsx` (há 35 sem dono, veja antes).
- **Ponte que chega na sua área com id que você não criou.** Ela estava oculta e passa a reprovar quando a área entra. Quem publica corrige, no `bridges.ts` da outra área.
- Na integração: README, CHANGELOG, RUNBOOK e versão.

## Ordem de trabalho
1. **Roteiro.** `blueprint.ts` (tópicos, horas, pré-requisitos, projetos), `phases.ts`, `tracks.ts`. É a lista fechada: quem escreve texto não muda. Leia antes o `blueprint.ts` das áreas vizinhas e as pontes que já chegam (`grep -rn '"<prefixo>' src/content/areas/*/bridges.ts`): se o assunto é o mesmo, use o id que elas esperam.
2. **Esqueleto.** Troque o `null` em `index.ts` e `spec.ts` da pasta de conteúdo, com uma lista vazia por fase e por coleção. Enquanto a vaga é `null`, os testes da área não rodam. Para o TypeScript, a pasta visual também precisa existir: até a cara ficar pronta, reexporte a de outra área.
3. **Texto**, um arquivo por fase em `topics/`, pelas regras de [09-guia-conteudo-areas.md](09-guia-conteudo-areas.md). Depois `projects`, `questions`, `categories`, `glossary`, `roles`, `checklist`, `courses`, `domains`.
4. **Pontes.** `bridges.ts`: de um tópico seu para um de outra área, `prepara` ou `aprofunda`, e por quê. Destino em área ainda reservada é aceito e fica oculto.
5. **Cara.** Seção abaixo. Troque o que estava reexportado em `index.ts`, `theme.ts` e `Companion.tsx`.
6. **Aulas** das primeiras fases, por [15-guia-aulas.md](15-guia-aulas.md). O teste é um arquivo de duas linhas, igual ao `linux.test.ts`. Roadmap sem nenhuma aula não entra no ar.
7. `npm run lessons:index` e `npm run ids:freeze`. Só a lista da sua área pode mudar. Id que mudou de nome antes de a área ser publicada: apague o `saved-ids.json` dela e rode de novo. Depois de publicada, id não muda.

## A cara
Referência completa: `src/components/areas/linux/`. O contrato está em `src/components/area/visual.ts`.

| Peça | Medida | Cuidado |
|---|---|---|
| `theme.ts` | Todas as variáveis de `AreaTheme` | Cor cheia em 6 dígitos. Contraste de 4,5 no texto e 3 no foco, cobrado por `a11y-tokens.test.ts` |
| `theme.css` | O que só a área usa | Todo seletor preso a `[data-area="<id>"]` ou `[data-scene="<id>"]`; animação dentro de `prefers-reduced-motion: no-preference` |
| `Companion.tsx` | `viewBox` 64 por 64, visto a 28 e 56 px | Classes `c-body`, `c-wing`, `c-leg-a`, `c-leg-b`; olhos de `@/components/area/eyes`; usa `mood` para comemorar |
| `Hero.tsx` | Ilustração da página inicial | `id` de gradiente com o prefixo da área |
| `Scene.tsx` | Mapa das fases; estação em -60 a 60 | Estado pela **forma**, não só pela cor. Um desenho por fase |
| `LessonArt.tsx` | 640 por 480, uma peça por capítulo | Funciona de 3 a 8 peças; mesmo tópico, mesmo desenho |
| `index.ts` | `rail`, `phaseState`, `layers` | `phaseState` nas palavras da área |

As sete abas ganham nome próprio em `area.ts`, com o nome comum entre parênteses: "Abrigo (início)". Título curto da fase (`short`) tem até 25 letras e não se repete.

**Originalidade:** metáfora nossa, diferente das que já existem. Nada de coluna central com blocos, seta tracejada, caixa bege ou amarela de borda preta, traço de fluxograma à mão, nem texto ou ordem de tópicos de outro site.

## Conferir
Durante a escrita, na área só:
```bash
AREA=<id> AREA_PARTIAL=1 npx vitest run src/content/areas   # área pela metade
AREA=<id> npx vitest run src/content/areas                  # área pronta
TOPIC=<id-do-topico> npx vitest run src/content/lessons/<id>.test.ts
LINKS_CONCURRENCY=12 LINKS_TIMEOUT=8000 node scripts/check-links.mjs src/content/areas/<id>
```
Antes do merge, `npm run check` inteiro. O que costuma reprovar:

| Portão | Causa comum |
|---|---|
| `overlap.test.ts` | Frase igual ou tópico parecido demais com o de outra área: reescreva pelo ângulo da sua, não troque sinônimo |
| `verify:size` | Área acima de 340.000 B comprimidos |
| `css-properties.test.ts` | Classe do site usada solta no `theme.css` |
| `saved-ids.test.ts` | Id sem `ids:freeze`, ou id publicado que mudou de nome |

## Integrar
1. `git fetch` e junte a `develop` atual na branch. Conflito fora das suas pastas é sinal de que algo saiu do lugar.
2. `npm run readme:contagens` refaz a tabela do README a partir do conteúdo (conflito nela se resolve rodando de novo). Linha no CHANGELOG, próxima versão livre.
3. Auditoria por quem não escreveu; correção; `npm run check` outra vez.
4. PR para `develop`, depois `main` com tag. **Tirar do ar** é reverter o merge: o progresso das pessoas fica guardado e volta sozinho.
