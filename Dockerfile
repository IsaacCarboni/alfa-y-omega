# Etapa 1: Instalación limpia de dependencias de producción
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# Etapa 2: Imagen final liviana para ejecución
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY . .

RUN mkdir -p logs src/public/uploads && chown -R node:node /app

USER node

EXPOSE 8080

CMD ["node", "server.js"]