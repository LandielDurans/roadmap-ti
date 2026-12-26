# syntax=docker/dockerfile:1
# Roadmap TI 2026: build do export estático (Next.js) e entrega por nginx sem root.

# --- Etapa 1: dependências ---------------------------------------------------
FROM node:26.15.1-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# --- Etapa 2: build (next build + relativização do out/) ---------------------
# O next/font baixa as fontes do Google durante o build: precisa de rede aqui.
FROM node:26.15.1-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# verify:export prova que não sobrou caminho absoluto e que todo asset resolve num subcaminho.
RUN npm run build && npm run verify:export

# --- Etapa 3: runtime ---------------------------------------------------------
FROM nginxinc/nginx-unprivileged:1.31.7-alpine AS runtime
LABEL org.opencontainers.image.title="roadmap-ti-2026" \
      org.opencontainers.image.description="Seis roadmaps interativos: Hardware, Back-end, Front-end, IA, Cibersegurança e Linux (export estático)"
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=nginx:nginx /app/out /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
