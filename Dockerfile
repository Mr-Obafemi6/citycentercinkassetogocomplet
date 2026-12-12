# syntax=docker/dockerfile:1

# ---------- Étape 1 : build du site avec Vite ----------
FROM node:22-alpine AS build

WORKDIR /app

# Les dépendances sont copiées seules pour profiter du cache Docker.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# ---------- Étape 2 : serveur web Nginx ----------
FROM nginx:stable-alpine AS runtime

# Configuration Nginx adaptée à une application React (React Router).
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Au démarrage, ce script écrit les variables Supabase dans /env.js.
COPY docker-entrypoint.sh /docker-entrypoint.d/40-runtime-env.sh
RUN chmod +x /docker-entrypoint.d/40-runtime-env.sh

# Fichiers statiques générés par Vite.
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
