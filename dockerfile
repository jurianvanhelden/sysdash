# syntax=docker/dockerfile:1

# Stufe 1: Abhängigkeiten installieren
FROM node:24-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Stufe 2: Anwendung bauen
FROM node:24-alpine AS build
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG GIT_SHA=unknown
ENV GIT_SHA=$GIT_SHA \
    NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# Stufe 3: Anwendung starten
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000
CMD ["node", "server.js"]